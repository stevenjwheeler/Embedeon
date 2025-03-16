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
    
    // Make sure we're using the exact format Player.js expects
    const message: { event: string; value?: string | number | boolean } = { event: event };
    if (value !== undefined) {
      message['value'] = value;
    }
    
    console.log('Sending message to parent:', message);
    window.parent.postMessage(JSON.stringify(message), '*');
  };

  // Add Player.js API support
  useEffect(() => {
    // Only run on client
    if (typeof window === 'undefined') return;
    
    // Add special debugging for ready event
    console.log('Setting up Player.js API');
    
    const setupPlayerJSAPI = () => {
      if (!videoRef.current) return;
      console.log('Video element is ready');

      // Listen for messages from the parent page
      window.addEventListener('message', (event) => {
        let data;
        try {
          data = JSON.parse(event.data);
          console.log('Received message:', data);
        } catch {
          // Not JSON, ignore
          return;
        }

        if (!data.method || !videoRef.current) return;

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
          case 'setCurrentTime': // Support both method names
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
      video.addEventListener('play', () => sendMessage('play'));
      video.addEventListener('pause', () => sendMessage('pause'));
      video.addEventListener('ended', () => sendMessage('ended'));
      video.addEventListener('timeupdate', () => {
        // Don't send too many events - throttle them
        if (video.currentTime % 1 < 0.1) { // Roughly every second
          sendMessage('timeupdate', video.currentTime);
        }
      });
      
      // Make sure to send ready event after a small delay
      // This ensures the parent page has time to
      setTimeout(() => {
        sendMessage('ready');
        playerReadyRef.current = true;
      }, 100);
    };

    // Set up Player.js when video URL is available
    if (videoUrl) {
      setupPlayerJSAPI();
    }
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
            autoPlay
            playsInline
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              width: "100%",
              height: "100%"
            }}
            onLoadedMetadata={() => {
              if (videoRef.current) {
                sendMessage('duration', videoRef.current.duration);
              }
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
