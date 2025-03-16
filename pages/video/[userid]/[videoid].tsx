import { useRouter } from "next/router";
import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";

interface VideoPageProps {
  initialUserid?: string | null;
  initialVideoid?: string | null;
}

const VideoPage = ({
  initialUserid,
  initialVideoid,
}: VideoPageProps) => {
  const router = useRouter();
  const { userid: routerUserid, videoid: routerVideoid } = router.query;
  const [videoUrl, setVideoUrl] = useState("");
  const [origin, setOrigin] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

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

  useEffect(() => {
    if (videoRef.current) {
      import("player.js").then((playerjs) => {
        if (videoRef.current) {
          const adapter = new playerjs.HTML5Adapter(videoRef.current);
          adapter.ready();
        }

        // Add event listeners after the adapter is ready
        videoRef.current?.addEventListener("play", () => {
          console.log("play");
        });
        videoRef.current?.addEventListener("pause", () => {
          console.log("pause");
        });
        videoRef.current?.addEventListener("ended", () => {
          console.log("ended");
        });
        videoRef.current?.addEventListener("timeupdate", () => {
          console.log("Current time:", videoRef.current?.currentTime);
        });

        videoRef.current?.addEventListener("durationchange", () => {
          console.log("Duration:", videoRef.current?.duration);
        });

        // Mute the video if the method is available
        if (videoRef.current && typeof videoRef.current.muted !== "undefined") {
          videoRef.current.muted = true;
        }
      });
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
      <Script
        src="//cdn.embed.ly/player-0.1.0.min.js"
        strategy="afterInteractive"
      />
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
};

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

export default VideoPage;
