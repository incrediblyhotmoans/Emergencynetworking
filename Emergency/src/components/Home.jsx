import { useState } from 'react'
import ProblemForm from './ProblemForm'
import ProfileEditor from './ProfileEditor'

const Home = () => {
  const [profileOpen, setProfileOpen] = useState(false)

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

      {/* Profile drawer — slides in below topbar */}
      {profileOpen && (
        <div id="profile-drawer" className="profile-drawer" role="region" aria-label="Your profile">
          <ProfileEditor />
        </div>
      )}

      {/* The only thing on screen: the form */}
      <div className="form-stage">
        <ProblemForm />
      </div>
    </div>
  )
}

export default Home