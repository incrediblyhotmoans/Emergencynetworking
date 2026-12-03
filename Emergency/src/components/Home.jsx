import { useEffect, useState } from 'react'
import ProblemForm from './ProblemForm'
import ProfileEditor from './ProfileEditor'

const Home = () => {
  const [profileOpen, setProfileOpen] = useState(false)

  // Escape closes the profile view.
  useEffect(() => {
    if (!profileOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setProfileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [profileOpen])

  return (
    <div className="home-shell">
      {/* Minimal top bar */}
      <div className="topbar">
        <span className="topbar-brand">emergency</span>
        <button
          className="profile-toggle"
          onClick={() => setProfileOpen(o => !o)}
          aria-expanded={profileOpen}
          aria-controls="profile-drawer"
        >
          <span className="profile-toggle-label">{profileOpen ? 'Close' : 'Profile'}</span>
          <span className="profile-toggle-icon" aria-hidden="true">
            {profileOpen ? '×' : '⚙'}
          </span>
        </button>
      </div>

      {/* Profile view: shown alone while open (the form is hidden below) */}
      {profileOpen && (
        <div id="profile-drawer" className="profile-drawer">
          <ProfileEditor />
        </div>
      )}

      {/* Hidden, not unmounted, while the profile is open so a half-written problem isn't lost */}
      <div className="form-stage" hidden={profileOpen}>
        <ProblemForm />
      </div>
    </div>
  )
}

export default Home