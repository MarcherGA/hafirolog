import Image from 'next/image';
import Link from 'next/link';
import { brand } from '@/lib/brand';
import { CountUp, ClickSparkLayer, DecryptedText } from '@/components/MotionAnything';

export default function Home(){ return <main>
  <ClickSparkLayer />
  <section className="hero motion-demo"><div className="wrap hero-grid">
    <div><span className="kicker">מוצר חדש · דו״חות צ׳אט לאנשים בלי בושה</span><h1><DecryptedText text={brand.name} /></h1><p className="lead">מעלים ייצוא וואטסאפ, משלמים, ומקבלים דו״ח מעוצב שמפרק את הקבוצה, כל חבר, הלור, הפאדיחות והדינמיקה — בעברית שנשמעת כמו מישהו שבאמת קרא את החרא הזה.</p><div style={{display:'flex',gap:12,flexWrap:'wrap'}}><Link className="btn primary" href="/upload">תעלה צ׳אט ותתחיל</Link><a className="btn" href="#demo">ראה איך זה נראה</a></div></div>
    <aside className="hero-card reveal"><Image src="/brand/logo.png" alt="חפירולוג" width={160} height={160}/><h2>חפירולוג</h2><p>לא “AI insights”. יותר כמו חבר רעיל עם קבלות, גרפים, וצורך דחוף להתנצל אחר כך.</p><div className="metric"><div><b><CountUp value={218675}/></b><span>הודעות בדמו</span></div><div><b><CountUp value={14}/></b><span>חשודים</span></div><div><b><CountUp value={0}/></b><span>רחמים</span></div></div></aside>
  </div></section>
  <section className="section"><div className="wrap"><h2>איך זה עובד</h2><div className="cards"><div className="card"><h3>1 · מעלים</h3><p>ייצוא WhatsApp TXT/ZIP. אנחנו מנתחים טקסט, לא מפרסמים את הקובץ הגולמי.</p></div><div className="card"><h3>2 · משלמים</h3><p>Stripe Checkout אמיתי כשמגדירים מפתחות. במצב dev יש mock checkout כדי לבדוק את הזרימה.</p></div><div className="card"><h3>3 · מקבלים דו״ח</h3><p>כל דו״ח מקבל עיצוב משלו: תיק משטרתי, עיתון צהוב, מעבדת רכילות או ארכיון מלחמה.</p></div></div></div></section>
  <section id="demo" className="section"><div className="wrap product-shot"><h2>העיצוב של הדו״חות לא קבוע</h2><p>כל report מקבל theme לפי fingerprint של הצ׳אט: צבעים, טון וקומפוזיציה משתנים כדי שלא ירגיש כמו template מת.</p><div className="cards"><div className="card"><h3>תיק משטרתי שרוף</h3><p>דוסייה שחור/נייר/אדום לקבוצות עם הרבה ראיות.</p></div><div className="card"><h3>מעבדת רכילות</h3><p>ניאון קר ומדעי לצ׳אטים שחושבים שהם נורמלים.</p></div><div className="card"><h3>עיתון צהוב מורעל</h3><p>כותרות גדולות, בושה קטנה, אפס אחריות.</p></div></div></div></section>
  <footer className="section"><div className="wrap"><p>חפירולוג · placeholder MVP. Next: hook real LLM pass + Stripe webhook + report editor.</p></div></footer>
</main> }
