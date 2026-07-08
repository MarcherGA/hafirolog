"use client";
import { useState } from 'react';
import Link from 'next/link';

export default function UploadPage() {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setErr('');
    const form = new FormData(e.currentTarget);
    const r = await fetch('/api/analyze', { method: 'POST', body: form });
    const data = await r.json();
    if (!r.ok) { setErr(data.error || 'נכשל'); setLoading(false); return; }
    const pay = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reportId: data.report.id }) });
    const p = await pay.json();
    window.location.href = p.url || `/reports/${data.report.id}`;
  }
  return <main className="hero"><div className="wrap"><div className="upload-box"><Link href="/">← חזרה</Link><h1 style={{ fontSize: 'clamp(42px,7vw,86px)' }}>תעלה צ׳אט. תן לו להישפט.</h1><form onSubmit={onSubmit}>
    <div className="field"><label>שם הקבוצה</label><input name="groupName" placeholder="רלוונטיים 2026" /></div>
    <div className="field"><label>סוג קבוצה / skill</label><select name="chatType" defaultValue="boys_friend_group"><option value="boys_friend_group">חבורת בנים / boys friend group</option><option value="girls_friend_group" disabled>חבורת בנות — בהמשך</option><option value="family" disabled>משפחה — בהמשך</option><option value="coworkers" disabled>עבודה — בהמשך</option><option value="unknown">זיהוי אוטומטי</option></select><small>כרגע ממומש ה-skill של חבורת בנים; האחרים יקבלו אסטרטגיות נפרדות בהמשך.</small></div>
    <div className="field"><label>קובץ WhatsApp TXT או ZIP</label><input name="file" type="file" accept=".txt,.zip,text/plain" required /></div>
    <button disabled={loading} className="btn primary">{loading ? 'בונה evidence pack ומעביר לתשלום…' : 'נתח והמשך לתשלום'}</button>{err && <p style={{ color: 'crimson' }}>{err}</p>}
  </form><p>ב־dev בלי Stripe תקבל mock checkout שמסמן את הדוח כ-paid ומחזיר אותך.</p></div></div></main>;
}
