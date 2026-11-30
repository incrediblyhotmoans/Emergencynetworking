import Layout from './components/Layout'
import AuthGate from './components/AuthGate'
import SignIn from './components/SignIn'
import Home from './components/Home'

const App = () => (
  <Layout>
    <AuthGate fallback={<SignIn />}>
      <Home />
    </AuthGate>
  </Layout>
)

export default App