import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import Stripe from 'stripe';
import { REPORT_DIR, readJson, writeJson } from '@/lib/storage';
import type { ChatReport } from '@/lib/analyzer';

export async function POST(req: NextRequest){ const {reportId}=await req.json(); const file=path.join(REPORT_DIR, `${reportId}.json`); const report=await readJson<ChatReport>(file); if(!report) return NextResponse.json({error:'report not found'}, {status:404});
 const appUrl=process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
 if(!process.env.STRIPE_SECRET_KEY){ report.status='paid'; await writeJson(file, report); return NextResponse.json({url:`${appUrl}/reports/${reportId}?mockPaid=1`}); }
 const stripe=new Stripe(process.env.STRIPE_SECRET_KEY); const session=await stripe.checkout.sessions.create({mode:'payment',line_items:[{price_data:{currency:'ils',product_data:{name:'דו״ח חפירולוג'},unit_amount:Number(process.env.PRICE_ANALYSIS_ILS||2900)},quantity:1}],success_url:`${appUrl}/reports/${reportId}?session_id={CHECKOUT_SESSION_ID}`,cancel_url:`${appUrl}/upload?cancelled=1`,metadata:{reportId}});
 return NextResponse.json({url:session.url}); }
