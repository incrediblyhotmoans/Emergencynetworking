import { useEffect, useState } from 'react'
import { signOut } from 'firebase/auth'
import { get, ref, serverTimestamp, set } from 'firebase/database'
import { auth, db } from '../firebase'
import { compressImage } from '../lib/compressImage'

const NAME_MAX = 30

// Only rendered inside <AuthGate>, so currentUser is always set.
const ProfileEditor = () => {
  const { uid, email, displayName: googleName } = auth.currentUser

  const [displayName, setDisplayName] = useState('')
  const [avatar, setAvatar] = useState('')
  const [status, setStatus] = useState('loading') // loading | idle | saving | saved
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    get(ref(db, `profiles/${uid}`))
      .then((snap) => {
        if (cancelled) return
        const data = snap.val()
        setDisplayName(data?.displayName ?? googleName ?? '')
        setAvatar(data?.avatar ?? '')
        setStatus('idle')
      })
      .catch(() => {
        if (cancelled) return
        setError('Could not load your profile.')
        setStatus('idle')
      })

    return () => {
      cancelled = true
    }
  }, [uid, googleName])

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow picking the same file again
    if (!file) return

    setError('')
    setStatus('idle')
    try {
      setAvatar(await compressImage(file))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const name = displayName.trim()
    if (!name) {
      setError('Enter a display name.')
      return
    }

    setError('')
    setStatus('saving')
    try {
      await set(ref(db, `profiles/${uid}`), {
        displayName: name,
        ...(avatar && { avatar }),
        updatedAt: serverTimestamp(),
      })
      setStatus('saved')
    } catch (err) {
      setError(
        err.code === 'PERMISSION_DENIED'
          ? 'Saving was refused. Your account may not be on the allowed list.'
          : 'Could not save. Check your connection and try again.',
      )
      setStatus('idle')
    }
  }

  const initial = (displayName.trim() || email || '?').charAt(0).toUpperCase()

  return (
    <section className="panel stack profile" aria-labelledby="profile-title">
      <h2 id="profile-title" className="sr-only">
        Your profile
      </h2>

      {status === 'loading' ? (
        <p className="text-muted">Loading profile…</p>
      ) : (
        <form className="stack" onSubmit={handleSubmit}>
          {avatar ? (
            <img className="profile-avatar" src={avatar} alt="Your avatar" />
          ) : (
            <div className="profile-avatar profile-avatar--empty" aria-hidden="true">
              {initial}
            </div>
          )}

          <div>
            <p className="profile-name">{displayName.trim() || 'Add your name'}</p>
            <p className="text-muted profile-email">{email}</p>
          </div>

          <div className="profile-actions">
            <label className="btn btn-secondary file-pick">
              {avatar ? 'Change photo' : 'Add photo'}
              <input type="file" accept="image/*" onChange={handleFile} />
            </label>
            {avatar && (
              <button className="btn btn-secondary" type="button" onClick={() => setAvatar('')}>
                Remove
              </button>
            )}
          </div>

          <hr className="divider" />

          <div className="field">
            <label htmlFor="display-name">Display name</label>
            <input
              id="display-name"
              className="input"
              type="text"
              maxLength={NAME_MAX}
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value)
                setStatus('idle')
              }}
              required
            />
          </div>

          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          {status === 'saved' && (
            <p className="success-text" role="status">
              Saved.
            </p>
          )}

          <button className="btn" type="submit" disabled={status === 'saving'}>
            {status === 'saving' ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      )}

      <button className="btn btn-secondary" type="button" onClick={() => signOut(auth)}>
        Sign out
      </button>
    </section>
  )
}

export default ProfileEditor