import { useState } from 'react'
import { push, ref, remove, serverTimestamp, set } from 'firebase/database'
import { auth, db } from '../firebase'
import { compressPhoto } from '../lib/compressImage'

const DESCRIPTION_MAX = 1000
const LOCATION_MAX = 100
const MAX_IMAGES = 3

const URGENCY = [
  { value: 'low', label: 'Not urgent' },
  { value: 'medium', label: 'Soon' },
  { value: 'high', label: 'Urgent' },
]

// Only rendered inside <AuthGate>, so currentUser is always set.
const ProblemForm = () => {
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [urgency, setUrgency] = useState('medium')
  const [images, setImages] = useState([])
  const [busyPhotos, setBusyPhotos] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [error, setError] = useState('')

  const clearSent = () => setStatus((s) => (s === 'sent' ? 'idle' : s))

  const handlePhotos = async (e) => {
    const files = Array.from(e.target.files ?? []).slice(0, MAX_IMAGES - images.length)
    e.target.value = '' // allow picking the same file again
    if (files.length === 0) return

    setError('')
    clearSent()
    setBusyPhotos(true)
    try {
      const added = []
      for (const file of files) added.push(await compressPhoto(file))
      setImages((prev) => [...prev, ...added].slice(0, MAX_IMAGES))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyPhotos(false)
    }
  }

  const removeImage = (index) => setImages((prev) => prev.filter((_, i) => i !== index))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const text = description.trim()
    if (!text) {
      setError('Describe your issue before sending.')
      return
    }

    setError('')
    setStatus('sending')

    const { uid } = auth.currentUser
    const place = location.trim()
    const postRef = push(ref(db, 'problems'))

    try {
      await set(postRef, {
        uid,
        description: text,
        ...(place && { location: place }),
        urgency,
        imageCount: images.length,
        createdAt: serverTimestamp(),
      })

      // Photos live in their own node so reading the problem list stays light.
      if (images.length > 0) {
        try {
          await set(ref(db, `problemImages/${postRef.key}`), images)
        } catch (err) {
          await remove(postRef).catch(() => {})
          throw err
        }
      }

      setDescription('')
      setLocation('')
      setUrgency('medium')
      setImages([])
      setStatus('sent')
    } catch (err) {
      setError(
        err.code === 'PERMISSION_DENIED'
          ? 'Sending was refused. Your account may not be on the allowed list.'
          : 'Could not send. Check your connection and try again.',
      )
      setStatus('idle')
    }
  }

  return (
    <section className="panel stack problem" aria-labelledby="problem-title">
      <div className="stack">
        <h2 id="problem-title">What's your problem?</h2>
        <p className="text-muted">Tell your friends what's going on. Only the description is required.</p>
      </div>

      <form className="stack" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="description">What happened?</label>
          <textarea
            id="description"
            className="input"
            placeholder="Describe your issue"
            rows={6}
            maxLength={DESCRIPTION_MAX}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value)
              clearSent()
            }}
            aria-describedby="description-count"
            required
          />
          <small id="description-count" className="text-muted counter">
            {description.length}/{DESCRIPTION_MAX}
          </small>
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              className="input"
              type="text"
              placeholder="Where are you? (optional)"
              maxLength={LOCATION_MAX}
              autoComplete="off"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value)
                clearSent()
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="urgency">How urgent is it?</label>
            <select
              id="urgency"
              className="input"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
            >
              {URGENCY.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <span id="photos-label">Photos (optional, up to {MAX_IMAGES})</span>

          {images.length > 0 && (
            <ul className="thumbs" aria-label="Attached photos">
              {images.map((src, i) => (
                <li className="thumb" key={i}>
                  <img src={src} alt={`Attached photo ${i + 1}`} />
                  <button type="button" onClick={() => removeImage(i)} aria-label={`Remove photo ${i + 1}`}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          <label className="btn btn-secondary file-pick" aria-disabled={images.length >= MAX_IMAGES || busyPhotos}>
            {busyPhotos ? 'Preparing photos…' : 'Add photos'}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotos}
              disabled={images.length >= MAX_IMAGES || busyPhotos}
              aria-labelledby="photos-label"
            />
          </label>
        </div>

        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        {status === 'sent' && (
          <p className="success-text" role="status">
            Sent.
          </p>
        )}

        <button className="btn" type="submit" disabled={status === 'sending' || busyPhotos}>
          {status === 'sending' ? 'Sending…' : 'Send'}
        </button>
      </form>
    </section>
  )
}

export default ProblemForm