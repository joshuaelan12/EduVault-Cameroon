import { NextRequest, NextResponse } from 'next/server';
import { PRICES, isPurpose, type PaymentPurpose } from '@/lib/pricing';
import { authErrorResponse, bearer, verifyIdToken } from '@/lib/server-auth';

const BASE_URL = process.env.FAPSHI_BASE_URL || 'https://sandbox.fapshi.com';
const API_USER = process.env.FAPSHI_API_USER!;
const API_KEY  = process.env.FAPSHI_API_KEY!;
const APP_URL  = process.env.NEXT_PUBLIC_APP_URL || 'https://cameroonpastquestions.com';

const MESSAGES: Record<PaymentPurpose, string> = {
  activation: 'Cameroon Past Questions - Account Activation',
  paper: 'Cameroon Past Questions - Paper Download',
  pass: 'Cameroon Past Questions - Download Pass',
};

export async function POST(req: NextRequest) {
  try {
    // Who is paying comes from their verified login, never from the request body.
    const me = await verifyIdToken(bearer(req));
    const uid = me.uid;
    const email = me.email;
    const { purpose: rawPurpose, paperId, returnTo } = await req.json();
    // Older clients send no purpose: that was always the activation.
    const purpose: PaymentPurpose = rawPurpose === undefined ? 'activation' : rawPurpose;
    if (!isPurpose(purpose)) {
      return NextResponse.json({ error: 'Unknown payment type' }, { status: 400 });
    }
    if (purpose === 'paper' && (typeof paperId !== 'string' || !/^[a-z0-9-]{1,160}$/.test(paperId))) {
      return NextResponse.json({ error: 'paperId is required' }, { status: 400 });
    }
    // Only send people back to a dashboard page on this site.
    const back = typeof returnTo === 'string' && /^\/dashboard(\/[a-z0-9\-/]*)?$/.test(returnTo) ? returnTo : '/dashboard';

    // The amount is always decided here, never by the browser.
    // initiate-pay returns a hosted Fapshi checkout link. The user enters their
    // MTN/Orange number on Fapshi's page, so no phone validation is needed here.
    const body: Record<string, unknown> = {
      amount: PRICES[purpose],
      message: MESSAGES[purpose],
      redirectUrl: `${APP_URL}${back}`,
      externalId: uid, // read back from payment-status to check who paid
    };
    if (email) body.email = email;
    // Fapshi stores this with the transaction, so a purchase can be checked against the paper.
    if (purpose === 'paper' && paperId.length <= 100) body.userId = paperId;

    const res = await fetch(`${BASE_URL}/initiate-pay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apiuser: API_USER,
        apikey: API_KEY,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok || !data.link) {
      return NextResponse.json(
        { error: data.message || 'Payment initiation failed' },
        { status: res.ok ? 502 : res.status }
      );
    }

    return NextResponse.json({ link: data.link, transId: data.transId, amount: PRICES[purpose] });
  } catch (err: any) {
    const handled = authErrorResponse(err);
    if (handled) return handled;
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
