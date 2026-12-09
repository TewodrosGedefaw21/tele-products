import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'Tele Products — Referral & Product Investment Dashboard',
  description: 'Tele Products: Connect. Grow. Explore. A modern fintech platform for Telegram-connected product participation, referral rewards, and portfolio tracking.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      </head>
      <body className="bg-navy-950 text-slate-100 min-h-screen font-sans antialiased selection:bg-emerald-500 selection:text-slate-950 pb-16 md:pb-0">
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
