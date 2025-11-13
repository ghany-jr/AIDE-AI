// Firebase v9 modular SDK
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getAnalytics } from 'firebase/analytics'

// Your web app's Firebase configuration
// Load from environment variables, with fallback for development
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBTxcJ62xzDBNsRnw_g46-bc2bpk8-RmCk",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "aide-51db0.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "aide-51db0",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "aide-51db0.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "116271348181",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:116271348181:web:20077b1c07d7a67c98a55c",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-TH6GK3RB9V"
}

let app = null
let auth = null
let db = null
let analytics = null

export function initFirebase(){
  try {
    if(!app) {
      app = initializeApp(firebaseConfig)
      auth = getAuth(app)
      db = getFirestore(app)
      
      // Initialize Analytics only in browser environment
      if (typeof window !== 'undefined') {
        try {
          analytics = getAnalytics(app)
        } catch (error) {
          console.warn('Analytics initialization failed:', error.message)
        }
      }
    }
  } catch (error) {
    console.error('Firebase initialization failed:', error.message)
    // Create a mock auth object to prevent crashes
    auth = { currentUser: null, app: null }
    db = null
  }
}

// Initialize immediately
initFirebase()

export { auth, db }
