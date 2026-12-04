import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = process.env.FAPSHI_BASE_URL || 'https://sandbox.fapshi.com';
const API_USER = process.env.FAPSHI_API_USER!;
const API_KEY  = process.env.FAPSHI_API_KEY!;
const APP_URL  = process.env.NEXT_PUBLIC_APP_URL || 'https://cameroonpastquestions.com';

export async function POST(req: NextRequest) {
  try {
    const { uid, phone } = await req.json();

    if (!uid || !phone) {
      return NextResponse.json({ error: 'uid and phone are required' }, { status: 400 });
    }

    // Normalise phone → 237XXXXXXXXX
    const digits = phone.replace(/\D/g, '');
    const formatted = digits.startsWith('237') ? digits : `237${digits}`;

    if (formatted.length < 11 || formatted.length > 12) {
      return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 });
    }

    const res = await fetch(`${BASE_URL}/initiate-pay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apiuser: API_USER,
        apikey: API_KEY,
      },
      body: JSON.stringify({
        amount: 500,
        phone: formatted,
        message: 'EduVault Cameroon - Account Activation',
        redirectUrl: `${APP_URL}/dashboard`,
        webhookUrl: `${APP_URL}/api/fapshi/webhook`,
        userId: uid,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || 'Payment initiation failed' },
        { status: res.status }
      );
    }

    return NextResponse.json({ link: data.link, transId: data.transId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
