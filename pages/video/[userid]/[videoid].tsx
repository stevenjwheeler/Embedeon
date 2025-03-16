import { useRouter } from "next/router";
import Head from "next/head";
import { useEffect, useRef, useState } from "react";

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
  const [origin, setOrigin] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerReadyRef = useRef(false);
  const listenerAddedRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }

    const currentUserid = (routerUserid || initialUserid) as string;
    const currentVideoid = (routerVideoid || initialVideoid) as string;

    if (currentUserid && currentVideoid) {
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${currentUserid}/${currentVideoid}`;
      setVideoUrl(url);
    }
  }, [routerUserid, routerVideoid, initialUserid, initialVideoid]);

  const sendMessage = (event: string, value?: string | number | boolean | undefined) => {
    if (typeof window === 'undefined') return;
    
    // CRITICAL FORMAT FIX: Player.js expects {name: event} not {event: event}
    interface Message {
      name: string;
      value?: string | number | boolean;
    }

    const message: Message = { name: event };
    if (value !== undefined) {
      message.value = value;
    }
    
    console.log('Sending message to parent:', message);
    window.parent.postMessage(message, '*');
  };

  // Setup message listener only once
  useEffect(() => {
    // Skip if already set up or not in browser
    if (listenerAddedRef.current || typeof window === 'undefined') return;
    
    console.log('Setting up Player.js message listener');
    
    // Listen for messages from the parent page
    const messageHandler = (event: MessageEvent) => {
      let data = event.data;
      
      // Handle both raw objects and JSON strings (for compatibility)
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch {
          // Not valid JSON, ignore
          return;
        }
      }
      
      console.log('Received message:', data);
      
      // Check for method in both formats
      const method = data.method || data.value;
      if (!method || !videoRef.current) return;

      // Handle Player.js methods
      console.log('Processing Player.js method:', method);
      switch (method) {
        case 'play':
          videoRef.current.play().catch(e => console.error('Play failed:', e));
          break;
        case 'pause':
          videoRef.current.pause();
          break;
        case 'getPaused':
          sendMessage('paused', videoRef.current.paused);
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
        case 'getMuted':
          sendMessage('muted', videoRef.current.muted);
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
    
    window.addEventListener('message', messageHandler);
    listenerAddedRef.current = true;
    
    // Clean up
    return () => {
      window.removeEventListener('message', messageHandler);
      listenerAddedRef.current = false;
    };
  }, []);

  // Set up video event listeners when video is available
  useEffect(() => {
    if (!videoRef.current || !videoUrl) return;
    
    console.log('Setting up video event listeners');
    
    const video = videoRef.current;
    
    // Setup video event listeners
    const playHandler = () => sendMessage('play');
    const pauseHandler = () => sendMessage('pause');
    const endedHandler = () => sendMessage('ended');
    const timeupdateHandler = () => {
      // Throttle timeupdate events to reduce overhead
      if (video.currentTime % 1 < 0.1) { // About every second
        sendMessage('timeupdate', video.currentTime);
      }
    };
    const loadedMetadataHandler = () => {
      // Send duration when metadata is loaded
      sendMessage('duration', video.duration);
      
      // Send ready event when video is ready to play
      if (!playerReadyRef.current) {
        console.log('Sending ready event');
        sendMessage('ready');
        playerReadyRef.current = true;
      }
    };
    
    video.addEventListener('play', playHandler);
    video.addEventListener('pause', pauseHandler);
    video.addEventListener('ended', endedHandler);
    video.addEventListener('timeupdate', timeupdateHandler);
    video.addEventListener('loadedmetadata', loadedMetadataHandler);
    
    // If metadata is already loaded, send ready now
    if (video.readyState >= 1 && !playerReadyRef.current) {
      loadedMetadataHandler();
    }
    
    // Failsafe: send ready after a timeout if not sent yet
    const readyTimeout = setTimeout(() => {
      if (!playerReadyRef.current) {
        console.log('Sending delayed ready event (failsafe)');
        sendMessage('ready');
        playerReadyRef.current = true;
      }
    }, 500);
    
    return () => {
      // Clean up all event listeners
      video.removeEventListener('play', playHandler);
      video.removeEventListener('pause', pauseHandler);
      video.removeEventListener('ended', endedHandler);
      video.removeEventListener('timeupdate', timeupdateHandler);
      video.removeEventListener('loadedmetadata', loadedMetadataHandler);
      clearTimeout(readyTimeout);
    };
  }, [videoUrl]);

  const extractFromPath = () => {
    if (typeof window !== "undefined") {
      const path = window.location.pathname;
      const parts = path.split("/");
      if (parts.length >= 4) {
        return {
          userid: parts[2],
          videoid: parts[3],
        };
      }
    }
    return { userid: null, videoid: null };
  };

  const currentUserid = routerUserid || initialUserid;
  const currentVideoid = routerVideoid || initialVideoid;
  const params =
    !currentUserid || !currentVideoid
      ? extractFromPath()
      : { userid: currentUserid, videoid: currentVideoid };

  // Get the full page URL
  const videoInfo = `${params.userid}/${params.videoid}`;

  // Build the oEmbed URL dynamically
  const oEmbedUrl = `${origin}/api/oEmbed?url=${encodeURIComponent(videoInfo)}`;

  const videoTitle = `Embedeon Video`;

  return (
    <>
      <Head>
        <title>{videoTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Video hosted on Embedeon" />

        <meta name="provider" content="Embedeon" />
        <meta name="provider_url" content="https://embedeon.oasislab.co.uk" />
        <meta name="title" content={videoTitle} />
        <meta name="type" content="video" />

        {/* Standard oEmbed discovery link - Make this the FIRST link tag for highest priority */}
        <link
          rel="alternate"
          type="application/json+oembed"
          href={oEmbedUrl}
          title="Embedeon Player oEmbed"
        />

        {/* Other formats can come after */}
        <link
          rel="alternate"
          type="text/json+oembed"
          href={oEmbedUrl}
          title="Embedeon Player oEmbed"
        />
        <link
          rel="alternate"
          type="application/xml+oembed"
          href={`${oEmbedUrl}&format=xml`}
          title="Embedeon Player oEmbed"
        />
        <link
          rel="alternate"
          type="text/xml+oembed"
          href={`${oEmbedUrl}&format=xml`}
          title="Embedeon Player oEmbed"
        />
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

// Add getServerSideProps to handle server-side rendering with query params
import { GetServerSidePropsContext } from "next";

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const { userid, videoid } = context.params || { userid: null, videoid: null };

  return {
    props: {
      initialUserid: userid || null,
      initialVideoid: videoid || null,
    },
  };
}
