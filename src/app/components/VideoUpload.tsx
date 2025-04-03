"use client";

import { ChangeEvent, useRef, useState } from 'react';
import { 
  Input, 
  VStack, 
  Progress,
  Text
} from '@chakra-ui/react';
import { uploadVideo } from '../utils';

interface VideoUploadProps {
  fetchVideos: () => void;
}

const VideoUpload = ({ fetchVideos }: VideoUploadProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsLoading(true);
    
    await uploadVideo(
      file, 
      () => {
        fetchVideos();
        resetForm();
      },
      (progress) => setProgress(progress),
      () => {
        resetForm();
        setIsLoading(false);
      }
    );
    
    setIsLoading(false);
  };

  return (
    <VStack gap={4} maxW={{ base: "100%", sm: "90%", md: "80%", lg: "70%" }} w="full">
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
      <Text color="gray.500" fontSize="sm">
        Current file size limit is: 50MB. We are working on increasing this limit.
      </Text>
    </VStack>
  );
};

export default VideoUpload;