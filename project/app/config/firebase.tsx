// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCBQ6YYtA38tuz6Fa6p8UzZ3nzNdP51fso",
  authDomain: "appevent-74c3c.firebaseapp.com",
  projectId: "appevent-74c3c",
  storageBucket: "appevent-74c3c.firebasestorage.app",
  messagingSenderId: "821469928345",
  appId: "1:821469928345:web:eb6e145f4cd2bfeccdd108",
  measurementId: "G-8P3CMN3CNM",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
