import { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { importBackupChunk } from '@/lib/account-migration';
import { authErrorResponse, bearer, verifyIdToken } from '@/lib/server-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Admin only: stores one chunk of a backup file from the previous Firebase project. */
export async function POST(req: NextRequest) {
  try {
    const me = await verifyIdToken(bearer(req));
    if (!(await adminDb().collection('admins').doc(me.uid).get()).exists)
      return Response.json({ error: 'Only admins can import a backup.' }, { status: 403 });
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return Response.json({ error: 'Bad request.' }, { status: 400 });
    const list = (v: unknown) => (Array.isArray(v) ? v.slice(0, 2000) : []);
    const counts = await importBackupChunk({
      users: list(body.users),
      payments: list(body.payments),
      contactMessages: list(body.contactMessages),
      announcements: list(body.announcements),
    });
    return Response.json(counts);
  } catch (e) {
    const handled = authErrorResponse(e);
    if (handled) return handled;
    console.error('[admin/import] failed', e);
    return Response.json({ error: 'Import failed. Please try again.' }, { status: 500 });
  }
}
