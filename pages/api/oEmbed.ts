import type { NextApiRequest, NextApiResponse } from 'next';
import { fetchVideoMetadata } from '@/app/utils/videos';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { url, referrer } = req.query;
  const format = req.query.format || 'json';

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Missing URL parameter' });
  }

  try {
    let videoid = '';
    let userid = '';

    // Check if the URL is a full URL or just userid/videoid format
    if (url.startsWith('http')) {
      // Handle full URL format (for external services)
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      
      // Make sure we have enough path parts
      if (pathParts.length >= 4) {
        videoid = pathParts[pathParts.length - 1];
        userid = pathParts[pathParts.length - 2];
      }
    } else {
      // Handle simple userid/videoid format
      const parts = url.split('/');
      if (parts.length === 2) {
        userid = parts[0];
        videoid = parts[1];
      }
    }

    // Return error if we couldn't extract the IDs
    if (!userid || !videoid) {
      return res.status(400).json({
        error: 'Could not extract userid and videoid from URL'
      });
    }

    // Fetch video metadata using the utility function
    const videoMetadata = await fetchVideoMetadata(userid, videoid);

    const { width, height } = videoMetadata;

    // Use the video page URL and include the referrer parameter
    const playerUrl = `https://embedeon.oasislab.co.uk/video/${userid}/${videoid}?referrer=${encodeURIComponent(referrer as string)}`;

    // Generate the HTML for the video player
    const videoHtml = `<iframe src="${playerUrl}" width="${width}" height="${height}" frameborder="0" allowfullscreen allow="fullscreen"></iframe>`;

    // Build the oEmbed response with video-specific fields
    const response = {
      version: "1.0",
      type: "video",
      provider_name: "Embedeon",
      provider_url: "https://embedeon.oasislab.co.uk",
      title: "Embedeon Video oEmbed",
      html: videoHtml,
      width,
      height,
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