import crypto from 'crypto';

export type ChatType = 'boys_friend_group' | 'girls_friend_group' | 'family' | 'coworkers' | 'unknown';
export type Message = { dt: string; sender: string; text: string; kind: 'text' | 'media' | 'system' };
export type EvidenceQuote = { date: string; text: string; score: number; tags: string[] };
export type TimelineBucket = { label: string; count: number; topSenders: [string, number][]; topTopics: [string, number][]; copy: string };
export type MemberReport = {
  rawName: string;
  displayName: string;
  messages: number;
  share: number;
  recentMessages: number;
  activeYears: string[];
  title: string;
  role: string;
  summary: string;
  roast: string;
  evolution: string;
  crime: string;
  compliment: string;
  topics: [string, number][];
  phrases: [string, number][];
  quotes: { date: string; text: string }[];
  evidenceTags: string[];
};
export type ChatReport = {
  id: string;
  status: 'draft' | 'paid';
  createdAt: string;
  groupName: string;
  chatType: ChatType;
  analyzerSkill: string;
  messageCount: number;
  participantCount: number;
  dateRange: [string, string];
  theme: { name: string; bg: string; paper: string; ink: string; accent: string; acid: string; fontMood: string };
  stats: { mediaCount: number; linkCount: number; editedCount: number; topHours: [string, number][]; topPhrases: [string, number][]; topTopics: [string, number][] };
  diagnosis: string[];
  dictionary: { phrase: string; count: number; definition: string }[];
  timeline: TimelineBucket[];
  members: MemberReport[];
  awards: { title: string; winner: string; copy: string }[];
  finalSummary: string;
};

type Strategy = {
  skillName: string;
  tone: string;
  topics: Record<string, string[]>;
  titles: string[];
  diagnosis: (ctx: EvidenceContext) => string[];
  member: (ctx: MemberContext) => Pick<MemberReport, 'title' | 'role' | 'summary' | 'roast' | 'evolution' | 'crime' | 'compliment'>;
  dictionaryDefinition: (phrase: string, count: number) => string;
  finalSummary: (ctx: EvidenceContext) => string;
};

type EvidenceContext = {
  groupName: string;
  messages: Message[];
  total: number;
  participants: string[];
  topTopics: [string, number][];
  topPhrases: [string, number][];
  topSenders: [string, number][];
  recentStartYear: number;
};

type MemberContext = {
  sender: string;
  displayName: string;
  messages: Message[];
  recentMessages: Message[];
  total: number;
  topTopic: string;
  topics: [string, number][];
  phrases: [string, number][];
  quotes: EvidenceQuote[];
  activeYears: string[];
};

