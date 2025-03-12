import type { NextApiRequest, NextApiResponse } from 'next';
import fetch from 'node-fetch';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userid, videoid } = req.query;
  
  // Construct the Supabase URL for the video
  const videoUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${userid}/${videoid}`;
  
  try {
    // Fetch the video from Supabase
    const response = await fetch(videoUrl);
    
    if (!response.ok) {
      return res.status(response.status).json({ 
        error: `Failed to fetch video: ${response.statusText}` 
      });
    }
    
    // Get the content type and other headers from Supabase response
    const contentType = response.headers.get('content-type') || 'video/mp4';
    const contentLength = response.headers.get('content-length');
    
    // Set headers on our response
    res.setHeader('Content-Type', contentType);
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }
    
    // Stream the video to the client
    if (response.body) {
      return response.body.pipe(res);
    } else {
      return res.status(500).json({ error: 'Failed to stream video' });
    }
  } catch (error) {
    console.error('Error streaming video:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}