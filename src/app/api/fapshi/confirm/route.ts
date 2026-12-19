import { NextRequest } from 'next/server';
import { applyFapshiPayment } from '@/lib/fapshi-server';
import { authErrorResponse, bearer, verifyIdToken } from '@/lib/server-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Called by the dashboard while it waits for a payment the student started: checks the
 * transaction with Fapshi and, once it succeeded, records it and unlocks what was bought.
 * Only the server can unlock anything; the browser just asks.
 */
export async function POST(req: NextRequest) {
  try {
    const { uid } = await verifyIdToken(bearer(req));
    const body = await req.json().catch(() => ({}));
    const transId = typeof body?.transId === 'string' ? body.transId : '';
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(transId)) return Response.json({ error: 'transId is required' }, { status: 400 });
    const result = await applyFapshiPayment(transId, uid, { paperTitle: body?.paperTitle, paperId: body?.paperId });
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    const handled = authErrorResponse(e);
    if (handled) return handled;
    console.error('[fapshi/confirm] failed', e);
    return Response.json({ status: 'PENDING' }, { status: 200 });
  }
}
