import { useRouter } from "next/router"; // Add this import
import { useEffect, useRef, useState } from "react";
import Head from "next/head";

export default function PlayerPage() {
  const router = useRouter(); // Add this line
  const { userid, videoid } = router.query; // Get parameters from URL
  const [videoUrl, setVideoUrl] = useState(""); // Change to use setter
  const videoRef = useRef<HTMLVideoElement>(null);

  // Add this effect to update videoUrl when parameters change
  useEffect(() => {
    if (userid && videoid && typeof userid === 'string' && typeof videoid === 'string') {
      // Build the video URL using the parameters
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${userid}/${videoid}`;
      setVideoUrl(url);
    }
  }, [userid, videoid]); // Re-run when parameters change

  const sendMessage = (event: string, value?: string | number | boolean | undefined) => {
    if (typeof window === 'undefined') return;
    
    window.parent.postMessage(
      JSON.stringify({
        event: event,
        value: value
      }), 
      '*'
    );
  };

  useEffect(() => {
    const setupPlayerJSAPI = () => {
      // Only run on client
      if (typeof window === 'undefined') return;

      // Listen for messages from the parent page
      window.addEventListener('message', (event) => {
        let data;
        try {
          data = JSON.parse(event.data);
        } catch {
          // Not JSON, ignore
          return;
        }

        if (!data.method || !videoRef.current) return;

        // Handle Player.js methods
        switch (data.method) {
          case 'play':
            videoRef.current.play();
            break;
          case 'pause':
            videoRef.current.pause();
            break;
          case 'getDuration':
            sendMessage('duration', videoRef.current.duration);
            break;
          case 'getCurrentTime':
            sendMessage('currentTime', videoRef.current.currentTime);
            break;
          case 'seekTo':
            if (data.value !== undefined) {
              videoRef.current.currentTime = data.value;
            }
            break;
          case 'mute':
            videoRef.current.muted = true;
            break;
          case 'unmute':
            videoRef.current.muted = false;
            break;
          case 'getVolume':
            sendMessage('volume', videoRef.current.volume);
            break;
          case 'setVolume':
            if (data.value !== undefined) {
              videoRef.current.volume = data.value;
            }
            break;
        }
      });

      // Setup video event listeners to report back to parent
      const video = videoRef.current;
      if (video) {
        video.addEventListener('play', () => sendMessage('play'));
        video.addEventListener('pause', () => sendMessage('pause'));
        video.addEventListener('ended', () => sendMessage('ended'));
        video.addEventListener('timeupdate', () => {
          // Don't send too many events - throttle them
          if (video.currentTime % 1 < 0.1) { // Roughly every second
            sendMessage('timeupdate', video.currentTime);
          }
        });
      }

      // Let parent know we're ready
      sendMessage('ready');
    };

    setupPlayerJSAPI();
  }, []);

  return (
    <>
      <Head>
        <title>Embedeon Player</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div
        style={{
          background: "black",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          width: "100vw",
          margin: 0,
          padding: 0,
          overflow: "hidden"
        }}
      >
        {videoUrl && (
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            autoPlay
            playsInline
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              width: "100%",
              height: "100%"
            }}
            onLoadedMetadata={() => {
              sendMessage('duration', videoRef.current?.duration);
            }}
          />
        )}
      </div>
    </>
  );
}

export async function getServerSideProps() {
  return {
    props: {}
  };
}