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
    // Pass along any query parameters that might be in the request
    const parsedUrl = new URL(videoUrl);
    
    // Copy any additional query params from the original request
    Object.keys(req.query).forEach(key => {
      if (key !== 'userid' && key !== 'videoid') {
        parsedUrl.searchParams.append(key, req.query[key] as string);
      }
    });
    
    // Copy request headers that might be important
    const headers: http.OutgoingHttpHeaders = {};
    
    // Headers that might be relevant for video requests
    ['range', 'if-modified-since', 'if-none-match', 'accept'].forEach(header => {
      if (req.headers[header]) {
        headers[header] = req.headers[header];
      }
    });
    
    // Make a request to the Supabase video URL
    const options = {
      headers,
      method: req.method
    };
    
    const httpModule = parsedUrl.protocol === 'https:' ? https : http;
    
    const proxyReq = httpModule.request(parsedUrl, options, (proxyRes) => {
      // Copy ALL headers from the Supabase response
      res.statusCode = proxyRes.statusCode || 200;
      
      if (proxyRes.headers) {
        Object.keys(proxyRes.headers).forEach(key => {
          const value = proxyRes.headers[key];
          if (value) {
            res.setHeader(key, value);
          }
        });
      }
      
      // Ensure content type is set correctly
      if (!res.getHeader('content-type')) {
        res.setHeader('content-type', 'video/mp4');
      }
      
      // Pipe the response
      proxyRes.pipe(res);
    });
    
    // If the original request had a body, forward it
    if (['POST', 'PUT', 'PATCH'].includes(req.method || '') && req.body) {
      proxyReq.write(req.body);
    }
    
    // Handle errors
    proxyReq.on('error', (err) => {
      console.error('Error proxying video:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to proxy video' });
      }
    });
    
    // Forward any request body
    req.pipe(proxyReq);
    
    // Handle client disconnect
    req.on('close', () => {
      proxyReq.destroy();
    });
    
  } catch (error) {
    console.error('Error in video proxy:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}