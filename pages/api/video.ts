import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userid, videoid } = req.query;
  
  // Construct the Supabase URL for the video
  const videoUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${userid}/${videoid}`;
  
  // Set video content type
  res.setHeader('Content-Type', 'video/mp4');
  res.setHeader('Cache-Control', 'public, max-age=31536000');
  
  // Redirect after setting proper video headers
  return res.redirect(302, videoUrl);
}