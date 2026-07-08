---
name: boys-group-chat-roast-analyzer
description: Use when analyzing a boys friend-group WhatsApp/Telegram export for a Hebrew funny/crude roast report. Builds evidence packs first, then writes group diagnosis, member profiles, lore, timeline, awards, and report structure without generic AI slop.
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [chat-analysis, boys-friend-group, whatsapp, telegram, hebrew, roast, evidence, report-generation]
    related_skills: [group-chat-analysis-reports, claude-design]
---

# Boys Group Chat Roast Analyzer

## Overview

Use this skill for **boys friend-group chats**: long WhatsApp/Telegram exports where the user wants a funny, savage, sometimes crude report that feels like someone actually read the chat. The output should be in **Hebrew** by default, match the group's register, and roast through analysis rather than bolting on a separate joke layer.

Core standard: **evidence first, writing second**. Build a structured evidence pack from the chat before composing any prose. The report should not sound like therapy, corporate “insights”, or generic AI “chaotic energy” commentary. It should sound like a sharp friend with receipts, stats, quotes, and enough social understanding to know why each person is funny/annoying/essential.

## When to Use

Use when the group type is clearly or likely:

- male/boys friend group;
- crude-but-affectionate banter;
- repeated insults used as intimacy;
- gaming, army/miluim, money/gambling, late-night coordination, bodily-disaster humor, memes, polls, or lore;
- the user explicitly asks for a Brandon-style group-chat roast, wrapped, report, per-member traits, or social diagnosis.

Do **not** use as-is for:

- girls friend-group chats — create a separate skill with different social signals/tone;
- family chats — gentler structure, family roles, intergenerational patterns;
- coworker chats — office politics, productivity theater, power dynamics, safer privacy posture;
- support/customer-service/business chats — not a friend-group roast.

If unsure, classify the chat type first and state the confidence. If the user wants multiple chat-type skills, use this as the boys-group strategy only.

## Inputs

Expected input is a WhatsApp/Telegram export. For WhatsApp, handle:

```text
[30/08/2018, 19:31:44] Sender: message
31/12/2025, 23:59 - Sender: message
‎[29/10/2019, 14:32:22] Sender: ‎video omitted
```

Parser requirements:

- strip bidi/control marks (`\u200e`, `\u202a`-`\u202e`, `\u2068`, `\u2069`, BOM);
- support bracketed and unbracketed timestamps;
- join multiline continuations;
- separate system messages and omitted media from text;
- preserve raw sender names internally;
- render safe neutral display names publicly.

## Privacy and Name Handling

WhatsApp sender labels often come from the exporter's contacts and may include private nicknames, insults, surnames, or phone numbers. Do not leak these by default.

Rules:

1. Keep `rawName` internally for grouping.
2. Render `displayName` separately.
3. Strip obvious saved-contact descriptors like `האח`, `הגבר`, `הזיין`, `נוב`, `אחשלי`, phone numbers, and private labels.
4. If names are unclear or potentially embarrassing, ask the user for a mapping before publishing.
5. Never publish raw chat files unless the user explicitly asks.

## Evidence Pack Schema

Before writing, compute at least:

```ts
type EvidencePack = {
  chatType: 'boys_friend_group';
  totalMessages: number;
  dateRange: [string, string];
  participants: Array<{ rawName: string; displayName: string; messages: number; share: number }>;
  global: {
    mediaCount: number;
    linkCount: number;
    editedCount: number;
    topHours: [string, number][];
    topTopics: [string, number][];
    topPhrases: [string, number][];
  };
  timeline: Array<{
    label: string;
    count: number;
    topSenders: [string, number][];
    topTopics: [string, number][];
    quoteCandidates: Quote[];
  }>;
  members: Array<{
    rawName: string;
    displayName: string;
    messages: number;
    recentMessages: number;
    activeYears: string[];
    topics: [string, number][];
    phrases: [string, number][];
    quoteCandidates: Quote[];
    interactionHints?: [string, number][];
  }>;
};
```

