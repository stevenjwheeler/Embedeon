import { useRouter } from "next/router";
import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import { GetServerSidePropsContext } from "next";

interface VideoPageProps {
  initialUserid?: string | null;
  initialVideoid?: string | null;
}

export default function VideoPage({
  initialUserid,
  initialVideoid,
}: VideoPageProps) {
  const router = useRouter();
  const { userid: routerUserid, videoid: routerVideoid } = router.query;
  const [videoUrl, setVideoUrl] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerReadyRef = useRef(false);
  const listenerAddedRef = useRef(false);

  useEffect(() => {
    const currentUserid = (routerUserid || initialUserid) as string;
    const currentVideoid = (routerVideoid || initialVideoid) as string;

    if (currentUserid && currentVideoid) {
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${currentUserid}/${currentVideoid}`;
      setVideoUrl(url);
    }
  }, [routerUserid, routerVideoid, initialUserid, initialVideoid]);

  // IMPORTANT: According to Player.js spec, messages must be sent as objects, not JSON strings
  const sendMessage = (event: string, value?: unknown) => {
    if (typeof window === 'undefined') return;
    
    const message: { event: string; value?: unknown } = { event };
    if (value !== undefined) {
      message.value = value;
    }
    
    console.log('Sending message to parent:', message);
    
    // Send as object, not as JSON string
    window.parent.postMessage(message, '*');
  };

  // Add Player.js API support
  useEffect(() => {
    // Only run once to avoid duplicate listeners
    if (listenerAddedRef.current) return;

    // Listen for messages from the parent page
    const handleMessage = (event: MessageEvent) => {
      let data = event.data;
      
      // If data is a string, try to parse it
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch {
          // Not valid JSON, ignore
          return;
        }
      }

      console.log('Received message:', data);

      if (!data.method || !videoRef.current) {
        return;
      }

      // Handle Player.js methods
      console.log('Processing Player.js method:', data.method);
      switch (data.method) {
        case 'play':
          videoRef.current.play().catch(e => console.error('Play failed:', e));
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
        case 'setCurrentTime': 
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
    };

    window.addEventListener('message', handleMessage);
    listenerAddedRef.current = true;

    // Cleanup
    return () => {
      window.removeEventListener('message', handleMessage);
      listenerAddedRef.current = false;
    };
  }, []);

  // Set up video event listeners and send ready when video is available
  useEffect(() => {
    if (!videoRef.current || !videoUrl) return;

    const video = videoRef.current;
    
    // Set up event listeners on video element
    const playHandler = () => sendMessage('play');
    const pauseHandler = () => sendMessage('pause');
    const endedHandler = () => sendMessage('ended');
    const timeupdateHandler = () => {
      // Throttle timeupdate events
      if (video.currentTime % 1 < 0.1) {
        sendMessage('timeupdate', video.currentTime);
      }
    };
    
    // Add all event listeners
    video.addEventListener('play', playHandler);
    video.addEventListener('pause', pauseHandler);
    video.addEventListener('ended', endedHandler);
    video.addEventListener('timeupdate', timeupdateHandler);

    // Send ready event when metadata is loaded
    const metadataHandler = () => {
      console.log('Video metadata loaded, duration:', video.duration);
      
      // First send duration
      sendMessage('duration', video.duration);
      
      // Then send ready event
      if (!playerReadyRef.current) {
        console.log('Sending ready event');
        sendMessage('ready');
        playerReadyRef.current = true;
      }
    };
    
    // Make sure we listen for metadata loaded
    video.addEventListener('loadedmetadata', metadataHandler);
    
    // If metadata is already loaded, trigger handler immediately
    if (video.readyState >= 1) {
      metadataHandler();
    }

    // Also send ready after a delay if it hasn't been sent yet
    const readyTimeout = setTimeout(() => {
      if (!playerReadyRef.current && video.readyState >= 1) {
        console.log('Sending delayed ready event');
        sendMessage('ready');
        playerReadyRef.current = true;
      }
    }, 300);

    // Clean up event listeners
    return () => {
      video.removeEventListener('play', playHandler);
      video.removeEventListener('pause', pauseHandler);
      video.removeEventListener('ended', endedHandler);
      video.removeEventListener('timeupdate', timeupdateHandler);
      video.removeEventListener('loadedmetadata', metadataHandler);
      clearTimeout(readyTimeout);
    };
  }, [videoUrl]);

  // Rest of your component remains the same...
  
  return (
    <>
      <Head>
        <title>Embedeon Video</title>
        {/* Your head content */}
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
          />
        )}
      </div>
    </>
  );
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const { userid, videoid } = context.params || { userid: null, videoid: null };

  return {
    props: {
      initialUserid: userid || null,
      initialVideoid: videoid || null,
    },
  };
}
