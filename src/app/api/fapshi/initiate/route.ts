import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = process.env.FAPSHI_BASE_URL || 'https://sandbox.fapshi.com';
const API_USER = process.env.FAPSHI_API_USER!;
const API_KEY  = process.env.FAPSHI_API_KEY!;

export async function POST(req: NextRequest) {
  try {
    const { uid, phone } = await req.json();

    if (!uid || !phone) {
      return NextResponse.json({ error: 'uid and phone are required' }, { status: 400 });
    }

    // Normalise phone → 9-digit local number (6XXXXXXXX).
    // Accepts input like "677 12 34 56", "+237677123456" or "00237677123456".
    let local = String(phone).replace(/\D/g, '');
    if (local.startsWith('00237')) local = local.slice(5);
    else if (local.startsWith('237') && local.length === 12) local = local.slice(3);

    // Cameroon mobile numbers start with 6 (MTN/Orange) and are exactly 9 digits
    if (local.length !== 9 || !local.startsWith('6')) {
      return NextResponse.json({ error: 'Invalid phone number. Enter a valid MTN or Orange number (e.g. 677123456)' }, { status: 400 });
    }
    // Fapshi expects the local 9-digit format without the 237 country code;
    // sending 237XXXXXXXXX makes Fapshi reject the number as not MTN/Orange.
    const formatted = local;

    // direct-pay sends a USSD push to the user's handset instead of returning a hosted checkout link.
    // webhookUrl must be configured in the Fapshi dashboard, not sent per-request.
    const res = await fetch(`${BASE_URL}/direct-pay`, {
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
        externalId: uid,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || 'Payment initiation failed' },
        { status: res.status }
      );
    }

    return NextResponse.json({ transId: data.transId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
