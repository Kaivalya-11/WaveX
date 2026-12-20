import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  GoogleAuthProvider,
  initializeAuth,
  signInWithCredential,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import * as FirebaseAuth from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBEWkp2f2r_Bvv9cHgY_hoB7OvuzFya82c',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'wavex-new.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'wavex-new',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'wavex-new.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '436498550744',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:436498550744:web:123177db56c9bd528eacad',
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-9ZE4M5T2TX',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirebaseAuth(): Auth {
  if (Platform.OS === 'web') {
    return getAuth(app);
  }
  try {
    const getRNPersistence = (FirebaseAuth as unknown as {
      getReactNativePersistence?: (storage: typeof AsyncStorage) => unknown;
    }).getReactNativePersistence;

    if (typeof getRNPersistence === 'function') {
      return initializeAuth(app, {
        persistence: getRNPersistence(AsyncStorage) as never,
      });
    }
  } catch {
    // Already initialized during Fast Refresh
  }
  return getAuth(app);
}

export const auth = createFirebaseAuth();
export const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogleTokens(idToken?: string | null, accessToken?: string | null): Promise<User> {
  if (!idToken && !accessToken) {
    throw new Error('Google sign-in did not return an authentication token.');
  }
  const credential = GoogleAuthProvider.credential(idToken || undefined, accessToken || undefined);
  const result = await signInWithCredential(auth, credential);
  return result.user;
}

export async function loginWithGoogleWeb(): Promise<User> {
  if (Platform.OS !== 'web') {
    throw new Error('Use Expo AuthSession on native platforms.');
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export const logoutUser = () => signOut(auth);
