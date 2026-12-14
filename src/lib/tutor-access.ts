import 'server-only';
import { startOfCameroonDay } from '@/lib/pricing';
import { AuthError, fsBool, fsNumber, fsString, patchProfile, readProfile, verifyIdToken } from '@/lib/server-auth';

/** Questions a student can ask the AI tutor per day (Cameroon time), across all papers. */
export const TUTOR_DAILY_LIMIT = 30;

/** Today's date in Cameroon, e.g. 2026-12-14. */
export function cameroonDay(now = new Date()) {
  return new Date(startOfCameroonDay(now).getTime() + 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * Backup counter for this server instance. The main counter lives on the student's profile
 * (tutorDay / tutorCount); this one stops someone who resets their profile counter from
 * hammering a warm instance.
 */
const memory = new Map<string, { day: string; count: number }>();

/**
 * Checks that the student may ask one more AI tutor question: signed in, account activated and
 * under the daily limit. Throws an AuthError explaining why not. Call `commit()` once the
 * question is really going to the AI, to count it.
 */
export async function checkTutorAccess(token: string | null | undefined) {
  const uid = await verifyIdToken(token);
  const profile = await readProfile(uid, token!);
  if (!profile.exists || !fsBool(profile, 'isActive'))
    throw new AuthError('Activate your account (500 XAF, once) to use the AI tutor.', 403);

  const day = cameroonDay();
  const saved = fsString(profile, 'tutorDay') === day ? fsNumber(profile, 'tutorCount') : 0;
  const mem = memory.get(uid);
  const used = Math.max(saved, mem?.day === day ? mem.count : 0);
  if (used >= TUTOR_DAILY_LIMIT)
    throw new AuthError(`You have asked ${TUTOR_DAILY_LIMIT} questions today. The AI tutor will be back for you tomorrow.`, 429);

  return {
    uid,
    remaining: TUTOR_DAILY_LIMIT - used - 1,
    async commit() {
      memory.set(uid, { day, count: used + 1 });
      if (memory.size > 5000) memory.delete(memory.keys().next().value!);
      try {
        await patchProfile(uid, token!, { tutorDay: day, tutorCount: used + 1 });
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
