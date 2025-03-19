'use client';

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import MetadataUpdater from "./metadataUpdater";

export default function VideoPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const userid = params.userid as string;
  const videoid = params.videoid as string;
  const referrer = searchParams.get('referrer');

  const [videoUrl, setVideoUrl] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [metadata, setMetadata] = useState({
    title: 'Video Player - Embedeon',
    description: 'Video hosted on Embedeon',
    oEmbedUrl: '',
  });

  useEffect(() => {
    if (userid && videoid) {
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${userid}/${videoid}`;
      setVideoUrl(url);

      const origin = window.location.origin;
      // Build the oEmbed URL
      const oEmbedUrl = `${origin}/api/oEmbed?url=${encodeURIComponent(`${userid}/${videoid}`)}${referrer ? `&referrer=${encodeURIComponent(referrer)}` : ''}`;

      setMetadata({
        title: `Video Player - Embedeon`,
        description: 'Video hosted on Embedeon',
        oEmbedUrl: oEmbedUrl,
      });
    }
  }, [userid, videoid, referrer]);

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
        videoRef.current?.addEventListener("seeked", () => {
          console.log("seeked");
        });
        videoRef.current?.addEventListener("volumechange", () => {
          console.log("volumechange");
        });
        videoRef.current?.addEventListener("timeupdate", () => {
          console.log("Current time:", videoRef.current?.currentTime);
        });
        videoRef.current?.addEventListener("durationchange", () => {
          console.log("Duration:", videoRef.current?.duration);
        });
      });
    }
  }, [videoUrl, referrer]);

  return (
    <>
      <MetadataUpdater
        title={metadata.title}
        description={metadata.description}
        videoUrl={videoUrl}
        oEmbedUrl={metadata.oEmbedUrl}
      />
      <Script
        src="//cdn.embed.ly/player-0.1.0.min.js"
        strategy="afterInteractive"
      />
      {videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          playsInline
          data-referrer={referrer || ""}
          style={{
            maxWidth: "100%",
            maxHeight: "100%",
            width: "100%",
            height: "100%"
          }}
        />
      )}
    </>
  );
}