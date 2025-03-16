import { useRouter } from 'next/router';
import Head from 'next/head';
import { useEffect, useState } from 'react';

interface VideoPageProps {
  initialUserid?: string | null;
  initialVideoid?: string | null;
}

export default function VideoPage({ initialUserid, initialVideoid }: VideoPageProps) {
  const router = useRouter();
  const { userid: routerUserid, videoid: routerVideoid } = router.query;
  const [videoUrl, setVideoUrl] = useState('');
  const [origin, setOrigin] = useState('');
  const [videoWidth, setVideoWidth] = useState(1280);
  const [videoHeight, setVideoHeight] = useState(720);
  const [videoType, setVideoType] = useState('video/mp4');

  useEffect(() => {
    // Get the current origin when on client side
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }

    const currentUserid = (routerUserid || initialUserid) as string;
    const currentVideoid = (routerVideoid || initialVideoid) as string;

    if (currentUserid && currentVideoid) {
      // Get the Supabase URL for the video
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${currentUserid}/${currentVideoid}`;
      setVideoUrl(url);

      // For now, use hardcoded dimensions. In the future, detect from video metadata
      setVideoWidth(1280);
      setVideoHeight(720);
      setVideoType('video/mp4');
    }
  }, [routerUserid, routerVideoid, initialUserid, initialVideoid]);

  // Extract query params from URL if router.query isn't available yet
  const extractFromPath = () => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      const parts = path.split('/');
      if (parts.length >= 4) {
        return {
          userid: parts[2],
          videoid: parts[3]
        };
      }
    }
    return { userid: null, videoid: null };
  };

  // Use router query, initial props, or extract from path
  const currentUserid = routerUserid || initialUserid;
  const currentVideoid = routerVideoid || initialVideoid;
  const params = (!currentUserid || !currentVideoid) ? extractFromPath() : { userid: currentUserid, videoid: currentVideoid };

  // Get the full page URL
  const pageUrl = typeof window !== 'undefined'
    ? window.location.href
    : `${origin || 'https://embedeon.oasislab.co.uk'}/video/${params.userid}/${params.videoid}`;

  // Build the oEmbed URLs dynamically
  const oEmbedUrl = `${origin || 'https://embedeon.oasislab.co.uk'}/api/oEmbed?url=${encodeURIComponent(pageUrl)}`;
  
  // More specific player URL for metadata
  const playerUrl = `${origin || 'https://embedeon.oasislab.co.uk'}/video/${params.userid}/${params.videoid}`;
  
  // Get a more descriptive title
  const videoTitle = `Embedeon Video Player`;

  // Create JSON-LD schema for VideoObject
  const videoSchemaData = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "name": videoTitle,
    "description": "Video hosted on Embedeon",
    "thumbnailUrl": `${origin || 'https://embedeon.oasislab.co.uk'}/api/thumbnail/${params.userid}/${params.videoid}`,
    "uploadDate": new Date().toISOString(),
    "contentUrl": videoUrl,
    "embedUrl": playerUrl,
    "width": videoWidth,
    "height": videoHeight,
    "duration": "PT0M30S", // Placeholder duration, adjust if known
    "publisher": {
      "@type": "Organization",
      "name": "Embedeon",
      "logo": {
        "@type": "ImageObject",
        "url": `${origin || 'https://embedeon.oasislab.co.uk'}/logo.png`
      }
    }
  };

  return (
    <>
      <Head>
        <title>{videoTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Video hosted on Embedeon" />

        {/* JSON-LD Schema for VideoObject */}
        <script 
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchemaData) }}
        />
        
        {/* CRITICAL: Explicit meta tags to fix Embedly provider name issue */}
        <meta name="generator" content="Embedeon" />
        <meta name="application-name" content="Embedeon" />
        <meta name="provider" content="Embedeon" />
        <meta name="service-name" content="Embedeon" />
        <meta name="embedlyProvider" content="Embedeon" /> 
        <meta name="embedly:provider" content="Embedeon" />
        <meta name="embedly:provider-name" content="Embedeon" />

        {/* MOST CRITICAL: Add explicit type flag for Embedly */}
        <meta name="medium" content="video" />
        <meta name="embedly:type" content="video" />

        {/* CRITICAL: Add video_src meta tag for Embedly */}
        {videoUrl && <meta name="video_src" content={videoUrl} />}
        {videoUrl && <meta property="og:video:src" content={videoUrl} />}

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
          type="text/xml+oembed"
          href={`${oEmbedUrl}&format=xml`}
          title="Embedeon Player oEmbed"
        />

        {/* Open Graph standard tags */}
        <meta property="og:site_name" content="Embedeon" />
        <meta property="og:title" content={videoTitle} />
        <meta property="og:description" content="Video hosted on Embedeon" />
        <meta property="og:url" content={pageUrl} />
        
        {/* CRITICAL: Set og:type to video explicitly */}
        <meta property="og:type" content="video.other" />
        
        {/* Video-specific Open Graph tags */}
        {videoUrl && <meta property="og:video" content={videoUrl} />}
        {videoUrl && <meta property="og:video:url" content={videoUrl} />}
        {videoUrl && <meta property="og:video:secure_url" content={videoUrl} />}
        <meta property="og:video:type" content={videoType} />
        <meta property="og:video:width" content={videoWidth.toString()} />
        <meta property="og:video:height" content={videoHeight.toString()} />
        
        {/* Additional OG properties for the player */}
        <meta property="og:video:player" content={playerUrl} />

        {/* Twitter Card tags */}
        <meta name="twitter:card" content="player" />
        <meta name="twitter:site" content="Embedeon" />
        <meta name="twitter:title" content={videoTitle} />
        <meta name="twitter:description" content="Video hosted on Embedeon" />
        <meta name="twitter:player" content={playerUrl} />
        <meta name="twitter:player:width" content={videoWidth.toString()} />
        <meta name="twitter:player:height" content={videoHeight.toString()} />
        {videoUrl && <meta name="twitter:player:stream" content={videoUrl} />}
        <meta name="twitter:player:stream:content_type" content={videoType} />
      </Head>
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'black'
      }}>
        {videoUrl ? (
          <video
            controls
            autoPlay
            playsInline
            style={{ maxWidth: '100%', maxHeight: '100vh' }}
            src={videoUrl}
            data-embedly="true" // Add this attribute to help Embedly understand it's a video
            data-content-type="video/mp4" // Explicit content type declaration
            data-medium="video" // Another hint that this is a video
            itemScope
            itemType="https://schema.org/VideoObject"
          >
            <meta itemProp="contentUrl" content={videoUrl} />
            <meta itemProp="name" content={videoTitle} />
          </video>
        ) : (
          <div style={{ color: 'white', fontSize: '18px' }}>Loading video...</div>
        )}
      </div>
    </>
  );
}

// Add getServerSideProps to handle server-side rendering with query params
import { GetServerSidePropsContext } from 'next';

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const { userid, videoid } = context.params || { userid: null, videoid: null };

  return {
    props: {
      initialUserid: userid || null,
      initialVideoid: videoid || null
    }
  };
}