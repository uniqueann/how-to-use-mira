import { MIRA_VERSION } from '@/lib/site';

export type LandingLocale = 'zh' | 'en';

export interface LearningPathItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  topics: string[];
  href: string;
  cta: string;
  tone: 'mint' | 'cobalt' | 'amber';
}

export interface ComparisonRow {
  dimension: string;
  mira: string;
  orca: string;
  cursor: string;
  conductor: string;
}

export interface PitfallCardItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  fixSummary: string;
  tone: 'coral' | 'amber' | 'cobalt' | 'mint';
  links: Array<{ label: string; href: string }>;
}

export function getLearningPaths(lang: LandingLocale): LearningPathItem[] {
  const isZh = lang === 'zh';
  return [
    {
      id: 'beginner',
      badge: isZh ? '第 1–3 篇 · 导览与起手' : 'Docs 1–3 · Getting Started',
      title: isZh
        ? 'AFV 隐私、全端安装与三源控本'
        : 'AFV Privacy, Install & 3-Route Billing',
      description: isZh
        ? '吃透 Mira 11 种原生 Agent 与本地明文落盘红线，一键只读导入 Orca / Conductor / CC Switch，并用计算器对比多号轮换与 2×–5× Mira Credits 回本点。'
        : 'Master 11 native CLIs and AFV local storage, run 1-click read-only imports from Orca / Conductor / CC Switch, and model multi-account rotation vs 2x–5x Mira Credits.',
      topics: isZh
        ? [
            '11 种原生 Agent 与 AFV 本地隐私红线',
            '全端安装校验与 Orca / CC Switch 迁移',
            '多号轮换、BYO Key 与 Plus 50% 回本测算',
          ]
        : [
            '11 Native Agents & AFV local privacy boundary',
            'SHA-256 verified installs & Orca / CC Switch migration',
            'Account rotation, BYO Keys & Plus 50% break-even math',
          ],
      href: `/${lang}/docs/`,
      cta: isZh ? '从第 1 篇起手' : 'Start Module 1',
      tone: 'mint',
    },
    {
      id: 'daily',
      badge: isZh ? '第 4–7 篇 · 核心并行工程' : 'Docs 4–7 · Core Engineering',
      title: isZh
        ? '多会话并发、灵动岛、/goal 与沙盒'
        : 'Parallel Sessions, Island, /goal & Sandboxes',
      description: isZh
        ? '玩转运行中实时引导（含 Pi）、分叉回退、Worktree + PR 分组、7 大视图与 Git 图谱、macOS 灵动岛直答、/goal 看板与 Seatbelt / bubblewrap 沙盒边界。'
        : 'Run live steer (incl. Pi), fork/rewind, Worktrees + PR grouping, 7 workspace views & Git graph, macOS Turn Island, /goal orchestration, and Seatbelt / bubblewrap sandboxes.',
      topics: isZh
        ? [
            '中途切 Agent · 实时引导 · Fork/Rewind',
            '7 大视图、无限画布全景与 macOS 灵动岛',
            '/goal 验收、10 分钟 Cron 与三类空间沙盒',
          ]
        : [
            'Mid-session switch · Live steer · Fork & Rewind',
            '7 views, Panorama canvas & macOS Turn Island',
            '/goal acceptance, 10-min Cron & space sandboxes',
          ],
      href: `/${lang}/docs/core/sessions-and-worktrees/`,
      cta: isZh ? '进入核心工程篇' : 'Open Core Workflow',
      tone: 'cobalt',
    },
    {
      id: 'advanced',
      badge: isZh ? '第 8–14 篇 · 协作、扩展、剧本与雷达' : 'Docs 8–14 · Advanced, Playbooks & Radar',
      title: isZh
        ? 'Mira Bot、Skills/MCP、ui-cli 与剧本雷达'
        : 'Mira Bot, Skills/MCP, ui-cli & Playbooks',
      description: isZh
        ? '用 Mira Bot 派活下钻、.mirasim/skills 与 35 平台 Live Data、Computer Use 隔离与公开空间 0 抽成发布、ui-cli 脚本化与 5 套代码仓剧本闭环落地。'
        : 'Scale with Mira Bot triage, .mirasim/skills & 35-platform Live Data, Computer Use browser isolation & 0% commission publishing, ui-cli automation, and 5 SOP playbooks.',
      topics: isZh
        ? [
            'Mira Bot 派活与 .mirasim/skills / MCP 探活',
            'Computer Use 三模隔离 · ui-cli 与手机闭环',
            `5 套真实代码仓 SOP · v${MIRA_VERSION} 雷达与速查`,
          ]
        : [
            'Mira Bot delegation · .mirasim/skills & MCP health',
            'Computer Use browser modes · ui-cli & mobile loop',
            `5 repo SOPs · v${MIRA_VERSION} Radar & Cheat Sheet`,
          ],
      href: `/${lang}/docs/advanced/mira-bot-and-assistants/`,
      cta: isZh ? '探索协作、剧本与雷达' : 'Explore Advanced & Radar',
      tone: 'amber',
    },
  ];
}

