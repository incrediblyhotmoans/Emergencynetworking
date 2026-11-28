import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore, addDoc, collection, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC_AUpdssnzGC6_fLCmLDnpC3HwJD6oNRo",
  authDomain: "emergency-f3158.firebaseapp.com",
  projectId: "emergency-f3158",
  storageBucket: "emergency-f3158.firebasestorage.app",
  messagingSenderId: "453550203862",
  appId: "1:453550203862:web:9e32671791a0c0d189fa77",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Same emails as in your Firestore rules (this list is only for the UI)
export const TRUSTED = ["friend1@gmail.com", "friend2@gmail.com", "samiul@gmail.com"];

const NTFY_TOPIC = "emergency-k8x2q9v7m4zt"; // change to your own random topic

export const login = () => signInWithPopup(auth, new GoogleAuthProvider());
export const logout = () => signOut(auth);

export const sendAlert = async (type) => {
  const user = auth.currentUser;
  await addDoc(collection(db, "alerts"), {
    type,
    uid: user.uid,
    email: user.email,
    createdAt: serverTimestamp(),
  });

  await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
    method: "POST",
    headers: { Title: "EMERGENCY", Priority: "5", Tags: "rotating_light" },
    body: `${user.displayName || user.email} needs help (${type})`,
  });
};