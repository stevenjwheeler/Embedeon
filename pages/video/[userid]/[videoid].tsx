import { useRouter } from 'next/router';
import Head from 'next/head';
import { useEffect, useState } from 'react';

export default function VideoPage() {
  const router = useRouter();
  const { userid, videoid } = router.query;
  const [videoUrl, setVideoUrl] = useState('');
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    // Get the current origin when on client side
    setOrigin(window.location.origin);
    
    if (userid && videoid) {
      // Get the Supabase URL for the video
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${userid}/${videoid}`;
      setVideoUrl(url);
    }
  }, [userid, videoid]);

  // Get the full page URL
  const pageUrl = typeof window !== 'undefined' 
    ? window.location.href 
    : `${origin || 'https://embedeon.oasislab.co.uk'}/video/${userid}/${videoid}`;

  // Build the oEmbed URL dynamically
  const oEmbedUrl = `${origin || 'https://embedeon.oasislab.co.uk'}/api/oEmbed?url=${encodeURIComponent(pageUrl)}`;

  return (
    <>
      <Head>
        <title>Video Player - Embedeon</title>
        
        {/* Basic metadata */}
        <meta name="description" content="Video hosted on Embedeon" />
        
        {/* oEmbed discovery link */}
        <link 
          rel="alternate" 
          type="application/json+oembed" 
          href={oEmbedUrl} 
          title="Video Player oEmbed" 
        />
        
        {/* Open Graph metadata for better embedding */}
        <meta property="og:site_name" content="Embedeon" />
        <meta property="og:title" content="Video Player" />
        <meta property="og:description" content="Watch this video on Embedeon" />
        <meta property="og:type" content="video.other" />
        <meta property="og:url" content={pageUrl} />
        {videoUrl && <meta property="og:video" content={videoUrl} />}
        {videoUrl && <meta property="og:video:url" content={videoUrl} />}
        <meta property="og:video:type" content="video/mp4" />
        <meta property="og:video:width" content="1280" />
        <meta property="og:video:height" content="720" />
        <meta property="og:image" content={`${origin || 'https://embedeon.oasislab.co.uk'}/api/thumbnail?userid=${userid}&videoid=${videoid}`} />
        
        {/* Twitter Card metadata */}
        <meta name="twitter:card" content="player" />
        <meta name="twitter:title" content="Video Player - Embedeon" />
        <meta name="twitter:description" content="Watch this video on Embedeon" />
        {videoUrl && <meta name="twitter:player:stream" content={videoUrl} />}
        <meta name="twitter:player:width" content="1280" />
        <meta name="twitter:player:height" content="720" />
        
        {/* Schema.org VideoObject markup */}
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@type": "VideoObject",
            "name": "Video",
            "description": "Video hosted on Embedeon",
            "uploadDate": "${new Date().toISOString()}",
            "contentUrl": "${videoUrl}"
          }
        `}</script>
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
          />
        ) : (
          <div>Loading...</div>
        )}
      </div>
    </>
  );
}