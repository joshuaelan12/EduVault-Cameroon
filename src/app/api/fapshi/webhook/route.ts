import { NextRequest, NextResponse } from 'next/server';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import { PRICES } from '@/lib/pricing';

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
    const { transId } = payload;

    if (!transId) {
      return NextResponse.json({ error: 'Missing transId' }, { status: 400 });
    }

    // Verify the payment with Fapshi and derive userId from the transaction record
    // (never trust userId from the webhook payload — always read it from the authoritative source)
    const statusRes = await fetch(`${BASE_URL}/payment-status/${transId}`, {
      headers: { apiuser: API_USER, apikey: API_KEY },
    });
    const statusData = await statusRes.json();

    if (statusData.status !== 'SUCCESSFUL') {
      return NextResponse.json({ received: true, activated: false });
    }

    // Paper downloads and the download pass are recorded by the dashboard; only the
    // activation payment activates an account.
    if (statusData.amount !== PRICES.activation) {
      return NextResponse.json({ received: true, activated: false });
    }

    // externalId is what we passed at initiation (the user's Firebase UID)
    const userId = statusData.externalId;
    if (!userId) {
      console.error(`[Fapshi] No externalId on transaction ${transId}`);
      return NextResponse.json({ received: true, activated: false });
    }

    // NOTE: This webhook uses the Firebase Client SDK (no service account configured).
    // The Firestore write requires Firebase Admin SDK to bypass security rules.
    // Until FIREBASE_SERVICE_ACCOUNT is configured and firebase-admin is installed,
    // activation happens via the client-side polling in the dashboard page instead.
    const db = getDb();
    await updateDoc(doc(db, 'users', userId), { isActive: true });

    console.log(`[Fapshi] Activated user ${userId} via transaction ${transId}`);
    return NextResponse.json({ received: true, activated: true });
  } catch (err: any) {
    console.error('[Fapshi webhook error]', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
