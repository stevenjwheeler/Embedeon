import axios from 'axios';
import { toaster } from "@/components/ui/toaster";

interface Video {
    originalname: string;
    internalname: string;
}

export const fetchVideos = async (token: string, setVideos: (videos: Video[]) => void) => {
  try {
    const response = await axios.get('/api/videos', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    setVideos(Array.isArray(response.data) ? response.data : []);
  } catch (error: unknown) {
    const errorMessage = axios.isAxiosError(error) && error.response?.data?.error 
        ? error.response.data.error 
        : 'An unexpected error occurred';

    toaster.create({
      title: errorMessage,
      type: 'error',
    });
  }
};

export const handleLogout = () => {
  localStorage.removeItem('token');
  toaster.create({
    title: 'Logged out successfully',
    type: 'success',
  });
  window.location.reload();
};