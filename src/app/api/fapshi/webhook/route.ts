import { NextRequest, NextResponse } from 'next/server';
import { applyFapshiPayment, fapshiStatus, uidForExternalId } from '@/lib/fapshi-server';
import { ServerNotConfigured } from '@/lib/firebase-admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Fapshi calls this when a payment changes status. We never trust the payload: the transaction
 * is read back from Fapshi, and its externalId says whose it is (an account in this project, or
 * one moved here from the previous project). The dashboard does the same while the student
 * waits, so whichever comes first unlocks the purchase; the other finds it already done.
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json().catch(() => ({}));
    const transId = typeof payload?.transId === 'string' ? payload.transId : '';
    if (!transId) return NextResponse.json({ error: 'Missing transId' }, { status: 400 });

    const st = await fapshiStatus(transId);
    if (!st || st.status !== 'SUCCESSFUL') return NextResponse.json({ received: true, applied: false });
    if (!st.externalId) {
      console.error(`[Fapshi] No externalId on transaction ${transId}`);
      return NextResponse.json({ received: true, applied: false });
    }
    const uid = await uidForExternalId(st.externalId);
    if (!uid) {
      // A student from the old project who has not logged in since the move: their first
      // login moves the account, and the dashboard then confirms the payment.
      console.warn(`[Fapshi] No account yet for ${st.externalId} (transaction ${transId})`);
      return NextResponse.json({ received: true, applied: false });
    }
    const result = await applyFapshiPayment(transId, uid);
    console.log(`[Fapshi] ${transId} for ${uid}: ${result.status}${'purpose' in result ? ` (${result.purpose})` : ''}`);
    return NextResponse.json({ received: true, applied: result.status === 'SUCCESSFUL' });
  } catch (err: any) {
    if (err instanceof ServerNotConfigured) console.error('[Fapshi webhook]', err.message);
    else console.error('[Fapshi webhook error]', err);
    // 500 makes Fapshi retry later.
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
