import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userid, videoid } = req.query;
  
  // Construct the Supabase URL for the video
  const videoUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${userid}/${videoid}`;
  
  // Create an extremely minimal HTML page with just the video tag
  // The styling ensures the video takes up the full space without borders
  const html = `<!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Video</title>
      <style>
        body, html { margin: 0; padding: 0; overflow: hidden; width: 100%; height: 100%; background: #000; }
        video { width: 100%; height: 100%; object-fit: contain; }
      </style>
    </head>
    <body>
      <video controls playsinline autoplay src="${videoUrl}"></video>
    </body>
    </html>`;
  
  // Set response type to HTML
  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  
  // Send the HTML response
  return res.status(200).send(html);
}