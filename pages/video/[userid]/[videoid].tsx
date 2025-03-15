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
    setOrigin(window.location.origin);

    const currentUserid = (routerUserid || initialUserid) as string;
    const currentVideoid = (routerVideoid || initialVideoid) as string;

    if (currentUserid && currentVideoid) {
      // Get the Supabase URL for the video
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${currentUserid}/${currentVideoid}`;
      setVideoUrl(url);

      // You might need to fetch video metadata to get actual dimensions
      // For simplicity, we'll assume a default 1280x720, but in a real
      // application, you'd want to fetch this from your video service.
      setVideoWidth(1280);
      setVideoHeight(720);

      // Similarly, fetch the video type. Default to 'video/mp4'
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

  // Build the oEmbed URL dynamically
  const oEmbedUrl = `${origin || 'https://embedeon.oasislab.co.uk'}/api/oEmbed?url=${encodeURIComponent(pageUrl)}`;

  return (
    <>
      <Head>
        <title>Video Player - Embedeon</title>

        {/* oEmbed discovery link */}
        <link
          rel="alternate"
          type="application/json+oembed"
          href={oEmbedUrl}
          title="Video Player oEmbed"
        />
        <link
          rel="alternate"
          type="text/xml+oembed"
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
        <meta property="og:video:type" content={videoType} />
        <meta property="og:video:width" content={videoWidth.toString()} />
        <meta property="og:video:height" content={videoHeight.toString()} />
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