import path from 'path';
import Stripe from 'stripe';
import { notFound } from 'next/navigation';
import { REPORT_DIR, readJson, writeJson } from '@/lib/storage';
import type { ChatReport } from '@/lib/analyzer';
import { CountUp, ClickSparkLayer } from '@/components/MotionAnything';

async function markPaidFromStripeSession(report: ChatReport, reportId: string, sessionId?: string) {
  if (report.status === 'paid' || !sessionId || !process.env.STRIPE_SECRET_KEY) return report;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.metadata?.reportId === reportId && session.payment_status === 'paid') {
    report.status = 'paid';
    await writeJson(path.join(REPORT_DIR, `${reportId}.json`), report);
  }
  return report;
}

export default async function ReportPage({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ session_id?: string, mockPaid?: string }> }) {
  const { id } = await params; const sp = await searchParams; let report = await readJson<ChatReport>(path.join(REPORT_DIR, `${id}.json`)); if (!report) notFound();
  report = await markPaidFromStripeSession(report, id, sp.session_id);
  const t = report.theme;
  if (report.status !== 'paid') return <main className="hero"><div className="wrap"><div className="upload-box"><h1 style={{ fontSize: 'clamp(42px,7vw,86px)' }}>הדו״ח נעול עד תשלום</h1><p>הניתוח מוכן, אבל תצוגת הדו״ח המלאה נפתחת אחרי Stripe Checkout או mock checkout ב-dev.</p><a className="btn primary" href="/upload">חזרה להעלאה</a></div></div></main>;
  return <main className="report" style={{ '--rbg': t.bg, '--rpaper': t.paper, '--rink': t.ink, '--raccent': t.accent, '--racid': t.acid } as React.CSSProperties}><ClickSparkLayer />
    <section className="hero"><div className="wrap"><span className="kicker">{t.name} · {report.groupName} · skill: {report.analyzerSkill}</span><h1>קראתי <CountUp value={report.messageCount} /> הודעות ואתם צריכים עורך דין.</h1><p className="lead">דו״ח חפירולוג · {new Date(report.dateRange[0]).toLocaleDateString('he-IL')}—{new Date(report.dateRange[1]).toLocaleDateString('he-IL')} · {report.participantCount} משתתפים</p></div></section>
    <section className="section"><div className="wrap cards">{report.diagnosis.map((d, i) => <div className="paper reveal" key={i}><h2>{i ? i === 1 ? 'מה מצאנו' : 'כתב אישום' : 'אבחנה'}</h2><p>{d}</p></div>)}</div></section>
    <section className="section"><div className="wrap"><h2>מדדים יבשים, פרשנות רטובה</h2><div className="cards"><div className="card"><h3>מדיה וקישורים</h3><p>{report.stats.mediaCount.toLocaleString('he-IL')} מדיות · {report.stats.linkCount.toLocaleString('he-IL')} לינקים · {report.stats.editedCount.toLocaleString('he-IL')} עריכות</p></div><div className="card"><h3>שעות פשע</h3><p>{report.stats.topHours.map(([h, n]) => `${h} (${n})`).join(' · ')}</p></div><div className="card"><h3>נושאים מובילים</h3><p>{report.stats.topTopics.map(([x, n]) => `${x} (${n})`).join(' · ')}</p></div></div></div></section>
    {!!report.dictionary?.length && <section className="section"><div className="wrap"><h2>מילון מחלות</h2><div className="cards">{report.dictionary.map(d => <div className="paper" key={d.phrase}><h3>{d.phrase}</h3><b>{d.count.toLocaleString('he-IL')} חזרות</b><p>{d.definition}</p></div>)}</div></div></section>}
    <section className="section"><div className="wrap"><h2>ציר הידרדרות</h2><div className="cards">{report.timeline.map(y => <div className="card" key={y.label}><h3>{y.label}</h3><b>{y.count.toLocaleString('he-IL')} הודעות</b><p>{y.copy}</p><p><b>חשודים:</b> {y.topSenders.map(([s, n]) => `${s} ${n}`).join(' · ')}</p><p><b>נושאים:</b> {y.topTopics.map(([s, n]) => `${s} ${n}`).join(' · ')}</p></div>)}</div></div></section>
    <section className="section"><div className="wrap"><h2>פרסים רשמיים</h2><div className="cards">{report.awards.map(a => <div className="paper" key={a.title}><h3>{a.title}</h3><b>{a.winner}</b><p>{a.copy}</p></div>)}</div></div></section>
    <section className="section"><div className="wrap"><h2>החשודים</h2>{report.members.map((m, i) => <article className="paper member reveal" key={m.rawName} style={{ '--d': `${i * 45}ms` } as React.CSSProperties}><div className="member-head"><h3>{m.displayName} — {m.title}</h3><b>{m.messages.toLocaleString('he-IL')} הודעות · {m.share}% · {m.recentMessages.toLocaleString('he-IL')} לאחרונה</b></div><p><b>התפקיד:</b> {m.role}</p><p>{m.summary}</p><p>{m.roast}</p><p><b>התפתחות לאורך השנים:</b> {m.evolution}</p><p><b>הפשע החוזר:</b> {m.crime}</p><p><b>מחמאה שמתחבאת בתוך ירידה:</b> {m.compliment}</p><div className="chips">{m.topics.map(([x, n]) => <span className="chip" key={x}>{x} · {n}</span>)}</div>{m.quotes.map(q => <blockquote className="quote" key={q.date + q.text}><small>{q.date}</small><br />{q.text}</blockquote>)}</article>)}</div></section>
    <section className="section"><div className="wrap"><div className="paper"><h2>סיכום פתולוגי</h2><p>{report.finalSummary}</p></div></div></section>
  </main>;
}
