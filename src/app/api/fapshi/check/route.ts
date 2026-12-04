import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = process.env.FAPSHI_BASE_URL || 'https://sandbox.fapshi.com';
const API_USER = process.env.FAPSHI_API_USER!;
const API_KEY  = process.env.FAPSHI_API_KEY!;

export async function GET(req: NextRequest) {
  const transId = req.nextUrl.searchParams.get('transId');
  if (!transId) {
    return NextResponse.json({ error: 'transId is required' }, { status: 400 });
  }

  try {
    const res = await fetch(`${BASE_URL}/payment-status/${transId}`, {
      headers: { apiuser: API_USER, apikey: API_KEY },
    });
    const data = await res.json();
    return NextResponse.json({ status: data.status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
