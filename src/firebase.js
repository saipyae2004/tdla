import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCtSmExsVkT_e3VR79ITEKmUs9E2hwaOyY',
  authDomain: 'tdla-9f54f.firebaseapp.com',
  projectId: 'tdla-9f54f',
  storageBucket: 'tdla-9f54f.firebasestorage.app',
  messagingSenderId: '986009491582',
  appId: '1:986009491582:web:132e6a5fe31eb06ac6602f',
  measurementId: 'G-KM199GCTYB',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