Good quote candidates:

- are specific, weird, revealing, or socially diagnostic;
- are usually 12–260 chars;
- are not pure laughter;
- are not just links/media omissions;
- are not massive unparseable blobs;
- are deduplicated.

## Boys Group Topic Model

Start with these topic buckets and expand per chat:

- **תיאומים שנכשלים**: מי בא, מתי, איפה, יוצא, מגיע, עושים, שישי, היום, בוא/בואו.
- **קללות כחיבה**: בן זונה, זין, שרמוט, כוס, יא זין, מניאק, טמבל, מפגר.
- **גיימינג/מחשב**: מחשב, קונטר, דיסקורד, משחק, סטים, סוני, שרת, לובי.
- **מלחמה/מציאות ישראלית**: טיל, אזעקה, מלחמה, איראן, עזה, מילואים, מקלט, צבא.
- **כסף/הימורים**: ביט, כסף, הימור, פולימרקט, דולר, זכיתי, הפסדתי, ליין.
- **גוף/מחלה/ביוב**: חרבן, קקי, שלשול, מקיא, חולה, כאב, מסטול, שיכור.
- **אהבה שמתחפשת לירידות**: אוהב, מת עליך, מזל טוב, חיים שלי, מלך, אח שלי.

Do not let the fixed buckets blind you. Add group-specific buckets when the chat has obvious recurring lore: a specific game, apartment, person, poll format, army base, gambling habit, food obsession, or repeated cursed phrase.

## Report Structure

Recommended output:

1. **Hero headline** — absurd, group-specific, Hebrew.
2. **Opening monologue** — “קראתי N הודעות ואתם צריכים עורך דין” energy.
3. **Group diagnosis** — what the group is actually for, with stats and recurring patterns.
4. **Dry stats with savage interpretation** — message counts, hours, topics, media, links.
5. **מילון מחלות** — repeated phrases/slang with definitions.
6. **Awards** — loudest, lore department, most efficient damage, quote criminal, logistics terrorist, etc.
7. **Timeline / degeneration arc** — meaningful eras, not only raw years.
8. **Per-member profiles** — the main value; give them room.
9. **Final pathological summary** — funny but grounded.

## Per-Member Profile Template

Each major member should usually get 2–4 paragraphs plus receipts:

```md
### <Display Name> — <Report Title>

**התפקיד:** What function this person serves in the group ecosystem.

Paragraph 1: present-tense trait/role analysis. Start from recent evidence when the chat spans years. Explain what they do socially: coordinator, chaos engine, silent sniper, lore archivist, affection-through-insults guy, logistics terrorist, gambling goblin, etc.

Paragraph 2: contradiction/lore roast. Contrast what the stats say with what their behavior means. Use repeated phrases, topics, timing, or quote evidence.

**התפתחות לאורך השנים:** how their frequency, topics, or social role changed. Do not let old army/school/hangout-era behavior dominate current framing.

**הפשע החוזר:** one tight recurring crime/signature behavior.

**מחמאה שמתחבאת בתוך ירידה:** hidden compliment disguised as an insult.

Receipts: 2–4 quotes.
```

## Writing Rules

Hard rules:

- Every claim needs support: statistic, repeated phrase, quote, timeline change, interaction pattern, or poll.
- Write in natural Hebrew, not translated English Hebrew.
- Match the group slang/register; if the chat is crude, the report may be crude.
- Roasting is the voice of the analysis, not a separate “roast section”.
- Prefer concrete names, counts, phrases, contradictions, and quotes.
- If a sentence could apply to any friend group, delete it.
- The best joke is usually a dry stat interpreted brutally.
- Keep crude humor acceptable when supported by chat evidence, but do not invent offenses.
- Avoid lazy protected-class slurs and punching down unless directly quoting and contextualizing the chat.

