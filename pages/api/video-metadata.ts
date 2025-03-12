import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const { userid, videoid } = req.query;

    if (!userid || !videoid) {
      return res.status(400).json({ error: 'Missing userid or videoid' });
    }

    try {
      // Construct the object path
      const objectPath = `${userid}/${videoid}`;
      
      // Construct the public URL directly
      const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/${objectPath}`;

      // Create a basic metadata response
      const metadata = {
        url: publicUrl,
        contentType: "video/mp4", // You might want to determine this dynamically
        fileName: videoid,
        path: objectPath,
        bucket: "videos"
      };

      // Patreon might be expecting specific headers, so let's add them
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour

      res.status(200).json(metadata);
    } catch (error) {
      console.error('Unexpected error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  } else {
    res.status(405).json({ error: 'Method Not Allowed' });
  }
}