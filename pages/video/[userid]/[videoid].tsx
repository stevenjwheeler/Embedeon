import { useRouter } from 'next/router';
import Head from 'next/head';
import { useEffect, useState } from 'react';

export default function VideoPage() {
  const router = useRouter();
  const { userid, videoid } = router.query;
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    if (userid && videoid) {
      // Get the Supabase URL for the video
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${userid}/${videoid}`;
      setVideoUrl(url);
    }
  }, [userid, videoid]);

  // Get the full page URL
  const pageUrl = typeof window !== 'undefined' 
    ? window.location.href 
    : `https://embedeon.oasislab.co.uk/video/${userid}/${videoid}`;

  return (
    <>
      <Head>
        <title>Video</title>
        {/* This is the discovery link for oEmbed */}
        <link 
          rel="alternate" 
          type="application/json+oembed" 
          href={`https://embedeon.oasislab.co.uk/api/oEmbed?url=${encodeURIComponent(pageUrl)}`} 
          title="Video Player oEmbed" 
        />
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