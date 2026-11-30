import ProblemForm from './ProblemForm'
import ProfileEditor from './ProfileEditor'

// Signed-in screen. Only rendered inside <AuthGate>.
// One column on phones (form first), two columns on wider screens.
const Home = () => (
  <div className="dashboard">
    <ProblemForm />
    <ProfileEditor />
  </div>
)

export default Home