import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Platform, TurboModuleRegistry } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { onAuthStateChanged } from 'firebase/auth';
import { UserPreferences, UserProfile } from '../types/music';
import {
  checkBackendHealth,
  initApiBaseUrl,
  syncUserApi,
  updatePreferencesApi,
} from '../services/api';
import {
  auth,
  loginWithGoogleWeb,
  logoutUser,
  signInWithGoogleTokens,
} from '../services/firebase';

WebBrowser.maybeCompleteAuthSession();

type NativeGoogleSigninModule = typeof import('@react-native-google-signin/google-signin');

function getNativeGoogleSignin(): NativeGoogleSigninModule | null {
  if (Platform.OS === 'web') return null;
  if (!TurboModuleRegistry.get('RNGoogleSignin')) {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@react-native-google-signin/google-signin') as NativeGoogleSigninModule;
    return mod?.GoogleSignin ? mod : null;
  } catch {
    return null;
  }
}

const PREFS_STORAGE_KEY = 'wavex_mobile_prefs';

const DEFAULT_PREFERENCES: UserPreferences = {
  audioQuality: 320,
  cellularQuality: 160,
  downloadQuality: 320,
  wifiOnlyDownloads: true,
  gaplessPlayback: true,
  normalizeVolume: true,
  autoplay: true,
  backgroundPlayback: true,
  explicitContent: false,
  searchView: 'list',
};

const GUEST_USER: UserProfile = {
  googleId: 'wavex-mobile-guest',
  name: 'Guest',
  email: '',
  avatar: 'https://api.dicebear.com/9.x/thumbs/png?seed=WaveX',
  preferences: DEFAULT_PREFERENCES,
};

interface AuthContextType {
  user: UserProfile;
  isAuthenticated: boolean;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  preferences: UserPreferences;
  backendOnline: boolean;
  pingBackend: () => Promise<boolean>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: GUEST_USER,
  isAuthenticated: false,
  authReady: false,
  authLoading: false,
  authError: null,
  preferences: DEFAULT_PREFERENCES,
  backendOnline: false,
  pingBackend: async () => false,
  signInWithGoogle: async () => {},
  signOut: async () => {},
  updatePreferences: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(GUEST_USER);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [backendOnline, setBackendOnline] = useState(false);

