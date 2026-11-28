// Firebase v9 modular SDK
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyDapEc5Wx0Zua9XdK50Utzj6XnM5hGoWRM",
  authDomain: "dbanu-a09cb.firebaseapp.com",
  projectId: "dbanu-a09cb",
  storageBucket: "dbanu-a09cb.firebasestorage.app",
  messagingSenderId: "416503089176",
  appId: "1:416503089176:web:a53de36b3254e58b4c1b6d",
  measurementId: "G-8ZSMD09NTC"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
