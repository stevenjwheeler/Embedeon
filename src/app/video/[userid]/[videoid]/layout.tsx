import { Metadata, ResolvingMetadata } from 'next';

// Use the exact types that Next.js expects
type GenerateMetadataProps = {
  params: { userid: string; videoid: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

// Generate dynamic metadata based on the video
export async function generateMetadata(
  props: GenerateMetadataProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { params, searchParams } = props;
  
  try {
    // First, ensure params exists
    if (!params) {
      return {
        title: 'Video Player - Embedeon',
        description: 'Video hosted on Embedeon',
      };
    }

    // In Next.js 13.4+, params may be a promise that needs to be awaited
    const resolvedParams = await Promise.resolve(params);
    const userid = resolvedParams.userid;
    const videoid = resolvedParams.videoid;
    
    if (!userid || !videoid) {
      return {
        title: 'Video Player - Embedeon',
        description: 'Video hosted on Embedeon',
      };
    }

    // Safely access the referrer parameter
    const referrer = searchParams && 
                    typeof searchParams.referrer === 'string' ? 
                    searchParams.referrer : undefined;
    
    // Get parent metadata (this demonstrates using it)
    const parentMetadata = await parent;

    // Build the video and oEmbed URLs
    const videoUrl = `https://embedeon.oasislab.co.uk/video/${userid}/${videoid}${referrer ? `?referrer=${encodeURIComponent(referrer)}` : ''}`;
    const oEmbedUrl = `https://embedeon.oasislab.co.uk/api/oEmbed?url=${encodeURIComponent(`${userid}/${videoid}`)}${referrer ? `&referrer=${encodeURIComponent(referrer)}` : ''}`;
    
    // Use parent metadata for some values, override others
    return {
      // Merge with parent metadata
      ...parentMetadata,
      // Override specific fields
      title: `Video Player - Embedeon`,
      description: 'Video hosted on Embedeon',
      openGraph: {
        // Inherit parent openGraph settings if they exist
        ...(parentMetadata.openGraph || {}),
        // Override specific openGraph fields
        title: `Video Player - Embedeon`,
        description: 'Video hosted on Embedeon',
        url: videoUrl,
        siteName: 'Embedeon',
        images: [
          {
            url: '/logo.png',
            width: 800,
            height: 600,
            alt: 'Embedeon Video',
          },
        ],
        type: 'video.other',
      },
      alternates: {
        types: {
          'application/json+oembed': oEmbedUrl,
          'text/json+oembed': oEmbedUrl,
          'application/xml+oembed': `${oEmbedUrl}&format=xml`,
          'text/xml+oembed': `${oEmbedUrl}&format=xml`,
        },
      },
    };
  } catch (error) {
    console.error('Error generating metadata:', error);
    // Fallback metadata if video info can't be fetched
    return {
      title: 'Video Player - Embedeon',
      description: 'Video hosted on Embedeon',
    };
  }
}

export default function VideoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
      {children}
    </div>
  );
}