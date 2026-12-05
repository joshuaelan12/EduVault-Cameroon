import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = process.env.FAPSHI_BASE_URL || 'https://sandbox.fapshi.com';
const API_USER = process.env.FAPSHI_API_USER!;
const API_KEY  = process.env.FAPSHI_API_KEY!;
const APP_URL  = process.env.NEXT_PUBLIC_APP_URL || 'https://cameroonpastquestions.com';

export async function POST(req: NextRequest) {
  try {
    const { uid, email } = await req.json();

    if (!uid) {
      return NextResponse.json({ error: 'uid is required' }, { status: 400 });
    }

    // initiate-pay returns a hosted Fapshi checkout link. The user enters their
    // MTN/Orange number on Fapshi's page, so no phone validation is needed here.
    const body: Record<string, unknown> = {
      amount: 500,
      message: 'EduVault Cameroon - Account Activation',
      redirectUrl: `${APP_URL}/dashboard`,
      externalId: uid, // read back from payment-status to identify the user
    };
    if (email) body.email = email;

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

    return NextResponse.json({ link: data.link, transId: data.transId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
