import { toaster } from "@/components/ui/toaster";
import { Video } from "@/app/utils/types";
import { supabase, supabaseServer } from './supabase';
import * as tus from 'tus-js-client';
import { getMetadata } from 'video-metadata-thumbnails';

const NEXT_PUBLIC_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

/**
 * Fetches the current user's videos from Supabase
 * @param setVideos State setter function to update the videos array
 */
export const fetchVideos = async (setVideos: (videos: Video[]) => void) => {
  try {
    // Get the current authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      throw new Error('Authentication required. Please log in again.');
    }

    // Fetch videos from Supabase directly
    const { data, error } = await supabase
      .from('uploads')
      .select('*')
      .eq('user_id', user.id)
      .order('upload_date', { ascending: false });
    
    if (error) {
      throw new Error(`Failed to fetch videos.`);
    }
    
    // Map the data to your Video type
    const formattedVideos: Video[] = data.map(item => ({
      originalname: item.original_name,
      internalname: item.generated_name,
      uploaddatetime: item.upload_date,
      userid: item.user_id,
      url: item.file_url
    }));

    setVideos(formattedVideos);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    
    toaster.create({
      title: errorMessage,
      type: 'error',
    });
  }
};

/**
 * Uploads a video file to Supabase storage using tus protocol for reliable uploads with progress tracking
 * @param file The video file to upload
 * @param onSuccess Optional callback to execute on successful upload
 * @param onProgress Optional progress callback function for tracking upload status
 * @param onError Optional callback to execute on error
 * @returns Boolean indicating success or failure
 */
export const uploadVideo = async (
  file: File, 
  onSuccess?: () => void,
  onProgress?: (progress: number) => void,
  onError?: () => void
) => {
  if (!file) {
    toaster.create({
      title: 'Please select a video file to upload.',
      type: 'error',
    });
    if (onError) onError();
    return false;
  }

  // Validate file type
  if (!file.type.startsWith('video/')) {
    toaster.create({
      title: 'Invalid file type. Please select a video file.',
      type: 'error',
    });
    if (onError) onError();
    return false;
  }

  try {
    // Get authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (userError || sessionError || !user || !session) {
      throw new Error('Authentication required. Please log in again.');
    }
    
    // Generate random name for the file
    const originalName = file.name;
    const randomName = crypto.randomUUID();
    const filePath = `${user.id}/${randomName}`;
    
    // Store the file type (MIME type)
    const fileType = file.type;
    
    // Initialize progress to 0
    if (onProgress) onProgress(0);
    
    // Create a promise that resolves when the upload is complete
    const uploadPromise = new Promise<string>((resolve, reject) => {
      // Create a new tus upload
      const upload = new tus.Upload(file, {
        endpoint: `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/upload/resumable`,
        retryDelays: [0, 3000, 5000, 10000, 20000],
        headers: {
          authorization: `Bearer ${session.access_token}`,
          'x-upsert': 'true',
        },
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        metadata: {
          bucketName: 'videos',
          objectName: filePath,
          contentType: file.type,
          cacheControl: '3600',
        },
        chunkSize: 6 * 1024 * 1024, // Must be set to 6MB as per Supabase docs
        
        // Improved error handler
        onError: function(error) {
          console.error('Upload failed.');          
          // Extract just the response text for cleaner error messages
          if ((error as tus.DetailedError).originalResponse) {
            // For tus errors with response details
            const responseText = (error as tus.DetailedError).originalResponse?.getBody?.();
            if (responseText) {
              reject(new Error(responseText));
            } else if (error.message && error.message.includes('response text:')) {
              // Extract response text from the error message
              const match = error.message.match(/response text:\s*([^,]+)/);
              if (match && match[1]) {
                reject(new Error(match[1].trim()));
              } else {
                reject(error);
              }
            } else {
              reject(error);
            }
          } else {
            // For other types of errors
            reject(error);
          }
        },
        
        // Track progress
        onProgress: function(bytesUploaded, bytesTotal) {
          if (onProgress && bytesTotal > 0) {
            const percentage = Math.round((bytesUploaded / bytesTotal) * 100);
            onProgress(percentage);
          }
        },
        
        // Handle success
        onSuccess: function() {
          // Construct the URL for the uploaded file
          const fileUrl = `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${filePath}`;
          resolve(fileUrl);
        },
      });

      // Start the upload
      upload.findPreviousUploads().then(function(previousUploads) {
        // If there are previous uploads, resume the first one
        if (previousUploads.length) {
          upload.resumeFromPreviousUpload(previousUploads[0]);
        }
        
        // Start the upload
        upload.start();
      });
    });
    
    // Wait for the upload to complete and get the file URL
    const fileUrl = await uploadPromise;

    // Extract video metadata (width and height)
    const metadata = await getMetadata(file);
    const { width, height } = metadata;

    // Insert metadata into database with file_type added
    const { error: insertError } = await supabase
      .from('uploads')
      .insert({
        user_id: user.id,
        original_name: originalName,
        generated_name: randomName,
        file_url: fileUrl,
        upload_date: new Date().toISOString(),
        width,
        height,
        mime: fileType,
      });
      
    if (insertError) {
      // If database insert fails, we should clean up the uploaded file
      // But tus doesn't provide a direct delete method, so we'll use the Supabase client
      await supabase.storage
        .from('videos')
        .remove([filePath]);
        
      throw new Error(`Failed to record file metadata: ${insertError.message}`);
    }

    // Set progress to 100% to be sure it's complete
    if (onProgress) onProgress(100);

    toaster.create({
      title: 'Video uploaded successfully.',
      type: 'success',
    });
    
    if (onSuccess) onSuccess();
    if (onProgress) onProgress(0);
    return true;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    toaster.create({
      title: errorMessage,
      type: 'error',
    });
    
    // Call the error callback to reset the form
    if (onError) onError();
    
    // Reset progress
    if (onProgress) onProgress(0);
    
    return false;
  }
};

