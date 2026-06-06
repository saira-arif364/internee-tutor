import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA6GGdNcvRyo9jStjc7Z6AlbTn8Js3RK18",
  authDomain: "internee-tutor-15f8b.firebaseapp.com",
  projectId: "internee-tutor-15f8b",
  storageBucket: "internee-tutor-15f8b.firebasestorage.app",
  messagingSenderId: "758408066654",
  appId: "1:758408066654:web:b6d8b9373daeb14f41e6cf",
  measurementId: "G-Y1526MX91V"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);