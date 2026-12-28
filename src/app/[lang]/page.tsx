import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  getComparisonRows,
  getLearningPaths,
  getPitfallCards,
  type LandingLocale,
} from '@/components/landing/landing-data';
import { LandingNavbar } from '@/components/landing/landing-navbar';
import { LearningProgressBanner } from '@/components/learning-progress';
import { MiraLogo } from '@/components/mira-logo';
import { MiraSetupWizard } from '@/components/mira-setup-wizard';
import { LAST_UPDATED, MIRA_VERSION, OFFICIAL_URL, REPO_URL } from '@/lib/site';

const MIT_LICENSE_URL = 'https://opensource.org/licenses/MIT';

const TONE_BADGES: Record<'mint' | 'cobalt' | 'amber' | 'coral', string> = {
  mint: 'border-[#2F6A44]/25 bg-[#2F6A44]/10 text-[#2F6A44] dark:border-[#7FC29A]/30 dark:bg-[#7FC29A]/12 dark:text-[#7FC29A]',
  cobalt:
    'border-[#2A58C0]/25 bg-[#2A58C0]/10 text-[#2A58C0] dark:border-[#7499F2]/30 dark:bg-[#7499F2]/12 dark:text-[#7499F2]',
  amber:
    'border-[#B47812]/25 bg-[#B47812]/10 text-[#9A630C] dark:border-[#F2C661]/30 dark:bg-[#F2C661]/12 dark:text-[#F2C661]',
  coral:
    'border-[#C2413B]/25 bg-[#C2413B]/10 text-[#C2413B] dark:border-[#FF9991]/30 dark:bg-[#FF9991]/12 dark:text-[#FF9991]',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isZh = lang !== 'en';

  return {
    title: isZh
      ? 'Mira 实战指南 — 开发者与 Vibe Coder 多智能体并行手册'
      : 'Mira Field Guide — Parallel AI Agent Workspace Handbook',
    description: isZh
      ? '非官方社区深度实战教程（14 篇中英双语 / 28 篇 MDX）：涵盖 11 种原生 Agent 并发、AFV 本地隐私、多号轮换与 2×–5× Credits 测算、/goal 编排、Seatbelt/bubblewrap 沙盒、Mira Bot、Skills/MCP 与 ui-cli 脚本化。'
      : 'Unofficial bilingual community guide (14 guides / 28 MDX) for Mira (mira.pro): 11 native coding CLIs, AFV local privacy, account rotation vs 2x–5x Credits, /goal orchestration, sandboxes, Mira Bot, Skills/MCP & ui-cli.',
  };
}

