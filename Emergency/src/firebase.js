import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Web config values are public identifiers, not secrets.
// Access is enforced by Firebase Authentication settings and database rules.
const firebaseConfig = {
  apiKey: "AIzaSyC_AUpdssnzGC6_fLCmLDnpC3HwJD6oNRo",
  authDomain: "emergency-f3158.firebaseapp.com",
  databaseURL: "https://emergency-f3158-default-rtdb.firebaseio.com",
  projectId: "emergency-f3158",
  storageBucket: "emergency-f3158.firebasestorage.app",
  messagingSenderId: "453550203862",
  appId: "1:453550203862:web:9e32671791a0c0d189fa77"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
export default app;