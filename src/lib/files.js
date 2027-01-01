import { supabase } from './supabase'

const MAX_SIDE = 1600

async function compressImage(file) {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // transparent PNGs would turn black in JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not read photo'))), 'image/jpeg', 0.8),
  )
}

async function askForLink(body) {
  const { data } = await supabase.auth.getSession()
  const res = await fetch('/api/r2-link', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token}` },
    body: JSON.stringify(body),
  })
  const result = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(result.error ?? `Upload service error (${res.status})`)
  return result
}

// kind is 'items' or 'ids'. Returns the path to save in the database.
export async function uploadFile(file, kind) {
  const body = file.type === 'application/pdf' ? file : await compressImage(file)
  const { path, url } = await askForLink({ action: 'upload', kind, contentType: body.type })
  const res = await fetch(url, { method: 'PUT', headers: { 'Content-Type': body.type }, body })
  if (!res.ok) throw new Error(`Storage refused the file (${res.status})`)
  return { path, size: body.size }
}

export async function getFileUrl(path) {
  const { url } = await askForLink({ action: 'view', path })
  return url
}
