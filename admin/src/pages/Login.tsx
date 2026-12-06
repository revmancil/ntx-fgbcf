import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Login() {
  const { session, signIn, sendPasswordReset, configured } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [resetStatus, setResetStatus] = useState<string | null>(null)
  const [sendingReset, setSendingReset] = useState(false)

  if (session) return <Navigate to="/" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const result = await signIn(email, password)
    setSubmitting(false)
    if (result) setError(result)
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setResetStatus(null)
      setError('Enter your email above first, then click "Forgot password?"')
      return
    }
    setError(null)
    setSendingReset(true)
    const result = await sendPasswordReset(email.trim())
    setSendingReset(false)
    setResetStatus(result ?? `If an account exists for ${email.trim()}, a reset link has been sent.`)
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <img src="/admin/ntx-logo.jpg" alt="North Texas State FGBCF seal" className="login-logo" />
        <h1>NTX FGBCF Admin</h1>
        {!configured && (
          <p className="form-error">
            Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see
            admin/.env.example) before signing in.
          </p>
        )}
        <label>
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="form-error">{error}</p>}
        {resetStatus && <p className="field-hint">{resetStatus}</p>}
        <button type="submit" className="btn btn-primary" disabled={submitting || !configured}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        <button
          type="button"
          className="btn-link"
          style={{ marginTop: '.75rem' }}
          onClick={handleForgotPassword}
          disabled={sendingReset || !configured}
        >
          {sendingReset ? 'Sending…' : 'Forgot password?'}
        </button>
        <a href="/" className="back-to-site-link">
          ← Back to the website
        </a>
      </form>
    </div>
  )
}
