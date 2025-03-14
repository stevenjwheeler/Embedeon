import type { NextApiRequest, NextApiResponse } from 'next';
import http from 'http';
import https from 'https';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userid, videoid } = req.query;
  
  if (!userid || !videoid) {
    return res.status(400).json({ error: 'Missing userid or videoid' });
  }
  
  // Construct the Supabase URL for the video
  const videoUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${userid}/${videoid}`;
  
  try {
    // Choose http or https module based on URL
    const httpModule = videoUrl.startsWith('https') ? https : http;
    
    // Make a request to the Supabase video URL
    const proxyReq = httpModule.get(videoUrl, (proxyRes) => {
      // Copy all headers from the Supabase response
      Object.keys(proxyRes.headers).forEach(key => {
        if (proxyRes.headers[key]) {
          res.setHeader(key, proxyRes.headers[key]!);
        }
      });
      
      // Set the status code to match the proxied response
      res.statusCode = proxyRes.statusCode || 200;
      
      // Pipe the response from Supabase directly to our response
      // This streams the data without loading it all into memory
      proxyRes.pipe(res);
    });
    
    // Handle errors in the proxy request
    proxyReq.on('error', (err) => {
      console.error('Error proxying video:', err);
      res.status(500).json({ error: 'Failed to proxy video' });
    });
    
    // Handle client disconnect
    req.on('close', () => {
      proxyReq.destroy();
    });
    
  } catch (error) {
    console.error('Error in video proxy:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}