import { useState } from 'react'
import { push, ref, remove, serverTimestamp, set } from 'firebase/database'
import { auth, db } from '../firebase'
import { compressPhoto } from '../lib/compressImage'
import { notifyAlarm } from '../lib/notifyAlarm'

const DESCRIPTION_MAX = 1000
const LOCATION_MAX = 100
const MAX_IMAGES = 3

const URGENCY = [
  { value: 'low', label: 'Not urgent' },
  { value: 'medium', label: 'Soon' },
  { value: 'high', label: 'Urgent' },
]

const ProblemForm = () => {
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [urgency, setUrgency] = useState('medium')
  const [images, setImages] = useState([])
  const [busyPhotos, setBusyPhotos] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [error, setError] = useState('')
  const [showExtras, setShowExtras] = useState(false)

  const clearSent = () => setStatus(s => s === 'sent' ? 'idle' : s)

  const handlePhotos = async (e) => {
    const files = Array.from(e.target.files ?? []).slice(0, MAX_IMAGES - images.length)
    e.target.value = ''
    if (files.length === 0) return
    setError('')
    clearSent()
    setBusyPhotos(true)
    try {
      const added = []
      for (const file of files) added.push(await compressPhoto(file))
      setImages(prev => [...prev, ...added].slice(0, MAX_IMAGES))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyPhotos(false)
    }
  }

  const removeImage = (index) => setImages(prev => prev.filter((_, i) => i !== index))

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

      if (images.length > 0) {
        try {
          await set(ref(db, `problemImages/${postRef.key}`), images)
        } catch (err) {
          await remove(postRef).catch(() => {})
          throw err
        }
      }

      notifyAlarm({
        sender: auth.currentUser.displayName || 'A friend',
        description: text,
        location: place,
        urgency,
      })

      setDescription('')
      setLocation('')
      setUrgency('medium')
      setImages([])
      setStatus('sent')
      setShowExtras(false)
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
    <section className="form-card" aria-labelledby="problem-title">
      <div className="form-header">
        <h1 id="problem-title">What's happening?</h1>
        <p className="form-sub">Your network will see this. Only the description is required.</p>
      </div>

      <form className="form-body" onSubmit={handleSubmit}>
        {/* Primary field: description */}
        <div className="field">
          <textarea
            id="description"
            className="input textarea-primary"
            placeholder="Describe your situation…"
            rows={5}
            maxLength={DESCRIPTION_MAX}
            value={description}
            onChange={(e) => { setDescription(e.target.value); clearSent() }}
            aria-describedby="description-count"
            required
          />
          <small id="description-count" className="counter text-muted">
            {description.length}/{DESCRIPTION_MAX}
          </small>
        </div>

        {/* Progressive disclosure: extras toggle */}
        <button
          type="button"
          className="extras-toggle"
          onClick={() => setShowExtras(o => !o)}
          aria-expanded={showExtras}
        >
          <span>{showExtras ? '− Hide options' : '+ Location, urgency, photos'}</span>
        </button>

        {showExtras && (
          <div className="extras-block">
            <div className="form-row">
              <div className="field">
                <label htmlFor="location" className="field-label">Location</label>
                <input
                  id="location"
                  className="input"
                  type="text"
                  placeholder="Where are you?"
                  maxLength={LOCATION_MAX}
                  autoComplete="off"
                  value={location}
                  onChange={(e) => { setLocation(e.target.value); clearSent() }}
                />
              </div>

              <div className="field">
                <label htmlFor="urgency" className="field-label">Urgency</label>
                <select
                  id="urgency"
                  className="input"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                >
                  {URGENCY.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <span id="photos-label" className="field-label">
                Photos (up to {MAX_IMAGES})
              </span>

              {images.length > 0 && (
                <ul className="thumbs" aria-label="Attached photos">
                  {images.map((src, i) => (
                    <li className="thumb" key={i}>
                      <img src={src} alt={`Attached photo ${i + 1}`} />
                      <button type="button" onClick={() => removeImage(i)} aria-label={`Remove photo ${i + 1}`}>×</button>
                    </li>
                  ))}
                </ul>
              )}

              <label
                className="btn btn-secondary file-pick"
                aria-disabled={images.length >= MAX_IMAGES || busyPhotos}
              >
                {busyPhotos ? 'Preparing…' : images.length >= MAX_IMAGES ? 'Max photos added' : 'Add photos'}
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
          </div>
        )}

        {error && <p className="error-text" role="alert">{error}</p>}
        {status === 'sent' && <p className="success-text" role="status">Sent.</p>}

        <button
          className="btn btn-send"
          type="submit"
          disabled={status === 'sending' || busyPhotos}
        >
          {status === 'sending' ? 'Sending…' : 'Send'}
        </button>
      </form>
    </section>
  )
}

export default ProblemForm