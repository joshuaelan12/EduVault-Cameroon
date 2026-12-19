import { NextRequest } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { adminAuth, adminDb, adminEmails } from '@/lib/firebase-admin';
import { authErrorResponse, bearer, readLegacyAccount, verifyIdToken, verifyLegacyIdToken } from '@/lib/server-auth';
import { backupAccountFor, markBackupClaimed, mergeLegacyAccount } from '@/lib/account-migration';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/**
 * Brings a signed-in account up to date. Called by the browser after logging in.
 *
 * 1. With `legacyIdToken` (the student just proved their old password): copy their profile,
 *    purchases and payments from the previous Firebase project, read with that old login.
 * 2. Otherwise, once the email is confirmed: restore from the admin's imported backup.
 * 3. Make the account an admin if its confirmed email is listed in ADMIN_EMAILS.
 */
export async function POST(req: NextRequest) {
  try {
    const me = await verifyIdToken(bearer(req));
    const body = await req.json().catch(() => ({}));
    const db = adminDb();
    const out = { migrated: false, restored: false, admin: false, emailVerified: me.emailVerified };

    if (typeof body?.legacyIdToken === 'string' && body.legacyIdToken.length < 5000) {
      const old = await verifyLegacyIdToken(body.legacyIdToken);
      if (!me.email || old.email !== me.email) return Response.json({ error: 'These accounts do not match.' }, { status: 403 });
      // The old project had already confirmed this email: keep that.
      if (old.emailVerified && !me.emailVerified) {
        await adminAuth().updateUser(me.uid, { emailVerified: true });
        out.emailVerified = me.emailVerified = true;
      }
      try {
        const acc = await readLegacyAccount(old.uid, body.legacyIdToken);
        if (acc.profile) {
          out.migrated = await mergeLegacyAccount(me.uid, me.email, { legacyUid: old.uid, ...acc }, 'login');
          await markBackupClaimed(me.email, me.uid);
        }
      } catch (e) {
        console.error('[sync] reading the old account failed, falling back to the backup', e);
      }
    }

    if (!out.migrated && me.emailVerified && me.email) {
      const profile = (await db.collection('users').doc(me.uid).get()).data();
      if (!profile?.legacyUid) {
        const acc = await backupAccountFor(me.email, me.uid);
        if (acc?.profile) {
          out.restored = await mergeLegacyAccount(me.uid, me.email, acc, 'backup');
          if (out.restored) await markBackupClaimed(me.email, me.uid);
        }
      }
    }

    // ADMIN_EMAILS decides who is an admin: added when listed (with a confirmed email),
    // removed when no longer listed.
    const adminRef = db.collection('admins').doc(me.uid);
    const listed = adminEmails();
    if (me.emailVerified && me.email && listed.includes(me.email)) {
      await adminRef.set({ email: me.email, since: FieldValue.serverTimestamp() }, { merge: true });
      out.admin = true;
    } else if (listed.length && (await adminRef.get()).exists) {
      await adminRef.delete();
    }

    return Response.json(out, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    const handled = authErrorResponse(e);
    if (handled) return handled;
    console.error('[sync] failed', e);
    return Response.json({ error: 'Could not update your account. Please try again.' }, { status: 500 });
  }
}
