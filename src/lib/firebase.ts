import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
} from 'firebase/auth';
import {
  getMessaging,
  getToken,
  onMessage,
  isSupported,
  type Messaging,
} from 'firebase/messaging';
import { FIREBASE_CONFIG, FIREBASE_VAPID_KEY, isFirebaseConfigured } from './config';

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let firebaseMessaging: Messaging | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured) return null;
  if (!firebaseApp) {
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
  }
  return firebaseApp;
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!firebaseAuth) {
    firebaseAuth = getAuth(app);
  }
  return firebaseAuth;
}

export async function loginWithFirebase(
  email: string,
  password: string
): Promise<{ idToken: string; uid: string; email: string }> {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error(
      'Firebase is not configured. Set VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID in .env.'
    );
  }
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const idToken = await cred.user.getIdToken();
  return {
    idToken,
    uid: cred.user.uid,
    email: cred.user.email || email,
  };
}

export async function logoutFirebase(): Promise<void> {
  const auth = getFirebaseAuth();
  if (auth) {
    await signOut(auth);
  }
}

export async function registerAdminWebPush(
  registerTokenCallback: (token: string) => Promise<unknown>
): Promise<string | null> {
  if (!isFirebaseConfigured || typeof window === 'undefined') return null;
  const supported = await isSupported().catch(() => false);
  if (!supported) return null;

  const app = getFirebaseApp();
  if (!app) return null;

  if (!firebaseMessaging) {
    firebaseMessaging = getMessaging(app);
  }

  if (Notification.permission === 'default') {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;
  } else if (Notification.permission !== 'granted') {
    return null;
  }

  const token = await getToken(firebaseMessaging, {
    vapidKey: FIREBASE_VAPID_KEY || undefined,
  });

  if (token) {
    await registerTokenCallback(token);
  }

  return token;
}

export async function subscribeForegroundPush(
  onNotification: (payload: { title?: string; body?: string; data?: Record<string, string> }) => void
): Promise<() => void> {
  if (!isFirebaseConfigured || typeof window === 'undefined') return () => {};
  const supported = await isSupported().catch(() => false);
  if (!supported) return () => {};

  const app = getFirebaseApp();
  if (!app) return () => {};
  if (!firebaseMessaging) {
    firebaseMessaging = getMessaging(app);
  }

  return onMessage(firebaseMessaging, (payload) => {
    onNotification({
      title: payload.notification?.title,
      body: payload.notification?.body,
      data: payload.data,
    });
  });
}
