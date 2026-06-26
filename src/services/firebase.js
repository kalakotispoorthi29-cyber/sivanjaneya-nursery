import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "mock-api-key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "mock-auth-domain.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "mock-project-id",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "mock-storage-bucket.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:mockappid"
};

let app;
let auth;
let googleProvider;
let db;
let storage;
let isFirebaseInitialized = false;

// Double check configuration values to decide if we use live Firebase or mock local DB
const isMockKey = !import.meta.env.VITE_FIREBASE_API_KEY || 
                  import.meta.env.VITE_FIREBASE_API_KEY === "mock-api-key" || 
                  import.meta.env.VITE_FIREBASE_API_KEY === "your-api-key-here" ||
                  import.meta.env.VITE_FIREBASE_API_KEY.includes("your-");

try {
  if (!isMockKey) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    db = getFirestore(app);
    storage = getStorage(app);
    isFirebaseInitialized = true;
    console.log("Firebase initialized successfully with live configuration!");
  } else {
    console.warn("Using sandbox database mode: Firebase credentials not set.");
  }
} catch (error) {
  console.error("Firebase initialization failed, falling back to Sandbox Database:", error);
}

export {
  app,
  auth,
  googleProvider,
  db,
  storage,
  isFirebaseInitialized
};
