import { promises as fs } from 'fs';
import path from 'path';

export const DATA_DIR = path.join(process.cwd(), 'data');
export const REPORT_DIR = path.join(DATA_DIR, 'reports');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

export async function ensureDataDirs() {
  await fs.mkdir(REPORT_DIR, { recursive: true });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function readJson<T>(file: string): Promise<T | null> {
  try { return JSON.parse(await fs.readFile(file, 'utf8')) as T; }
  catch { return null; }
}

export async function writeJson(file: string, value: unknown) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2), 'utf8');
}
