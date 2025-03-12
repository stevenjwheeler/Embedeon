import { createClient } from '@supabase/supabase-js';
import type { NextApiRequest, NextApiResponse } from 'next';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY as string;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const { userid, videoid } = req.query;

    if (!userid || !videoid) {
      return res.status(400).json({ error: 'Missing userid or videoid' });
    }

    try {
      // Construct the object path
      const objectPath = `${userid}/${videoid}`;

      // Get the public URL for the file
      const { data: urlData } = supabase.storage
        .from('videos')
        .getPublicUrl(objectPath);

      if (!urlData) {
        console.error('Failed to get public URL');
        return res.status(500).json({ error: 'Failed to get public URL' });
      }

      // Create a basic metadata response
      const metadata = {
        url: urlData.publicUrl,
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