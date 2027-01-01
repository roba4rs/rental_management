// Run daily by Vercel (see vercel.json) so the free Supabase project stays awake.
import { createClient } from '@supabase/supabase-js'

export default async function handler(req, res) {
  const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data, error } = await supabase.rpc('ping')
  res.setHeader('Cache-Control', 'no-store')
  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json({ database: data })
}
