import 'server-only';
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';

/**
 * Firebase Admin SDK for the server (Netlify functions). It needs the project's service account
 * key in the FIREBASE_SERVICE_ACCOUNT environment variable: the JSON file from Firebase console →
 * Project settings → Service accounts → Generate new private key (raw JSON or base64 of it).
 * With the Firebase emulators running (FIRESTORE_EMULATOR_HOST set) no key is needed.
 */

export class ServerNotConfigured extends Error {
  constructor() {
    super('The server is missing its Firebase key (FIREBASE_SERVICE_ACCOUNT).');
  }
}

function readServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (!raw) return null;
  try {
    const json = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
    const sa = JSON.parse(json);
    // Netlify sometimes keeps the private key's line breaks as "\n" text.
    if (typeof sa.private_key === 'string') sa.private_key = sa.private_key.replace(/\\n/g, '\n');
    return sa;
  } catch {
    console.error('[firebase-admin] FIREBASE_SERVICE_ACCOUNT is not valid JSON');
    return null;
  }
}

let app: App | null = null;

function adminApp(): App {
  if (app) return app;
  const existing = getApps().find((a) => a.name === 'server');
  if (existing) return (app = existing);
  const emulated = !!process.env.FIRESTORE_EMULATOR_HOST;
  const sa = readServiceAccount();
  if (!sa && !emulated) throw new ServerNotConfigured();
  if (sa && sa.project_id && sa.project_id !== firebaseConfig.projectId)
    console.error(`[firebase-admin] The key is for project "${sa.project_id}" but the site uses "${firebaseConfig.projectId}".`);
  app = initializeApp(sa ? { credential: cert(sa), projectId: firebaseConfig.projectId } : { projectId: firebaseConfig.projectId }, 'server');
  return app;
}

export const adminAuth = () => getAuth(adminApp());
export const adminDb = () => getFirestore(adminApp());

/** Email addresses that become admins once verified (ADMIN_EMAILS, comma separated). */
export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}
