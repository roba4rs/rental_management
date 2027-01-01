// Temporary: to test R2 uploads. Delete when the Items page has photos.
import { useState } from 'react'
import { getFileUrl, uploadFile } from '../lib/files'
import './UploadTest.css'

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`

export default function UploadTest() {
  const [message, setMessage] = useState('')
  const [imageUrl, setImageUrl] = useState('')

  async function handleChange(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setImageUrl('')
    setMessage('Uploading…')
    try {
      const { path, size } = await uploadFile(file, 'items')
      setImageUrl(await getFileUrl(path))
      setMessage(`Uploaded. ${kb(file.size)} became ${kb(size)}.`)
    } catch (error) {
      setMessage(`Failed: ${error.message}`)
    }
  }

  return (
    <section className="upload-test">
      <label>
        Upload test
        <input type="file" accept="image/*" onChange={handleChange} />
      </label>
      {message && <p role="status">{message}</p>}
      {imageUrl && <img src={imageUrl} alt="Uploaded test" />}
    </section>
  )
}