const CONTROL = /[\u200e\u202a-\u202e\u2068\u2069\ufeff]/g;
const DATE_RES = [
  /^\[?(\d{1,2}\/\d{1,2}\/\d{2,4}),\s+(\d{1,2}:\d{2}(?::\d{2})?)\]?\s+(.+?):\s?(.*)$/,
  /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s+(\d{1,2}:\d{2}(?::\d{2})?)\s+-\s+(.+?):\s?(.*)$/,
];
const GROUP_SYSTEM = ['Messages and calls are end-to-end encrypted', 'created this group', 'You were added', 'changed the subject', 'changed this group'];
const STOP = new Set('אני אתה את אתם אתן הוא היא הם הן זה זאת של על עם לא כן מה מי אם אז יש אין לי לך כבר כמו כי רק גם כל עוד פה שם היה להיות יותר הכי או אבל וזה אחי רגע כזה נראה יודע טוב וואלה כאילו פשוט אולי שלו שלה שלנו שלכם לכם להם לה פה שם'.split(' '));
const GENERIC_TOPICS: Record<string, string[]> = {
  'תיאומים': ['מי בא', 'מתי', 'איפה', 'יוצא', 'מגיע', 'עושים', 'שישי', 'היום', 'בואו', 'ניפגש'],
  'כסף/קניות': ['כסף', 'ביט', 'קניתי', 'מחיר', 'שקל', 'דולר', 'תשלום'],
  'משפחה/רגש': ['אוהב', 'מזל טוב', 'חיים שלי', 'מתגעגע', 'נשמה'],
  'עבודה/משימות': ['דדליין', 'פגישה', 'לקוח', 'משימה', 'מייל', 'קוד', 'פרויקט'],
};
const BOYS_TOPICS: Record<string, string[]> = {
  'תיאומים שנכשלים': ['מי בא', 'מתי', 'איפה', 'יוצא', 'מגיע', 'עושים', 'שישי', 'היום', 'בוא', 'בואו'],
  'קללות כחיבה': ['בן זונה', 'זין', 'שרמוט', 'כוס', 'יא זין', 'מניאק', 'טמבל', 'מפגר'],
  'גיימינג/מחשב': ['מחשב', 'קונטר', 'דיסקורד', 'משחק', 'סטים', 'סוני', 'שרת', 'לובי'],
  'מלחמה/מציאות ישראלית': ['טיל', 'טילים', 'אזעקה', 'מלחמה', 'איראן', 'עזה', 'מילואים', 'מקלט', 'צבא'],
  'כסף/הימורים': ['ביט', 'כסף', 'הימור', 'פולימרקט', 'דולר', 'זכיתי', 'הפסדתי', 'ליין'],
  'גוף/מחלה/ביוב': ['חרבן', 'קקי', 'שלשול', 'מקיא', 'חולה', 'כאב', 'מסטול', 'שיכור'],
  'אהבה שמתחפשת לירידות': ['אוהב', 'מת עליך', 'מזל טוב', 'חיים שלי', 'מלך', 'אח שלי'],
};

