// Firebase — instant backend: Auth, Firestore, Storage, Hosting.
// Docs: https://firebase.google.com/docs/web/setup
// 1. Create a project at https://console.firebase.google.com
// 2. Add a Web app, copy the config values into .env (see .env.example)
// 3. Enable Auth (Google/Anonymous) + Firestore in the console.
import { initializeApp } from 'firebase/app'
import {
  getAuth,
  connectAuthEmulator,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Only treat Firebase as "configured for the cloud" when real keys are present.
export const isFirebaseConfigured = Boolean(firebaseConfig.projectId)

// Local DB server without any cloud account: in dev, if real keys aren't set,
// run against the Firestore/Auth emulators using a throwaway demo project.
// Disable with VITE_USE_EMULATOR=false. Production always uses real config.
export const useEmulator =
  import.meta.env.DEV && !isFirebaseConfigured && import.meta.env.VITE_USE_EMULATOR !== 'false'

const activeConfig = isFirebaseConfigured
  ? firebaseConfig
  : useEmulator
    ? { projectId: 'demo-promptwars', apiKey: 'demo-key' }
    : null

export const app = activeConfig ? initializeApp(activeConfig) : null
export const auth = app ? getAuth(app) : null
export const db = app ? getFirestore(app) : null
export const storage = isFirebaseConfigured && app ? getStorage(app) : null

// Wire emulators exactly once, only in local dev without cloud keys.
if (app && useEmulator) {
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
}

const googleProvider = new GoogleAuthProvider()

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider)
export const signInGuest = () => signInAnonymously(auth)
export const logout = () => signOut(auth)
export const watchAuth = (cb) => (auth ? onAuthStateChanged(auth, cb) : () => {})
