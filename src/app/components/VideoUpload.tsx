import { ChangeEvent } from 'react';
import axios from 'axios';

interface VideoUploadProps {
  setMessage: (message: string) => void;
  fetchVideos: () => void;
}

const VideoUpload = ({ setMessage, fetchVideos }: VideoUploadProps) => {
  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setMessage('Please select a video file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('video', file);

    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`,
        },
      });
      setMessage('Video uploaded successfully.');
      fetchVideos();
    } catch (error: unknown) {
      const errorMessage = error.response?.data?.error || 'An unexpected error occurred';
      setMessage(errorMessage);
    }
  };

  return (
    <div className="upload-form">
      <input type="file" onChange={handleFileChange} />
    </div>
  );
};

export default VideoUpload;