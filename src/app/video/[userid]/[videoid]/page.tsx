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
  const [brandingVisible, setBrandingVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Fade out branding after delay
  useEffect(() => {
    if (brandingVisible) {
      const timer = setTimeout(() => {
        setBrandingVisible(false);
      }, 5000); // 5 second delay before fade out
      
      return () => clearTimeout(timer);
    }
  }, [brandingVisible]);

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
          setBrandingVisible(true); // Show branding when video is paused
        });
        videoRef.current?.addEventListener("ended", () => {
          console.log("ended");
          setBrandingVisible(true); // Show branding when video ends
        });
        videoRef.current?.addEventListener("seeked", () => {
          console.log("seeked");
          setBrandingVisible(true); // Show branding when user seeks
          // Hide after delay
          setTimeout(() => setBrandingVisible(false), 5000);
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
        <div 
          ref={containerRef}
          style={{ position: "relative", width: "100%", height: "100%" }}
          onMouseMove={() => setBrandingVisible(true)}
          onMouseEnter={() => setBrandingVisible(true)}
        >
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
          <a 
            href="https://embedeon.oasislab.co.uk" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              background: "rgba(0,0,0,0.7)",
              padding: "5px 10px",
              borderRadius: "4px",
              fontSize: "12px",
              color: "white",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              transition: "opacity 0.5s ease, background 0.2s ease",
              cursor: "pointer",
              opacity: brandingVisible ? 1 : 0,
              pointerEvents: brandingVisible ? "auto" : "none"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "rgba(0,0,0,0.9)";
              setBrandingVisible(true);
            }}
            onMouseOut={(e) => e.currentTarget.style.background = "rgba(0,0,0,0.7)"}
          >
            <span style={{ marginRight: "4px" }}>Powered by</span>
            <strong>Embedeon</strong>
          </a>
        </div>
      )}
    </>
  );
}