import { NextRequest, NextResponse } from 'next/server';
import { fetchVideoMetadata } from '@/app/utils/videos';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get('url');
  const referrer = searchParams.get('referrer');
  const format = searchParams.get('format') || 'json';

  if (!url) {
    return NextResponse.json({ error: 'Missing URL parameter' }, { status: 400 });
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
      return NextResponse.json({
        error: 'Could not extract userid and videoid from URL'
      }, { status: 400 });
    }

    // Fetch video metadata using the utility function
    const videoMetadata = await fetchVideoMetadata(userid, videoid);

    const { width, height } = videoMetadata;

    let origin = 'https://embedeon.oasislab.co.uk';
    if (request.headers.get('host')) {
      origin = `https://${request.headers.get('host')}`;
    }
    // Use the video page URL and include the referrer parameter
    const playerUrl = `${origin}/video/${userid}/${videoid}${referrer ? `?referrer=${encodeURIComponent(referrer)}` : ''}`;

    // Generate the HTML for the video player
    const videoHtml = `<iframe src="${playerUrl}" width="${width}" height="${height}" frameborder="0" allowfullscreen allow="fullscreen"></iframe>`;

    // Build the oEmbed response with video-specific fields
    const response = {
      version: "1.0",
      type: "video",
      provider_name: "Embedeon",
      provider_url: origin,
      title: "Embedeon Video oEmbed",
      html: videoHtml,
      width,
      height,
    };

    if (format === 'xml') {
      // Convert to XML
      let xml = '<?xml version="1.0" encoding="utf-8"?><oembed>';
      for (const [key, value] of Object.entries(response)) {
        if (key === 'html') {
          xml += `<${key}>${escapeXml(value as string)}</${key}>`;
        } else if (value !== null && value !== undefined) {
          xml += `<${key}>${value}</${key}>`;
        }
      }
      xml += '</oembed>';
      
      return new NextResponse(xml, { 
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Cache-Control': 'no-cache, must-revalidate',
          'Pragma': 'no-cache',
          'Content-Type': 'text/xml; charset=utf-8'
        } 
      });
    } else {
      // For JSON response, use explicit headers
      const jsonResponse = JSON.stringify(response);
      return new NextResponse(jsonResponse, { 
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Cache-Control': 'no-cache, must-revalidate',
          'Pragma': 'no-cache',
          'Content-Type': 'application/json; charset=utf-8'
        } 
      });
    }
  } catch (error) {
    console.error('Error processing oEmbed request:', error);
    return NextResponse.json({
      error: 'Internal server error',
      message: (error as Error).message
    }, { status: 500 });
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