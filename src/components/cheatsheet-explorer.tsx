'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { Check, Copy, Keyboard, Laptop, Monitor, Search, Shield, Terminal, Workflow, X } from 'lucide-react';

export interface MiraCheatSheetExplorerProps {
  lang?: 'zh' | 'en';
}

type Platform = 'mac' | 'win';
type CategoryId = 'all' | 'mirasim' | 'uicli' | 'shortcuts' | 'privacy';

interface ExplorerItem {
  id: string;
  category: Exclude<CategoryId, 'all'>;
  title: { zh: string; en: string };
  description: { zh: string; en: string };
  shortcut?: { mac: string[]; win: string[] };
  commands?: string[];
  badge?: { zh: string; en: string };
}

const CATEGORIES: { id: CategoryId; label: { zh: string; en: string } }[] = [
  { id: 'all', label: { zh: '全部', en: 'All' } },
  { id: 'mirasim', label: { zh: 'mirasim 基础 CLI', en: 'mirasim Core CLI' } },
  { id: 'uicli', label: { zh: 'ui-cli 编排控制', en: 'ui-cli Automation' } },
  { id: 'shortcuts', label: { zh: '工作台交互与快捷键', en: 'Workspace & Shortcuts' } },
  { id: 'privacy', label: { zh: '隐私开关与诊断', en: 'Privacy & Diagnostics' } },
];

