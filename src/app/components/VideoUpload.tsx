"use client";

import { ChangeEvent, useRef, useState } from 'react';
import axios from 'axios';
import { 
  Input, 
  VStack, 
  Progress
} from '@chakra-ui/react';
import { toaster } from "@/components/ui/toaster";

interface VideoUploadProps {
  fetchVideos: () => void;
}

const VideoUpload = ({ fetchVideos }: VideoUploadProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      toaster.create({
        title: 'Please select a video file to upload.',
        type: 'error',
      });
      return;
    }

    // Validate file type
    if (!file.type.startsWith('video/')) {
      toaster.create({
        title: 'Invalid file type. Please select a video file.',
        type: 'error',
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    const formData = new FormData();
    formData.append('video', file);

    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`,
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = progressEvent.total 
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total) 
            : 0;
          setProgress(percentCompleted);
        }
      });
      toaster.create({
        title: 'Video uploaded successfully.',
        type: 'success',
      });
      fetchVideos();
    } catch (error: unknown) {
      const errorMessage = axios.isAxiosError(error) && error.response?.data?.error 
        ? error.response.data.error 
        : 'An unexpected error occurred';
      toaster.create({
        title: errorMessage,
        type: 'error',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setIsLoading(false);
      setProgress(0);
    }
  };

  return (
    <VStack gap={4} width="full">
      <Input 
        ref={fileInputRef}
        type="file" 
        accept="video/*"
        boxShadow={"inner"}
        borderRadius="xl"
        alignContent={"center"}
        onChange={handleFileChange} 
      />
      {isLoading && (
        <Progress.Root value={progress} size="sm" width="full">
          <Progress.Track>
            <Progress.Range />
          </Progress.Track>
          <Progress.Label>Uploading...</Progress.Label>
          <Progress.ValueText> {progress}%</Progress.ValueText>
        </Progress.Root>
      )}
    </VStack>
  );
};

export default VideoUpload;