export function getComparisonRows(lang: LandingLocale): ComparisonRow[] {
  const isZh = lang === 'zh';
  return [
    {
      dimension: isZh ? '核心定位' : 'Core Paradigm',
      mira: isZh
        ? '多人智能体工作台：11 原生 Agent + Bot 协作 + Live Data + 空间应用'
        : 'Multiplayer Agent Workspace: 11 native CLIs + Mira Bot + Live Data + Space Apps',
      orca: isZh
        ? '开源单人 ADE：多 Agent + Git Worktree 桌面调度中枢'
        : 'Open-source solo ADE: multi-CLI + Git worktree orchestrator',
      cursor: isZh
        ? 'AI 原生代码编辑器（单主工作区交互为核心）'
        : 'AI-first IDE / editor centered on one workspace checkout',
      conductor: isZh
        ? '早期多 Agent 桌面封装（Cloud 已定于 2026-11 关停）'
        : 'Early multi-agent wrapper (Cloud shutdown Nov 2026)',
    },
    {
      dimension: isZh ? '计费与模型路由' : 'Billing & Routing',
      mira: isZh
        ? '本地自有号轮换 $0 + BYO Key / Ollama + 可选 Credits 实时竞价（2×–5×）'
        : '$0 local multi-account rotation + BYO Key / Ollama + optional 2x–5x Credits',
      orca: isZh
        ? 'MIT 免费 · 纯 BYO 订阅/密钥，无统一竞价额度池'
        : 'MIT free · pure BYO subscriptions/keys, no unified credit relay',
      cursor: isZh
        ? '按月订阅制 + 客户端打包额度路由'
        : 'Paid subscription + bundled client credit pool',
      conductor: isZh
        ? '依赖桌面打包，逐步进入退场维护阶段'
        : 'Desktop wrapper entering wind-down phase',
    },
    {
      dimension: isZh ? '数据落盘与隐私' : 'Privacy & Storage',
      mira: isZh
        ? 'AFV 本地明文落盘，自有账号直连原厂不经 Mira 服务器；E2EE 中继可选'
        : 'AFV plain local files; own accounts go direct to providers without Mira relay',
      orca: isZh
        ? 'MIT 开源本地运行时，Worktree 留在本地磁盘'
        : 'MIT open-source local runtime with worktrees on disk',
      cursor: isZh
        ? '代码索引与补全上下文经由编辑器云端服务'
        : 'Code indexing and completions pass through vendor cloud',
      conductor: isZh
        ? '部分工作流历史绑定平台侧'
        : 'Tied to vendor desktop/cloud architecture',
    },
    {
      dimension: isZh ? '协作、远程与移动端' : 'Multiplayer & Mobile',
      mira: isZh
        ? '频道/DM + Mira Bot 派活 + 本机/Plus/托管云空间 + Web/iOS/iPad/Android 全闭环'
        : 'Channels/DM + Mira Bot + local/Plus/cloud spaces + Web/iOS/iPad/Android loop',
      orca: isZh
        ? '聚焦个人开发机与远程 orca serve / 手机伴侣'
        : 'Focused on personal dev host + remote serve / mobile companion',
      cursor: isZh
        ? 'IDE 单人编辑 + Remote SSH 插件，无原生 Bot 与手机审批'
        : 'Single-player IDE + SSH extension; no multiplayer bot or mobile approval',
      conductor: isZh
        ? '桌面端偏单人，Cloud 即将停服'
        : 'Single-user desktop; Cloud retiring',
    },
    {
      dimension: isZh ? '扩展、CLI 与脚本化' : 'Extensibility & CLI',
      mira: isZh
        ? '.mirasim/skills + 自定义 MCP + 60+ 连接器 + 35 平台 Live Data + ui-cli 全量 JSON 控制'
        : '.mirasim/skills + MCP health + 60+ connectors + 35-platform Live Data + ui-cli JSON',
      orca: isZh
        ? 'orca.yaml + Keychain/1Password Secrets + 1000+ 插件与 orca CLI'
        : 'orca.yaml + Keychain/1Password Secrets + 1000+ plugins & orca CLI',
      cursor: isZh
        ? 'VS Code 插件生态与 .cursor/rules，缺独立桌面无头协议'
        : 'VS Code extensions & .cursor/rules; no headless workspace control protocol',
      conductor: isZh
        ? '基础 conductor.json setup/archive 脚本'
        : 'Basic conductor.json setup/archive hooks',
    },
  ];
}