const ITEMS: ExplorerItem[] = [
  {
    id: 'cli-doctor',
    category: 'mirasim',
    title: { zh: '环境体检与支持包打包', en: 'Health Check & Support Bundle' },
    description: {
      zh: '核对客户端、CLI 依赖、认证状态及日志，--bundle 可打包本地诊断包（不含密钥）。',
      en: 'Check installation, configs, and recording status; --bundle creates a redacted local zip.',
    },
    commands: ['mirasim doctor', 'mirasim doctor --bundle'],
  },
  {
    id: 'cli-agents-accounts',
    category: 'mirasim',
    title: { zh: 'Agent 列表与账号池切换', en: 'Agent Roster & Account Switching' },
    description: {
      zh: '查看本机 11 原生 Agent 版本与更新状态，并将默认或自动轮换账号写入主机状态。',
      en: 'Inspect installed agents and manage account pool rotation.',
    },
    commands: ['mirasim agents', 'mirasim accounts', 'mirasim accounts use <id>'],
  },
  {
    id: 'cli-relay',
    category: 'mirasim',
    title: { zh: '本地自有 vs 云端 Credits 路由切换', en: 'Switch Local Own vs Cloud Relay Mode' },
    description: {
      zh: 'local 模式完全直连原厂或本地模型（$0）；cloud 模式使用 Mira Credits 实时竞价中继。',
      en: 'Toggle between direct own-account local mode ($0) and Mira Platform Credits relay.',
    },
    commands: ['mirasim relay', 'mirasim relay mode local', 'mirasim relay mode cloud'],
  },
  {
    id: 'cli-serve-ssh',
    category: 'mirasim',
    title: { zh: '无头服务与 SSH 隧道连接', en: 'Headless Serve & SSH Tunnel' },
    description: {
      zh: '在远程主机以默认 4939 端口启动 Web 工作台与 IM 通道，或通过 SSH 隧道安全挂接本机。',
      en: 'Run headless workbench on :4939 (or bind loopback for SSH tunneling).',
    },
    commands: ['mirasim serve --host 127.0.0.1 --port 4939 --no-open', 'mirasim ssh <user@host>'],
  },
  {
    id: 'uicli-prompt-steer',
    category: 'uicli',
    title: { zh: '无头拉起 Worktree 会话与运行中纠偏', en: 'Start Worktree Session & Live Steer' },
    description: {
      zh: '面向 CI 与脚本的 JSON 控制命令：在独立分支启动任务并在运行中直接 Steer 注入指令。',
      en: 'Scriptable JSON twin of the desktop app for worktree turns and live queue steering.',
    },
    commands: [
      'mirasim ui-cli prompt --agent claude --cwd ~/code/app --worktree --text "review diff"',
      'mirasim ui-cli queue steer --session <key> --ref <ref>',
    ],
    badge: { zh: 'v0.0.893+', en: 'v0.0.893+' },
  },
  {
    id: 'uicli-fork-rewind',
    category: 'uicli',
    title: { zh: '分叉实验与干跑代码回退', en: 'Fork Session & Dry-Run File Rewind' },
    description: {
      zh: '保留原会话分叉新分支，回退前先用 rewind-preview 预览文件与消息影响范围。',
      en: 'Fork cleanly at any turn and preview file checkpoints before rewinding.',
    },
    commands: [
      'mirasim ui-cli session fork --session <key> --at <turn>',
      'mirasim ui-cli session rewind-preview --session <key> --turn <turn>',
    ],
  },
  {
    id: 'uicli-config-tree',
    category: 'uicli',
    title: { zh: '声明式设置树（点路径读取与下发）', en: 'Declarative Config Tree' },
    description: {
      zh: '用 dot-path 批量读取、试运行（--dry-run）或应用整个工作台的设置树 JSON。',
      en: 'Inspect or apply every Settings toggle declaratively with dot-paths and JSON trees.',
    },
    commands: [
      'mirasim ui-cli config paths',
      'mirasim ui-cli config set relay.mode=cloud agents.claude.effort=high --dry-run',
    ],
  },
  {
    id: 'uicli-traffic-schedule',
    category: 'uicli',
    title: { zh: '5 维用量账本与 Cron 自动化', en: 'Traffic Ledger & Cron Automations' },
    description: {
      zh: '按 Agent/模型/渠道分组统计费用与缓存，或添加纯 Shell 命令夜间巡检任务。',
      en: 'Audit per-call usage across routes or register deterministic --command cron jobs.',
    },
    commands: [
      'mirasim ui-cli traffic --days 7 --group-by agent',
      'mirasim ui-cli schedule add --cwd ~/code/app --name audit --cron "0 2 * * *" --command "npm run build"',
    ],
  },
  {
    id: 'uicli-spaces-publish',
    category: 'uicli',
    title: { zh: '跨机 Space Network 与公开空间发布', en: 'Space Network & Public Publishing' },
    description: {
      zh: '在最多 10 台互联设备间搜索代码与派活，或校验并提交静态页/服务至公开空间（0 抽成）。',
      en: 'Run grep/tasks across linked machines or check and submit public space items.',
    },
    commands: [
      'mirasim ui-cli spaces task --on build-linux --agent claude --prompt "run tests"',
      'mirasim publish check && mirasim publish submit --wait',
    ],
  },
  {
    id: 'ui-search-new-pane',
    category: 'shortcuts',
    title: { zh: '全文搜索对话与新开并行标签', en: 'Transcript Search & New Chat Pane' },
    description: {
      zh: '在工作台快速检索历史会话与文件，或直接新建并行对话窗格。',
      en: 'Open command search across transcripts or spawn a new session pane.',
    },
    shortcut: { mac: ['⌘', 'K'], win: ['Ctrl', 'K'] },
    commands: ['mirasim ui-cli session new --cwd ~/code/app'],
  },
  {
    id: 'ui-tab-suggest-btw',
    category: 'shortcuts',
    title: { zh: 'Tab 下一条建议与 /btw 旁路提问', en: 'Tab Next-Message & /btw Side Question' },
    description: {
      zh: '输入区按 Tab 触发下一步提示词建议（v0.0.851）；输入 /btw 可不打断主线插入旁路疑问。',
      en: 'Press Tab for suggested follow-ups or type /btw for side questions in Codex/Antigravity.',
    },
    shortcut: { mac: ['Tab'], win: ['Tab'] },
  },
  {
    id: 'ui-zoom-scale',
    category: 'shortcuts',
    title: { zh: '80%–200% 全局字号缩放与鼠标侧键', en: '80%–200% UI Scale & Mouse Navigation' },
    description: {
      zh: '桌面端支持 80% 到 200% 无级字号调节（v0.0.891）与鼠标侧键页面前进/后退（v0.0.880）。',
      en: 'Scale desktop UI typography 80%–200% and navigate back/forward via mouse side buttons.',
    },
  },
  {
    id: 'ui-v011-012-custom-views-table-stats-handle-now-auto-switch-sync-composer-mobile',
    category: 'shortcuts',
    title: {
      zh: '消息自定义视图、表格拖选统计、文档「Handle now」评论处理与收件箱拖宽；智能体用量耗尽自动切换续跑、跨设备模型同步、输入框拉高格式工具/拼写纠错/精简右键菜单、关注话题入「全部」与置顶及手机工作区分组/底栏常用应用',
      en: 'Custom Message Views, Table Cell Stats, Document “Handle now” Comments & Inbox Pane Resize; Usage-Exhausted Agent Auto-Switch, Cross-Device Model Sync, Taller Composer/Spellcheck/Context Menus, Followed & Active Threads, Mobile Workspace Sections & Bottom Bar',
    },
    description: {
      zh: 'v0.1.2 新增（5 项）：消息支持自定义视图（可按发送者、未读状态等条件筛选）；拖选表格单元格即可查看求和、平均值与计数；在文档中选择「Handle now」，可留在当前页面让智能体处理评论；支持在新会话中打开评论，或快速返回原会话；拖动分隔线即可调整收件箱窗格的宽度。v0.1.1 新增（9 项）：单个智能体用量耗尽时，Mira 可自动切换至其他智能体继续当前任务（注：属智能体层任务续跑，并非自有订阅/BYO Key/Mira Credits 三大计费来源互不自动回落红线下的跨源扣款）；在其他设备切换模型后，你的电脑会同步切换；拖动输入框上边缘可调高输入区域，空间足够时将显示格式工具；在输入框中右键点击拼写错误的单词即可直接更正；右键菜单优先显示与点击内容相关的操作，并隐藏不适用选项；已关注的话题有新回复时，会显示在聊天列表的「全部」中；仍有新回复的话题会自动移至频道的最新位置；手机端可查看与你的电脑一致的工作区分组，并支持直接编辑；手机端可将常用应用添加至底部栏。',
      en: 'v0.1.2 New (5): Create custom views in Messages to filter by sender, unread status, and more; drag across table cells to see their sum, average, and count; choose “Handle now” to let an agent work on comments while you stay in the document; open comments in a new session or return to the original one faster; drag the divider to resize the panes in your Inbox. v0.1.1 New (9): When one agent’s usage runs out, Mira switches to another and continues your work (agent-level task continuity, distinct from the strict no-auto-fallback rule across Own Subscriptions, BYO API Keys, and Mira Credits); change the model on another device and your computer follows; drag the top edge of the composer to make it taller and reveal formatting options; right-click a misspelled word in the composer to fix it; right-click menus lead with actions for what you clicked and hide inapplicable options; followed threads with new replies now appear under All in your chat list; threads with ongoing replies move up to the newest spot in their channel; your phone shows the same workspace sections as your computer and lets you edit them; put your favorite apps in your phone’s bottom bar.',
    },
    badge: { zh: 'v0.1.1–0.1.2', en: 'v0.1.1–0.1.2' },
  },
  {
    id: 'ui-v939-940-stop-topic-install-agent-quit-interrupted-rename-inbox',
    category: 'shortcuts',
    title: {
      zh: '话题内直停助手（手机/桌面）、对话内安装缺失智能体或改由其他助手回复、退出查看被中断任务、收件箱各分组重命名与 29 模型目录',
      en: 'Stop Assistant in Topic (Mobile/Desktop), Install Missing Agent in Chat, Quit Interrupted Tasks, Rename Inbox Tasks & 29-Model Catalog',
    },
    description: {
      zh: 'v0.0.940：在手机或桌面端均可直接从话题中停止助手。v0.0.939：缺少智能体时，可直接在对话中安装或改由其他助手回复；退出 Mirasim 时可查看哪些任务被中断；收件箱的各个分组均支持重命名任务。2026-12-29 模型目录扩充至 9 厂商 29 个模型（Kimi 新增 Kimi K3.2 Flash，倍率 0.127×，0.15 / 0.6 / 0.003）。',
      en: 'v0.0.940: Stop an assistant right from its topic on mobile or desktop. v0.0.939: Install a missing agent right in the conversation, or let another assistant answer; see which tasks were interrupted when you quit Mirasim; rename tasks in any section of your Inbox. The 2026-12-29 catalog expands to 9 providers / 29 models (adding Kimi K3.2 Flash at 0.127×, 0.15 / 0.6 / 0.003).',
    },
    badge: { zh: 'v0.0.939–940', en: 'v0.0.939–940' },
  },
  {
    id: 'ui-v937-side-doc-edit-plugins-all-schedule-polls-arrows',
    category: 'shortcuts',
    title: {
      zh: '对话旁直接编辑文档、Plugins 默认左侧栏与三分组浏览、定时任务直开不入收件箱、精简投票卡片与多图方向键切换',
      en: 'Edit Docs Beside Chat, Default Sidebar Plugins & Grouped All, Scheduled Runs Out of Inbox, Cleaner Poll Cards & Multi-Image Arrow Keys',
    },
    description: {
      zh: 'v0.0.937：可在对话旁直接编辑文档，批注会直接进入输入框；左侧栏默认显示 Plugins 入口；Plugins › All 按 Connectors、Skills 与 Mira plugins 分组浏览；定时任务可直接打开查看结果，成功运行不再进入收件箱；投票卡片更简洁，支持直接投票并在「⋯」中修改或管理投票；预览多张图片时，可用方向键切换。',
      en: 'v0.0.937: Edit documents beside a conversation — comments flow straight into the composer; Plugins now sits in the left sidebar by default; browse Plugins › All grouped by Connectors, Skills, and Mira plugins; open scheduled runs straight to their output — successful ones stay out of Inbox; vote directly on cleaner poll cards, with Change vote and poll controls in ⋯; step through multi-image previews with the arrow keys.',
    },
    shortcut: { mac: ['←', '→'], win: ['←', '→'] },
    badge: { zh: 'v0.0.937', en: 'v0.0.937' },
  },
  {
    id: 'ui-v935-936-multi-agent-inbox-morning-brief-open-again-unarchive',
    category: 'shortcuts',
    title: {
      zh: '同时向多个智能体提问、收件箱待回复与晨报直达、回合消息按对话分组、手机 ⋯ 取消归档、默认原对话+关 AI 排序与「Open again」重开空间登录',
      en: 'Ask Several Agents at Once, Inbox Tasks & Morning Brief, Grouped Turn Messages, Mobile Unarchive, Original Thread + AI Sort Off & “Open again” Space Sign-In',
    },
    description: {
      zh: 'v0.0.936：点击「Open again」可在你的电脑上重新打开空间账号的登录页。v0.0.935：可同时向多个智能体提问（一起开始并在全部完成后回复）；可在收件箱中查看等待你回复的任务；可直接从晨报中打开收件箱的待处理项；回合进行中发送的消息会按对话分组，悬停或点击即可查看全部；手机端可在 ⋯ 菜单中找到「取消归档」；收件箱现在默认打开原对话并关闭 AI 排序、支持整页滚动且回复表单位于最后一条消息下方、任务标题移至顶部栏、列表不再显示代码仓和分支信息，视图切换提示每台设备仅显示一次。',
      en: 'v0.0.936: Click “Open again” to reopen the sign-in page for a space account on your computer. v0.0.935: Ask several agents at once — they start together and report back when all are done; find tasks waiting for your reply in the Inbox; open pending Inbox items directly from your Morning brief; messages sent during a turn are grouped by conversation — hover or tap to read them all; mobile: find Unarchive in the ⋯ menu; Inbox now opens the original thread by default with AI sorting off, scrolls as one page with the reply form right under the last message, moves the task title into the Inbox bar, drops repository and branch rows, and shows the view-switch tip only once per device.',
    },
    badge: { zh: 'v0.0.935–936', en: 'v0.0.935–936' },
  },
  {
    id: 'ui-v930-931-inbox-timeline-multi-assistant-rules-categories-plugins-90pct',
    category: 'shortcuts',
    title: {
      zh: '常驻收件箱与 ⋯ 任务时间线、同时 @ 多助手汇总、Mira Bot 全局规则、自定义分组、同文件并发提示、Claude 1M 90% 压缩、插件回归左侧栏单页与快速开始直发',
      en: 'Always-On Inbox & ⋯ Task Timeline, Multi-Assistant @Mentions, Mira Bot Global Rules, Custom Categories, Same-File Edit View, Claude 1M 90% Compaction, Plugins in Left Sidebar & Get Started Send',
    },
    description: {
      zh: 'v0.0.931：助手任务现均在常驻收件箱中显示（旧版任务列表已移除）；可从 ⋯ 菜单打开任务时间线逐步查看每步由谁完成；点击快速开始中的「开始」按钮即可直接发送预设请求；截图时的选区边框更细、控制点颜色更浅。v0.0.930：可同时 @ 多位助手协作（一位主导、其余协助，汇总为一条回复）；可在 Mira Bot 页面自定义全局规则供所有助手执行；桌面端与手机端支持自定义分组名称整理对话；可查看当前是否有其他会话正在修改同一文件；Claude 1M 模型现可使用 90% 上下文后再压缩；选项卡片自定义回答支持多行输入且发送后可完整查看；空间设置首屏显示空间 ID 与概览信息；各类文件菜单更精简统一、收件箱打开对话顶部栏更简洁；「插件」回到左侧栏且所有内容集中在一页显示。',
      en: 'v0.0.931: Assistant tasks now live in your always-on inbox (replacing the older task list); open a task’s timeline from the ⋯ menu to read who did what step by step; in Get started press Start to send the ready-written request; screenshots have a thinner selection border and lighter handles. v0.0.930: Mention multiple assistants at once (one leads, others assist, single answer); write custom rules on the Mira Bot page for all assistants to follow; organize conversations into custom-named categories across desktop and mobile; see when another session is modifying the same file; Claude 1M models now use 90% of their context window before compacting; write multi-line custom answers on choice cards viewable in full after sending; Space settings opens with your space ID and overview on the first screen; shorter, consistent file menus and simpler inbox-opened headers; Plugins is back in the left sidebar on a single page.',
    },
    badge: { zh: 'v0.0.930–931', en: 'v0.0.930–931' },
  },
  {
    id: 'ui-v928-assistants-plugins-themes-japanese-livedata-send-hover',
    category: 'shortcuts',
    title: {
      zh: '助手等回复直答、连接器旁开界面、完整日语/语言跟随、插件改版与主题分类、助手中/国际版技能、Live Data 逐平台开关与悬停发送快捷键（插件入口已于 v0.0.930 回调左侧栏）',
      en: 'Waiting-Assistant Replies, Side Connector Screens, Full Japanese/Language Sync, Redesigned Plugins & Themes, China/Intl Skills, Per-Platform Live Data & Hover Send Shortcut (Plugins Reverted to Left Sidebar in v0.0.930)',
    },
    description: {
      zh: '对话中可查看助手是否在等你回复并直接回复作答；助手使用自带界面的连接器时可从回复旁直接打开该界面；界面文字随应用语言切换并完整支持日语，助手也会用你的语言回复；Mira 插件新增「主题」分类支持安装外观主题；可在「助手设置」中为每个助手选择中国版或国际版技能；支持逐个开启或关闭各个 Live Data 平台；桌面端无响应时会提示重启本地服务；从收件箱打开原对话时每次加载 5 条更早的消息；插件页面改版为左侧分类、右侧全宽展示；插件分类更名为「Fun & games」且筛选栏更简洁；鼠标悬停在「发送」按钮上可查看快捷键。原 v0.0.928 曾将桌面端插件入口收至「设置 › 插件」（已于 v0.0.930 回调至左侧栏单页显示），并移除勿扰定时和关键词提醒，请改用静音对话。',
      en: 'See when an assistant is waiting for you in chat and reply directly to answer; open a connector’s own screen from the reply beside the chat; interface text follows your app language with full Japanese and assistants reply in yours; install appearance themes from Mira Plugins under the new Themes category; pick China or International skill editions per assistant in Assistant Settings; choose which Live Data platforms are on one by one; desktop prompts you to restart the local service if it stops responding; Inbox opens the original conversation five earlier messages at a time; Plugins shows categories on the left with a full-width page on the right; plugin category is renamed to Fun & games with a cleaner filter bar; hover over Send to see its keyboard shortcut. Desktop Plugins was briefly moved to Settings › Plugins only in v0.0.928 (reverted in v0.0.930 — Plugins is back in the left sidebar on a single page); Do Not Disturb timers and keyword alerts remain removed — mute chats instead.',
    },
    badge: { zh: 'v0.0.928', en: 'v0.0.928' },
  },
  {
    id: 'ui-v923-924-right-panel-pr-markdown-antigravity-jp-announcement-mobile',
    category: 'shortcuts',
    title: {
      zh: '右栏代码仓与 PR、文档复制 Markdown、Antigravity 压缩切模型、日语助手、配图公告与手机长按半屏菜单',
      en: 'Right-Panel Repos & PRs, Copy Doc as Markdown, Antigravity Compact Switch, Japanese Assistants, Picture Announcements & Half-Open Mobile Menus',
    },
    description: {
      zh: '可在右侧面板查看当前对话关联的代码仓与 PR（v0.0.924）；文档支持复制为 Markdown 并保留图片与链接；Antigravity 无法压缩对话时会说明原因并支持一键切换其他模型；用日语请求助手时其卡片、角色与简介以日语显示；公告支持配图开篇（首期为雪景假日画面）；手机端长按菜单默认展开一半，上拉可查看全部（v0.0.923）。',
      en: 'View repositories and pull requests from a conversation in the right panel (v0.0.924); copy a document as Markdown including its pictures and links; Antigravity explains when it cannot compact a conversation with one click to use another model; ask for an assistant in Japanese to get its card, role, and intro in Japanese; announcements can open with a picture starting with a snowy holiday scene; and mobile long-press menus open halfway with pull up to show all (v0.0.923).',
    },
    badge: { zh: 'v0.0.923–924', en: 'v0.0.923–924' },
  },
  {
    id: 'ui-v919-space-invite-stop-video-voice-jira-antigravity',
    category: 'shortcuts',
    title: {
      zh: '空间内邀请与审批、对话直停回复/打开会话、视频大图直播、Esc 取消语音、自建 Jira 导入与 Antigravity 状态',
      en: 'Space Invites & Approvals, Stop Replies / Open Sessions, Inline Video, Esc Voice Cancel, Self-Hosted Jira & Antigravity Status',
    },
    description: {
      zh: '支持在空间内邀请成员、在收件箱审批加入请求并欢迎新成员；手机端支持在空间设置中退出空间；可在对话中直接停止正在生成的回复，或打开对应会话；对话中分享的视频支持大图预览、显示时长，桌面端可直接播放；按 Esc 可取消任意语音回合，误按 Option 键不再触发；支持从自建 Jira 导入任务，并在连接失败时给出明确提示；Antigravity 运行时可显示重试与慢启动状态。',
      en: 'Invite teammates from a space, approve requests in Inbox, and welcome new members; leave a space from its settings on your phone; stop an in-progress reply or open its session right from the conversation; shared videos in chat show a large preview and duration, and play inline on desktop; press Esc to cancel any voice turn, and accidental Option presses no longer start one; import tasks from self-hosted Jira, with clear connection error messages; and Antigravity shows retry and slow-start status while working.',
    },
    shortcut: { mac: ['Esc'], win: ['Esc'] },
    badge: { zh: 'v0.0.919', en: 'v0.0.919' },
  },
  {
    id: 'ui-v915-member-route-snooze-plugin-desc',
    category: 'shortcuts',
    title: {
      zh: '空间成员三源自由切换、收件箱完整对话视图稍后提醒与插件功能说明直览',
      en: 'Space Member Route Switching, Full-Thread Inbox Snooze & Inline Plugin Descriptions',
    },
    description: {
      zh: '空间成员可将智能体在共享 API 密钥、本地账号与个人额度间切换；电脑端和手机端可在收件箱完整对话视图中将消息设为稍后提醒（Snooze）；无需打开插件详情即可直接查看每个插件的功能说明。',
      en: 'Space members can switch agents between shared API keys, local accounts, and personal credits; snooze inbox threads directly from the full-thread view on desktop and mobile; and see what each plugin does before opening its sheet.',
    },
    badge: { zh: 'v0.0.915', en: 'v0.0.915' },
  },
  {
    id: 'ui-v913-new-ui-search-library-goals-wecom-aws',
    category: 'shortcuts',
    title: {
      zh: '默认新版界面、统一搜索高亮、工作区外编辑/Markdown 贴图、资源库统一视图、目标分组/自动化改版、企业微信 Mira Bot、多 AWS 与腾讯会议',
      en: 'Default New UI, Unified Search Highlights, Outside-Workspace Edits & Markdown Images, Library Views, Grouped Goals/Automations, WeCom Mira Bot, Multi-AWS & Tencent Meeting',
    },
    description: {
      zh: '桌面端与网页版升级后默认启用新版界面；统一搜索覆盖会话、对话与文档并支持匹配高亮；支持直接编辑工作区外的文件，并可在本地 Markdown 中粘贴或拖入图片；资源库统一列表与网格视图，支持悬停预览和折叠会话分组；目标支持按负责人、标签、截止日期或子项进度分组；桌面端自动化页面改版，支持侧栏筛选、分组列表和分栏详情；支持在企业微信单聊和群聊中与 Mira Bot 对话（回复实时流式输出）；支持连接多个个人 AWS 账号，可设默认账号并按别名切换；连接器支持关联腾讯会议空间账号。',
      en: 'Desktop and web switch to the new interface by default on upgrade; unified search across Sessions, Chat, and Docs highlights matching results; edit files outside a workspace directly and paste or drop images into local Markdown; unified Library list and grid views add hover previews and collapsible session groups; group Goals by owner, tag, due date, or item progress; desktop Automations is redesigned with sidebar filters, grouped lists, and split details; chat with Mira Bot in WeCom DMs and group chats with streaming replies; connect multiple personal AWS accounts, set a default, and switch by alias; connect a Tencent Meeting space account from Connectors.',
    },
    badge: { zh: 'v0.0.913', en: 'v0.0.913' },
  },
  {
    id: 'ui-v911-share-tuanzi-voice-plugin-mobile',
    category: 'shortcuts',
    title: {
      zh: '单条回复只读分享、双击 Option 唤起 Tuanzi、实时净化语音、插件群聊确认与手机表格/图标',
      en: 'Read-Only Reply Links, Double-Click Option for Tuanzi, Live Cleaned Voice, Plugin Group Confirm & Mobile CSV/Icons',
    },
    description: {
      zh: '消息模式下可将单条回复分享为只读链接（支持桌面端、网页端和手机端）；双击 Option 键打开 Tuanzi，为其分配任务清单并在完成后收到通知；桌面端和手机端语音输入文字实时逐字显示，自动去除语气词并将数字转为阿拉伯数字；插件支持读取和关注群聊消息并在发送消息前征询确认；手机端预览 XLSX/CSV 支持左右滑动查看更多列，资料库分组新增图标以便区分。',
      en: 'Share a single reply as a read-only link from message mode on desktop, web, and phone; double-click Option to open Tuanzi, assign a task list, and get notified when it finishes; dictated text appears character by character in real time on desktop and phone while automatically removing filler words and converting spoken numbers into digits; plugins can read and follow group messages and ask you before posting; on mobile, swipe sideways in XLSX/CSV previews to view more columns and see distinct icons on Library groups.',
    },
    shortcut: { mac: ['⌥', '⌥'], win: ['Option ×2 (macOS)'] },
    badge: { zh: 'v0.0.911', en: 'v0.0.911' },
  },
  {
    id: 'ui-v905-908-models-google-largefile-sections',
    category: 'shortcuts',
    title: {
      zh: 'Antigravity/Claude 模型与推理强度、Google 三件套一键连接、超过 100 MB 拖入与分组优先排序',
      en: 'Antigravity/Claude Models & Effort, 1-Click Google Suite, Over 100 MB Drag & Active-First Tasks',
    },
    description: {
      zh: '模型选择器列出账号可用的 Antigravity 与 Claude Code 模型及推理强度（Effort），Claude 菜单取消「Default」直接标明版本号如 Opus 5.5（v0.0.907）；配置好 Google 应用后支持一键连接 Google Calendar、Drive 和 Gmail（v0.0.905）；桌面端与本机助手直聊支持拖入超过 100 MB 的文件，各分组优先显示运行中和排队中的任务、其次显示未读结果（v0.0.908）；手机端会话顶部栏更简洁且工作区切换统一收拢到一处（v0.0.907）。',
      en: 'Model picker lists available Antigravity and Claude Code models with Effort levels while Claude drops "Default" to show version numbers like Opus 5.5 (v0.0.907); connect Google Calendar, Drive, and Gmail in one click once your Google app is set up (v0.0.905); drag files over 100 MB into a direct chat with your local assistant on desktop and see running/queued tasks first followed by unread results (v0.0.908); mobile session headers are cleaner with workspace switching kept in one place (v0.0.907).',
    },
    badge: { zh: 'v0.0.905–908', en: 'v0.0.905–908' },
  },
  {
    id: 'ui-v904-inbox-discover-brief-mobile',
    category: 'shortcuts',
    title: {
      zh: '收件箱重构、插件发现页改版、每日简报快捷操作与手机卡片/通知直达',
      en: 'Inbox Overhaul, Discover Plugins, Daily Brief Actions & Mobile Cards',
    },
    description: {
      zh: '收件箱默认合并任务与提及、顶部视图标签回归并配可折叠搜索入口、支持单栏浏览（直到手动展开）与置顶分组展开/折叠；插件发现页改版（分类筛选与紧凑卡片）并新增 Slack 官方 MCP 集成文档；每日简报卡片升级新增快捷归档与交接操作；桌面端与手机端精简账户列表；手机端目标详情/日程/资产卡片改版且点击通知直达消息列表。',
      en: 'Inbox merges tasks and mentions by default, restores top view tabs with a collapsible search icon, browses in one column until expanded, and adds a collapsible pinned group; Discover plugins adds filters and compact cards alongside official Slack MCP docs; daily brief cards add quick archive and handoff actions; account lists are simplified on desktop and mobile; mobile redesigns goal details, schedules, and assets and opens notifications straight to the message list.',
    },
    badge: { zh: 'v0.0.904', en: 'v0.0.904' },
  },
  {
    id: 'ui-v902-inbox-collab-delete-mobile',
    category: 'shortcuts',
    title: {
      zh: '话题提及文件预览、回复分流、收件箱搜索置顶归档与防误删对话',
      en: 'Topic File Previews, Composer Modes, Inbox Search/Pin/Archive & Safe Delete',
    },
    description: {
      zh: '回复提及的文件直显话题并附预览；任务 ⋯ 菜单指派成员，回复框可选「指派给 Mira Bot」或「仅评论」；删除会话默认保留本地原始对话（勾选「彻底删除」才清除）；目标悬停拖拽手柄排序；收件箱支持集中搜索筛选、快捷置顶与行尾 ⋯ 归档；桌面右下角直开手机连接，手机长按工作区恢复归档会话并在手机/iPad 显示自定义空间图标。',
      en: 'Files mentioned in replies preview inline in topics; assign tasks via ⋯ and choose "Assign to Mira Bot" or "Comment only" in the composer; deleting a session keeps the local agent conversation unless permanent deletion is checked; drag hover handles to reorder goals; search, filter, pin/unpin, and archive Inbox rows via ⋯; open phone connection details from desktop bottom-right, long-press workspaces on mobile to restore archived sessions, and show custom space icons on phone and iPad.',
    },
    badge: { zh: 'v0.0.902', en: 'v0.0.902' },
  },
  {
    id: 'ui-v899-tabs-resize-search-mobile',
    category: 'shortcuts',
    title: {
      zh: '窗格拖拽合并标签页、工作项缩放、收件箱悬停预览与搜索键盘导航',
      en: 'Drag Panes Into Tabs, Resizable Work Items, Inbox Hover & Search Keys',
    },
    description: {
      zh: '将会话窗格拖到标签页或「+」按钮可直接合并为标签页分组；工作项支持拖动调整各列宽度与详情窗格大小；悬停收件箱任务无需点开即可读摘要；搜索结果支持方向键与回车键直开消息；手机远程桌面支持切换 Mac 多显示器。',
      en: 'Drag a session pane onto a tab or + button to group sessions as tabs; drag to resize Work item columns and details pane; hover over Inbox tasks to read summaries without opening them; use arrow keys and Enter in search results; switch Mac displays from Mobile Remote desktop.',
    },
    shortcut: { mac: ['↑', '↓', '↵'], win: ['↑', '↓', 'Enter'] },
    badge: { zh: 'v0.0.899', en: 'v0.0.899' },
  },
  {
    id: 'ui-v898-work-model-inbox',
    category: 'shortcuts',
    title: {
      zh: '宽屏事项并排搜索、悬停查回复模型与收件箱流转',
      en: 'Wide-Screen Work Search, Reply Model Inspector & Inbox Handoff',
    },
    description: {
      zh: '宽屏下支持并排查看工作事项与打开条目并搜索；悬停或长按助手回复可直接查看回答所用模型；收件箱回复后停留在当前条目并显示流转去向与接手人，归档更名为「已归档」。',
      en: 'Wide screens display Work items side by side with the open item and add search; hover or long-press any assistant reply to see which model answered it; Inbox replies stay on the current item showing destination and assignee, and archive is renamed to Archived.',
    },
    badge: { zh: 'v0.0.898', en: 'v0.0.898' },
  },
  {
    id: 'ui-v896-permissions-inbox',
    category: 'shortcuts',
    title: {
      zh: '默认权限开关迁至「设置 › 智能体」与收件箱降噪',
      en: 'Default Permissions in Settings › Agents & Inbox Noise Controls',
    },
    description: {
      zh: '模型选择器不再显示默认权限开关，已统一整合至「设置 › 智能体」；收件箱「更多」新增「隐藏通知」，角标仅统计等待你处理的事项（后台任务不再亮蓝点），移除顶栏筛选器并改用纯数字日期。',
      en: 'The default permissions switch moved from the model picker into Settings > Agents; Inbox adds "Hide notifications" under More, badges count only items waiting on you (no blue dot for background tasks), and the top-bar filter is replaced by numeric dates.',
    },
    commands: ['mirasim ui-cli --port 4970 ui settings.open --value agents'],
    badge: { zh: 'v0.0.896', en: 'v0.0.896' },
  },
  {
    id: 'ui-v894-ergonomics',
    category: 'shortcuts',
    title: {
      zh: '工作区独立图标、长消息折叠回顶与大文本跳至末尾',
      en: 'Workspace Icons, Long-Message Collapse & Large-Text Paging',
    },
    description: {
      zh: '侧栏支持为每个工作区设独立图标、手机端侧栏速切常用空间；长消息任意位置折叠回顶、收件箱分区折叠跨任务记忆；大文本文件分页预览直跳末尾，语音转文字支持复制，本机/手机支持多文件同时复制或移动。',
      en: 'Set per-workspace icons in the sidebar and quick-switch spaces on mobile; collapse long messages to the top and keep Inbox sections closed across tasks; page large text files to the end, copy voice note transcripts, and batch copy/move files on desktop or mobile.',
    },
    badge: { zh: 'v0.0.894', en: 'v0.0.894' },
  },
  {
    id: 'privacy-record-off',
    category: 'privacy',
    title: { zh: '彻底关闭本地元数据采集三件套', en: 'Disable Local Metadata Recording' },
    description: {
      zh: '除 AFV 本机直连外，设置环境变量或新建 capture.off 标记文件即可彻底停止本地用量记录。',
      en: 'Turn off local metadata-only usage recording via env var, flag file, or Settings toggle.',
    },
    commands: ['export MIRASIM_RECORD=0', 'touch "$HOME/.mirasim/capture.off"'],
    badge: { zh: '隐私红线', en: 'Privacy' },
  },
  {
    id: 'privacy-egress-probe',
    category: 'privacy',
    title: { zh: '中继网络出口诊断与沙盒依赖检查', en: 'Relay Egress Probe & Sandbox Check' },
    description: {
      zh: '测量主机到 Mira 平台边缘节点的连通状况；Linux 沙盒排错请核查 bwrap / socat / setpriv。',
      en: 'Probe host connectivity to relay edge and verify Linux bubblewrap/socat/setpriv.',
    },
    commands: ['mirasim ui-cli egress', 'which bwrap socat setpriv'],
  },
  {
    id: 'diag-v011-012-tabs-floating-chat-macos-docs-antigravity-resume-gitpull-grok-pi-mobile-fixes',
    category: 'privacy',
    title: {
      zh: '归档/删除保留其他标签、关照不连带关悬浮窗、macOS 文稿/桌面发首条不卡死、Antigravity Google 登录、断网续传、会话链接直开、定时拉取不暂停、Grok 图片/Pi 思考去重、手机群聊直达最新与 Android 复制修复（11 项修复）',
      en: 'Other Tabs Stay Open, Photo Keeps Floating Chat Open, macOS Documents/Desktop Freeze, Antigravity Google Sign-In, Auto-Resume Preview/Downloads, Instant Session Links, Scheduled Git Pulls, Grok/Pi Dedup, Mobile Group Chats & Android Copy (11 Fixes)',
    },
    description: {
      zh: 'v0.1.2 修复（2 项）：归档或删除会话时，其他标签页会保持打开，不再被一并关闭；关闭照片时仅关闭照片本身，不再连带关闭悬浮聊天窗口。v0.1.1 修复（9 项）：macOS 上项目位于「文稿」或「桌面」时，发送首条消息不再导致 Mira 卡死；添加 Antigravity 账号时可正常打开 Google 登录，不再无响应；网络连接中断后恢复时，文件预览和下载会自动继续，不再需要重新开始；点击会话链接可立即打开对应窗格，不再延迟；定时拉取代码不再因已删除的文件而暂停询问；Grok 中带图片的消息不再重复显示；Pi 的回复不再重复输出模型的思考过程；手机端打开群聊时会直接定位到最新消息；Android 手机端的复制按钮可正常使用，不再点击无效。',
      en: 'v0.1.2 fixes (2): Other tabs now stay open when you archive or delete a session; closing a photo now leaves the floating chat window open instead of closing it. v0.1.1 fixes (9): macOS: your first message no longer freezes Mira when projects are in Documents or Desktop; adding an Antigravity account opens Google sign-in again; file previews and downloads resume automatically after a dropped connection; session links open their pane right away; scheduled git pulls no longer pause to ask about deleted files; Grok: messages with images no longer appear twice; Pi: replies no longer repeat the model’s thinking; group chats on your phone open at the latest message; copy buttons work on Android phones instead of doing nothing.',
    },
    commands: ['mirasim version', 'mirasim doctor'],
    badge: { zh: 'v0.1.1–0.1.2', en: 'v0.1.1–0.1.2' },
  },
  {
    id: 'diag-v939-940-github-decision-codex-comments-ios-archive-rightcol-web-notif-mobile-fixes',
    category: 'privacy',
    title: {
      zh: 'GitHub/GitLab 不卡住、决策卡片运行中立显、Codex 统一上下文窗口、评论区保持打开、iOS 登录稳定、超一周归档、文件/Git 栏固定右侧、网页输入保留、助手通知定位与手机重连发图（10 项修复）',
      en: 'GitHub/GitLab Stall, Live Decision Cards, Unified Codex Context Window, Open Comments, iOS Sign-In, Week-Old Archive, Right-Column Files/Git, Web Text Retention, Notification Jump & Mobile Photo Resume (10 Fixes)',
    },
    description: {
      zh: 'v0.0.940 修复：助手在使用已连接的 GitHub 或 GitLab 账号时不再卡住；需要你决定的卡片会在任务仍在运行时立即显示，不再等待结束；Codex 在所有场景下使用统一的上下文窗口设置，包括使用 Mira 额度时；选择工作区或查看图片时，评论区会保持打开，不再自动关闭；iOS 上登录状态更稳定，不再频繁意外退出登录。v0.0.939 修复：重启后，归档超过一周的任务会保持归档状态，不再恢复显示；无论以何种方式打开对话，文件和 Git 栏都会保留在右侧；切换界面区域时，网页上已输入的内容会保留，不再丢失；点击助手通知会打开当前对话中的对应消息；手机端重连后可继续发送图片，不再中断。',
      en: 'v0.0.940 fixes: Assistants no longer stall when using a connected GitHub or GitLab account; cards that need your decision appear right away, even while work is still running; Codex uses one Context window setting everywhere, including with Mira credit; comments stay open while you pick a workspace or view an image; iOS: your sign-in stays active more reliably with fewer unexpected sign-outs. v0.0.939 fixes: Tasks you archived over a week ago stay archived after a restart; Files and Git stay in the right column however you open a conversation; switch sections without losing text you typed on a web page; assistant notifications open the message in the conversation you have open; Mobile: resume sending photos as soon as your phone reconnects.',
    },
    commands: ['mirasim version', 'mirasim doctor'],
    badge: { zh: 'v0.0.939–940', en: 'v0.0.939–940' },
  },
  {
    id: 'diag-v937-mobile-android-accessibility-voice-pdf-camera-fixes',
    category: 'privacy',
    title: {
      zh: 'Android 无障碍输入不闪退、手机端语音流畅播放、无内嵌字体中文 PDF 渲染与 Android 直开相机修复（4 项移动端修复）',
      en: 'Android Accessibility Typing Crash, Smooth Mobile Voice Playback, Chinese PDF Rendering Without Embedded Fonts & Direct Camera Open (4 Mobile Fixes)',
    },
    description: {
      zh: 'v0.0.937 修复：Android 上开启无障碍功能时可在对话中正常输入，不再闪退；手机端语音消息可流畅播放，不再卡顿；手机端可正常显示未内嵌字体的中文 PDF，不再渲染失败；Android 上点击「Take photo / video」可直接打开相机。',
      en: 'v0.0.937 fixes: Android: typing in a conversation with Accessibility on no longer crashes the app; Mobile: voice messages play smoothly without stuttering; Mobile: Chinese PDFs without embedded fonts now render; Android: "Take photo / video" now opens the camera directly.',
    },
    commands: ['mirasim version', 'mirasim doctor'],
    badge: { zh: 'v0.0.937', en: 'v0.0.937' },
  },
  {
    id: 'diag-v935-936-mobile-tab-close-antigravity-codex-opencode-login-macos-fixes',
    category: 'privacy',
    title: {
      zh: '手机删对话联动关桌面标签、Windows Antigravity、Codex 副本续跑、OpenCode 3 分钟宽限、一键登录免勾选、收件箱新默认布局与 macOS 权限弹窗修复（13 项修复）',
      en: 'Mobile Delete Desktop Tab Close, Windows Antigravity, Codex Copy Resume, OpenCode 3-Min Grace, One-Click Sign-In, Inbox Layout & macOS Folder Prompts (13 Fixes)',
    },
    description: {
      zh: 'v0.0.936 修复：手机端删除对话后，桌面端对应的标签页也会关闭，不再继续保留。v0.0.935 修复：Windows 上用 Antigravity 发消息不再持续失败直到重启；Codex 对话已在其他应用中打开时，发送消息会在副本中继续，不再直接失败；OpenCode 等启动较慢的智能体最多可等待 3 分钟，不再过早启动失败；登录时可一键完成，不再需要先勾选确认框；Mira 自动生成标题的对话不再堆积在侧栏中；收件箱现在默认打开原对话并关闭 AI 排序；收件箱内容支持整页滚动，回复表单位于最后一条消息下方；任务标题已移至收件箱顶部栏中，界面减少一行信息；收件箱列表不再显示代码仓和分支信息；切换收件箱视图的提示每台设备只显示一次，不再反复弹出；macOS 上启动 Mira 时不再反复弹出文件夹访问权限提示；通话图标大小已与相邻图标保持一致。',
      en: 'v0.0.936 fix: deleting a conversation on your phone closes its tab on your desktop instead of leaving it open. v0.0.935 fixes: Windows: Antigravity no longer fails every message until a restart; messages continue in a copy instead of failing when a Codex conversation is open in another app; slow-starting agents like OpenCode now get 3 minutes to start; sign in with one click — no checkbox to tick first; Mira’s automatic title-generating conversations no longer pile up in the sidebar; Inbox now opens the original thread by default with AI sorting off; Inbox items scroll as one page — the reply form sits right under the last message; the task title now sits in the Inbox bar, leaving one row less to scan; Inbox rows no longer show the repository and branch; the tip for switching Inbox views now appears only once per device; macOS: starting Mira no longer triggers repeated folder access prompts; the call icon now matches the size of adjacent icons.',
    },
    commands: ['mirasim version', 'mirasim doctor'],
    badge: { zh: 'v0.0.935–936', en: 'v0.0.935–936' },
  },
  {
    id: 'diag-v930-931-stop-mention-preview-search-reply-paste-screenshot-plugins-mobile-fixes',
    category: 'privacy',
    title: {
      zh: '手动停止不标失败、任务 @ 路由、最新消息预览、常见词搜索不超时、回复去重、路径不挤输入框、截图不暗屏、插件回到左侧栏单页与手机端修复（10 项修复）',
      en: 'Self-Stopped Tasks, Task @Mention Routing, Latest-Message Previews, Search Timeouts, Reply Dedup, Composer Visibility, Non-Dimming Screenshots, Plugins in Left Sidebar & Mobile Fixes (10 Fixes)',
    },
    description: {
      zh: 'v0.0.931 修复：你手动停止的任务不再显示为失败；在任务中 @ 某人时由对方回复你，不再由负责该任务的助手回复；对话列表始终预览最新消息，不再显示助手的处理步骤。v0.0.930 修复：在对话中搜索常见词时可正常返回结果，不再超时；打开回复时只显示一次内容，不再重复显示同一句话；粘贴大量文件路径后输入框仍保持在视野内，不再被挤出屏幕；截图拖动即可开始，屏幕不再变暗；「插件」回到左侧栏，所有内容集中在一页显示；手机端在「会话」中搜索可正常显示结果，不再打开空白页；手机端助手运行时，收件箱任务恢复正常显示。',
      en: 'v0.0.931 fixes: a task you stopped yourself no longer shows as failed; mention someone in a task’s thread and they reply, not the assistant who owns the task; chat lists always preview the latest message instead of an assistant’s working steps. v0.0.930 fixes: searching conversations for common words finishes instead of timing out; opening a reply no longer shows the same sentence twice; pasting many file paths keeps the composer in view; screenshots start the moment you drag, and the screen no longer dims; Plugins is back in the left sidebar on a single page; mobile: searching in Sessions no longer opens a blank page; mobile: inbox tasks show again when an assistant is working.',
    },
    commands: ['mirasim version', 'mirasim doctor'],
    badge: { zh: 'v0.0.930–931', en: 'v0.0.930–931' },
  },
  {
    id: 'diag-v928-restart-interactive-netdrive-windows-macos-jotform-opencode-image-ext-fixes',
    category: 'privacy',
    title: {
      zh: '重启会话即载、交互页确认回传、慢网络盘防卡死、恢复窗口/macOS 自动重开、Jotform/OpenCode 斜杠模型、旧图定位、扩展弹窗与入口变更（11 项修复）',
      en: 'Instant Session Reload, Interactive Confirm, Slow Network Drives, Window Restore/macOS Auto-Reopen, Jotform/OpenCode Slash Models, Exact Older Image, Extension Dialog & Entry Changes (11 Fixes)',
    },
    description: {
      zh: 'v0.0.928 修复：重启应用后会话列表立即加载，不再卡住；在对话的交互页面上确认操作后，结果能正常传给助手；挂载较慢的网络驱动器时，检查工作区大小不再卡死；重新打开 Mira 时仅恢复退出前仍开启的窗口；macOS 上完成完整更新后，Mira 会自动重新打开；连接 Jotform 后可正常显示其工具，不再缺失；在 OpenCode 中使用自有 API 密钥时，支持带斜杠的模型名称；点击较早消息中的图片时，会准确打开对应的那一张；浏览器扩展弹窗现会明确显示所连接的电脑；桌面端插件入口曾收至「设置 › 插件」（已于 v0.0.930 回调至左侧栏单页显示）；已移除勿扰定时和关键词提醒，请改用静音对话。',
      en: 'v0.0.928 fixes: your session list no longer stalls right after a restart; what you confirm on an interactive page in chat now reaches the assistant; slow mounted network drives no longer freeze workspace size checks; Mira reopens only the windows you still had open when you quit; macOS: Mira opens again automatically after a full update; Jotform’s tools now show up once you connect it; OpenCode with your own API key now supports model names with slashes; clicking an image in an older message opens that exact image; browser extension dialog now clarifies which computer it connects to; desktop Plugins was briefly moved to Settings › Plugins only (reverted in v0.0.930 — Plugins is back in the left sidebar on a single page); Do Not Disturb timers and keyword alerts are removed — mute chats instead.',
    },
    commands: ['mirasim version', 'mirasim doctor'],
    badge: { zh: 'v0.0.928', en: 'v0.0.928' },
  },
  {
    id: 'diag-v923-924-session-recovery-mcp-compact-credit-search-dock-fixes',
    category: 'privacy',
    title: {
      zh: '异常历史转新会话、长对话近位加载/全已读即时完成、慢 MCP 异步启动、Claude 1M 压缩（v0.0.930 已升至 90%）与 macOS 单图标等 11 项修复',
      en: 'Broken-History Recovery, Fast Long Chats, Instant Mark-All-Read, Async MCP Startup, Claude 1M Compaction (Raised to 90% in v0.0.930) & Single Dock Icon (11 Fixes)',
    },
    description: {
      zh: 'v0.0.924 修复：对话历史异常时可转到新会话继续对话，不再因此中断；打开长对话时优先加载当前位置附近的消息，不再长时间等待；将全部消息标为已读时立刻完成，不再长时间卡顿。v0.0.923 修复：包含长讨论的条目可正常打开，不再导致崩溃；应用启动时不再等待较慢的 MCP 服务，工具就绪后自动接入；搜索功能可正常检索较早会话中的文本；Claude 1M 模型默认在 400K 时压缩对话，已自定义的上限保持不变（已于 v0.0.930 调整为使用 90% 上下文后再压缩）；切换所用额度时，若当前模型可用会保持原选择；从条目中取消关联的会话会保持解除状态；文档顶部栏重新显示全屏按钮；macOS 上重新启动应用时不再出现第二个程序坞图标。',
      en: 'v0.0.924 fixes: continue chatting in a fresh session when conversation history breaks instead of getting stuck; open long conversations faster by loading messages near your current position; mark all messages as read right away without a long pause. v0.0.923 fixes: long-discussion items open again without crashing; the app starts right away without waiting for slow MCP servers — tools join when ready; search finds text in older sessions again; Claude 1M models compact at 400K by default, or keep the limit you chose (raised to 90% of the context window in v0.0.930); switching whose credit you use keeps the same model when it is available; a session you unlink from an item stays unlinked; full screen is back in a document’s top bar; macOS no longer shows a second Dock icon on relaunch.',
    },
    commands: ['mirasim version', 'mirasim ui-cli mcp health'],
    badge: { zh: 'v0.0.923–924', en: 'v0.0.923–924' },
  },
  {
    id: 'diag-v919-install-pdf-ultra-scroll-inbox-plugin-mobile-fixes',
    category: 'privacy',
    title: {
      zh: '安装更新/PDF 预览、Claude Ultra 恢复、长对话滚动与性能、收件箱/⋯/分享统一及插件/移动端 19 项修复',
      en: 'Install/Update, PDF, Claude Ultra, Long Scroll, Inbox/⋯/Share Consistency, Plugin Viewer & Mobile (19 Fixes)',
    },
    description: {
      zh: 'v0.0.919 修复：Windows 上首次安装后不再自行关闭；Linux 上 AppImage 更新后可自动重新打开；iPad 横屏状态下收起键盘时不再重新加载页面；预览 PDF 时不再导致整个窗口卡顿；使用自己的账号时，Claude Code 的 Ultra 选项已恢复；滚动浏览长对话时不再突然跳回几小时前；收件箱中的任务仅显示单一状态，运行中的任务不再看似已完成；等待后台执行的任务会保持「进行中」状态，并在完成后将结果发回话题；已归档的对话不再影响会话列表；本机高负载时，会话列表刷新更快；目录暂时不可用时，远程电脑窗口仍会保持选中状态；统一了所有 ⋯ 菜单的排序，手机端分组更清晰；统一了 Mira 各处「分享」的名称与图标；任务详情页精简了重复信息，状态、负责人与助手合并为一行显示；窄面板下，排队消息的操作按钮保持为图标样式；插件的编辑视图与只读视图现已合并为同一个查看器；手机端在休眠或切换网络后可更快重连，并优先加载列表；iPhone 上在助手对话中输入文字保持流畅，不再卡顿；手机端入口现显示为蓝色，并在打开后清除首次使用角标。',
      en: 'v0.0.919 fixes: Windows first install no longer closes by itself; Linux AppImage reopens automatically after an update; iPad landscape mode no longer reloads when closing the keyboard; PDF previews no longer slow down the whole window; Claude Code Ultra is available again when using your own account; scrolling long conversations no longer jumps back hours; a task shows one status in Inbox (running work no longer looks finished); tasks waiting on background work stay in progress and post results back to the topic; archived conversations no longer affect session lists; session lists refresh faster when this machine is busy; remote computer windows stay selected when a directory is temporarily unavailable; every ⋯ menu follows the same order with clearer groups on your phone; Share uses one consistent name and icon across Mira; task pages remove duplicate info with status, owner, and assistant on one line; narrow panels keep queued-message actions as icon buttons; a plugin editor and read-only view appear in one viewer; your phone reconnects faster after sleep or a network switch and loads lists first; iPhone typing in assistant chats stays smooth without lag; and the phone entry turns blue and clears its first-use badge on open.',
    },
    commands: ['mirasim version', 'mirasim agents'],
    badge: { zh: 'v0.0.919', en: 'v0.0.919' },
  },
  {
    id: 'diag-v915-unshared-key-move-onboarding-plugin-mobile-fixes',
    category: 'privacy',
    title: {
      zh: '未共享密钥不阻断 Mira Bot、移动会话即时生效、引导「稍后」保配置、插件升级回退与图片/手机反馈修复',
      en: 'Unshared-Key Chat/Bot Fix, Instant Session Move, Onboarding "Later" Retention, Plugin Fallback & Mobile Feedback Fix',
    },
    description: {
      zh: 'v0.0.915 修复空间有未共享 API 密钥时新对话与 Mira Bot 可正常使用、成员不再受阻；将会话移至其他工作区后界面立即显示变更无需等待或刷新；引导设置中选择「稍后」时保留已选配置不再丢失；插件新版本无法安装时保留当前版本不影响使用；插件市场中有图片加载失败时页面仍可正常使用；手机端反馈的问号图标稳定显示不再偶尔消失。',
      en: 'v0.0.915 fixes unshared API keys in a space no longer locking out members or breaking new chats and Mira Bot, moving a session to another workspace showing the change right away, onboarding keeping your setup choices when choosing "Later", keeping your current plugin when a newer version cannot be installed, Plugin Market staying usable when an image fails to load, and mobile displaying the Feedback question mark icon consistently.',
    },
    commands: ['mirasim version', 'mirasim ui-cli accounts --fresh'],
    badge: { zh: 'v0.0.915', en: 'v0.0.915' },
  },
  {
    id: 'diag-v913-plugin-retired-midturn-inbox-mobile-fixes',
    category: 'privacy',
    title: {
      zh: '插件保存大文件/更新横幅/内置预览/按钮、已下线智能体历史会话、回合防重、决策卡片移除与手机端去重按钮修复',
      en: 'Plugin Large-File Save/Banner/Preview/Button, Retired-Agent History, Mid-Turn Dedup, Decision Card & Mobile Duplicate Button Fixes',
    },
    description: {
      zh: 'v0.0.913 修复从插件保存大文件不再中途失败、已下线智能体的历史会话恢复正常查看、回合中间的回复不再重复出现图片和文档、已处理的决策卡片立即从收件箱移除不再滞留、关闭文件插件后恢复使用内置预览、插件更新横幅显示真实名称不再一直转圈、没有匹配的文件插件时隐藏相关按钮，以及手机端头像旁不再重复显示添加空间按钮。',
      en: 'v0.0.913 fixes saving large files from plugins no longer failing midway, past sessions from retired agents being readable again, images and docs no longer appearing twice across mid-turn replies, answered decision cards clearing from your Inbox right away, turning off a file plugin restoring the built-in preview, plugin update banners showing real names instead of spinning forever, hiding the file plugin button when no matching plugin applies, and removing the duplicate Add Space button next to your avatar on mobile.',
    },
    commands: ['mirasim version', 'mirasim ui-cli mcp health'],
    badge: { zh: 'v0.0.913', en: 'v0.0.913' },
  },
  {
    id: 'diag-v911-notes-pane-scrollbar-antigravity-fixes',
    category: 'privacy',
    title: {
      zh: '长对话备注防崩溃、窄窗格文件名防重叠、侧栏滚动条自动隐藏与 Windows Antigravity 模型列表修复',
      en: 'Long Notes Crash, Narrow-Pane Filenames, Auto-Hide Scrollbars & Windows Antigravity Model List Fixes',
    },
    description: {
      zh: 'v0.0.911 修复较长的对话备注不再导致窗口崩溃、较窄窗格中的文件名不再重叠、侧栏滚动条仅在滚动时显示不再遮挡内容，以及 Windows 上 Antigravity 可正常列出你的模型（不再无法显示）。',
      en: 'v0.0.911 fixes long chat notes no longer crashing the window, file names no longer overlapping in narrow panes, sidebar scrollbars staying hidden until you scroll, and Windows Antigravity listing your models again.',
    },
    commands: ['mirasim version', 'mirasim agents'],
    badge: { zh: 'v0.0.911', en: 'v0.0.911' },
  },
  {
    id: 'diag-v905-909-models-mobile-windows-fixes',
    category: 'privacy',
    title: {
      zh: '自定义 Key 模型过滤、Antigravity 用量与 Windows 加载、编辑不空白及手机语音/绿点修复',
      en: 'Custom-Key Model Filter, Antigravity Quota & Windows Load, Edit Fix & Mobile Voice/Sync',
    },
    description: {
      zh: 'v0.0.905 修复自定义账号/API 密钥仅显示实际支持模型、语音回复固定在发送语音消息下方并完整展示 Mira Bot 回复、助手任务标题不再显示黄色星标；v0.0.907 修复 Antigravity 团队账号不再误报用量错误、个人额度模型名称清晰可读、桌面端编辑智能体后对话不空白、从消息打开的插件不进隐藏会话、手机语音输入松手即发与键盘收起后按住说话恢复可用；v0.0.908 修复手机同步完成后连接点变为绿色；v0.0.909 修复 Windows 上 Antigravity 模型列表可正常加载。',
      en: 'v0.0.905 lists only available models for custom accounts/API keys, anchors voice replies under the sent voice message with Mira Bot’s full answer, and removes the yellow star from assistant task titles; v0.0.907 clears false Antigravity team usage errors, makes personal-quota model names readable, keeps desktop conversations intact after editing an assistant, stops plugins opened from Messages entering hidden sessions, sends mobile voice input on release, and restores hold-to-talk after closing the keyboard; v0.0.908 turns the mobile connection dot green once synced; v0.0.909 fixes Windows Antigravity model list loading.',
    },
    commands: ['mirasim version', 'mirasim ui-cli accounts --fresh'],
    badge: { zh: 'v0.0.905–909', en: 'v0.0.905–909' },
  },
  {
    id: 'diag-v904-codex-key-inbox-export-ios',
    category: 'privacy',
    title: {
      zh: 'Codex 自定义 API 密钥报错、导出 HTML 保真与 iOS 滚动稳定修复',
      en: 'Custom-Key Codex Replies, Export HTML Fidelity & iOS Scroll Stability',
    },
    description: {
      zh: 'v0.0.904 修复使用自定义 API 密钥的 Codex 对话回复前报错、更新后重启不再反复提示导入项目、收件箱正常显示引用提问的助手回复、向下滚动时未读任务报告保持未读、导出与分享文档完整保留 HTML 格式/对齐样式/下划线、点击插件菜单外部（即使光标在预览区域上方）即可关闭菜单，以及 iOS 加载更早消息时保持浏览位置不跳动。',
      en: 'v0.0.904 fixes Codex conversations using your own API key replying instead of failing beforehand, stops update restarts from prompting to import projects, keeps quoted assistant replies visible in Inbox, preserves unread task reports while scrolling down, retains HTML formatting/alignment/underlines on export and share, closes the plugin menu when clicking outside over a preview, and keeps iOS scroll position when older messages load.',
    },
    commands: ['mirasim version', 'mirasim ui-cli provider scan'],
    badge: { zh: 'v0.0.904', en: 'v0.0.904' },
  },
  {
    id: 'diag-v902-plugins-acp-permissions',
    category: 'privacy',
    title: {
      zh: '插件超时防卡死、ACP stdio MCP 与 Computer Use 权限复用修复',
      en: 'Plugin Timeout Resilience, ACP stdio MCP & Computer Use Permission Reuse',
    },
    description: {
      zh: 'v0.0.902 修复插件源超时导致首次加载卡死、恢复 stdio MCP 连接的自定义 ACP 智能体、复用同任务内 Computer Use 已授桌面权限、去除重启恢复重复工具调用与 Codex 多余文件标签/临时路径、同步独立窗口结果到 Mira Bot 对话、空间列表去重同一机器、悬停消息保持收件箱表头及手机切换空间保持「仅看我的」筛选。',
      en: 'v0.0.902 fixes plugin page freezes on source timeout, restores custom ACP agents over stdio MCP, reuses granted Computer Use desktop permissions within a task, removes duplicate tool calls on restart resume and stray Codex file tags/temp paths, syncs independent window results to Mira Bot chat, deduplicates machines in the space list, keeps the Inbox header visible on hover, and preserves mobile "Only mine" across space switches.',
    },
    commands: ['mirasim version', 'mirasim ui-cli permissions'],
    badge: { zh: 'v0.0.902', en: 'v0.0.902' },
  },
];

