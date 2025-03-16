import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { url } = req.query;
  const format = req.query.format || 'json';

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Missing URL parameter' });
  }

  try {
    // Extract userid and videoid from the URL
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    let videoid = '';
    let userid = '';

    // Make sure we have enough path parts
    if (pathParts.length >= 4) {
      videoid = pathParts[pathParts.length - 1];
      userid = pathParts[pathParts.length - 2];
    }

    // Return error if we couldn't extract the IDs
    if (!userid || !videoid) {
      return res.status(400).json({
        error: 'Could not extract userid and videoid from URL'
      });
    }

    // Get the origin from the request URL
    const origin = urlObj.origin;

    // Get the actual video URL
    const videoUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://example.com'}/storage/v1/object/public/videos/${userid}/${videoid}`;
    
    // Create direct HTML5 video embed instead of iframe
    // TODO: Make this dynamic based on video metadata
    const videoHtml = `<video width="1920" height="1080" controls>
      <source src="${videoUrl}" type="video/mp4">
      Your browser does not support the video tag.
    </video>`;

    // Build the oEmbed response with video-specific fields
    const response = {
      version: "1.0",
      type: "video",
      provider_name: "Embedeon",
      provider_url: origin,
      title: "Embedeon Video Player",
      author_name: "Embedeon",
      author_url: origin,
      is_plus: "1",
      html: videoHtml,
      width: 1920,
      height: 1080,
      media_type: "video/mp4",
      cache_age: 86400
    };

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Set cache control - no caching during debugging
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');

    if (format === 'xml') {
      // Convert to XML
      res.setHeader('Content-Type', 'text/xml+oembed');
      let xml = '<?xml version="1.0" encoding="utf-8"?><oembed>';
      for (const [key, value] of Object.entries(response)) {
        if (key === 'html') {
          xml += `<${key}>${escapeXml(value as string)}</${key}>`;
        } else if (value !== null && value !== undefined) {
          xml += `<${key}>${value}</${key}>`;
        }
      }
      xml += '</oembed>';
      return res.send(xml);
    } else {
      res.setHeader('Content-Type', 'application/json+oembed');
      console.log("oEmbed response:", JSON.stringify(response));
      return res.json(response);
    }
  } catch (error) {
    console.error('Error processing oEmbed request:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: (error as Error).message
    });
  }
}

// Helper function for XML escaping
function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}