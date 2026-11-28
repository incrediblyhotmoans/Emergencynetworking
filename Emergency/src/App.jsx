import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, login, logout, sendAlert, TRUSTED } from "./firebase";

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [lastSent, setLastSent] = useState(0);
  const [status, setStatus] = useState("");

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setReady(true);
    });
  }, []);

  if (!ready) return <p>Loading...</p>;

  if (!user) {
    return (
      <div style={{ padding: 24 }}>
        <h1>Emergency Help</h1>
        <button onClick={login}>Sign in with Google</button>
      </div>
    );
  }

  if (!TRUSTED.includes(user.email)) {
    return (
      <div style={{ padding: 24 }}>
        <p>This account doesn't have access.</p>
        <button onClick={logout}>Sign out</button>
      </div>
    );
  }

  const handle = async (type) => {
    if (Date.now() - lastSent < 60000) {
      setStatus("Wait a minute before sending another alert.");
      return;
    }
    if (!confirm(`Send "${type}" alert?`)) return;
    try {
      await sendAlert(type);
      setLastSent(Date.now());
      setStatus("Alert sent. Help is on the way.");
    } catch (e) {
      console.error(e);
      setStatus("Failed to send. Try again or call directly.");
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>Emergency Help</h1>
      <p>Signed in as {user.email}</p>
      <button onClick={() => handle("help")}>I need help</button>{" "}
      <button onClick={() => handle("danger")}>I'm in danger</button>{" "}
      <button onClick={logout}>Sign out</button>
      <p>{status}</p>
    </div>
  );
}