async function copyCmd(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export function MiraCheatSheetExplorer({ lang }: MiraCheatSheetExplorerProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [platform, setPlatform] = useState<Platform>('mac');
  const [category, setCategory] = useState<CategoryId>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ITEMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      const haystack = [
        item.title.zh,
        item.title.en,
        item.description.zh,
        item.description.en,
        ...(item.commands ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  const handleCopy = async (id: string, cmd: string) => {
    const ok = await copyCmd(cmd);
    if (ok) {
      setCopiedId(id);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopiedId(null), 1600);
    }
  };

  return (
    <div className="mira-card not-prose my-6 overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-muted/55 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <Keyboard className="size-4 text-fd-primary" />
          <span className="text-sm font-semibold text-fd-foreground sm:text-base">
            {isZh ? 'Mira 命令、ui-cli 与快捷键交互速查器' : 'Mira CLI, ui-cli & Shortcut Explorer'}
          </span>
        </div>

        <div className="inline-flex rounded-lg border border-fd-border bg-fd-card p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setPlatform('mac')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
              platform === 'mac' ? 'mira-cta' : 'text-fd-muted-foreground'
            }`}
          >
            <Laptop className="size-3" />
            <span>macOS</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatform('win')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
              platform === 'win' ? 'mira-cta' : 'text-fd-muted-foreground'
            }`}
          >
            <Monitor className="size-3" />
            <span>Win / Linux</span>
          </button>
        </div>
      </div>

      <div className="space-y-3 border-b border-fd-border bg-fd-card p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-fd-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isZh
                ? '输入关键词过滤，例如：steer、fork、traffic、bubblewrap、egress、relay...'
                : 'Filter commands & shortcuts (e.g. steer, fork, traffic, bubblewrap, egress)...'
            }
            className="w-full rounded-lg border border-fd-border bg-fd-background py-2 pr-9 pl-9 text-xs text-fd-foreground placeholder:text-fd-muted-foreground focus:border-fd-primary focus:outline-none sm:text-sm"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={isZh ? '清空搜索' : 'Clear search'}
              className="absolute top-2.5 right-2.5 cursor-pointer text-fd-muted-foreground hover:text-fd-foreground"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                category === cat.id
                  ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                  : 'border-fd-border bg-fd-muted/45 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              {isZh ? cat.label.zh : cat.label.en}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-fd-border">
        {filtered.map((item) => {
          const Icon =
            item.category === 'uicli'
              ? Workflow
              : item.category === 'privacy'
                ? Shield
                : Terminal;
          const keys = item.shortcut
            ? platform === 'mac'
              ? item.shortcut.mac
              : item.shortcut.win
            : null;
          const copyTarget = item.commands?.[0];

          return (
            <div key={item.id} className="flex flex-col gap-2.5 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className="size-4 shrink-0 text-fd-primary" />
                  <h4 className="text-sm font-semibold text-fd-foreground">
                    {isZh ? item.title.zh : item.title.en}
                  </h4>
                  {item.badge ? (
                    <span className="rounded-full border border-fd-primary/30 bg-fd-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-fd-primary">
                      {isZh ? item.badge.zh : item.badge.en}
                    </span>
                  ) : null}
                </div>

                {keys ? (
                  <div className="flex items-center gap-1">
                    {keys.map((k) => (
                      <kbd
                        key={k}
                        className="rounded border border-fd-border bg-fd-muted px-2 py-0.5 font-mono text-xs font-semibold text-fd-foreground"
                      >
                        {k}
                      </kbd>
                    ))}
                  </div>
                ) : null}
              </div>

              <p className="text-xs leading-relaxed text-fd-muted-foreground sm:text-sm">
                {isZh ? item.description.zh : item.description.en}
              </p>

              {item.commands && item.commands.length > 0 ? (
                <div className="flex flex-col gap-1.5 rounded-lg border border-fd-border bg-[#161616] p-3 font-mono text-xs text-[#ECEBE7]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 overflow-x-auto">
                      {item.commands.map((cmd) => (
                        <div key={cmd} className="break-all">
                          {cmd}
                        </div>
                      ))}
                    </div>
                    {copyTarget ? (
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.commands!.join('\n'))}
                        aria-label={isZh ? '复制命令' : 'Copy command'}
                        className="shrink-0 cursor-pointer rounded border border-white/15 bg-white/8 px-2 py-1 text-[11px] text-[#ECEBE7] hover:bg-white/15"
                      >
                        {copiedId === item.id ? (
                          <Check className="size-3.5 text-[#7FC29A]" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-fd-muted-foreground">
            {isZh ? '没有匹配的命令或快捷键，试试清空筛选条件。' : 'No matching entries found.'}
          </div>
        ) : null}
      </div>
    </div>
  );
}
