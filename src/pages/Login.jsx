import { useState } from 'react'
import { supabase } from '../lib/supabase'
import './Login.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) {
      setError(
        error.code === 'invalid_credentials'
          ? { en: 'Wrong email or password.', am: 'ኢሜይል ወይም የይለፍ ቃል ተሳስቷል።' }
          : { en: 'Could not log in. Check your internet and try again.', am: 'መግባት አልተቻለም። ኢንተርኔትዎን አረጋግጠው እንደገና ይሞክሩ።' },
      )
      setBusy(false)
    }
  }

  return (
    <main className="login">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Log in</h1>
        <p className="welcome-am" lang="am">ይግቡ</p>

        <label>
          <span>Email · <span lang="am">ኢሜይል</span></span>
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          <span>Password · <span lang="am">የይለፍ ቃል</span></span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        {error && (
          <p className="login-error" role="alert">
            {error.en}
            <span lang="am">{error.am}</span>
          </p>
        )}

        <button className="login-button" disabled={busy}>
          {busy ? 'Logging in…' : <>Log in · <span lang="am">ግባ</span></>}
        </button>
      </form>
    </main>
  )
}
