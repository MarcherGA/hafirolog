import crypto from 'crypto';

export type Message = { dt: string; sender: string; text: string };
export type MemberReport = {
  rawName: string; displayName: string; messages: number; share: number; recentMessages: number;
  title: string; role: string; summary: string; roast: string; evolution: string; crime: string; compliment: string;
  topics: [string, number][]; phrases: [string, number][]; quotes: { date: string; text: string }[];
};
export type ChatReport = {
  id: string; status: 'draft' | 'paid'; createdAt: string; groupName: string; messageCount: number; dateRange: [string,string];
  theme: { name: string; bg: string; paper: string; ink: string; accent: string; acid: string; fontMood: string };
  diagnosis: string[]; timeline: { label: string; count: number; copy: string }[]; members: MemberReport[]; awards: { title: string; winner: string; copy: string }[];
};

const CONTROL = /[\u200e\u202a-\u202e\u2068\u2069\ufeff]/g;
const DATE_RE = /^\[?(\d{1,2}\/\d{1,2}\/\d{2,4}),\s+(\d{1,2}:\d{2}(?::\d{2})?)\]?\s+(.+?):\s?(.*)$/;
const GROUP_SYSTEM = ['Messages and calls are end-to-end encrypted', 'created this group', 'You were added'];
const TOPICS: Record<string, string[]> = {
  'תיאומים': ['מי בא','מתי','איפה','יוצא','מגיע','עושים','שישי','היום'],
  'קללות כחיבה': ['בן זונה','זין','שרמוט','כוס','יא זין'],
  'גיימינג/מחשב': ['מחשב','קונטר','דיסקורד','משחק','סטים','סוני'],
  'מלחמה/מציאות': ['טיל','טילים','אזעקה','מלחמה','איראן','עזה','מילואים','מקלט'],
  'כסף/הימורים': ['ביט','כסף','הימור','פולימרקט','דולר','זכיתי','הפסדתי'],
  'גוף/מחלה/ביוב': ['חרבן','קקי','שלשול','מקיא','חולה','כאב','מסטול'],
  'אהבה מביכה': ['אוהב','מת עליך','מזל טוב','חיים שלי','מלך'],
};
const STOP = new Set('אני אתה את אתם הוא היא הם זה זאת של על עם לא כן מה מי אם אז יש אין לי לך כבר כמו כי רק גם כל עוד פה שם היה להיות יותר הכי או אבל וזה אחי רגע כזה נראה יודע טוב וואלה כאילו פשוט אולי'.split(' '));

