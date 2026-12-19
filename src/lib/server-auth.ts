import 'server-only';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { legacyFirebaseConfig } from '@/firebase/legacy-config';
import { adminAuth, ServerNotConfigured } from '@/lib/firebase-admin';

export class AuthError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

/** Reads the bearer token from a request's Authorization header. */
export function bearer(req: Request) {
  const h = req.headers.get('authorization') ?? '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : null;
}

export type SignedInUser = { uid: string; email: string | null; emailVerified: boolean };

/** Verifies a login token from the current Firebase project. */
export async function verifyIdToken(token: string | null | undefined): Promise<SignedInUser> {
  if (!token) throw new AuthError('Please log in again.', 401);
  try {
    const d = await adminAuth().verifyIdToken(token);
    return { uid: d.uid, email: d.email?.toLowerCase() ?? null, emailVerified: d.email_verified === true };
  } catch (e) {
    if (e instanceof ServerNotConfigured) throw e;
    throw new AuthError('Your session has expired. Please refresh the page.', 401);
  }
}

/** Turns "server not configured" and auth errors into JSON responses; rethrows anything else. */
export function authErrorResponse(e: unknown): Response | null {
  if (e instanceof AuthError) return Response.json({ error: e.message }, { status: e.status });
  if (e instanceof ServerNotConfigured) {
    console.error('[server]', e.message);
    return Response.json({ error: 'This feature is being set up. Please try again later.' }, { status: 503 });
  }
  return null;
}

/* ----------------------------------------------------------------- old project */

const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

/** Verifies a login token from the previous Firebase project (signature, issuer, audience, expiry). */
export async function verifyLegacyIdToken(token: string): Promise<SignedInUser> {
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${legacyFirebaseConfig.projectId}`,
      audience: legacyFirebaseConfig.projectId,
    });
    if (!payload.sub) throw new Error('no subject');
    return {
      uid: payload.sub,
      email: typeof payload.email === 'string' ? payload.email.toLowerCase() : null,
      emailVerified: payload.email_verified === true,
    };
  } catch {
    throw new AuthError('Could not confirm your previous account. Please log in again.', 401);
  }
}

type RestValue = {
  nullValue?: null;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  stringValue?: string;
  mapValue?: { fields?: Record<string, RestValue> };
  arrayValue?: { values?: RestValue[] };
  referenceValue?: string;
  geoPointValue?: { latitude: number; longitude: number };
};

/**
 * Firestore REST values -> the same plain shape as the admin backup file
 * (timestamps become {"__time": ISO}), so both sources go through one importer.
 */
export function fromRest(v: RestValue): unknown {
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('timestampValue' in v) return { __time: v.timestampValue };
  if ('stringValue' in v) return v.stringValue;
  if ('referenceValue' in v) return { __ref: v.referenceValue };
  if ('geoPointValue' in v) return { __geo: [v.geoPointValue!.latitude, v.geoPointValue!.longitude] };
  if ('arrayValue' in v) return (v.arrayValue?.values ?? []).map(fromRest);
  if ('mapValue' in v) return fromRestFields(v.mapValue?.fields ?? {});
  return null;
}
export const fromRestFields = (f: Record<string, RestValue>) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, fromRest(v)]));

const legacyDocs = `https://firestore.googleapis.com/v1/projects/${legacyFirebaseConfig.projectId}/databases/(default)/documents`;

/** Reads the student's own profile and payment records from the old project, as that student. */
export async function readLegacyAccount(uid: string, token: string) {
  const headers = { Authorization: `Bearer ${token}` };
  const res = await fetch(`${legacyDocs}/users/${encodeURIComponent(uid)}`, { headers, cache: 'no-store' });
  if (res.status !== 200 && res.status !== 404) throw new Error(`old profile read failed (${res.status})`);
  const profile = res.status === 200 ? (fromRestFields((await res.json()).fields ?? {}) as Record<string, unknown>) : null;

  const payments: { id: string; data: Record<string, unknown> }[] = [];
  let pageToken = '';
  for (let i = 0; i < 20; i++) {
    const r = await fetch(`${legacyDocs}/users/${encodeURIComponent(uid)}/payments?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`, {
      headers,
      cache: 'no-store',
    });
    if (!r.ok) break; // payment history is a nice-to-have; the profile is what matters
    const j = await r.json();
    for (const d of j.documents ?? []) payments.push({ id: String(d.name).split('/').pop()!, data: fromRestFields(d.fields ?? {}) as Record<string, unknown> });
    if (!j.nextPageToken) break;
    pageToken = j.nextPageToken;
  }
  return { profile, payments };
}
