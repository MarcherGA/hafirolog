import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';
import AdmZip from 'adm-zip';
import { ensureDataDirs, REPORT_DIR, UPLOAD_DIR, writeJson } from '@/lib/storage';
import { generateReport } from '@/lib/analyzer';
import type { ChatType } from '@/lib/analyzer';

const CHAT_TYPES = new Set<ChatType>(['boys_friend_group', 'girls_friend_group', 'family', 'coworkers', 'unknown']);

export async function POST(req: NextRequest) {
  await ensureDataDirs();
  const form = await req.formData();
  const file = form.get('file') as File | null;
  const groupName = String(form.get('groupName') || 'קבוצה חשודה');
  const requestedType = String(form.get('chatType') || 'unknown') as ChatType;
  const chatType = CHAT_TYPES.has(requestedType) ? requestedType : 'unknown';

  if (!file) return NextResponse.json({ error: 'missing file' }, { status: 400 });
  const name = file.name.toLowerCase();
  if (!name.endsWith('.txt') && !name.endsWith('.zip')) return NextResponse.json({ error: 'אפשר להעלות כרגע ייצוא WhatsApp TXT או ZIP' }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  let text = '';
  if (name.endsWith('.zip')) {
    const zip = new AdmZip(buf);
    const entries = zip.getEntries().filter(e => !e.isDirectory && e.entryName.toLowerCase().endsWith('.txt'));
    const entry = entries.find(e => /_?chat|whatsapp|\.txt$/i.test(e.entryName)) || entries[0];
    if (!entry) return NextResponse.json({ error: 'לא נמצא TXT בתוך ה-ZIP' }, { status: 400 });
    text = entry.getData().toString('utf8');
  } else text = buf.toString('utf8');

  if (text.length < 100) return NextResponse.json({ error: 'הקובץ קצר מדי או לא נראה כמו צ׳אט' }, { status: 400 });
  const report = await generateReport(text, groupName, chatType);
  await fs.writeFile(path.join(UPLOAD_DIR, `${report.id}.txt`), text, 'utf8');
  await writeJson(path.join(REPORT_DIR, `${report.id}.json`), report);
  return NextResponse.json({ report: { id: report.id, status: report.status, chatType: report.chatType, analyzerSkill: report.analyzerSkill, messageCount: report.messageCount, participantCount: report.participantCount } });
}