Banned AI-slop phrases unless mocking them:

- דינמיקה אותנטית
- chaotic energy / כאוס אנרגטי
- vibe / וייב
- מרחב בטוח
- group dynamic
- חיבור עמוק
- authentic friendship

## Timeline Handling

For long-running chats, never flatten the group into one blob.

Build:

- full-history evidence;
- recent evidence pack, usually last 12–24 months or last 2–3 years;
- member-specific evolution.

When writing present-tense profiles, lead with recent behavior. Old lore can be context, not the person’s current identity. Avoid stale framing like old army status, school jokes, or old hangout spots unless the chat still actively uses them.

Timeline copy should identify meaningful phases:

- origin / primitive chaos;
- peak message era;
- stabilization;
- polls/formats era;
- war/army/reality intrusion;
- adult-life decay;
- current mythology.

## Meta-Guidance Must Never Leak

Do not publish lines that sound like instructions to the analyzer or reader.

Bad:

- “הניתוח העדכני של איתי צריך להיות יותר מדויק”
- “ברשץ חייב להיכתב בהווה”
- “צריך להפסיק להתייחס אליו כחייל”
- “בקריאה עדכנית יש לכתוב…”

Good:

- “איתי היום כבר לא דמות נוסטלגית; הוא עדיין מופיע מספיק כדי שהנזק ייחשב פעיל.”
- “ברשץ לא חי רק בארכיון של הצבא; ההתנהגות הנוכחית שלו היא קמאו קצר אבל מדויק.”

The report speaks **in-world**: traits, jokes, evidence, and conclusions only.

## Analyzer Backend Strategy

If implementing this as a product backend:

1. Upload route accepts `.txt` and `.zip`.
2. Parse and normalize messages.
3. Detect chat type; for this skill, use `boys_friend_group` strategy.
4. Build evidence pack and save it separately from raw upload.
5. Generate deterministic report sections from evidence.
6. Optional LLM pass may rewrite prose, but it must receive the evidence pack and the hard writing rules above.
7. Validate output before publishing:
   - no meta-guidance leaked;
   - no raw saved-contact nicknames if unsafe;
   - enough quotes/receipts;
   - recent evidence used for present-tense claims;
   - raw upload not public.
8. Payment gate/report visibility can wrap the generated report, but analysis should be testable without Stripe.

## Output Quality Checklist

- [ ] Report is Hebrew by default.
- [ ] Chat type is boys friend group or user explicitly selected it.
- [ ] Evidence pack exists before prose.
- [ ] Group diagnosis has concrete patterns, not generic “vibes”.
- [ ] Per-member summaries are 2–4 substantive paragraphs for major members.
- [ ] Each major member has quotes/receipts.
- [ ] Current/recent behavior is not overwritten by stale old lore.
- [ ] Timeline describes real evolution, not just year labels.
- [ ] Repeated phrases are defined as group-specific “diseases”.
- [ ] No analyzer instructions/meta-guidance appear in the report.
- [ ] Raw chat is private unless explicitly published.

## Common Pitfalls

1. **Writing before extracting evidence.** This creates generic AI slop. Always compute receipts first.
2. **Timeline-only expansion.** If asked for deeper profiles, add role/trait/contradiction analysis, not only history.
3. **Over-indexing on counts.** Message count is a hook, not a personality. Use topics, phrases, quotes, timing, and interactions.
4. **Saved-contact leakage.** Raw export names are not public display names.
5. **Too polite.** For this specific group type, sanitized LinkedIn Hebrew kills the product. Be sharp, but grounded.
6. **Too cruel without evidence.** Unsupported insults feel fake and can become dangerous. Receipts make it funny.
7. **Stale identities.** Multi-year chats require recent packs; don’t keep calling someone by an old role that the chat moved past.
8. **Meta text leaks.** Never publish “should write X as…” sentences.