export default async function LangLandingPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: LandingLocale = lang === 'en' ? 'en' : 'zh';
  const isZh = locale === 'zh';

  const learningPaths = getLearningPaths(locale);
  const comparisonRows = getComparisonRows(locale);
  const pitfallCards = getPitfallCards(locale);

  const heroStats = isZh
    ? [
        { value: '11 种', label: '原生编码 Agent 并发' },
        { value: '$0 本地', label: '自有账号直连 / AFV 落盘' },
        { value: '2×–5×', label: 'Mira Credits 实时竞价' },
        { value: '14 篇 · 6 工具', label: '双语 SOP + 交互测算' },
      ]
    : [
        { value: '11 CLIs', label: 'Native Parallel Agents' },
        { value: '$0 Local', label: 'Direct Own Accounts & AFV' },
        { value: '2x–5x', label: 'Live Bidding Credits' },
        { value: '14 Docs · 6 Tools', label: 'Bilingual SOPs & Calculators' },
      ];

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-fd-background text-fd-foreground">
      <LandingNavbar lang={locale} />

      <main className="flex-1">
        {/* Section 1: Editorial Hero */}
        <section className="mira-hero-glow mira-grid-bg relative border-b border-fd-border">
          <div className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-3 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-fd-primary/30 bg-fd-card/90 px-3.5 py-1.5 text-xs font-medium text-fd-foreground shadow-xs">
                <Sparkles className="size-3.5 shrink-0 text-fd-primary" />
                <span>非官方社区实战教程 · Unofficial Community Guide</span>
                <span className="inline-block rounded-full bg-fd-primary/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-fd-primary">
                  Mira v{MIRA_VERSION}
                </span>
              </div>

              <div className="mb-5 flex justify-center">
                <Link
                  href={`/${locale}/docs/reference/whats-new/`}
                  className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#2F6A44]/30 bg-[#2F6A44]/10 px-3.5 py-1.5 text-xs font-medium text-[#2F6A44] transition-colors hover:border-[#2F6A44]/55 hover:bg-[#2F6A44]/15 dark:border-[#7FC29A]/35 dark:bg-[#7FC29A]/12 dark:text-[#7FC29A] dark:hover:bg-[#7FC29A]/20"
                >
                  <Zap className="size-3.5 shrink-0" />
                  <span className="truncate sm:whitespace-normal">
                    {isZh
                      ? 'v0.0.936 更新雷达：同时向多智能体提问汇总 · 收件箱待回复与晨报直达 · 默认原对话+关 AI 排序/整页滚动 · 手机删对话联动关桌面标签 · OpenCode 3 分钟宽限 · Codex 副本续跑 · Open again 重开空间登录 →'
                      : 'v0.0.936 Radar: Ask Several Agents at Once · Inbox Reply Tasks & Morning Brief · Original Thread + AI Sort Off/Single-Page Scroll · Mobile Delete Closes Desktop Tab · OpenCode 3-Min Grace · Codex Copy Resume · Open Again Space Sign-In →'}
                  </span>
                </Link>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-fd-foreground sm:text-4xl sm:leading-[1.15] lg:text-[44px]">
                {isZh ? (
                  <>
                    用多 Agent 并行工作台驾驭{' '}
                    <span className="inline-block text-fd-primary">真实工程交付</span>
                  </>
                ) : (
                  <>
                    The Multiplayer Agent Workspace for{' '}
                    <span className="text-fd-primary">Parallel Engineering</span>
                  </>
                )}
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-fd-muted-foreground sm:text-lg">
                {isZh ? (
                  <>
                    Mira（原 Mirasim）让你零侵入跑起{' '}
                    <span className="font-mono text-fd-foreground">
                      Claude Code / Codex / Kimi Code / DSH / Pi / Antigravity / OpenCode
                    </span>{' '}
                    等 11 种原生 CLI，结合 AFV 本地落盘隐私、Git Worktree、
                    <span className="font-mono text-fd-foreground">/goal</span> 编排与{' '}
                    <span className="font-mono text-fd-foreground">ui-cli</span> 组成完整代码仓 SOP。
                  </>
                ) : (
                  <>
                    Mira (formerly Mirasim) runs 11 native CLIs including{' '}
                    <span className="font-mono text-fd-foreground">
                      Claude Code, Codex, Kimi Code, DSH, Pi, Antigravity &amp; OpenCode
                    </span>{' '}
                    with AFV plain local files, Git worktrees,{' '}
                    <span className="font-mono text-fd-foreground">/goal</span> orchestration, and full{' '}
                    <span className="font-mono text-fd-foreground">ui-cli</span> automation.
                  </>
                )}
              </p>

              <div className="mx-auto mt-4 inline-flex max-w-2xl items-start gap-2 rounded-xl border border-fd-border bg-fd-card/90 px-3.5 py-2.5 text-left text-xs leading-relaxed text-fd-muted-foreground sm:items-center sm:text-center">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#2F6A44] sm:mt-0 dark:text-[#7FC29A]" />
                <span>
                  {isZh
                    ? 'AFV 本地隐私红线：用自有订阅、BYO API Key 或本地 Ollama 时完全 $0，代码与对话明文落在本地磁盘并直连原厂，不经过 Mira 平台中继。'
                    : 'AFV Privacy Boundary: Local runs with your own accounts, BYO keys, or Ollama cost $0—workspaces and chats stay on disk and go straight to providers without Mira relay.'}
                </span>
              </div>

              <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Link
                  href={`/${locale}/docs/getting-started/install-and-migrate/`}
                  className="mira-cta inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition-opacity hover:opacity-90"
                >
                  <Terminal className="size-4" />
                  <span>{isZh ? '10 分钟安装与迁移' : 'Install & Migrate in 10 Min'}</span>
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href={`/${locale}/docs/getting-started/accounts-and-billing/`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-fd-border bg-fd-card px-5 py-3 text-sm font-semibold text-fd-foreground transition-colors hover:border-fd-primary/50 hover:bg-fd-accent"
                >
                  <Calculator className="size-4 text-fd-primary" />
                  <span>{isZh ? '计费倍率测算器' : 'Billing & Quota Calc'}</span>
                </Link>
                <Link
                  href={`/${locale}/docs/reference/cheatsheet-and-faq/`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-fd-border bg-fd-card px-5 py-3 text-sm font-semibold text-fd-foreground transition-colors hover:border-fd-primary/50 hover:bg-fd-accent"
                >
                  <AlertTriangle className="size-4 text-[#B47812] dark:text-[#F2C661]" />
                  <span>{isZh ? '避坑与速查表' : 'Pitfalls & Cheat Sheet'}</span>
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] text-fd-muted-foreground">
                <span>macOS 13+ · Windows 10+ · Linux · Headless SSH · iOS / Android</span>
                <span aria-hidden="true">•</span>
                <span>{isZh ? `事实同步至 ${LAST_UPDATED}` : `Synced ${LAST_UPDATED}`}</span>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {heroStats.map((stat) => (
                <div key={stat.label} className="mira-card p-4 text-center">
                  <div className="font-mono text-lg font-bold text-fd-foreground sm:text-xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs text-fd-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Learning Progress + 3 Guided Paths (14 Guides) */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
          <div className="mb-6 max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-wide text-fd-primary uppercase">
              <Layers className="size-3.5" />
              <span>{isZh ? '学习路径与通关进度' : 'Curriculum & Progress'}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-fd-foreground sm:text-3xl">
              {isZh
                ? '14 篇工程实战指南，补齐官网缺少的代码仓 SOP'
                : '14 Engineering Guides Built Beyond Menu Docs'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
              {isZh
                ? '全站 14 篇中英双语文档（28 MDX）聚焦真实代码仓实操、交互测算与高频踩坑：每篇自带可复制命令行与本地持久化通关清单。'
                : 'All 14 bilingual guides (28 MDX) cover end-to-end repository SOPs, interactive calculators, and edge-case traps with copy-ready CLI scripts.'}
            </p>
          </div>

          <div className="mb-8">
            <LearningProgressBanner lang={locale} />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {learningPaths.map((path) => (
              <Link
                key={path.id}
                href={path.href}
                className="mira-card group flex flex-col justify-between p-6"
              >
                <div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${TONE_BADGES[path.tone]}`}
                  >
                    {path.badge}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-fd-foreground group-hover:text-fd-primary">
                    {path.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                    {path.description}
                  </p>
                  <ul className="mt-4 space-y-1.5 border-t border-fd-border pt-4 text-xs text-fd-muted-foreground">
                    {path.topics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2">
                        <CheckCircle2 className="size-3.5 shrink-0 text-fd-primary" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-fd-primary">
                  <span>{path.cta}</span>
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Section 3: 30-Second Setup Wizard + Tool Launchers */}
        <section className="border-t border-fd-border bg-fd-muted/35">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-wide text-fd-primary uppercase">
                  <Wand2 className="size-3.5" />
                  <span>{isZh ? '交互式起手向导' : 'Interactive Setup Wizard'}</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-fd-foreground sm:text-3xl">
                  {isZh ? '30 秒生成你的 Mira 安装与迁移命令' : '30-Second Install & Migration Generator'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
                  {isZh
                    ? '选择系统（macOS / Windows / Linux / 无头 SSH）、已有工具（Orca / Conductor / OpenCode / CC Switch）与首选路由，直接复制 SHA-256 校验安装脚本。'
                    : 'Pick your OS, existing toolset (Orca / Conductor / OpenCode / CC Switch), and preferred billing route to generate verified setup commands.'}
                </p>
              </div>
              <Link
                href={`/${locale}/docs/getting-started/install-and-migrate/`}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-fd-primary hover:underline"
              >
                <span>{isZh ? '查看全端安装与迁移详解' : 'Read Full Install Guide'}</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <MiraSetupWizard lang={locale} />

            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="mira-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-fd-primary/25 bg-fd-primary/10 text-fd-primary">
                    <Calculator className="size-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-fd-foreground">
                        {isZh ? '三源计费与 Plus 回本测算器' : 'Billing & Plus Break-Even Calc'}
                      </h3>
                      <span className="rounded-full border border-[#B47812]/30 bg-[#B47812]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#9A630C] dark:border-[#F2C661]/30 dark:bg-[#F2C661]/12 dark:text-[#F2C661]">
                        2×–5× · +50%
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-fd-muted-foreground sm:text-sm">
                      {isZh
                        ? '精算自有订阅多号轮换、BYO Key 与 Mira Credits（Claude 2×、GPT 5×、Plus $19 含 10 额度与买包 +50%）的实际月费。'
                        : 'Compare own-account rotation, BYO Keys, and Mira Credits (2x–5x bidding + $19 Plus 50% top-up bonus).'}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/${locale}/docs/getting-started/accounts-and-billing/`}
                  className="mira-cta inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90 sm:text-sm"
                >
                  <span>{isZh ? '打开测算器' : 'Open Calculator'}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>

              <div className="mira-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#2F6A44]/25 bg-[#2F6A44]/10 text-[#2F6A44] dark:border-[#7FC29A]/30 dark:bg-[#7FC29A]/12 dark:text-[#7FC29A]">
                    <GitBranch className="size-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-fd-foreground">
                        {isZh ? '并发引导、分叉与 Worktree 模拟器' : 'Steer, Fork & Worktree Simulator'}
                      </h3>
                      <span className="rounded-full border border-[#2F6A44]/30 bg-[#2F6A44]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#2F6A44] dark:border-[#7FC29A]/30 dark:bg-[#7FC29A]/12 dark:text-[#7FC29A]">
                        v{MIRA_VERSION}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-fd-muted-foreground sm:text-sm">
                      {isZh
                        ? '演练中途切 Agent、运行中实时引导（含 Pi）、Fork Tree 分叉回退以及脏 Worktree 删除拦截规则。'
                        : 'Simulate mid-turn agent switching, live steering (incl. Pi), Fork Tree rewind, and dirty worktree cleanup guards.'}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/${locale}/docs/core/sessions-and-worktrees/`}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#2F6A44]/35 bg-[#2F6A44]/12 px-4 py-2.5 text-xs font-semibold text-[#2F6A44] transition-colors hover:bg-[#2F6A44]/20 sm:text-sm dark:border-[#7FC29A]/35 dark:bg-[#7FC29A]/15 dark:text-[#7FC29A]"
                >
                  <span>{isZh ? '体验模拟器' : 'Open Simulator'}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Mira vs Orca vs Cursor vs Conductor */}
        <section className="border-t border-fd-border bg-fd-background">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-wide text-fd-primary uppercase">
                  <Terminal className="size-3.5" />
                  <span>{isZh ? '工具选型矩阵' : 'Landscape Comparison'}</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-fd-foreground sm:text-3xl">
                  Mira vs Orca vs Cursor vs Conductor
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
                  {isZh
                    ? '相比单人 ADE（Orca）与代码编辑器（Cursor），Mira 把多 Agent 本地落盘工作台、可选 2×–5× 实时竞价额度池、Mira Bot 与跨机/手机端协作统一起来。'
                    : 'Compared with solo ADEs (Orca) and IDEs (Cursor), Mira combines plain-file local multi-CLI sessions with optional 2x–5x bidding credits, Mira Bot, and mobile approval.'}
                </p>
              </div>
              <Link
                href={`/${locale}/docs/`}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-fd-primary hover:underline"
              >
                <span>{isZh ? '查看第 1 篇完整对比' : 'Read Full Matrix in Docs'}</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="space-y-4 md:hidden">
              {comparisonRows.map((row) => (
                <div key={row.dimension} className="mira-card p-4">
                  <div className="mb-3 font-mono text-xs font-semibold text-fd-primary">
                    {row.dimension}
                  </div>
                  <dl className="space-y-2.5 text-xs">
                    <div className="rounded-lg border border-fd-primary/30 bg-fd-primary/8 p-2.5">
                      <dt className="font-semibold text-fd-foreground">Mira (v{MIRA_VERSION})</dt>
                      <dd className="mt-0.5 leading-relaxed text-fd-foreground">{row.mira}</dd>
                    </div>
                    <div className="px-1">
                      <dt className="font-medium text-fd-muted-foreground">Orca</dt>
                      <dd className="mt-0.5 text-fd-foreground">{row.orca}</dd>
                    </div>
                    <div className="px-1">
                      <dt className="font-medium text-fd-muted-foreground">Cursor</dt>
                      <dd className="mt-0.5 text-fd-foreground">{row.cursor}</dd>
                    </div>
                    <div className="px-1">
                      <dt className="font-medium text-fd-muted-foreground">Conductor</dt>
                      <dd className="mt-0.5 text-fd-foreground">{row.conductor}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            <div className="hidden overflow-hidden rounded-xl border border-fd-border bg-fd-card md:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-fd-border bg-fd-muted/65 text-xs font-semibold tracking-wide text-fd-muted-foreground uppercase">
                      <th className="w-40 px-4 py-3.5">{isZh ? '对比维度' : 'Dimension'}</th>
                      <th className="bg-fd-primary/10 px-4 py-3.5 text-fd-primary">Mira</th>
                      <th className="px-4 py-3.5">Orca</th>
                      <th className="px-4 py-3.5">Cursor</th>
                      <th className="px-4 py-3.5">Conductor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-fd-border">
                    {comparisonRows.map((row) => (
                      <tr key={row.dimension} className="align-top">
                        <td className="px-4 py-3.5 font-medium text-fd-foreground">{row.dimension}</td>
                        <td className="bg-fd-primary/5 px-4 py-3.5 font-medium text-fd-foreground">{row.mira}</td>
                        <td className="px-4 py-3.5 text-fd-muted-foreground">{row.orca}</td>
                        <td className="px-4 py-3.5 text-fd-muted-foreground">{row.cursor}</td>
                        <td className="px-4 py-3.5 text-fd-muted-foreground">{row.conductor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-fd-primary/25 bg-fd-card p-4 sm:flex-row sm:items-center">
              <div className="text-xs leading-relaxed text-fd-muted-foreground sm:text-sm">
                <strong className="font-semibold text-fd-foreground">
                  {isZh ? '正在从 Orca / Conductor / T3 Code / CC Switch 迁移？' : 'Migrating from Orca, Conductor, T3 Code, or CC Switch?'}
                </strong>{' '}
                {isZh
                  ? 'Mira 支持一键只读导入 Orca、T3 Code 与 Conductor 项目（不修改原目录），OpenCode 可免搬配置直连原会话，并在「设置 › 模型」直接开启跟随 CC Switch。'
                  : 'Mira imports Orca, T3 Code, and Conductor projects read-only in one click, connects straight to OpenCode sessions, and toggles "Follow CC Switch" in Settings > Models.'}
              </div>
              <Link
                href={`/${locale}/docs/getting-started/install-and-migrate/`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-fd-border bg-fd-muted/60 px-3 py-1.5 text-xs font-semibold text-fd-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-primary"
              >
                <span>{isZh ? '查看迁移细节' : 'Migration Guide'}</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Section 5: 4 Real-World Pitfalls */}
        <section className="border-t border-fd-border bg-fd-muted/35">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
            <div className="mb-8 max-w-2xl">
              <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-wide text-[#B47812] uppercase dark:text-[#F2C661]">
                <AlertTriangle className="size-3.5" />
                <span>{isZh ? '官方手册易忽略的边界' : 'What Menu Docs Skip'}</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-fd-foreground sm:text-3xl">
                {isZh
                  ? '上线前必看的 4 个真实硬边界与避坑解法'
                  : '4 Critical Boundaries & Engineering Fixes'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
                {isZh
                  ? '官方菜单说明很少集中点破这些工程边界——我们按真实代码仓踩坑顺序整理好直接对照排查。'
                  : 'Official feature docs rarely group these operational boundaries together—review them before running multi-agent fleets.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {pitfallCards.map((card) => (
                <div key={card.id} className="mira-card flex flex-col justify-between p-6">
                  <div>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${TONE_BADGES[card.tone]}`}
                    >
                      {card.tag}
                    </span>
                    <h3 className="mt-3.5 text-lg font-semibold tracking-tight text-fd-foreground">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                      {card.description}
                    </p>
                    <p className="mt-3 rounded-lg border border-fd-border bg-fd-muted/65 px-3 py-2 font-mono text-xs leading-relaxed text-fd-foreground">
                      {card.fixSummary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-fd-border pt-4">
                    {card.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-fd-primary hover:underline"
                      >
                        <span>{link.label}</span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Section 6: Footer */}
      <footer className="border-t border-fd-border bg-fd-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <MiraLogo className="size-6 shrink-0" />
              <span className="text-sm font-semibold text-fd-foreground">
                {isZh ? 'How to Use Mira · 社区实战教程' : 'How to Use Mira · Community Field Guide'}
              </span>
            </div>
            <p className="max-w-xl text-xs leading-relaxed text-fd-muted-foreground">
              非官方社区指南 — 与 Mirasim, Inc. / Mira 官方无隶属关系 · Unofficial community guide — not affiliated with Mirasim, Inc. / Mira.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-fd-muted-foreground">
            <a
              href={OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-fd-primary"
            >
              <span>mira.pro</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-fd-primary"
            >
              <span>uniqueann/how-to-use-mira</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <a
              href={MIT_LICENSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-card px-2 py-0.5 font-mono text-[11px] text-fd-foreground transition-colors hover:border-fd-primary/50"
            >
              <span>MIT License</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