/**
 * Deletes a video from storage and removes its database record
 * @param videoId The internal name (generated ID) of the video to delete
 * @param onSuccess Optional callback function to run after successful deletion
 * @returns Boolean indicating success or failure
 */
export const deleteVideo = async (videoId: string, onSuccess?: () => void) => {
  try {
    // Get authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      throw new Error('Authentication required. Please log in again.');
    }
    
    const filePath = `${user.id}/${videoId}`;
    
    // Step 1: Delete the file from storage
    const { error: storageError } = await supabase.storage
      .from('videos')
      .remove([filePath]);
    
    if (storageError) {
      throw new Error(`Storage error: ${storageError.message}`);
    }
    
    // Step 2: Delete the database record
    const { error: dbError } = await supabase
      .from('uploads')
      .delete()
      .eq('generated_name', videoId);
    
    if (dbError) {
      throw new Error(`Database error: ${dbError.message}`);
    }
    
    toaster.create({
      title: "Video deleted successfully.",
      type: "success",
    });
    
    // Call the success callback if provided
    if (onSuccess) onSuccess();
    
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    toaster.create({
      title: errorMessage,
      type: "error",
    });
    return false;
  }
  return true;
};

/**
 * Fetches video metadata from Supabase
 * @param userid The user ID
 * @param videoid The video ID (generated name)
 * @returns An object containing width and height of the video
 */
export const fetchVideoMetadata = async (userid: string, videoid: string) => {
  try {
    const { data: videoMetadata, error } = await supabaseServer
      .from('uploads')
      .select('width, height')
      .eq('user_id', userid)
      .eq('generated_name', videoid)
      .single();

    if (error) {
      console.log('Error fetching video metadata:', error);
      throw new Error('Could not fetch video metadata');
    }

    if (!videoMetadata) {
      console.log('No video metadata found for:', { userid, videoid });
      throw new Error('No video metadata found');
    }
    return videoMetadata;
  } catch (error) {
    console.error('Error fetching video metadata:', error);
    throw error;
  }
};