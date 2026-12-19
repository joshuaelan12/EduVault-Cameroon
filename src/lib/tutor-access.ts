import 'server-only';
import { startOfCameroonDay } from '@/lib/pricing';
import { adminDb } from '@/lib/firebase-admin';
import { AuthError, verifyIdToken } from '@/lib/server-auth';

/** Questions a student can ask the AI tutor per day (Cameroon time), across all papers. */
export const TUTOR_DAILY_LIMIT = 30;

/** Today's date in Cameroon, e.g. 2026-12-14. */
export function cameroonDay(now = new Date()) {
  return new Date(startOfCameroonDay(now).getTime() + 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * Checks that the student may ask one more AI tutor question: signed in, account activated and
 * under the daily limit. Throws an AuthError explaining why not. Call `commit()` once the
 * question is really going to the AI, to count it. The count lives on the profile in fields
 * only the server can change, so the limit cannot be reset from the browser.
 */
export async function checkTutorAccess(token: string | null | undefined) {
  const { uid } = await verifyIdToken(token);
  const ref = adminDb().collection('users').doc(uid);
  const snap = await ref.get();
  const p = snap.data() ?? {};
  const isAdmin = (await adminDb().collection('admins').doc(uid).get()).exists;
  if (!isAdmin && p.isActive !== true) throw new AuthError('Activate your account (500 XAF, once) to use the AI tutor.', 403);

  const day = cameroonDay();
  const used = p.tutorDay === day ? Number(p.tutorCount) || 0 : 0;
  if (used >= TUTOR_DAILY_LIMIT)
    throw new AuthError(`You have asked ${TUTOR_DAILY_LIMIT} questions today. The AI tutor will be back for you tomorrow.`, 429);

  return {
    uid,
    remaining: TUTOR_DAILY_LIMIT - used - 1,
    async commit() {
      try {
        await ref.set({ tutorDay: day, tutorCount: used + 1 }, { merge: true });
      } catch (e) {
        console.error('[tutor] could not save the daily count', e);
      }
    },
  };
}

/** checkTutorAccess + commit in one step. */
export async function admitTutorQuestion(token: string | null | undefined) {
  const access = await checkTutorAccess(token);
  await access.commit();
  return access;
}
