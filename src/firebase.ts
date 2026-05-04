


import { initializeApp, getApp, getApps } from "firebase/app";
import { getStorage } from 'firebase/storage';
import { getFirestore } from 'firebase/firestore';
import { Auth, getAuth } from 'firebase/auth';

// Define Firebase configuration from environment variables
const FirebaseApp = {
  apiKey: "AIzaSyANztHFYiUlTsYGF016j1OKPiImwozgrEg",
  authDomain: "lovechannel-app.firebaseapp.com",
  projectId: "lovechannel-app",
  storageBucket: "lovechannel-app.appspot.com",
  messagingSenderId: "371045257598",
  appId: "1:371045257598:web:141e335049ae3678a4232f"
};

let firebaseApp;
let database;
let auth : Auth;
let storage;

// Function to compare configurations
const isConfigEqual = (app:any, config:any) => {
  const appConfig = app.options;
  return (
    appConfig.apiKey === config.apiKey &&
    appConfig.authDomain === config.authDomain &&
    appConfig.projectId === config.projectId &&
    appConfig.storageBucket === config.storageBucket &&
    appConfig.messagingSenderId === config.messagingSenderId &&
    appConfig.appId === config.appId
  );
};

// Function to initialize Firebase
const initializeFirebase = () => {
  if (getApps().length > 0) {
    const existingApp = getApp();
    if (isConfigEqual(existingApp, FirebaseApp)) {
      firebaseApp = existingApp;
    } else {
      firebaseApp = initializeApp(FirebaseApp, `newApp-${Date.now()}`);
    }
  } else {
    firebaseApp = initializeApp(FirebaseApp);
  }
  database = getFirestore(firebaseApp);
  auth = getAuth(firebaseApp);
  storage = getStorage(firebaseApp);
};

// Ensure Firebase is initialized once
initializeFirebase();


const baseURL = "https://us-central1-lovechannel-app.cloudfunctions.net/api/"
const paystack = "pk_live_9266a6f401b30dcf10857976c69476c867f2b072"
export { auth,storage, database , baseURL, paystack};
;
