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

  useEffect(() => {
    // Get the current origin when on client side
    setOrigin(window.location.origin);

    const currentUserid = (routerUserid || initialUserid) as string;
    const currentVideoid = (routerVideoid || initialVideoid) as string;

    if (currentUserid && currentVideoid) {
      // Get the Supabase URL for the video
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${currentUserid}/${currentVideoid}`;
      setVideoUrl(url);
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

  // Build the oEmbed URL dynamically
  const oEmbedUrl = `${origin || 'https://embedeon.oasislab.co.uk'}/api/oEmbed?url=${encodeURIComponent(pageUrl)}`;

  // Build thumbnail URL
  const thumbnailUrl = `${origin || 'https://embedeon.oasislab.co.uk'}/api/thumbnail?userid=${params.userid}&videoid=${params.videoid}`;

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

        {/* Add the og:image tag */}
        <meta property="og:image" content={thumbnailUrl} />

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