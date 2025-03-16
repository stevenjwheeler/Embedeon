import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_KEY as string;

// Client-side Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey);

// Server-side Supabase client with service role key
// This will only be initialized in a server context
export const supabaseServer = 
  typeof window === 'undefined' 
    ? createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY as string)
    : supabase; // Fallback to the regular client on the client side