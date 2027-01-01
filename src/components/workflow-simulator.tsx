'use client';

import { useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  AlertOctagon,
  GitBranch,
  GitFork,
  MessageSquarePlus,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Terminal,
  Trash2,
} from 'lucide-react';

export interface WorkflowSimulatorProps {
  lang?: 'zh' | 'en';
}

type SimAction = 'steer' | 'switch-agent' | 'device-sync' | 'fork' | 'rewind' | 'dirty-worktree';

interface SessionRow {
  key: string;
  branch: string;
  agent: string;
  worktree: boolean;
  dirtyFiles: number;
  prStatus: string;
  state: { zh: string; en: string };
}

const INITIAL_SESSIONS: SessionRow[] = [
  {
    key: 'sess_auth_01',
    branch: 'feat/oauth-pkce',
    agent: 'Claude Code',
    worktree: true,
    dirtyFiles: 2,
    prStatus: 'PR #42 · Open',
    state: { zh: '运行中 · Turn 4', en: 'Running · Turn 4' },
  },
  {
    key: 'sess_api_02',
    branch: 'fix/rate-limit-429',
    agent: 'Codex',
    worktree: true,
    dirtyFiles: 0,
    prStatus: 'PR #43 · Merged',
    state: { zh: '已落盘 · Turn 6', en: 'Settled · Turn 6' },
  },
  {
    key: 'sess_ui_03',
    branch: 'chore/theme-tokens',
    agent: 'Pi',
    worktree: true,
    dirtyFiles: 1,
    prStatus: 'Draft',
    state: { zh: '流式输出中 · v0.0.893+', en: 'Streaming · v0.0.893+' },
  },
];

