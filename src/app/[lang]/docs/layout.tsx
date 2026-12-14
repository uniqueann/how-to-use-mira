import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import {
  BookOpen,
  Calculator,
  Compass,
  ExternalLink,
  Home,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { MiraLogo } from '@/components/mira-logo';
import { i18n } from '@/lib/i18n';
import { OFFICIAL_URL, REPO_URL } from '@/lib/site';
import { source } from '@/lib/source';

export default async function DocsRootLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  const isZh = lang === 'zh';

  return (
    <DocsLayout
      tree={source.getPageTree(lang)}
      i18n={i18n}
      githubUrl={REPO_URL}
      nav={{
        title: (
          <span className="inline-flex items-center gap-2 font-semibold">
            <MiraLogo className="size-6" />
            <span>{isZh ? 'Mira 实战指南' : 'Mira Field Guide'}</span>
          </span>
        ),
        url: `/${lang}/`,
      }}
      links={[
        {
          text: isZh ? '首页' : 'Home',
          url: `/${lang}/`,
          icon: <Home className="size-4" />,
          active: 'url',
        },
        {
          text: isZh ? '文档总览' : 'Docs',
          url: `/${lang}/docs/`,
          icon: <BookOpen className="size-4" />,
          active: 'nested-url',
        },
        {
          text: isZh ? '计费测算' : 'Quota Calc',
          url: `/${lang}/docs/getting-started/accounts-and-billing/`,
          icon: <Calculator className="size-4" />,
          active: 'nested-url',
        },
        {
          text: isZh ? '实战剧本' : 'Playbooks',
          url: `/${lang}/docs/recipes/real-world-playbooks/`,
          icon: <Compass className="size-4" />,
          active: 'nested-url',
        },
        {
          text: isZh ? '更新雷达' : "What's New",
          url: `/${lang}/docs/reference/whats-new/`,
          icon: <Sparkles className="size-4" />,
          active: 'nested-url',
        },
        {
          text: isZh ? '命令速查' : 'Cheat Sheet',
          url: `/${lang}/docs/reference/cheatsheet-and-faq/`,
          icon: <Terminal className="size-4" />,
          active: 'nested-url',
        },
        {
          text: 'mira.pro',
          url: OFFICIAL_URL,
          icon: <ExternalLink className="size-4" />,
          external: true,
        },
      ]}
    >
      {children}
    </DocsLayout>
  );
}
