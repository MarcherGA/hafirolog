import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import Stripe from 'stripe';
import { REPORT_DIR, readJson, writeJson } from '@/lib/storage';
import type { ChatReport } from '@/lib/analyzer';

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !webhookSecret) return NextResponse.json({ error: 'stripe not configured' }, { status: 400 });

  const stripe = new Stripe(secret);
  const signature = req.headers.get('stripe-signature');
  if (!signature) return NextResponse.json({ error: 'missing signature' }, { status: 400 });

  let event: Stripe.Event;
  try {
    const rawBody = Buffer.from(await req.arrayBuffer());
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json({ error: `bad signature: ${(err as Error).message}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const reportId = session.metadata?.reportId;
    if (reportId && session.payment_status === 'paid') {
      const file = path.join(REPORT_DIR, `${reportId}.json`);
      const report = await readJson<ChatReport>(file);
      if (report) { report.status = 'paid'; await writeJson(file, report); }
    }
  }

  return NextResponse.json({ received: true });
}
