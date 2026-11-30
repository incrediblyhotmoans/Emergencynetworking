import { useState } from 'react'
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { auth } from '../firebase'

const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

// Closing the popup is not an error worth showing.
const SILENT_CODES = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']

const ERROR_MESSAGES = {
  'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow popups and try again.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/operation-not-allowed': 'Google sign-in is not enabled for this app yet.',
  'auth/admin-restricted-operation': 'This account is not invited to this app.',
}

const SignIn = () => {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGoogle = async () => {
    if (loading) return

    setError('')
    setLoading(true)

    try {
      await signInWithPopup(auth, provider)
      // On success, AuthGate swaps this screen out.
    } catch (err) {
      if (!SILENT_CODES.includes(err.code)) {
        setError(ERROR_MESSAGES[err.code] ?? 'Could not sign in. Try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="panel stack" style={{ width: 'min(100%, 24rem)' }}>
      <h1>Sign in</h1>
      <p className="text-muted">Use the Google account your invite was sent to.</p>

      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}

      <button className="btn" type="button" onClick={handleGoogle} disabled={loading}>
        {loading ? 'Waiting for Google…' : 'Continue with Google'}
      </button>
    </section>
  )
}

export default SignIn