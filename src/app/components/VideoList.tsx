import axios from 'axios';

interface Video {
  originalname: string;
  internalname: string;
}

interface VideoListProps {
  videos: Video[];
  fetchVideos: () => void;
  setMessage: (message: string) => void;
}

const VideoList = ({ videos, fetchVideos, setMessage }: VideoListProps) => {
  const handleDeleteVideo = async (videoId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`/api/videos/${videoId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.status !== 200) {
        setMessage(`Failed to delete video. Status: ${response.status}`);
        return;
      }

      setMessage('Video deleted successfully.');
      fetchVideos();
    } catch (error: unknown) {
      const errorMessage = error.response?.data?.error || 'An unexpected error occurred';
      setMessage(errorMessage);
    }
  };

  return (
    <div className="videos-list">
      {videos.length === 0 ? (
        <p>No videos uploaded yet.</p>
      ) : (
        videos.map((video) => (
          <div key={video.internalname} className="video-item">
            <p>{video.originalname}</p>
            <div className="video-item-buttons">
              <button className="video-item-button">Copy embed</button>
              <button className="video-item-button-delete" onClick={() => handleDeleteVideo(video.internalname)}>Delete</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default VideoList;