function parseDate(d: string, t: string) {
  const [day, month, yearRaw] = d.split('/').map(Number);
  const year = yearRaw < 100 ? 2000 + yearRaw : yearRaw;
  const [hh, mm, ss = 0] = t.split(':').map(Number);
  return new Date(year, month - 1, day, hh, mm, ss).toISOString();
}
export function parseWhatsApp(text: string): Message[] {
  const out: Message[] = []; let cur: Message | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(CONTROL, '').trimEnd(); const m = DATE_RE.exec(line);
    if (m) { if (cur) out.push(cur); cur = { dt: parseDate(m[1], m[2]), sender: m[3].trim(), text: m[4].trim() }; }
    else if (cur && line.trim()) cur.text += '\n' + line.trim();
  }
  if (cur) out.push(cur);
  return out.filter(m => !GROUP_SYSTEM.some(x => m.text.includes(x)) && m.sender.length < 80);
}
function clean(t: string) { return t.replace(/\s+/g, ' ').replace(/\b(image|video|sticker|audio|document) omitted\b/gi, '').trim(); }
function words(t: string) { return [...clean(t).matchAll(/[A-Za-zא-ת][A-Za-zא-ת׳״'-]*/g)].map(x=>x[0].toLowerCase()).filter(w=>w.length>1&&!STOP.has(w)&&!w.includes('omitted')); }
function topN<K>(map: Map<K, number>, n: number): [K, number][] { return [...map.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n); }
function neutralName(raw: string) {
  return raw.replace(/\+?972[\d\s\-‑]+/g, 'חבר לא מזוהה').replace(/\b(האח|הגבר|הזיין|העליז|נוב|אחשלי)\b/g, '').replace(/\s+/g,' ').trim() || raw.split(' ')[0];
}
function pickTheme(id: string) {
  const themes = [
    { name: 'תיק משטרתי שרוף', bg:'#090806', paper:'#f1dfb8', ink:'#16110a', accent:'#ff3b2f', acid:'#ffd43b', fontMood:'dossier' },
    { name: 'עיתון צהוב מורעל', bg:'#150d08', paper:'#fff1c8', ink:'#120d09', accent:'#e9003a', acid:'#b6ff37', fontMood:'tabloid' },
    { name: 'מעבדת רכילות', bg:'#070b10', paper:'#e9f7ff', ink:'#081018', accent:'#7c3cff', acid:'#00ffc8', fontMood:'lab' },
    { name: 'ארכיון מלחמה חברתי', bg:'#10100c', paper:'#eee6d2', ink:'#12100c', accent:'#d64722', acid:'#9bd35a', fontMood:'archive' },
  ];
  return themes[parseInt(id.slice(0,2),16) % themes.length];
}
function quoteScore(t: string) { return Math.min(t.length/60,4)+['בן זונה','זין','למה','מתי','איפה','הימור','טיל','חרבן','מזל טוב'].reduce((s,k)=>s+(t.includes(k)?2:0),0); }
function lineForMember(name: string, messages: number, recent: number, topTopic: string) {
  const display = neutralName(name); const active = recent > messages * .25;
  return {
    title: active ? 'חשוד פעיל עם היסטוריה מפלילה' : 'קמאו עם תיק פתוח',
    role: `${display} מתפקד סביב ${topTopic || 'נזק כללי'} — לא בהכרח הכי רועש, אבל מספיק נוכח בשביל לא לקבל חסינות.`,
    summary: `${display} הוא מסוג האנשים שהקבוצה לא צריכה להסביר יותר מדי: אחרי מספיק הודעות, כל אחד כבר יודע איזה סוג תקלה הוא מביא. המספרים נותנים לו ${messages.toLocaleString('he-IL')} הודעות, אבל האופי נמצא בפרטים הקטנים — מתי הוא נכנס, על מה הוא נדלק, ואיזה נזק חוזר הוא משאיר אחריו.`,
    roast: active ? `הגרסה הנוכחית שלו עדיין חיה ובועטת: ${recent.toLocaleString('he-IL')} הודעות מהשנים האחרונות זה לא נוסטלגיה, זה זירת פשע פעילה. הוא לא “פעם היה כזה”; הוא עדיין כזה, פשוט עם יותר שנים להעמיד פנים שזה בגרות.` : `היום הוא פחות מנוע ויותר הופעת אורח, אבל זו לא זיכוי. לפעמים קמאו אחד מדויק עושה יותר נזק מעשרים הודעות של אנשים שחושבים בקול רם.`,
    crime: `להפוך ${topTopic || 'כלום'} לאישיות משנה בקבוצה.`,
    compliment: `יש פה ערך חברתי אמיתי, פשוט עטוף בשכבה שמצריכה כפפות.`
  };
}
export function generateReport(chatText: string, groupName = 'קבוצת וואטסאפ חשודה'): ChatReport {
  const messages = parseWhatsApp(chatText); const id = crypto.createHash('sha1').update(chatText).digest('hex').slice(0,12);
  const total = messages.length || 1; const now = new Date(); const recentCut = new Date(now.getFullYear()-2,0,1).toISOString();
  const bySender = new Map<string, Message[]>(); for (const m of messages) { if (!bySender.has(m.sender)) bySender.set(m.sender, []); bySender.get(m.sender)!.push(m); }
  const top = [...bySender.entries()].sort((a,b)=>b[1].length-a[1].length).slice(0,14);
  const members: MemberReport[] = top.map(([sender, ms]) => {
    const recent = ms.filter(m=>m.dt>=recentCut); const topicMap = new Map<string, number>(); const phraseMap = new Map<string, number>(); const quotePool: {date:string;text:string;score:number}[]=[];
    for (const m of recent.length ? recent : ms) {
      const t=clean(m.text); for (const [topic, pats] of Object.entries(TOPICS)) if (pats.some(p=>t.includes(p))) topicMap.set(topic,(topicMap.get(topic)||0)+1);
      const ws=words(t); for (let i=0;i<ws.length-1;i++){ const ph=ws.slice(i,i+2).join(' '); if(!ph.includes('חח')) phraseMap.set(ph,(phraseMap.get(ph)||0)+1); }
      if (t.length>12 && t.length<220 && !/omitted|http|message was edited/i.test(t)) quotePool.push({date:m.dt.slice(0,10), text:t, score:quoteScore(t)});
    }
    const topics=topN(topicMap,5) as [string,number][]; const topTopic=topics[0]?.[0] || 'שיחות כלליות'; const lines=lineForMember(sender, ms.length, recent.length, topTopic);
    return { rawName: sender, displayName: neutralName(sender), messages: ms.length, share: Math.round(ms.length/total*1000)/10, recentMessages: recent.length, title: lines.title, role: lines.role, summary: lines.summary, roast: lines.roast, evolution: recent.length ? `בשנים האחרונות הוא מופיע עם ${recent.length.toLocaleString('he-IL')} הודעות, בעיקר סביב ${topTopic}. זה משאיר אותו בהווה של הקבוצה, לא רק בארכיון.` : `הנוכחות שלו היום נמוכה יותר, אז התפקיד הנוכחי הוא יותר זיכרון/קמאו מאשר מנוע יומיומי.`, crime: lines.crime, compliment: lines.compliment, topics, phrases: topN(phraseMap,6) as [string,number][], quotes: quotePool.sort((a,b)=>b.score-a.score).slice(0,3).map(({date,text})=>({date,text})) };
  });
  const years = new Map<string, number>(); for (const m of messages) { const y=m.dt.slice(0,4); years.set(y,(years.get(y)||0)+1); }
  const dateRange: [string,string] = messages.length ? [messages[0].dt, messages[messages.length-1].dt] : [new Date().toISOString(), new Date().toISOString()];
  return { id, status:'draft', createdAt:new Date().toISOString(), groupName, messageCount: messages.length, dateRange, theme: pickTheme(id), diagnosis: [`קראנו ${messages.length.toLocaleString('he-IL')} הודעות ומצאנו לא קבוצה אלא מערכת אקולוגית שמייצרת תיאומים, קללות וחיבה בדרך הכי פחות יעילה האפשרית.`, `הדוח מתעד מי מחזיק את הרעש, מי נהיה לור, מי עושה קמאו, ומי גורם לכולם להיראות כאילו ועדת חקירה היא פורמט חברתי.`], timeline: [...years.entries()].sort().map(([label,count])=>({label,count,copy: count>10000?'שנת פעילות כבדה: הרבה רעש, הרבה ראיות, מעט בושה.':'שנה רגועה יחסית, כלומר עדיין בעייתית בכל קנה מידה אנושי.'})), members, awards: [
    { title:'מלך החפירות', winner: members[0]?.displayName || 'לא ידוע', copy:'המספרים לא משקרים, הם רק מבקשים צו הרחקה.' },
    { title:'מחלקת לור', winner: members.sort((a,b)=>b.recentMessages-a.recentMessages)[0]?.displayName || 'לא ידוע', copy:'מי שמחזיק את ההווה ולא רק את הנוסטלגיה.' },
    { title:'הנזק הכי יעיל', winner: members.sort((a,b)=>a.messages-b.messages)[0]?.displayName || 'לא ידוע', copy:'פחות הודעות, עדיין מספיק סיבות לחשד.' }
  ] };
}
