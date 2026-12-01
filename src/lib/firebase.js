import { initializeApp, getApps, getApp } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
}

function isConfiguredValue(val) {
  const trimmed = (val || '').trim()
  return Boolean(trimmed && !trimmed.startsWith('your-') && !trimmed.startsWith('your_'))
}

export function isFirebaseClientConfigured() {
  return Boolean(
    isConfiguredValue(firebaseConfig.apiKey) &&
    isConfiguredValue(firebaseConfig.projectId)
  )
}

let auth = null
let googleProvider = null

if (isFirebaseClientConfigured()) {
  try {
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
    auth = getAuth(app)
    googleProvider = new GoogleAuthProvider()
    googleProvider.setCustomParameters({ prompt: 'select_account' })
  } catch (err) {
    console.warn('[Firebase Auth Init Error]:', err)
  }
}

async function formatGoogleUser(firebaseUser) {
  let idToken = ''
  try {
    idToken = await firebaseUser.getIdToken()
  } catch (err) {
    console.warn('[Firebase ID Token Warning]:', err)
  }

  return {
    idToken,
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Google User',
    avatar: firebaseUser.photoURL || '',
    company: 'Google Account',
    provider: 'google',
  }
}

export function subscribeToAuthState(callback) {
  if (!auth) return () => {}
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      callback(null)
      return
    }
    const formatted = await formatGoogleUser(firebaseUser)
    callback(formatted)
  })
}

export async function signInWithGooglePopup() {
  if (!isFirebaseClientConfigured() || !auth || !googleProvider) {
    throw new Error('Google authentication is not configured.')
  }

  const result = await signInWithPopup(auth, googleProvider)
  return formatGoogleUser(result.user)
}

export async function signInWithGoogleRedirect() {
  if (!isFirebaseClientConfigured() || !auth || !googleProvider) {
    throw new Error('Google authentication is not configured.')
  }
  await signInWithRedirect(auth, googleProvider)
}

export async function checkRedirectResult() {
  if (!isFirebaseClientConfigured() || !auth) return null

  try {
    const result = await getRedirectResult(auth)
    return result?.user ? await formatGoogleUser(result.user) : null
  } catch (err) {
    console.warn('[Firebase Redirect Result Notice]:', err)
    return null
  }
}

export async function logoutFirebase() {
  if (!auth) return
  try {
    await firebaseSignOut(auth)
  } catch (err) {
    console.warn('[Firebase SignOut Warning]:', err)
  }
}
