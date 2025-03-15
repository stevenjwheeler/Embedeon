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
        
        {/* oEmbed discovery link - use both formats Embedly might check */}
        <link 
          rel="alternate" 
          type="application/json+oembed" 
          href={oEmbedUrl}
          title="Video Player oEmbed" 
        />
        
        {/* Some services look for this format too */}
        <link 
          rel="alternate" 
          type="text/json+oembed" 
          href={oEmbedUrl}
          title="Video Player oEmbed" 
        />
        
        {/* Open Graph video tags - critical for Embedly */}
        <meta property="og:site_name" content="Embedeon" />
        <meta property="og:title" content="Embedeon Video Player" />
        <meta property="og:description" content="Video hosted on Embedeon" />
        <meta property="og:type" content="video.other" />
        <meta property="og:url" content={pageUrl} />
        {videoUrl && <meta property="og:video" content={videoUrl} />}
        {videoUrl && <meta property="og:video:url" content={videoUrl} />}
        {videoUrl && <meta property="og:video:secure_url" content={videoUrl} />}
        <meta property="og:video:type" content="video/mp4" />
        <meta property="og:video:width" content="1280" />
        <meta property="og:video:height" content="720" />
        
        {/* Twitter Card metadata */}
        <meta name="twitter:card" content="player" />
        <meta name="twitter:title" content="Embedeon Video Player" />
        <meta name="twitter:description" content="Video hosted on Embedeon" />
        {videoUrl && <meta name="twitter:player:stream" content={videoUrl} />}
        <meta name="twitter:player:width" content="1280" />
        <meta name="twitter:player:height" content="720" />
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
          <div style={{ color: 'white', fontSize: '18px' }}>Loading video...</div>
        )}
      </div>
    </>
  );
}