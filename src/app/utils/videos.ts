import { toaster } from "@/components/ui/toaster";
import { Video } from "@/utils/types";
import { supabase } from './supabase';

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
      console.error('Error fetching videos:', error);
      throw new Error(`Failed to fetch videos: ${error.message}`);
    }
    
    // Map the data to your Video type
    const formattedVideos: Video[] = data.map(item => ({
      originalname: item.original_name,
      internalname: item.generated_name,
      uploaddatetime: item.upload_date,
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
 * Uploads a video file to Supabase storage and records its metadata
 * @param file The video file to upload
 * @param onSuccess Optional callback to execute on successful upload
 * @param onProgress Optional progress callback function for tracking upload status
 * @returns Boolean indicating success or failure
 */
export const uploadVideo = async (
  file: File, 
  onSuccess?: () => void,
  onProgress?: (progress: number) => void
) => {
  if (!file) {
    toaster.create({
      title: 'Please select a video file to upload.',
      type: 'error',
    });
    return false;
  }

  // Validate file type
  if (!file.type.startsWith('video/')) {
    toaster.create({
      title: 'Invalid file type. Please select a video file.',
      type: 'error',
    });
    return false;
  }

  try {
    // Get authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      throw new Error('Authentication required. Please log in again.');
    }
    
    // Generate random name for the file
    const originalName = file.name;
    const randomName = crypto.randomUUID();
    const filePath = `${user.id}/${randomName}`;
    
    // Initialize progress to 0
    if (onProgress) onProgress(0);
    
    // 1. Upload file to storage
    const { error: uploadError } = await supabase.storage
      .from('videos')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
        // Fix the progress tracking
        onUploadProgress({ loaded, total }) {
          if (total && onProgress) {
            const percent = Math.round((loaded / total) * 100);
            onProgress(percent);
          }
        }
      });
      
    if (uploadError) {
      throw new Error(`Failed to upload file: ${uploadError.message}`);
    }
    
    // Set progress to 100% when upload is complete
    if (onProgress) onProgress(100);
    
    // 2. Get the public URL
    const fileUrl = supabase.storage
      .from('videos')
      .getPublicUrl(filePath).data.publicUrl;
    
    // 3. Insert metadata into database
    const { error: insertError } = await supabase
      .from('uploads')
      .insert({
        user_id: user.id,
        original_name: originalName,
        generated_name: randomName,
        file_url: fileUrl,
      });
      
    if (insertError) {
      // If database insert fails, clean up the uploaded file
      await supabase.storage.from('videos').remove([filePath]);
      throw new Error(`Failed to record file metadata: ${insertError.message}`);
    }

    toaster.create({
      title: 'Video uploaded successfully.',
      type: 'success',
    });
    
    if (onSuccess) onSuccess();
    return true;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    toaster.create({
      title: errorMessage,
      type: 'error',
    });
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