import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'חפירולוג — Group Chat Roast Reports', description: 'Upload a WhatsApp group chat and get a brutal Hebrew report.' };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="he" dir="rtl"><body className="noise">{children}</body></html>; }
