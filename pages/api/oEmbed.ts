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

    // Assuming URL format is /video/[userid]/[videoid]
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
        error: 'Could not extract userid and videoid from URL',
        url: url,
        pathParts: pathParts
      });
    }

    // Get the origin from the request URL
    const origin = urlObj.origin;

    // Extract dimensions
    const maxWidth = parseInt(req.query.maxwidth as string) || 1280;
    const maxHeight = parseInt(req.query.maxheight as string) || 720;

    // Explicitly build the player URL - this is important!
    const playerUrl = `${origin}/video/${userid}/${videoid}`;

    // Log the values before constructing the iframe HTML
    console.log("playerUrl:", playerUrl);
    console.log("maxWidth:", maxWidth);
    console.log("maxHeight:", maxHeight);

    // Build the iframe HTML - this must be properly escaped
    const iframeHtml = `<iframe src="${playerUrl}" width="${maxWidth}" height="${maxHeight}" frameborder="0" allowfullscreen></iframe>`;

    console.log("Generated iframe HTML:", iframeHtml); // Debug log

    // Build the oEmbed response
    const response = {
      version: '1.0',
      type: 'video',
      provider_name: 'Embedeon',
      provider_url: origin,
      title: `Video ${videoid}`,
      html: iframeHtml,
      width: maxWidth,
      height: maxHeight,
      author_name: 'Embedeon',
      thumbnail_url: `${origin}/api/thumbnail?userid=${userid}&videoid=${videoid}`,
      thumbnail_width: 480,
      thumbnail_height: 360
    };

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Set cache control
    res.setHeader('Cache-Control', 'public, max-age=86400');

    if (format === 'xml') {
      // Convert to XML (simplified version)
      res.setHeader('Content-Type', 'text/xml+oembed');
      let xml = '<?xml version="1.0" encoding="utf-8"?><oembed>';
      for (const [key, value] of Object.entries(response)) {
        if (key === 'html') {
          // Special handling for HTML to ensure proper XML escaping
          xml += `<${key}>${escapeXml(value as string)}</${key}>`;
        } else {
          xml += `<${key}>${value}</${key}>`;
        }
      }
      xml += '</oembed>';
      return res.send(xml);
    } else {
      // Critical: Set the correct content type that Embedly expects
      res.setHeader('Content-Type', 'application/json+oembed');

      // Log the final response for debugging
      console.log("Final oEmbed response:", JSON.stringify(response));

      return res.json(response);
    }
  } catch (error) {
    console.error('Error processing oEmbed request:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: (error as Error).message,
      stack: process.env.NODE_ENV === 'development' ? (error as Error).stack : undefined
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