export function getPitfallCards(lang: LandingLocale): PitfallCardItem[] {
  const isZh = lang === 'zh';
  return [
    {
      id: 'no-auto-fallback',
      tag: isZh ? '账单红线 · 三源不回落' : 'Billing Redline · No Fallback',
      title: isZh
        ? '自有订阅、BYO API Key 与 Mira Credits 互不自动回落'
        : 'Own Subscriptions, BYO Keys & Mira Credits Never Auto-Fallback',
      description: isZh
        ? '很多开发者误以为 Claude 订阅触发限流后会自动切去扣 Mira 额度或备用 API Key——实际上三源严格隔离：自有账号触限只会在同池轮换或等待重置后自动续跑。（注：v0.1.1 起「单个智能体用量耗尽时自动切换至其他智能体继续任务」属于智能体层任务接力续跑，并非三大计费来源之间的静默回落扣款。）'
        : 'Teams often assume a rate-limited Claude subscription falls back to Mira Credits or a BYO Key. In fact, all three routes are strictly isolated and require explicit per-session switching. (Note: v0.1.1 auto-switching to another agent when usage runs out is agent-level task continuity, not silent cross-source billing fallback.)',
      fixSummary: isZh
        ? '解法：先给 Claude/Codex 配 2+ 账号自动轮换，急单再手动切换 session route --to platform；用 ui-cli traffic 导出 5 维单次调用账本。'
        : 'Fix: Pool 2+ accounts for rotation, manually switch urgent runs with ui-cli session route --to platform, and audit via ui-cli traffic.',
      tone: 'coral',
      links: [
        {
          label: isZh ? '三源计费与测算器' : 'Billing & Credits Calculator',
          href: `/${lang}/docs/getting-started/accounts-and-billing/`,
        },
      ],
    },
    {
      id: 'bot-engine-limit',
      tag: isZh ? '编排限制 · 仅两款底座' : 'Bot Engine Limit · Claude / Codex Only',
      title: isZh
        ? 'Mira Bot 协调器底层仅支持 Claude Code 或 Codex'
        : 'Mira Bot Orchestrator Runs Only on Claude Code or Codex',
      description: isZh
        ? '虽然 Mira 工作台共支持 11 种原生编码 Agent，但作为空间协调器在频道里拆解任务并分发给多个具名助手时，Mira Bot 本身只能绑定 Claude Code 或 Codex。'
        : 'While Workbench runs 11 native CLIs, the Mira Bot channel coordinator itself only runs over Claude Code or Codex—other agents work as individual sessions or custom assistants.',
      fixSummary: isZh
        ? '解法：确保主协调底座有可用 Claude Code / Codex 账号，再在「成员 › 助手」给专项子任务配 Kimi / DSH / Pi / Qwen 等具名助手。'
        : 'Fix: Keep Claude Code or Codex active for Mira Bot triage, then assign specialized sub-tasks to named assistants.',
      tone: 'amber',
      links: [
        {
          label: isZh ? 'Mira Bot 与多助手实战' : 'Mira Bot & Assistants Guide',
          href: `/${lang}/docs/advanced/mira-bot-and-assistants/`,
        },
      ],
    },
    {
      id: 'dirty-worktree-guard',
      tag: isZh ? `Worktree 清理坑 · v${MIRA_VERSION}` : 'Worktree Cleanup Guardrail',
      title: isZh
        ? '含未提交改动的 Worktree 不会随会话删除一并移除'
        : 'Dirty Worktrees Are Protected When Deleting Sessions',
      description: isZh
        ? '并行开 5 个 Worktree 试错后顺手删会话，若某个 Worktree 仍有未提交改动或游离缓存，Mira 默认拦截自动删目录，长期不处理容易占满磁盘。'
        : 'After spinning up parallel worktrees, deleting a session skips directory cleanup whenever uncommitted changes exist, quietly leaving stale checkouts on disk.',
      fixSummary: isZh
        ? '解法：删除前先跑 ui-cli session delete-info 核查，再用 git stash / commit 或 ui-cli workspace upkeep --apply 集中清理。'
        : 'Fix: Inspect with ui-cli session delete-info, stash or commit needed diffs, and run ui-cli workspace upkeep --apply.',
      tone: 'cobalt',
      links: [
        {
          label: isZh ? '并行会话与 Worktree 避坑' : 'Sessions & Worktrees Deep Dive',
          href: `/${lang}/docs/core/sessions-and-worktrees/`,
        },
      ],
    },
    {
      id: 'platform-sandbox-gaps',
      tag: isZh ? 'OS 沙盒与地区边界' : 'OS Sandbox & Region Limits',
      title: isZh
        ? 'Windows / Linux 沙盒依赖与团队空间地区限制'
        : 'Windows Goal/Sandbox Limits, Linux bubblewrap & Region Boundary',
      description: isZh
        ? 'Windows 目前暂不支持 Goal 看板与工作区沙盒；Linux 开启工作区沙盒需要 root 安装 bubblewrap / socat / setpriv；此外官网声明团队空间暂不支持中国大陆及港澳。'
        : 'Windows currently lacks /goal boards and workspace sandboxes; Linux sandboxes require root + bubblewrap/socat/setpriv; team spaces are unavailable in mainland China, HK & Macau.',
      fixSummary: isZh
        ? '解法：先看空间沙盒选型与本机 E2EE 中继边界；Linux 宿主机按手册预装沙盒依赖，Windows 优先用 Cron 自动化或远端 Linux 空间。'
        : 'Fix: Check OS sandbox rules before rolling out Spaces Plus, preinstall Linux bubblewrap deps, or pair Windows with a remote Linux space.',
      tone: 'mint',
      links: [
        {
          label: isZh ? '空间选型与沙盒边界' : 'Spaces & Sandbox Boundaries',
          href: `/${lang}/docs/core/spaces-and-sandboxes/`,
        },
        {
          label: isZh ? 'v0.0.859–0.1.2 更新雷达' : 'v0.0.859–0.1.2 Release Radar',
          href: `/${lang}/docs/reference/whats-new/`,
        },
      ],
    },
  ];
}
