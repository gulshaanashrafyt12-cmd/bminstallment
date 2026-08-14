import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC5X3Dx8q6pTRbmKkSSDCve8V54b8ifWTc",
  authDomain: "installmentsbm.firebaseapp.com",
  projectId: "installmentsbm",
  storageBucket: "installmentsbm.firebasestorage.app",
  messagingSenderId: "913186085840",
  appId: "1:913186085840:web:464112755e9e95f55a37d5",
  measurementId: "G-2G9WV78L0N"
};

// Initialize Firebase safely
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

export { app, db };

/**
 * Save collection data directly to Firebase Firestore
 * @param {string} collectionName 
 * @param {any} data 
 */
export async function saveToFirebase(collectionName, data) {
  try {
    if (!db) return;
    const docRef = doc(db, 'brother_mobiles_db', collectionName);
    await setDoc(docRef, { data, updatedAt: Date.now() }, { merge: true });
  } catch (error) {
    console.warn(`[Firebase] Error saving ${collectionName}:`, error.message);
  }
}

/**
 * Load collection data directly from Firebase Firestore
 * @param {string} collectionName 
 * @param {any} fallbackData 
 */
export async function loadFromFirebase(collectionName, fallbackData) {
  try {
    if (!db) return fallbackData;
    const docRef = doc(db, 'brother_mobiles_db', collectionName);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists() && docSnap.data()?.data !== undefined) {
      return docSnap.data().data;
    }
    return fallbackData;
  } catch (error) {
    console.warn(`[Firebase] Error loading ${collectionName}:`, error.message);
    return fallbackData;
  }
}

/**
 * Subscribe to Realtime Updates from Firebase Firestore
 * @param {string} collectionName 
 * @param {Function} callback 
 */
export function subscribeToFirebase(collectionName, callback) {
  try {
    if (!db) return () => {};
    const docRef = doc(db, 'brother_mobiles_db', collectionName);
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data()?.data !== undefined) {
        callback(docSnap.data().data);
      }
    }, (error) => {
      console.warn(`[Firebase] Realtime sync error for ${collectionName}:`, error.message);
    });
  } catch (e) {
    return () => {};
  }
}
