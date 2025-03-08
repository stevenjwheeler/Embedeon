import axios from 'axios';

interface Video {
    originalname: string;
    internalname: string;
}

export const fetchVideos = async (token: string, setVideos: (videos: Video[]) => void, setMessage: (message: string) => void) => {
  try {
    const response = await axios.get('/api/videos', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    setVideos(Array.isArray(response.data) ? response.data : []);
  } catch (error: unknown) {
    const errorMessage = error.response?.data?.error || 'An unexpected error occurred';
    setMessage(errorMessage);
  }
};

export const handleLogout = () => {
  localStorage.removeItem('token');
  window.location.reload();
};