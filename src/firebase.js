import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getAnalytics } from "firebase/analytics"

const firebaseConfig = {
  apiKey: "AIzaSyAXXtk3amS7o5b4zkXh8JuZUJlCY5K1X_U",
  authDomain: "localchats-35932.firebaseapp.com",
  projectId: "localchats-35932",
  storageBucket: "localchats-35932.firebasestorage.app",
  messagingSenderId: "799572984988",
  appId: "1:799572984988:web:7e931589efc4ecd8541959",
  measurementId: "G-5Q2ER75THH"
};

// Инициализация Firebase
const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const analytics = getAnalytics(app)



