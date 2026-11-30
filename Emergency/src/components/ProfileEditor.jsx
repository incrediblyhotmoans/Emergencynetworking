import { useEffect, useState } from 'react'
import { get, ref, serverTimestamp, set } from 'firebase/database'
import { auth, db } from '../firebase'
import compressImage from '../src/lib/compressImage'

const NAME_MAX = 30

// Only rendered inside <AuthGate>, so currentUser is always set.
const ProfileEditor = () => {
  const { uid, displayName: googleName } = auth.currentUser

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

  if (status === 'loading') return <p className="text-muted">Loading profile…</p>

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="row">
        <img
          className="avatar"
          style={{ width: '5rem', height: '5rem' }}
          src={avatar || undefined}
          alt={avatar ? 'Your avatar' : ''}
        />
        <div className="stack">
          <label htmlFor="avatar-file" className="text-muted">
            Photo
          </label>
          <input id="avatar-file" type="file" accept="image/*" onChange={handleFile} />
          {avatar && (
            <button className="btn btn-secondary" type="button" onClick={() => setAvatar('')}>
              Remove photo
            </button>
          )}
        </div>
      </div>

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
  )
}

export default ProfileEditor