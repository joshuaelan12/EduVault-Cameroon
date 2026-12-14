import 'server-only';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { firebaseConfig } from '@/firebase/config';

/**
 * Server-side checks for signed-in students, without the Firebase Admin SDK.
 *
 * - The browser sends its Firebase ID token. We verify its signature against Google's public
 *   keys, so nobody can pretend to be someone else.
 * - We then read and update the student's own profile through the Firestore REST API using
 *   that same token, so the published Firestore rules apply exactly as they do in the app.
 */

const PROJECT = firebaseConfig.projectId;
const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

export class AuthError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

/** Verifies a Firebase ID token and returns the user's uid. */
export async function verifyIdToken(token: string | null | undefined): Promise<string> {
  if (!token) throw new AuthError('Please log in again.', 401);
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${PROJECT}`,
      audience: PROJECT,
    });
    if (!payload.sub) throw new Error('no subject');
    return payload.sub;
  } catch {
    throw new AuthError('Your session has expired. Please refresh the page.', 401);
  }
}

/** Reads the bearer token from a request's Authorization header. */
export function bearer(req: Request) {
  const h = req.headers.get('authorization') ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : null;
}

type FsValue = { stringValue?: string; integerValue?: string; booleanValue?: boolean; doubleValue?: number };
export type Profile = { exists: boolean; fields: Record<string, FsValue> };

const docUrl = (uid: string) =>
  `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/users/${encodeURIComponent(uid)}`;

/** Reads users/{uid} as that user. */
export async function readProfile(uid: string, token: string): Promise<Profile> {
  const res = await fetch(docUrl(uid), { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (res.status === 404) return { exists: false, fields: {} };
  if (!res.ok) throw new AuthError('Could not check your account. Please try again.', 502);
  const data = await res.json();
  return { exists: true, fields: data.fields ?? {} };
}

/** Updates some top-level string/number fields of users/{uid} as that user. */
export async function patchProfile(uid: string, token: string, values: Record<string, string | number>) {
  const params = new URLSearchParams();
  for (const k of Object.keys(values)) params.append('updateMask.fieldPaths', k);
  params.append('currentDocument.exists', 'true');
  const fields: Record<string, FsValue> = {};
  for (const [k, v] of Object.entries(values)) fields[k] = typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v };
  const res = await fetch(`${docUrl(uid)}?${params}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) throw new Error(`Profile update failed (${res.status})`);
}

export const fsString = (p: Profile, k: string) => p.fields[k]?.stringValue ?? null;
export const fsNumber = (p: Profile, k: string) => {
  const v = p.fields[k];
  if (!v) return 0;
  return Number(v.integerValue ?? v.doubleValue ?? 0) || 0;
};
export const fsBool = (p: Profile, k: string) => p.fields[k]?.booleanValue === true;