function parseDate(d: string, t: string) {
  const [day, month, yearRaw] = d.split('/').map(Number);
  const year = yearRaw < 100 ? 2000 + yearRaw : yearRaw;
  const [hh, mm, ss = 0] = t.split(':').map(Number);
  return new Date(year, month - 1, day, hh, mm, ss).toISOString();
}
export function parseWhatsApp(text: string): Message[] {
  const out: Message[] = [];
  let cur: Message | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(CONTROL, '').trimEnd();
    const m = DATE_RES.map(re => re.exec(line)).find(Boolean);
    if (m) {
      if (cur) out.push(cur);
      const body = (m[4] || '').trim();
      cur = { dt: parseDate(m[1], m[2]), sender: m[3].trim(), text: body, kind: isMedia(body) ? 'media' : 'text' };
    } else if (cur && line.trim()) cur.text += '\n' + line.trim();
  }
  if (cur) out.push(cur);
  return out.filter(m => !GROUP_SYSTEM.some(x => m.text.includes(x)) && m.sender.length < 80);
}
function isMedia(t: string) { return /\b(image|video|sticker|audio|document|GIF|voice message) omitted\b/i.test(t) || /הושמטה|הושמט|התמונה לא צורפה/.test(t); }
function clean(t: string) { return t.replace(/\s+/g, ' ').replace(/\b(image|video|sticker|audio|document|GIF|voice message) omitted\b/gi, '').trim(); }
function words(t: string) { return [...clean(t).matchAll(/[A-Za-zא-ת][A-Za-zא-ת׳״'-]*/g)].map(x => x[0].toLowerCase()).filter(w => w.length > 1 && !STOP.has(w) && !w.includes('omitted')); }
function topN<K>(map: Map<K, number>, n: number): [K, number][] { return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n); }
function countBy<T>(items: T[], key: (x: T) => string) { const m = new Map<string, number>(); for (const item of items) { const k = key(item); m.set(k, (m.get(k) || 0) + 1); } return m; }
function neutralName(raw: string) {
  return raw.replace(/\+?972[\d\s\-‑]+/g, 'חבר לא מזוהה').replace(/\b(האח|הגבר|הזיין|העליז|נוב|אחשלי|המלך|החייל)\b/g, '').replace(/\s+/g, ' ').trim() || raw.split(' ')[0];
}
function classifyChatType(messages: Message[], forced?: ChatType): ChatType {
  if (forced && forced !== 'unknown') return forced;
  const text = messages.slice(0, 6000).map(m => m.text).join(' ');
  const senders = new Set(messages.map(m => m.sender)).size;
  const boysScore = ['אחי', 'יא זין', 'בן זונה', 'מילואים', 'קונטר', 'דיסקורד', 'פולימרקט', 'שרמוט', 'חרבן'].reduce((s, k) => s + (text.includes(k) ? 1 : 0), 0);
  const workScore = ['דדליין', 'לקוח', 'פגישה', 'משימה', 'פרויקט', 'מייל'].reduce((s, k) => s + (text.includes(k) ? 1 : 0), 0);
  const familyScore = ['אמא', 'אבא', 'סבתא', 'דודה', 'ילדים', 'חג', 'שבת שלום'].reduce((s, k) => s + (text.includes(k) ? 1 : 0), 0);
  if (workScore >= 3) return 'coworkers';
  if (familyScore >= 3) return 'family';
  if (boysScore >= 3 || (senders >= 4 && boysScore >= 2)) return 'boys_friend_group';
  return 'unknown';
}
function topicCounts(messages: Message[], topics: Record<string, string[]>) {
  const map = new Map<string, number>();
  for (const m of messages) {
    const t = clean(m.text);
    for (const [topic, pats] of Object.entries(topics)) if (pats.some(p => t.includes(p))) map.set(topic, (map.get(topic) || 0) + 1);
  }
  return map;
}
function phraseCounts(messages: Message[]) {
  const map = new Map<string, number>();
  for (const m of messages) {
    const ws = words(m.text);
    for (let n = 2; n <= 3; n++) for (let i = 0; i <= ws.length - n; i++) {
      const ph = ws.slice(i, i + n).join(' ');
      if (!/חח|http|omitted/.test(ph)) map.set(ph, (map.get(ph) || 0) + 1);
    }
  }
  return map;
}
function quoteScore(t: string, topics: Record<string, string[]>) {
  let score = Math.min(t.length / 55, 4);
  for (const pats of Object.values(topics)) for (const p of pats) if (t.includes(p)) score += 1.5;
  if (/[?!]{1,3}/.test(t)) score += 1;
  if (/^(חח+|חחח+)$/.test(t)) score -= 5;
  return score;
}
function quotes(messages: Message[], topics: Record<string, string[]>, n = 4): EvidenceQuote[] {
  const seen = new Set<string>(); const pool: EvidenceQuote[] = [];
  for (const m of messages) {
    const t = clean(m.text);
    if (t.length < 12 || t.length > 260 || /https?:\/\/|omitted|message was edited/i.test(t)) continue;
    const key = t.slice(0, 80); if (seen.has(key)) continue; seen.add(key);
    const tags = Object.entries(topics).filter(([, pats]) => pats.some(p => t.includes(p))).map(([topic]) => topic);
    pool.push({ date: m.dt.slice(0, 10), text: t, score: quoteScore(t, topics), tags });
  }
  return pool.sort((a, b) => b.score - a.score).slice(0, n);
}
function pickTheme(id: string) {
  const themes = [
    { name: 'תיק משטרתי שרוף', bg: '#090806', paper: '#f1dfb8', ink: '#16110a', accent: '#ff3b2f', acid: '#ffd43b', fontMood: 'dossier' },
    { name: 'עיתון צהוב מורעל', bg: '#150d08', paper: '#fff1c8', ink: '#120d09', accent: '#e9003a', acid: '#b6ff37', fontMood: 'tabloid' },
    { name: 'מעבדת רכילות', bg: '#070b10', paper: '#e9f7ff', ink: '#081018', accent: '#7c3cff', acid: '#00ffc8', fontMood: 'lab' },
    { name: 'ארכיון מלחמה חברתי', bg: '#10100c', paper: '#eee6d2', ink: '#12100c', accent: '#d64722', acid: '#9bd35a', fontMood: 'archive' },
  ];
  return themes[parseInt(id.slice(0, 2), 16) % themes.length];
}

const boysStrategy: Strategy = {
  skillName: 'boys-group-chat-roast-analyzer',
  tone: 'Hebrew boys friend group roast: crude, specific, evidence-backed, not sanitized, but no invented offenses and no lazy protected-class slurs.',
  topics: BOYS_TOPICS,
  titles: ['חשוד פעיל עם היסטוריה מפלילה', 'קבלן כאוס מוסמך', 'פקיד הלור הלאומי', 'קמאו עם תיק פתוח'],
  diagnosis(ctx) {
    const topTopic = ctx.topTopics[0]?.[0] || 'נזק כללי';
    const topSender = ctx.topSenders[0]?.[0] ? neutralName(ctx.topSenders[0][0]) : 'מישהו שאין לו אליבי';
    const phrase = ctx.topPhrases[0]?.[0] || 'חוסר בושה';
    return [
      `קראנו ${ctx.total.toLocaleString('he-IL')} הודעות של ${ctx.participants.length} אנשים, ומה שמתגלה פה הוא לא “חבורת חברים” אלא מפעל קטן ל${topTopic}. ${topSender} מחזיק הכי הרבה רעש, אבל האשמה היא קולקטיבית — אף אחד לא הגיע לכמות הזאת בטעות.`,
      `הקבוצה עובדת כמו גוף אחד עם כמה מחלות חוזרות: תיאומים שמתים בדרך, קללות שמנסות להתחפש לחיבה, בדיחות שנהפכות לדת, ואנשים שמופיעים פעם בשלושה חודשים רק כדי להזכיר למה אסור לתת להם הרשאות כתיבה. הביטוי שחוזר כמו תסמין הוא “${phrase}”, וזה פחות סלנג ויותר קריאת מצוקה.`,
      `הניתוח פה מתבסס על הודעות, שנים, חזרות וציטוטים — לא על ניחוש. אם מישהו יוצא פה רע, זה כי הוא השאיר ראיות, לא כי האלגוריתם קם עצבני.`
    ];
  },
  member(ctx) {
    const active = ctx.recentMessages.length > Math.max(3, ctx.messages.length * 0.18);
    const display = ctx.displayName;
    const title = active ? 'חשוד פעיל עם היסטוריה מפלילה' : 'קמאו עם תיק פתוח';
    const quote = ctx.quotes[0]?.text;
    const phrase = ctx.phrases[0]?.[0];
    return {
      title,
      role: `${display} יושב במשבצת של ${ctx.topTopic || 'נזק כללי'}: לא בהכרח האדם הכי רועש בכל רגע, אבל מספיק עקבי כדי שהקבוצה כבר תדע איזה סוג בעיה נכנסת כשהשם שלו מופיע.`,
      summary: `${display} הוא לא “טיפוס” במובן החמוד של המילה; הוא פונקציה חברתית. מתוך ${ctx.messages.length.toLocaleString('he-IL')} הודעות, הדפוס הבולט שלו הוא ${ctx.topTopic || 'פיזור נזק בלי קטגוריה'}, וזה אומר שהתרומה שלו לקבוצה היא פחות מידע ויותר תחזוקת מיתולוגיה. ${phrase ? `החזרה על “${phrase}” לא נראית כמו מקרה, אלא כמו כפתור שהוא לוחץ עליו כשהאישיות צריכה בוסט.` : 'גם בלי ביטוי אחד שמסגיר אותו, הפיזור שלו משאיר חתימה מספיק ברורה.'}`,
      roast: quote ? `הראיה הכי טובה היא הציטוט “${quote}”. זה מסוג המשפטים שאדם נורמלי היה מוחק, אבל פה הוא נשמר כחלק מהארכיון כי הקבוצה כנראה ויתרה מזמן על המושג כבוד עצמי.` : `אין פה ציטוט אחד שמחזיק את כל התיק, וזה כמעט יותר מפליל: הנזק מפוזר, יומיומי, ומגיע במנות קטנות כמו אבקת כביסה רעילה.`,
      evolution: active ? `בשנים האחרונות הוא עדיין פעיל עם ${ctx.recentMessages.length.toLocaleString('he-IL')} הודעות, אז אי אפשר לתייג אותו כ“נוסטלגיה”. זו לא דמות עבר; זו בעיה נוכחית עם היסטוריה.` : `הוא פחות דומיננטי בשנים האחרונות, אבל לא קיבל זיכוי. הוא עבר מלהיות מנוע קבוע לסוג של קמאו: פחות זמן מסך, עדיין מספיק כדי שהקבוצה תזכור את המחלה.`,
      crime: `להפוך ${ctx.topTopic || 'שיחה רגילה'} לתפקיד חברתי קבוע.`,
      compliment: `יש לו ערך אמיתי לקבוצה — פשוט צריך לגרד אותו מתוך שכבה עבה של רעש, אגו והודעות שהיה עדיף להשאיר בטיוטות.`
    };
  },
  dictionaryDefinition(phrase, count) { return `חזר ${count.toLocaleString('he-IL')} פעמים, שזה ההבדל בין בדיחה פנימית לבין מחלה כרונית עם ועד בית.`; },
  finalSummary(ctx) { return `בסוף, ${ctx.groupName} היא לא קבוצת וואטסאפ אלא ארכיון פלילי רגשי: ${ctx.participants.length} אנשים, ${ctx.total.toLocaleString('he-IL')} הודעות, הרבה אהבה שמסרבת לדבר בשפה של אהבה, והרבה מאוד ראיות שאף אחד לא ביקש להשאיר לדורות הבאים.`; }
};
const fallbackStrategy: Strategy = { ...boysStrategy, skillName: 'generic-group-chat-analyzer', topics: GENERIC_TOPICS };
function strategyFor(type: ChatType): Strategy { return type === 'boys_friend_group' ? boysStrategy : fallbackStrategy; }

function buildTimeline(messages: Message[], strategy: Strategy): TimelineBucket[] {
  const byYear = new Map<string, Message[]>();
  for (const m of messages) { const y = m.dt.slice(0, 4); if (!byYear.has(y)) byYear.set(y, []); byYear.get(y)!.push(m); }
  const max = Math.max(1, ...[...byYear.values()].map(v => v.length));
  return [...byYear.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([label, ms]) => {
    const topSenders = topN(countBy(ms, m => m.sender), 3).map(([s, n]) => [neutralName(s), n] as [string, number]);
    const topTopics = topN(topicCounts(ms, strategy.topics), 3) as [string, number][];
    const intensity = ms.length / max;
    const copy = intensity > 0.75 ? `שנת פיצוץ: ${ms.length.toLocaleString('he-IL')} הודעות, מספיק כדי להצדיק ועדת חקירה וקצת בושה.` : intensity > 0.35 ? `שנה פעילה: הלור מתקדם, הנזק מתפזר, ועדיין אף אחד לא לומד לקח.` : `שנה שקטה יחסית — כלומר רק שקטה ביחס לאנשים האלה, לא ביחס לחברה מתפקדת.`;
    return { label, count: ms.length, topSenders, topTopics, copy };
  });
}

export async function generateReport(chatText: string, groupName = 'קבוצת וואטסאפ חשודה', forcedType?: ChatType): Promise<ChatReport> {
  const messages = parseWhatsApp(chatText);
  const id = crypto.createHash('sha1').update(chatText).digest('hex').slice(0, 12);
  const chatType = classifyChatType(messages, forcedType);
  const strategy = strategyFor(chatType);
  const total = messages.length || 1;
  const participantNames = [...new Set(messages.map(m => m.sender))];
  const years = messages.map(m => Number(m.dt.slice(0, 4))).filter(Boolean);
  const recentStartYear = Math.max(...years, new Date().getFullYear()) - 2;
  const recentCut = new Date(recentStartYear, 0, 1).toISOString();
  const bySender = new Map<string, Message[]>();
  for (const m of messages) { if (!bySender.has(m.sender)) bySender.set(m.sender, []); bySender.get(m.sender)!.push(m); }
  const topSenders = topN(countBy(messages, m => m.sender), 20) as [string, number][];
  const topTopics = topN(topicCounts(messages, strategy.topics), 12) as [string, number][];
  const topPhrases = topN(phraseCounts(messages), 18).filter(([, n]) => n > 1) as [string, number][];
  const ctx: EvidenceContext = { groupName, messages, total: messages.length, participants: participantNames, topTopics, topPhrases, topSenders, recentStartYear };
  const members: MemberReport[] = [...bySender.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 18).map(([sender, ms]) => {
    const recentMessages = ms.filter(m => m.dt >= recentCut);
    const topics = topN(topicCounts(ms, strategy.topics), 6) as [string, number][];
    const phrases = topN(phraseCounts(ms), 8).filter(([, n]) => n > 1) as [string, number][];
    const qs = quotes(recentMessages.length ? recentMessages : ms, strategy.topics, 4);
    const activeYears = [...new Set(ms.map(m => m.dt.slice(0, 4)))].sort();
    const displayName = neutralName(sender);
    const prose = strategy.member({ sender, displayName, messages: ms, recentMessages, total, topTopic: topics[0]?.[0] || 'שיחות כלליות', topics, phrases, quotes: qs, activeYears });
    return { rawName: sender, displayName, messages: ms.length, share: Math.round(ms.length / total * 1000) / 10, recentMessages: recentMessages.length, activeYears, ...prose, topics, phrases, quotes: qs.map(({ date, text }) => ({ date, text })), evidenceTags: [...new Set(qs.flatMap(q => q.tags))] };
  });
  const mediaCount = messages.filter(m => m.kind === 'media' || isMedia(m.text)).length;
  const linkCount = messages.filter(m => /https?:\/\//.test(m.text)).length;
  const editedCount = messages.filter(m => /edited|נערכה/.test(m.text)).length;
  const topHours = topN(countBy(messages, m => new Date(m.dt).getHours().toString().padStart(2, '0') + ':00'), 5) as [string, number][];
  const dateRange: [string, string] = messages.length ? [messages[0].dt, messages[messages.length - 1].dt] : [new Date().toISOString(), new Date().toISOString()];
  const dictionary = topPhrases.slice(0, 8).map(([phrase, count]) => ({ phrase, count, definition: strategy.dictionaryDefinition(phrase, count) }));
  const loudest = members[0];
  const lore = [...members].sort((a, b) => b.recentMessages - a.recentMessages)[0];
  const quoteMonster = [...members].sort((a, b) => b.quotes.length - a.quotes.length || b.messages - a.messages)[0];
  return {
    id,
    status: 'draft',
    createdAt: new Date().toISOString(),
    groupName,
    chatType,
    analyzerSkill: strategy.skillName,
    messageCount: messages.length,
    participantCount: participantNames.length,
    dateRange,
    theme: pickTheme(id),
    stats: { mediaCount, linkCount, editedCount, topHours, topPhrases: topPhrases.slice(0, 10), topTopics: topTopics.slice(0, 10) },
    diagnosis: strategy.diagnosis(ctx),
    dictionary,
    timeline: buildTimeline(messages, strategy),
    members,
    awards: [
      { title: 'מלך החפירות', winner: loudest?.displayName || 'לא ידוע', copy: `המספרים לא משקרים, הם רק מבקשים להשתיק התראות.` },
      { title: 'מחלקת לור פעילה', winner: lore?.displayName || 'לא ידוע', copy: 'מי שמחזיק את ההווה ולא רק מנופף בנוסטלגיה כמו תעודת פטור.' },
      { title: 'הראיה הכי מפלילה', winner: quoteMonster?.displayName || 'לא ידוע', copy: 'הציטוטים לא נבחרו כי הם יפים. הם נבחרו כי הם דורשים עורך דין.' },
    ],
    finalSummary: strategy.finalSummary(ctx),
  };
}
