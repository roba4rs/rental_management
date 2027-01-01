// Gives a short-lived R2 link, only for files in the logged-in user's shop.
import { createClient } from '@supabase/supabase-js'
import { AwsClient } from 'aws4fetch'

const LINK_SECONDS = 300
const KINDS = ['items', 'ids']
const TYPES = { 'image/jpeg': 'jpg', 'application/pdf': 'pdf' }
const FILE_NAME = /^(items|ids)\/[0-9a-f-]{36}\.(jpg|pdf)$/

async function findCompanyId(token) {
  const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: auth, error } = await supabase.auth.getUser(token)
  if (error || !auth.user) return null
  const { data } = await supabase.from('users').select('company_id').eq('id', auth.user.id).single()
  return data?.company_id ?? null
}

async function signedUrl(method, path, headers) {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env
  const r2 = new AwsClient({
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    service: 's3',
    region: 'auto',
  })
  const url = `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${path}?X-Amz-Expires=${LINK_SECONDS}`
  const signed = await r2.sign(url, { method, headers, aws: { signQuery: true, allHeaders: true } })
  return signed.url
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' })

  const missing = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET'].filter(
    (name) => !process.env[name],
  )
  if (missing.length) return res.status(500).json({ error: `Missing in Vercel: ${missing.join(', ')}` })

  const token = req.headers.authorization?.replace(/^Bearer /, '')
  const companyId = token ? await findCompanyId(token) : null
  if (!companyId) return res.status(401).json({ error: 'Not logged in' })

  const { action, kind, contentType, path } = req.body ?? {}

  if (action === 'upload') {
    if (!KINDS.includes(kind) || !Object.hasOwn(TYPES, contentType)) {
      return res.status(400).json({ error: 'File type not allowed' })
    }
    const newPath = `${companyId}/${kind}/${crypto.randomUUID()}.${TYPES[contentType]}`
    const url = await signedUrl('PUT', newPath, { 'content-type': contentType })
    return res.status(200).json({ path: newPath, url })
  }

  if (action === 'view') {
    const prefix = `${companyId}/`
    if (typeof path !== 'string' || !path.startsWith(prefix) || !FILE_NAME.test(path.slice(prefix.length))) {
      return res.status(403).json({ error: 'Not your file' })
    }
    return res.status(200).json({ url: await signedUrl('GET', path) })
  }

  return res.status(400).json({ error: 'Unknown action' })
}
