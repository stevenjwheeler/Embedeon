import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userid, videoid } = req.query;
  
  // Construct the Supabase URL for the video
  const videoUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${userid}/${videoid}`;
  
  try {
    // Simply redirect to the Supabase URL
    return res.redirect(302, videoUrl);
  } catch (error) {
    console.error('Error redirecting to video:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}