  const webClientId = (process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '').trim();
  const androidClientId = (process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || webClientId).trim();
  const iosClientId = (process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || webClientId).trim();

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: webClientId || 'unconfigured',
    androidClientId: androidClientId || 'unconfigured',
    iosClientId: iosClientId || 'unconfigured',
  });

  // Configure native in-app Google Sign-In when running in a Dev Build / standalone APK
  useEffect(() => {
    const nativeGoogle = getNativeGoogleSignin();
    if (nativeGoogle && webClientId) {
      try {
        nativeGoogle.GoogleSignin.configure({
          webClientId,
          offlineAccess: false,
        });
      } catch {
        // Ignore if native module is unavailable in Expo Go
      }
    }
  }, [webClientId]);

  const pingBackend = async (): Promise<boolean> => {
    try {
      const res = await checkBackendHealth();
      const ok = res?.status === 'ok' || res?.status === 'degraded';
      setBackendOnline(ok);
      return ok;
    } catch {
      setBackendOnline(false);
      return false;
    }
  };

  useEffect(() => {
    initApiBaseUrl().then(() => pingBackend());
    AsyncStorage.getItem(PREFS_STORAGE_KEY)
      .then((saved) => {
        if (saved) {
          const parsed = JSON.parse(saved);
          setUser((prev) => ({ ...prev, preferences: { ...DEFAULT_PREFERENCES, ...parsed } }));
        }
      })
      .catch(() => {});
  }, []);

  // Handle Google OAuth response fallback (Expo Go)
  useEffect(() => {
    if (!response) return;
    if (response.type === 'success') {
      setAuthLoading(true);
      setAuthError(null);
      const idToken = response.params?.id_token;
      const accessToken = response.authentication?.accessToken;
      signInWithGoogleTokens(idToken, accessToken)
        .catch((err) => {
          setAuthError(err instanceof Error ? err.message : 'Firebase Google sign-in failed.');
        })
        .finally(() => setAuthLoading(false));
    } else if (response.type === 'error') {
      setAuthError(response.error?.message || 'Google sign-in failed.');
      setAuthLoading(false);
    } else if (response.type === 'cancel' || response.type === 'dismiss') {
      setAuthLoading(false);
    }
  }, [response]);

  // Listen to Firebase Auth state and sync with WaveX backend MongoDB
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setIsAuthenticated(true);
        const baseProfile: UserProfile = {
          googleId: fbUser.uid,
          name: fbUser.displayName || 'WaveX Listener',
          email: fbUser.email || '',
          avatar: fbUser.photoURL || GUEST_USER.avatar,
          preferences: user.preferences,
        };
        setUser(baseProfile);

        try {
          const synced = await syncUserApi({
            googleId: baseProfile.googleId,
            name: baseProfile.name,
            email: baseProfile.email,
            avatar: baseProfile.avatar,
          });
          if (synced) {
            setUser({
              ...baseProfile,
              preferences: synced.preferences || baseProfile.preferences,
            });
          }
        } catch {
          // Offline / DB degraded fallback
        }
      } else {
        setIsAuthenticated(false);
        setUser((prev) => ({
          ...GUEST_USER,
          preferences: prev.preferences || DEFAULT_PREFERENCES,
        }));
      }
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    if (Platform.OS === 'web') {
      setAuthLoading(true);
      try {
        await loginWithGoogleWeb();
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!webClientId && !androidClientId) {
      setAuthError(
        'Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in wavex_app/.env to enable Google Sign-In.'
      );
      return;
    }

    // Try native in-app Google Sign-In popup first (no browser redirect)
    const nativeGoogle = getNativeGoogleSignin();
    if (nativeGoogle) {
      setAuthLoading(true);
      try {
        await nativeGoogle.GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        const result = await nativeGoogle.GoogleSignin.signIn();
        if (nativeGoogle.isSuccessResponse(result)) {
          await signInWithGoogleTokens(result.data.idToken, null);
        }
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        // If native module isn't linked (e.g. Expo Go), fall through to AuthSession
        if (!msg.includes('RNGoogleSignin') && !msg.includes('TurboModuleRegistry')) {
          if (msg.includes('DEVELOPER_ERROR')) {
            setAuthError(
              'Google Sign-In DEVELOPER_ERROR: Add your EAS Android Keystore SHA-1 fingerprint to Firebase Console (wavex-new -> com.wavex.app) and ensure EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is set.'
            );
          } else {
            setAuthError(msg);
          }
          return;
        }
      } finally {
        setAuthLoading(false);
      }
    }

    // Fallback for Expo Go where native RNGoogleSignin is not bundled
    if (!request) {
      setAuthError('Google Sign-In is still initializing. Please try again.');
      return;
    }

    setAuthLoading(true);
    await promptAsync();
  };

  const signOut = async () => {
    setAuthError(null);
    const nativeGoogle = getNativeGoogleSignin();
    if (nativeGoogle) {
      try {
        await nativeGoogle.GoogleSignin.signOut();
      } catch {
        // Ignore if not signed in via native module
      }
    }
    await logoutUser();
  };

  const updatePreferences = async (patch: Partial<UserPreferences>): Promise<void> => {
    const nextPrefs = { ...user.preferences, ...patch };
    setUser((prev) => ({ ...prev, preferences: nextPrefs }));
    await AsyncStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(nextPrefs));
    if (isAuthenticated && user.googleId) {
      try {
        await updatePreferencesApi(user.googleId, patch);
      } catch {
        // Local preferences already saved
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        authReady,
        authLoading,
        authError,
        preferences: user.preferences || DEFAULT_PREFERENCES,
        backendOnline,
        pingBackend,
        signInWithGoogle,
        signOut,
        updatePreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
