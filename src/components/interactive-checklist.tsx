'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { ArrowRight, Check, CheckCircle2, Sparkles } from 'lucide-react';
import { getNextDoc, useLearningProgress } from '@/lib/progress';

export interface InteractiveChecklistProps {
  docId: string;
  items: string[];
  lang?: 'zh' | 'en';
}

export function InteractiveChecklist({
  docId,
  items,
  lang,
}: InteractiveChecklistProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const { checked, toggleItem, registerTotal } = useLearningProgress();

  useEffect(() => {
    if (items.length > 0) {
      registerTotal(docId, items.length);
    }
  }, [docId, items.length, registerTotal]);

  if (!items || items.length === 0) {
    return null;
  }

  const rawChecked = checked[docId] ?? [];
  const checkedSet = new Set(rawChecked);
  const checkedCount = items.reduce(
    (count, _, index) => (checkedSet.has(String(index)) ? count + 1 : count),
    0,
  );
  const isComplete = checkedCount === items.length;
  const percentage = Math.round((checkedCount / items.length) * 100);
  const nextDoc = getNextDoc(docId);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/55 px-4 py-3">
        <div className="flex items-center gap-2">
          <CheckCircle2
            className={`size-4 shrink-0 ${
              isComplete
                ? 'text-[#2F6A44] dark:text-[#7FC29A]'
                : 'text-fd-primary'
            }`}
          />
          <span className="text-sm font-semibold text-fd-foreground">
            {isZh ? '本篇通关检查清单' : 'Interactive Mastery Checklist'}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
              isComplete
                ? 'border-[#2F6A44]/35 bg-[#2F6A44]/12 text-[#2F6A44] dark:border-[#7FC29A]/35 dark:bg-[#7FC29A]/12 dark:text-[#7FC29A]'
                : 'border-fd-border bg-fd-card text-fd-muted-foreground'
            }`}
          >
            {checkedCount} / {items.length}
          </span>
        </div>
      </div>

      <div className="h-1 w-full bg-fd-muted">
        <div
          className={`h-full transition-all duration-300 ease-out ${
            isComplete
              ? 'bg-[#2F6A44] dark:bg-[#7FC29A]'
              : 'bg-[#2A58C0] dark:bg-[#7499F2]'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <ul className="divide-y divide-fd-border">
        {items.map((itemText, index) => {
          const itemId = String(index);
          const isChecked = checkedSet.has(itemId);

          return (
            <li key={itemId}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => toggleItem(docId, itemId, items.length)}
                className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors ${
                  isChecked
                    ? 'bg-[#2F6A44]/[0.05] hover:bg-[#2F6A44]/[0.09] dark:bg-[#7FC29A]/[0.06] dark:hover:bg-[#7FC29A]/[0.1]'
                    : 'hover:bg-fd-accent/70'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                    isChecked
                      ? 'border-[#2F6A44] bg-[#2F6A44] text-white dark:border-[#7FC29A] dark:bg-[#7FC29A] dark:text-[#1B1B1B]'
                      : 'border-fd-border bg-fd-background'
                  }`}
                >
                  {isChecked ? <Check className="size-3 stroke-[3]" /> : null}
                </span>

                <span
                  className={`text-sm leading-relaxed transition-colors ${
                    isChecked
                      ? 'text-fd-muted-foreground line-through decoration-[#2F6A44]/50 dark:decoration-[#7FC29A]/50'
                      : 'text-fd-foreground'
                  }`}
                >
                  {itemText}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {isComplete ? (
        <div className="flex flex-col gap-2.5 border-t border-[#2F6A44]/30 bg-[#2F6A44]/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#7FC29A]/30 dark:bg-[#7FC29A]/10">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2F6A44] sm:text-sm dark:text-[#7FC29A]">
            <Sparkles className="size-4 shrink-0" />
            <span>{isZh ? '本篇已通关 ✓' : 'Guide Completed ✓'}</span>
          </div>

          {nextDoc ? (
            <Link
              href={`/${resolvedLang}${nextDoc.slug}/`}
              className="inline-flex items-center gap-1.5 self-start rounded-lg bg-[#2F6A44] px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:self-auto dark:bg-[#7FC29A] dark:text-[#1B1B1B]"
            >
              <span>
                {isZh
                  ? `下一篇：${nextDoc.zhTitle}`
                  : `Next: ${nextDoc.enTitle}`}
              </span>
              <ArrowRight className="size-3.5 shrink-0" />
            </Link>
          ) : (
            <Link
              href={`/${resolvedLang}/docs/`}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#2F6A44]/30 bg-[#2F6A44]/15 px-3 py-1.5 text-xs font-semibold text-[#2F6A44] transition-colors hover:bg-[#2F6A44]/25 sm:self-auto dark:border-[#7FC29A]/40 dark:bg-[#7FC29A]/15 dark:text-[#7FC29A]"
            >
              <span>{isZh ? '回到文档总览' : 'Back to Docs Overview'}</span>
              <ArrowRight className="size-3.5 shrink-0" />
            </Link>
          )}
        </div>
      ) : null}
    </div>
  );
}
