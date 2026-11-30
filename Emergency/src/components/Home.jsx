import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import ProfileEditor from './ProfileEditor'

// Placeholder for the signed-in screen. Only rendered inside <AuthGate>.
const Home = () => (
  <section className="panel stack" style={{ width: 'min(100%, 24rem)' }}>
    <h1>You're in</h1>
    <p className="text-muted">Signed in as {auth.currentUser?.email}</p>
    <ProfileEditor />
    <button className="btn btn-secondary" onClick={() => signOut(auth)}>
      Sign out
    </button>
  </section>
)

export default Home