export function WorkflowSimulator({ lang }: WorkflowSimulatorProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [selectedIdx, setSelectedIdx] = useState<number>(2);
  const [action, setAction] = useState<SimAction>('steer');

  const active = INITIAL_SESSIONS[selectedIdx];

  const actionDetails: Record<
    SimAction,
    {
      zhTitle: string;
      enTitle: string;
      zhDesc: string;
      enDesc: string;
      cmd: string;
      warn?: boolean;
    }
  > = {
    steer: {
      zhTitle: '运行中排队与实时引导（含 Pi 纠偏）',
      enTitle: 'In-Flight Queue & Live Steering (incl. Pi)',
      zhDesc:
        '自 v0.0.893 起，即使 Pi 或其它 Agent 正在执行当前轮，也能直接发送补充指令：选择 Steer 会立刻注入运行中上下文，不中断已生成推理；后续跟进消息也可单独成答。',
      enDesc:
        'Since v0.0.893, send corrections while Pi or other CLIs are mid-turn. Queue Steer injects guidance into the active turn without tearing down progress.',
      cmd: `mirasim ui-cli queue steer --session ${active.key} --ref q_01`,
    },
    'switch-agent': {
      zhTitle: '对话中途切换、备用模型与用量耗尽自动续跑（v0.1.1+）',
      enTitle: 'Mid-Session Swap, Backup Models & Auto-Handoff on Cap (v0.1.1+)',
      zhDesc:
        '同一条会话可随时手动切换 Agent 并保留前序上下文摘要，也在 Settings > Agents 配备用模型（v0.0.889）。自 v0.1.1 起，单个智能体用量耗尽时，Mira 可自动切换至其他智能体继续当前任务。注意口径区分：该能力属于智能体层任务接力续跑，并不改变「自有订阅 / BYO Key / Mira Credits 三大计费来源互不自动回落扣款」的红线。',
      enDesc:
        'Swap agents mid-conversation (carrying prior turns) and assign per-agent backup models in Settings > Agents (v0.0.889). Since v0.1.1, when one agent’s usage runs out, Mira switches to another and continues your work. Note: this is agent-level task continuity and does NOT change the strict no-auto-fallback rule across Own Subscriptions, BYO Keys, and Mira Credits.',
      cmd: `mirasim ui-cli prompt --session ${active.key} --agent claude --text "continue with stricter TS types"`,
    },
    'device-sync': {
      zhTitle: '跨设备同步切换模型（v0.1.1+）',
      enTitle: 'Cross-Device Model Sync (v0.1.1+)',
      zhDesc:
        '自 v0.1.1 起，在手机、平板或其他设备切换模型后，你的电脑端会同步切换至相同模型，保持多端协作上下文一致。可在终端用 catalog --refresh 核对当前可用模型与思考强度档位。',
      enDesc:
        'Since v0.1.1, change the model on your phone, tablet, or another device and your computer automatically follows—keeping multi-device sessions aligned. Inspect live models and effort rungs via catalog --refresh.',
      cmd: `mirasim ui-cli catalog --agent ${active.agent === 'Claude Code' ? 'claude' : active.agent === 'Codex' ? 'codex' : 'pi'} --refresh`,
    },
    fork: {
      zhTitle: '任意轮分叉（Fork Tree 树形对比）',
      enTitle: 'Fork at Any Turn (Fork Tree View)',
      zhDesc:
        '在某轮对话点击分叉，会保留原会话不动并派生出新会话测试另一套重构思路；侧栏切到分叉树视图可把派生会话折叠挂在父会话之下。',
      enDesc:
        'Fork creates a clean child session at any settled turn while leaving the source intact. Fork Tree view nests derived sessions under the parent.',
      cmd: `mirasim ui-cli session fork --session ${active.key} --at turn_3 --title "alt-refactor"`,
    },
    rewind: {
      zhTitle: '对话与代码双回退（先预览再恢复）',
      enTitle: 'Conversation + File Rewind (Dry-Run First)',
      zhDesc:
        '试错走偏时，先用 rewind-preview 查看会裁剪哪些对话轮次与工作区文件，再执行 rewind-files 恢复代码检查点，避免误删跨会话改动。',
      enDesc:
        'Inspect exact transcript truncation and file impact with rewind-preview before restoring agent file checkpoints via rewind-files.',
      cmd: `mirasim ui-cli session rewind-preview --session ${active.key} --turn turn_4`,
    },
    'dirty-worktree': {
      zhTitle: '脏 Worktree 清理安全护栏',
      enTitle: 'Dirty Worktree Deletion Guardrail',
      zhDesc:
        active.dirtyFiles > 0
          ? `注意：${active.branch} 当前有 ${active.dirtyFiles} 个未提交改动文件。删除会话时 Mira 默认不会强行连带删掉含未提交改动的 Worktree，需先提交/贮藏或通过 workspace upkeep 清理。`
          : `${active.branch} 工作区干净（0 未提交文件），可直接携带 --remove-worktree 安全随会话一并移除释放磁盘。`,
      enDesc:
        active.dirtyFiles > 0
          ? `Guardrail triggered: ${active.branch} has ${active.dirtyFiles} uncommitted files. Deleting a session blocks automatic worktree removal until committed, stashed, or cleaned via upkeep.`
          : `${active.branch} is clean (0 dirty files) and can be safely removed alongside the session with --remove-worktree.`,
      cmd:
        active.dirtyFiles > 0
          ? `mirasim ui-cli session delete-info --session ${active.key} && mirasim ui-cli workspace upkeep --path ~/code/app`
          : `mirasim ui-cli session delete --session ${active.key} --remove-worktree`,
      warn: active.dirtyFiles > 0,
    },
  };

  const detail = actionDetails[action];

  return (
    <div className="mira-card not-prose my-6 overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/55 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <GitBranch className="size-4 text-fd-primary" />
          <span className="text-sm font-semibold text-fd-foreground sm:text-base">
            {isZh
              ? '11 Agent 并发、引导分叉与 Worktree 模拟器'
              : 'Parallel Session, Steer/Fork & Worktree Simulator'}
          </span>
        </div>
        <span className="font-mono text-[11px] text-fd-muted-foreground">
          {isZh ? '点击左侧会话与右侧动作体验规则' : 'Pick a session and simulate an action'}
        </span>
      </div>

      <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          {INITIAL_SESSIONS.map((row, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={row.key}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`w-full cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-fd-primary bg-fd-primary/10'
                    : 'border-fd-border bg-fd-muted/40 hover:bg-fd-muted/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-fd-foreground">
                    {row.branch}
                  </span>
                  <span className="rounded-full border border-fd-border bg-fd-card px-2 py-0.5 font-mono text-[10px] text-fd-primary">
                    {row.agent}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-fd-muted-foreground">
                  <span>{isZh ? row.state.zh : row.state.en}</span>
                  <span>•</span>
                  <span>{row.prStatus}</span>
                  {row.dirtyFiles > 0 ? (
                    <span className="text-[#B47812] dark:text-[#F2C661]">
                      • {row.dirtyFiles} {isZh ? '未提交' : 'dirty'}
                    </span>
                  ) : (
                    <span className="text-[#2F6A44] dark:text-[#7FC29A]">
                      • {isZh ? '工作区干净' : 'clean'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col justify-between gap-3 lg:col-span-7">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setAction('steer')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                action === 'steer'
                  ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                  : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <MessageSquarePlus className="size-3.5" />
              <span>{isZh ? '运行中引导' : 'Live Steer'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAction('switch-agent')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                action === 'switch-agent'
                  ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                  : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <RefreshCw className="size-3.5" />
              <span>{isZh ? '中途切 Agent / 自动续跑' : 'Switch / Auto-Handoff'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAction('device-sync')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                action === 'device-sync'
                  ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                  : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <Smartphone className="size-3.5" />
              <span>{isZh ? '跨设备同步' : 'Device Sync'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAction('fork')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                action === 'fork'
                  ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                  : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <GitFork className="size-3.5" />
              <span>{isZh ? '分叉对比' : 'Fork Tree'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAction('rewind')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                action === 'rewind'
                  ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                  : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <RotateCcw className="size-3.5" />
              <span>{isZh ? '代码回退' : 'Rewind'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAction('dirty-worktree')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                action === 'dirty-worktree'
                  ? 'border-[#B47812] bg-[#B47812]/15 text-[#9A630C] dark:border-[#F2C661] dark:bg-[#F2C661]/15 dark:text-[#F2C661]'
                  : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <Trash2 className="size-3.5" />
              <span>{isZh ? '删树护栏' : 'Delete Guard'}</span>
            </button>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              detail.warn
                ? 'border-[#B47812]/35 bg-[#B47812]/8 dark:border-[#F2C661]/35 dark:bg-[#F2C661]/10'
                : 'border-fd-border bg-fd-muted/45'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-fd-foreground">
              {detail.warn ? (
                <AlertOctagon className="size-4 text-[#B47812] dark:text-[#F2C661]" />
              ) : null}
              <span>{isZh ? detail.zhTitle : detail.enTitle}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-fd-muted-foreground sm:text-sm">
              {isZh ? detail.zhDesc : detail.enDesc}
            </p>
          </div>

          <div className="rounded-lg border border-fd-border bg-[#161616] px-3.5 py-2.5 font-mono text-xs text-[#ECEBE7]">
            <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#B4B3AE]">
              <Terminal className="size-3 text-[#7499F2]" />
              <span>{isZh ? '对应 ui-cli 等效命令' : 'Equivalent ui-cli command'}</span>
            </div>
            <code className="break-all">{detail.cmd}</code>
          </div>
          <p className="text-[11px] leading-relaxed text-fd-muted-foreground">
            {isZh
              ? '并发提示（v0.0.930+）：多会话操作同一仓库时，Mira 会直接提示当前是否有其他会话正在修改同一文件；若需彻底物理隔离请开启 Worktree。'
              : 'Concurrency tip (v0.0.930+): When multiple sessions touch the same repo, Mira shows if another session is modifying the same file — enable Worktree for full isolation.'}
          </p>
        </div>
      </div>
    </div>
  );
}
