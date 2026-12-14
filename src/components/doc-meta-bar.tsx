import { BookOpen, Calendar, Clock, Compass, Sparkles } from 'lucide-react';
import { LearningProgressPill } from '@/components/learning-progress';
import { LAST_UPDATED, MIRA_VERSION } from '@/lib/site';

export type DocLevel = 'beginner' | 'daily' | 'advanced' | 'playbook' | 'reference';

export interface DocMetaBarProps {
  lang: 'zh' | 'en' | string;
  miraVersion?: string;
  updatedAt?: string;
  readingTime?: string;
  level?: DocLevel;
}

const LEVEL_STYLES: Record<
  DocLevel,
  { zh: string; en: string; className: string }
> = {
  beginner: {
    zh: '入门指南',
    en: 'Beginner',
    className:
      'border-[#2F6A44]/25 bg-[#2F6A44]/10 text-[#2F6A44] dark:border-[#7FC29A]/30 dark:bg-[#7FC29A]/12 dark:text-[#7FC29A]',
  },
  daily: {
    zh: '核心工程',
    en: 'Core Workflow',
    className:
      'border-[#2A58C0]/25 bg-[#2A58C0]/10 text-[#2A58C0] dark:border-[#7499F2]/30 dark:bg-[#7499F2]/12 dark:text-[#7499F2]',
  },
  advanced: {
    zh: '协作与扩展',
    en: 'Advanced',
    className:
      'border-[#B47812]/25 bg-[#B47812]/10 text-[#9A630C] dark:border-[#F2C661]/30 dark:bg-[#F2C661]/12 dark:text-[#F2C661]',
  },
  playbook: {
    zh: '实战剧本',
    en: 'Playbook',
    className:
      'border-[#C2413B]/25 bg-[#C2413B]/10 text-[#C2413B] dark:border-[#FF9991]/30 dark:bg-[#FF9991]/12 dark:text-[#FF9991]',
  },
  reference: {
    zh: '雷达与速查',
    en: 'Reference',
    className:
      'border-[#585A5C]/25 bg-[#585A5C]/10 text-[#45474A] dark:border-[#B4B3AE]/25 dark:bg-[#B4B3AE]/10 dark:text-[#B4B3AE]',
  },
};

export function DocMetaBar({
  lang,
  miraVersion = MIRA_VERSION,
  updatedAt = LAST_UPDATED,
  readingTime,
  level,
}: DocMetaBarProps) {
  const isZh = lang === 'zh';
  const levelInfo = level ? LEVEL_STYLES[level] : undefined;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2 rounded-lg border border-fd-border bg-fd-card/85 px-3.5 py-2.5 text-xs text-fd-muted-foreground">
      <span className="inline-flex items-center gap-1.5 font-mono text-fd-foreground">
        <Compass className="size-3.5 text-fd-primary" />
        Mira {miraVersion}
      </span>

      <span aria-hidden="true" className="text-fd-border">
        •
      </span>

      <span className="inline-flex items-center gap-1.5 font-mono">
        <Calendar className="size-3.5" />
        {isZh ? `更新于 ${updatedAt}` : `Updated ${updatedAt}`}
      </span>

      {readingTime ? (
        <>
          <span aria-hidden="true" className="text-fd-border">
            •
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {readingTime}
          </span>
        </>
      ) : null}

      {levelInfo ? (
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium ${levelInfo.className}`}
        >
          <BookOpen className="size-3" />
          {isZh ? levelInfo.zh : levelInfo.en}
        </span>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5 sm:ms-auto">
        <LearningProgressPill lang={isZh ? 'zh' : 'en'} />

        <span className="inline-flex items-center gap-1 rounded-full border border-fd-border bg-fd-secondary/80 px-2.5 py-0.5 font-medium text-fd-foreground">
          <Sparkles className="size-3 text-fd-primary" />
          {isZh ? '非官方社区教程' : 'Unofficial Community Guide'}
        </span>
      </div>
    </div>
  );
}
