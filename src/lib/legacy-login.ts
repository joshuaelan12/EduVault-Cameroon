'use client';

import { createUserWithEmailAndPassword, signInWithEmailAndPassword, type Auth, type User } from 'firebase/auth';
import { legacyFirebaseConfig } from '@/firebase/legacy-config';

export type SyncResult = { migrated: boolean; restored: boolean; admin: boolean; emailVerified: boolean };

/** Asks the server to bring this account up to date (move or restore an old account, admin access). */
export async function syncAccount(user: User, legacyIdToken?: string): Promise<SyncResult | null> {
  try {
    const res = await fetch('/api/account/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken(true)}` },
      body: JSON.stringify(legacyIdToken ? { legacyIdToken } : {}),
    });
    if (!res.ok) return null;
    return (await res.json()) as SyncResult;
  } catch {
    return null;
  }
}

/** Checks an email and password against the previous Firebase project. Returns its login token, or null. */
async function legacySignIn(email: string, password: string): Promise<string | null> {
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${legacyFirebaseConfig.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.idToken === 'string' ? data.idToken : null;
  } catch {
    return null;
  }
}

/** Sends the old project's "reset your password" email (for accounts not moved yet). */
export async function sendLegacyPasswordReset(email: string) {
  try {
    await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${legacyFirebaseConfig.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }),
    });
  } catch {
    /* the old project may be gone */
  }
}

const NOT_FOUND = new Set(['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password', 'auth/invalid-login-credentials']);

/**
 * If this email and password belong to an account in the previous Firebase project, creates the
 * account here with the same password and copies the old profile and purchases. Returns the new
 * login, or null when there is no such old account. Throws if the email is already used here.
 */
export async function moveLegacyAccount(auth: Auth, email: string, password: string, onMoving?: () => void) {
  const legacyToken = await legacySignIn(email, password);
  if (!legacyToken) return null;
  onMoving?.();
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await syncAccount(cred.user, legacyToken);
  return cred;
}

/**
 * Logs in. Students who registered before the move to the new Firebase project do not exist
 * here yet: if their email and password are right for the old project, their account is
 * created here with the same password and their purchases are copied over. They notice nothing.
 * `onMoving` is called while that happens, to show a message.
 */
export async function signInWithMigration(auth: Auth, email: string, password: string, onMoving?: () => void) {
  try {
    return await signInWithEmailAndPassword(auth, email, password);
  } catch (e: any) {
    if (!NOT_FOUND.has(e?.code)) throw e;
    try {
      const cred = await moveLegacyAccount(auth, email, password, onMoving);
      if (cred) return cred;
    } catch (e2: any) {
      // An account with this email already exists here, with another password.
      if (e2?.code !== 'auth/email-already-in-use') throw e2;
    }
    throw e;
  }
}

/** Friendly text for Firebase login and registration errors. */
export function authErrorMessage(e: any): string {
  switch (e?.code) {
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Wrong email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'No internet connection. Please check your connection and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please log in instead.';
    case 'auth/weak-password':
      return 'Please choose a password of at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    default:
      return e?.message || 'Something went wrong. Please try again.';
  }
}
