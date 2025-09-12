

import { initializeApp, getApp, getApps } from "firebase/app";
import { getStorage } from 'firebase/storage';
import { getFirestore } from 'firebase/firestore';
import { Auth, getAuth } from 'firebase/auth';

// Define Firebase configuration from environment variables
const FirebaseApp = {
  apiKey: "AIzaSyBqZFIJb9hh-R0IJ0UlHU3FbV_GGotIUv4",
  authDomain: "lovechannel-stagging.firebaseapp.com",
  projectId: "lovechannel-stagging",
  storageBucket: "lovechannel-stagging.appspot.com",
  messagingSenderId: "7835997190",
  appId: "1:7835997190:web:91efab57963261bbc69f87"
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


initializeFirebase();
const baseURL = "http://localhost:3000/"
const paystack = "pk_test_48256157c6cfb8b7b21cec71d0eeb4c699318218"
export { auth,storage, database, baseURL , paystack};

