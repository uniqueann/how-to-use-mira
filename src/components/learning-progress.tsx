'use client';

import Link from 'next/link';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { ArrowRight, CheckCircle2, RotateCcw, Trophy } from 'lucide-react';
import { useLearningProgress } from '@/lib/progress';

export interface LearningProgressBannerProps {
  lang?: 'zh' | 'en';
}

export interface LearningProgressPillProps {
  lang?: 'zh' | 'en';
}

export function LearningProgressBanner({ lang }: LearningProgressBannerProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const { progress, completedCount, totalDocs, nextDoc, reset } =
    useLearningProgress();

  const percentage =
    totalDocs > 0 ? Math.round((completedCount / totalDocs) * 100) : 0;
  const isAllDone = completedCount >= totalDocs;
  const hasAnyActivity =
    completedCount > 0 || Object.keys(progress.checked).length > 0;

  return (
    <div className="mira-card not-prose my-5 overflow-hidden p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                isAllDone
                  ? 'border-[#2F6A44]/30 bg-[#2F6A44]/10 text-[#2F6A44] dark:border-[#7FC29A]/35 dark:bg-[#7FC29A]/12 dark:text-[#7FC29A]'
                  : 'border-[#2A58C0]/30 bg-[#2A58C0]/10 text-[#2A58C0] dark:border-[#7499F2]/30 dark:bg-[#7499F2]/12 dark:text-[#7499F2]'
              }`}
            >
              {isAllDone ? (
                <Trophy className="size-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="size-3.5 shrink-0" />
              )}
              <span>
                {isZh
                  ? `${completedCount} / ${totalDocs} 篇已通关`
                  : `${completedCount} / ${totalDocs} Guides Mastered`}
              </span>
            </span>

            <span className="font-mono text-xs text-fd-muted-foreground">
              {percentage}%
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-fd-muted-foreground sm:text-sm">
            {isAllDone
              ? isZh
                ? `恭喜！你已打通全站 ${totalDocs} 篇 Mira 实战教程，可随时直达命令速查与排错指南。`
                : `All ${totalDocs} Mira field guides mastered! Jump to the Cheat Sheet anytime for commands and troubleshooting.`
              : isZh
                ? '勾选每篇文末的实战检查清单，自动记录本机通关进度（保存在浏览器本地）。'
                : `Check off each guide’s closing checklist to track your local mastery across all ${totalDocs} docs.`}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {nextDoc ? (
            <Link
              href={`/${resolvedLang}${nextDoc.slug}/`}
              className="mira-cta inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
            >
              <span className="max-w-[190px] truncate sm:max-w-[240px]">
                {isZh
                  ? `继续：${nextDoc.zhTitle}`
                  : `Next: ${nextDoc.enTitle}`}
              </span>
              <ArrowRight className="size-3.5 shrink-0" />
            </Link>
          ) : (
            <Link
              href={`/${resolvedLang}/docs/reference/cheatsheet-and-faq/`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2F6A44]/35 bg-[#2F6A44]/12 px-3 py-1.5 text-xs font-semibold text-[#2F6A44] transition-colors hover:bg-[#2F6A44]/20 dark:border-[#7FC29A]/35 dark:bg-[#7FC29A]/15 dark:text-[#7FC29A]"
            >
              <span>{isZh ? '查看速查表' : 'Open Cheat Sheet'}</span>
              <ArrowRight className="size-3.5 shrink-0" />
            </Link>
          )}

          <button
            type="button"
            onClick={reset}
            disabled={!hasAnyActivity}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-fd-border bg-fd-muted/70 px-2.5 py-1.5 text-xs font-medium text-fd-muted-foreground transition-colors hover:border-fd-primary/40 hover:text-fd-foreground disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="size-3 shrink-0" />
            <span>{isZh ? '重置进度' : 'Reset'}</span>
          </button>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label={isZh ? '教程通关进度' : 'Guide mastery progress'}
        aria-valuemin={0}
        aria-valuemax={totalDocs}
        aria-valuenow={completedCount}
        className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-fd-muted"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${
            isAllDone
              ? 'bg-[#2F6A44] dark:bg-[#7FC29A]'
              : 'bg-[#2A58C0] dark:bg-[#7499F2]'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function LearningProgressPill({ lang }: LearningProgressPillProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const { completedCount, totalDocs } = useLearningProgress();
  const isAllDone = completedCount >= totalDocs;
  const hasStarted = completedCount > 0;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
        isAllDone
          ? 'border-[#2F6A44]/30 bg-[#2F6A44]/10 text-[#2F6A44] dark:border-[#7FC29A]/35 dark:bg-[#7FC29A]/12 dark:text-[#7FC29A]'
          : hasStarted
            ? 'border-[#2A58C0]/30 bg-[#2A58C0]/10 text-[#2A58C0] dark:border-[#7499F2]/30 dark:bg-[#7499F2]/12 dark:text-[#7499F2]'
            : 'border-fd-border bg-fd-muted/70 text-fd-muted-foreground'
      }`}
    >
      <CheckCircle2 className="size-3 shrink-0" />
      <span>
        {isZh
          ? `已通关 ${completedCount}/${totalDocs}`
          : `${completedCount}/${totalDocs} Mastered`}
      </span>
    </span>
  );
}
