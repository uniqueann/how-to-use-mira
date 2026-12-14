import type { Metadata } from 'next';
import { Geist, IBM_Plex_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { withBasePath } from '@/lib/site';
import './global.css';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-mono',
});

export const metadata: Metadata = {
  title: {
    default: 'How to Use Mira · Mira 开发者双语实战教程',
    template: '%s | How to Use Mira',
  },
  description:
    'Unofficial bilingual (中文 / English) community field guide, SOP playbooks, and interactive calculators for Mira (mira.pro) AI Agent Workspace.',
  icons: {
    icon: withBasePath('/icon.svg'),
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="zh"
      className={`${geistSans.variable} ${ibmPlexMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
