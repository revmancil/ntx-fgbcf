import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const MIN_LENGTH = 8

/**
 * Shown two ways:
 * - forced (recovery=true in AuthContext, after clicking a "reset password"
 *   email link): no cancel button, blocks the rest of the app until a new
 *   password is set.
 * - voluntary (triggered from the sidebar's "Change Password" button by an
 *   already-signed-in admin): dismissible via onClose.
 */
export function ChangePasswordModal({ forced, onClose }: { forced: boolean; onClose?: () => void }) {
  const { updatePassword } = useAuth()
  const { notify } = useToast()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password.length < MIN_LENGTH) {
      setError(`Password must be at least ${MIN_LENGTH} characters.`)
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    const result = await updatePassword(password)
    setSubmitting(false)
    if (result) {
      setError(result)
      return
    }
    notify('Password updated.')
    setPassword('')
    setConfirm('')
    onClose?.()
  }

  return (
    <div className="modal-backdrop" onClick={forced ? undefined : onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3>{forced ? 'Set a new password' : 'Change password'}</h3>
        {forced && <p>You're signed in via a password reset link. Set a new password to continue.</p>}
        <label>
          New password
          <input
            type="password"
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label>
          Confirm new password
          <input
            type="password"
            required
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions">
          {!forced && (
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save password'}
          </button>
        </div>
      </form>
    </div>
  )
}
