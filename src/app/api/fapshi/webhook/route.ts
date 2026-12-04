import { NextRequest, NextResponse } from 'next/server';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';

const BASE_URL = process.env.FAPSHI_BASE_URL || 'https://sandbox.fapshi.com';
const API_USER = process.env.FAPSHI_API_USER!;
const API_KEY  = process.env.FAPSHI_API_KEY!;

function getDb() {
  if (!getApps().length) {
    initializeApp(firebaseConfig);
  }
  return getFirestore();
}

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const { transId, userId } = payload;

    if (!transId || !userId) {
      return NextResponse.json({ error: 'Missing transId or userId' }, { status: 400 });
    }

    // Verify the payment is genuinely successful with Fapshi before activating
    const statusRes = await fetch(`${BASE_URL}/payment-status/${transId}`, {
      headers: { apiuser: API_USER, apikey: API_KEY },
    });
    const statusData = await statusRes.json();

    if (statusData.status !== 'SUCCESSFUL') {
      return NextResponse.json({ received: true, activated: false });
    }

    // Activate user — allowed by Firestore rules (one-way isActive: false → true)
    const db = getDb();
    await updateDoc(doc(db, 'users', userId), { isActive: true });

    console.log(`[Fapshi] Activated user ${userId} via transaction ${transId}`);
    return NextResponse.json({ received: true, activated: true });
  } catch (err: any) {
    console.error('[Fapshi webhook error]', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
