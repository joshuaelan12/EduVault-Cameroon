import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = process.env.FAPSHI_BASE_URL || 'https://sandbox.fapshi.com';
const API_USER = process.env.FAPSHI_API_USER!;
const API_KEY  = process.env.FAPSHI_API_KEY!;

export async function GET(req: NextRequest) {
  const transId = req.nextUrl.searchParams.get('transId');
  // Optional: the Firebase UID the payment should belong to. When given, the
  // response says whether Fapshi's record matches it (used by the admin panel).
  const uid = req.nextUrl.searchParams.get('uid');
  // Optional: the same student's account id in the previous Firebase project (moved payments).
  const alt = req.nextUrl.searchParams.get('alt');
  // Optional: the paper a single-paper purchase should be for (sent to Fapshi as userId).
  const paperId = req.nextUrl.searchParams.get('paperId');
  if (!transId) {
    return NextResponse.json({ error: 'transId is required' }, { status: 400 });
  }

  try {
    const res = await fetch(`${BASE_URL}/payment-status/${encodeURIComponent(transId)}`, {
      headers: { apiuser: API_USER, apikey: API_KEY },
      cache: 'no-store',
    });
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({ error: data.message || 'Status check failed' }, { status: res.status });
    }
    return NextResponse.json({
      status: data.status,
      amount: typeof data.amount === 'number' ? data.amount : null,
      medium: data.medium ?? null,
      dateConfirmed: data.dateConfirmed ?? null,
      ...(uid ? { matchesUser: data.externalId === uid || (!!alt && data.externalId === alt) } : {}),
      ...(paperId ? { matchesPaper: data.userId ? data.userId === paperId : null } : {}),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
