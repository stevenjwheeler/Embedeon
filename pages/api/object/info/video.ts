import type { NextApiRequest, NextApiResponse } from 'next';
import fetch from 'node-fetch';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userid, videoid } = req.query;
  
  if (!userid || !videoid) {
    return res.status(400).json({ error: 'Missing userid or videoid parameters' });
  }
  
  try {
    // Construct the correct Supabase info URL
    const infoUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/info/videos/${userid}/${videoid}`;
    
    // Fetch the info from Supabase
    const response = await fetch(infoUrl);
    
    if (!response.ok) {
      return res.status(404);
    }
    
    // Get the metadata from Supabase
    const metadata = await response.json();
    
    // Add correct CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Return the metadata
    return res.status(200).json(metadata);
  } catch {
    return res.status(404);
  }
}