import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'

// Shows `children` to signed-in users, `fallback` to everyone else.
const AuthGate = ({ children, fallback = null }) => {
  // undefined = still checking, null = signed out, object = signed in
  const [user, setUser] = useState(undefined)

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  if (user === undefined) return null
  return user ? children : fallback
}

export default AuthGate