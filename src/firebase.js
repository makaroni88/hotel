import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getAnalytics } from "firebase/analytics"

const firebaseConfig = {
  apiKey: "AIzaSyChoeWeabWc_iEZArrSQ3w7SkANEcbm7Y0",
  authDomain: "hotel-b0814.firebaseapp.com",
  projectId: "hotel-b0814",
  storageBucket: "hotel-b0814.firebasestorage.app",
  messagingSenderId: "1042000022443",
  appId: "1:1042000022443:web:7e1ec1469cb0d50e50a0ee",
  measurementId: "G-TT6ZLP52ZF"
}

// Инициализация Firebase
const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const analytics = getAnalytics(app)