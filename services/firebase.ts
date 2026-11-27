
import { initializeApp, getApps, getApp } from "firebase/app";

import {
  initializeAuth,
  inMemoryPersistence,
} from "firebase/auth";

import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCmrjB5R0Eis6UW9FPS8nCH_Ax0XjFr4EU",
  authDomain: "poketeam-46c90.firebaseapp.com",
  projectId: "poketeam-46c90",
  storageBucket: "poketeam-46c90.firebasestorage.app",
  messagingSenderId: "962656195261",
  appId: "1:962656195261:web:e667763446e8e2119bddd4",
};

const app = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: inMemoryPersistence,
});

export const db = getFirestore(app);

export default app;
