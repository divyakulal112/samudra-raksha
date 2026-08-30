// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAcvkpdUZL8sg6cU6sltE7sCZ5H_KWT3kY",
  authDomain: "samudraraksha.firebaseapp.com",
  projectId: "samudraraksha",
  storageBucket: "samudraraksha.firebasestorage.app",
  messagingSenderId: "602812306039",
  appId: "1:602812306039:web:04dc2742ce698a2ddc2c72",
  measurementId: "G-EWQB67ET9H"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
