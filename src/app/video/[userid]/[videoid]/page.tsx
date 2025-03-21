'use client';

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import MetadataUpdater from "./metadataUpdater";

// Define the NetworkInformation interface
interface NetworkInformation extends EventTarget {
  readonly effectiveType: 'slow-2g' | '2g' | '3g' | '4g';
  readonly downlink: number;
  readonly downlinkMax?: number;
  readonly rtt: number;
  readonly saveData: boolean;
  readonly type: 'bluetooth' | 'cellular' | 'ethernet' | 'none' | 'wifi' | 'wimax' | 'other' | 'unknown';
  onchange: EventListener;
}

// Define a partial Navigator interface with connection properties
interface NavigatorNetworkInformation extends Navigator {
  connection?: NetworkInformation;
  mozConnection?: NetworkInformation;
  webkitConnection?: NetworkInformation;
}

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
  const [isVisible, setIsVisible] = useState(false);
  const [networkSavingMode, setNetworkSavingMode] = useState(false);
  
  // Fade out branding after delay
  useEffect(() => {
    if (brandingVisible) {
      const timer = setTimeout(() => {
        setBrandingVisible(false);
      }, 5000); // 5 second delay before fade out
      
      return () => clearTimeout(timer);
    }
  }, [brandingVisible]);

  // Detect network conditions
  useEffect(() => {
    // Cast navigator to our extended interface
    const nav = navigator as NavigatorNetworkInformation;
    const connection = nav.connection || nav.mozConnection || nav.webkitConnection;
    
    if (connection) {
      // Check if user is on a metered connection or has data saver enabled
      const isSavingData = connection.saveData || 
                      connection.effectiveType === 'slow-2g' || 
                      connection.effectiveType === '2g';
      
      setNetworkSavingMode(isSavingData);
      
      const updateConnectionStatus = () => {
        setNetworkSavingMode(
          connection.saveData || 
          connection.effectiveType === 'slow-2g' || 
          connection.effectiveType === '2g'
        );
      };
      
      connection.addEventListener('change', updateConnectionStatus);
      return () => connection.removeEventListener('change', updateConnectionStatus);
    }
  }, []);

  // Check if video player is visible in viewport
  useEffect(() => {
    if (!containerRef.current) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 } // When 10% of the video is visible
    );

    const currentContainer = containerRef.current;
    if (currentContainer) {
      observer.observe(currentContainer);
    }
    
    return () => {
      if (currentContainer) {
        observer.unobserve(currentContainer);
      }
    };
  }, []);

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

  // Smart preloading
  useEffect(() => {
    if (videoRef.current && videoUrl) {
      // Set appropriate preload strategy based on network and visibility
      if (networkSavingMode) {
        // In data saving mode, only load metadata
        videoRef.current.preload = 'metadata';
      } else if (isVisible) {
        // If video is visible and not in saving mode, preload more
        videoRef.current.preload = 'auto';
      } else {
        // If video is not visible, just load metadata
        videoRef.current.preload = 'metadata';
      }
      
      // Start loading when visibility changes
      if (isVisible && videoRef.current.preload === 'metadata') {
        // Just load() to start metadata fetch without auto-downloading the full video
        videoRef.current.load();
      }
    }
  }, [videoUrl, isVisible, networkSavingMode]);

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
          // When user plays video, make sure we're using auto preload
          if (videoRef.current) {
            videoRef.current.preload = 'auto';
          }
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
        
        // Using a throttled approach for timeupdate to avoid too many console logs
        let lastTimeUpdate = 0;
        videoRef.current?.addEventListener("timeupdate", () => {
          const now = Date.now();
          if (now - lastTimeUpdate > 1000) { // Only log once per second
            console.log("Current time:", videoRef.current?.currentTime);
            lastTimeUpdate = now;
          }
        });
        
        videoRef.current?.addEventListener("durationchange", () => {
          console.log("Duration:", videoRef.current?.duration);
        });
        
        // Add loading event listeners
        videoRef.current?.addEventListener("loadstart", () => {
          console.log("Video loading started");
        });
        
        videoRef.current?.addEventListener("waiting", () => {
          console.log("Video is waiting for data");
        });
        
        videoRef.current?.addEventListener("canplay", () => {
          console.log("Video can start playing");
        });
        
        videoRef.current?.addEventListener("canplaythrough", () => {
          console.log("Video can play through without buffering");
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
          style={{ position: "relative", width: "100%", height: "100vh" }}
          onMouseMove={() => setBrandingVisible(true)}
          onMouseEnter={() => setBrandingVisible(true)}
        >
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            playsInline
            preload="metadata"
            data-referrer={referrer || ""}
            onLoadedMetadata={() => console.log("Metadata loaded successfully")}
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
          
          {/* Data Saver Mode badge with matching style and fade behavior */}
        {networkSavingMode && (
          <div
            style={{
              position: "absolute",
              top: "10px",
              left: "10px",
              background: "rgba(0,0,0,0.7)",
              padding: "5px 10px",
              borderRadius: "4px",
              fontSize: "12px",
              color: "white",
              display: "flex",
              alignItems: "center",
              transition: "opacity 0.5s ease",
              opacity: brandingVisible ? 1 : 0,
            }}
            onMouseOver={() => setBrandingVisible(true)}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="14" 
              height="14" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              style={{ marginRight: "5px" }}
            >
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
            </svg>
            <span>Data Saver Mode</span>
          </div>
        )}
        </div>
      )}
    </>
  );
}