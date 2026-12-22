'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  CreditCard,
  FolderGit2,
  Laptop,
  Server,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { MIRA_VERSION } from '@/lib/site';

export interface MiraSetupWizardProps {
  lang?: 'zh' | 'en';
}

type EnvOption = 'macos-arm' | 'macos-x64' | 'windows' | 'linux' | 'headless';
type SourceOption = 'fresh' | 'orca-conductor' | 'opencode-ccswitch';
type BillingOption = 'own-sub' | 'byo-key' | 'mira-credits';

async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  return false;
}

export function MiraSetupWizard({ lang }: MiraSetupWizardProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [env, setEnv] = useState<EnvOption>('macos-arm');
  const [migrateFrom, setMigrateFrom] = useState<SourceOption>('fresh');
  const [billing, setBilling] = useState<BillingOption>('own-sub');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const plan = useMemo(() => {
    const installCommands: Record<EnvOption, string> = {
      'macos-arm': `# macOS 13+ (Apple Silicon arm64) · 校验并安装
W=$(mktemp -d) && mkdir "$W/mnt"
curl -fL -o "$W/Mira.dmg" https://mira.pro/d/mac
H=$(shasum -a 256 "$W/Mira.dmg" | cut -d" " -f1)
curl -fsSL https://mira.pro/d/SHA256SUMS | grep -q "$H" && echo "checksum ok"
hdiutil attach "$W/Mira.dmg" -nobrowse -readonly -mountpoint "$W/mnt"
cp -R "$W/mnt"/*.app /Applications/ && hdiutil detach "$W/mnt"
open -a Mira
"$HOME/.mirasim/bin/mirasim" doctor`,
      'macos-x64': `# macOS 13+ (Intel x64) · 校验并安装
W=$(mktemp -d) && mkdir "$W/mnt"
curl -fL -o "$W/Mira.dmg" https://mira.pro/d/mac-x64
H=$(shasum -a 256 "$W/Mira.dmg" | cut -d" " -f1)
curl -fsSL https://mira.pro/d/SHA256SUMS | grep -q "$H" && echo "checksum ok"
hdiutil attach "$W/Mira.dmg" -nobrowse -readonly -mountpoint "$W/mnt"
cp -R "$W/mnt"/*.app /Applications/ && hdiutil detach "$W/mnt"
open -a Mira
"$HOME/.mirasim/bin/mirasim" doctor`,
      windows: `# PowerShell (Windows 10 1809+ x64；arm64 替换为 win-arm64)
$url = 'https://mira.pro/d/win-x64'
$exe = Join-Path $env:TEMP 'Mira-Setup.exe'
Invoke-WebRequest -Uri $url -OutFile $exe -UseBasicParsing
(Get-FileHash -Algorithm SHA256 $exe).Hash
Start-Process -FilePath $exe -Wait
# 验证 CLI：
& "$env:USERPROFILE\\.mirasim\\bin\\mirasim.exe" doctor`,
      linux: `# Linux Desktop (Ubuntu 22.04+ x64 AppImage；或换 linux-deb-x64)
curl -fL -o "$HOME/Mira.AppImage" https://mira.pro/d/linux-appimage-x64
sha256sum "$HOME/Mira.AppImage"
chmod +x "$HOME/Mira.AppImage"
nohup "$HOME/Mira.AppImage" >/dev/null 2>&1 &
"$HOME/.mirasim/bin/mirasim" doctor`,
      headless: `# 无头服务器 / SSH / 云主机（Linux/macOS glibc）
curl -fsSL https://mira.pro/install.sh | sh
# 验证无头守护进程与协作空间挂载状态
"$HOME/.local/bin/mirasim" version
"$HOME/.local/bin/mirasim" doctor
"$HOME/.local/bin/mirasim" ui-cli --port 4939 machines attach status`,
    };

    const migrationSteps: Record<SourceOption, { zh: string[]; en: string[]; cmd: string }> = {
      fresh: {
        zh: [
          '打开 Mira 完成强制登录（Apple / GitHub / Google / X / Passkey / 邮箱验证码），随后完成 3 步「开始使用」引导可获赠 5 额度（填邀请码再赠 10 额度）。',
          '在引导中安装 Top 3 原生智能体（如 Claude Code、Codex、Pi），聊天与代码全程 AFV 明文落盘在本地。',
        ],
        en: [
          'Sign in on first launch (Apple / GitHub / Google / X / Passkey / email code) and finish the 3-step onboarding to earn 5 starter credits (+10 with an invite code).',
          'Install your top coding CLIs (Claude Code, Codex, Pi) in onboarding; chats and workspaces stay as plain files on local disk (AFV).',
        ],
        cmd: `"$HOME/.mirasim/bin/mirasim" agents`,
      },
      'orca-conductor': {
        zh: [
          '在 Mira 内一键只读导入原有 Orca / Conductor / T3 Code 工作区与历史，不改动原目录文件（零锁定回退无忧）。',
          '也可以用命令行批量注册原有代码仓到侧边栏：',
        ],
        en: [
          'Use Mira one-click read-only import to bring in Orca, Conductor, or T3 Code workspaces without mutating original directories.',
          'Or batch-register existing repositories via ui-cli:',
        ],
        cmd: `"$HOME/.mirasim/bin/mirasim" ui-cli workspace add --path ~/code/my-app --name my-app`,
      },
      'opencode-ccswitch': {
        zh: [
          'OpenCode 用户无需搬迁配置：Mira 可免搬配置直连你现有的 OpenCode 原会话与批准模式。',
          '已在用 CC Switch 管理多渠道配置时，进入「设置 › 模型」开启「Follow CC Switch」或导入已有 Provider：',
        ],
        en: [
          'OpenCode projects connect directly to existing sessions without migrating configs.',
          'If you manage providers with CC Switch, enable "Follow CC Switch" under Settings > Models or scan existing providers:',
        ],
        cmd: `"$HOME/.mirasim/bin/mirasim" ui-cli provider scan`,
      },
    };

    const billingSteps: Record<BillingOption, { zh: string; en: string; cmd: string }> = {
      'own-sub': {
        zh: '使用本地自有订阅（Claude Code / Codex / Antigravity 支持多账号按缓存与重置倒计时自动轮换），本地运行完全 $0 费用，代码和提示词直连原厂不经过 Mira 中转。',
        en: 'Keep relay mode local ($0 Mira cost). Multi-account rotation across Claude Code / Codex / Antigravity balances prompt cache & reset timers; traffic goes straight to providers.',
        cmd: `"$HOME/.mirasim/bin/mirasim" relay mode local && "$HOME/.mirasim/bin/mirasim" accounts`,
      },
      'byo-key': {
        zh: '绑定 Anthropic / OpenAI / Google / OpenAI 兼容 / OpenRouter API Key，或拉起本地 Ollama / mlx-lm，完全按直连或本地算力计费。',
        en: 'Bind BYOK keys (Anthropic / OpenAI / Google / OpenAI-compatible / OpenRouter) or probe managed local Ollama / mlx-lm backends.',
        cmd: `"$HOME/.mirasim/bin/mirasim" ui-cli models && "$HOME/.mirasim/bin/mirasim" ui-cli local probe`,
      },
      'mira-credits': {
        zh: '切到 Mira Credits 云端实时竞价路由（$1 = 1 额度、$10 起、6 个月有效，支持 Claude 2×、GPT-6.2/6.3 限时 10×；顶栏标注 Gemini 4 限时活动至 2 月 1 日 08:00 UTC，具体以 mira.pro/models 实时标价为准）。注意：三种来源互不自动回落。',
        en: 'Switch to Mira Platform Credits ($1 = 1 credit, $10 min, 6-month validity; Claude 2x, GPT-6.2/6.3 promo 10x; top banner advertises Gemini 4 promo through Feb 1, 08:00 UTC—verify live rates on mira.pro/models). Note: billing sources never auto-fallback.',
        cmd: `"$HOME/.mirasim/bin/mirasim" relay mode cloud && "$HOME/.mirasim/bin/mirasim" relay`,
      },
    };

    const rawCmd = installCommands[env];
    const fullScript = [
      rawCmd,
      '',
      '# 2. 迁移 / Agent 检查',
      migrationSteps[migrateFrom].cmd,
      '',
      '# 3. 路由与额度模式',
      billingSteps[billing].cmd,
    ].join('\n');

    return {
      fullScript,
      migration: migrationSteps[migrateFrom],
      billing: billingSteps[billing],
    };
  }, [env, migrateFrom, billing]);

  const handleCopy = async () => {
    const ok = await copyText(plan.fullScript);
    if (ok) {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    }
  };

  const envChoices: { id: EnvOption; zh: string; en: string }[] = [
    { id: 'macos-arm', zh: 'macOS Apple Silicon', en: 'macOS (arm64)' },
    { id: 'macos-x64', zh: 'macOS Intel', en: 'macOS (x64)' },
    { id: 'windows', zh: 'Windows 10/11', en: 'Windows 10/11' },
    { id: 'linux', zh: 'Linux 桌面', en: 'Linux Desktop' },
    { id: 'headless', zh: '无头服务器 / SSH', en: 'Headless / SSH' },
  ];

  const sourceChoices: { id: SourceOption; zh: string; en: string }[] = [
    { id: 'fresh', zh: '全新安装起步', en: 'Fresh Install' },
    { id: 'orca-conductor', zh: '从 Orca / Conductor 迁移', en: 'From Orca / Conductor' },
    { id: 'opencode-ccswitch', zh: '从 OpenCode / CC Switch 接入', en: 'From OpenCode / CC Switch' },
  ];

  const billingChoices: { id: BillingOption; zh: string; en: string }[] = [
    { id: 'own-sub', zh: '自有订阅多号轮换 ($0)', en: 'Own Subscriptions ($0)' },
    { id: 'byo-key', zh: 'BYO Key / 本地 Ollama', en: 'BYO Key / Local Ollama' },
    { id: 'mira-credits', zh: 'Mira Credits (2×–10×)', en: 'Mira Credits (2x–10x)' },
  ];

  return (
    <div className="mira-card not-prose my-6 overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-muted/55 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="inline-flex size-8 items-center justify-center rounded-lg border border-fd-primary/30 bg-fd-primary/12 text-fd-primary">
            <Compass className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-fd-foreground sm:text-base">
              {isZh ? 'Mira 30 秒交互式起手向导' : 'Mira 30-Second Setup & Migration Wizard'}
            </h3>
            <p className="text-xs text-fd-muted-foreground">
              {isZh
                ? '按你的系统、迁移来源与额度来源，生成可直接复制的校验安装与初始化命令'
                : 'Select your OS, migration origin, and billing route to generate verified install commands'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="mira-cta inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          <span>{copied ? (isZh ? '已复制命令' : 'Copied') : isZh ? '复制全部命令' : 'Copy Commands'}</span>
        </button>
      </div>

      <div className="grid gap-4 border-b border-fd-border bg-fd-card p-4 sm:p-5 lg:grid-cols-3">
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
            <Laptop className="size-3.5 text-fd-primary" />
            <span>{isZh ? '1. 运行环境' : '1. Environment'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {envChoices.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setEnv(item.id)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  env === item.id
                    ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                    : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {isZh ? item.zh : item.en}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
            <FolderGit2 className="size-3.5 text-[#2F6A44] dark:text-[#7FC29A]" />
            <span>{isZh ? '2. 迁移来源' : '2. Migration Source'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sourceChoices.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMigrateFrom(item.id)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  migrateFrom === item.id
                    ? 'border-[#2F6A44] bg-[#2F6A44]/12 text-[#2F6A44] dark:border-[#7FC29A] dark:bg-[#7FC29A]/15 dark:text-[#7FC29A]'
                    : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {isZh ? item.zh : item.en}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
            <CreditCard className="size-3.5 text-[#B47812] dark:text-[#F2C661]" />
            <span>{isZh ? '3. 首选额度路由' : '3. Billing Route'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {billingChoices.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setBilling(item.id)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  billing === item.id
                    ? 'border-[#B47812] bg-[#B47812]/12 text-[#9A630C] dark:border-[#F2C661] dark:bg-[#F2C661]/15 dark:text-[#F2C661]'
                    : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {isZh ? item.zh : item.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-fd-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Terminal className="size-3.5 text-fd-primary" />
              {env === 'windows' ? 'PowerShell' : 'Shell (mira.pro/install.md)'}
            </span>
            <span className="font-mono text-[11px]">v{MIRA_VERSION}</span>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-fd-border bg-[#161616] p-3.5 font-mono text-xs leading-relaxed text-[#ECEBE7]">
            <code>{plan.fullScript}</code>
          </pre>
        </div>

        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          <div className="space-y-3">
            <div className="rounded-lg border border-fd-border bg-fd-muted/45 p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                <Server className="size-3.5 text-fd-primary" />
                <span>{isZh ? '迁移与引导要点' : 'Migration & Onboarding Notes'}</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-fd-muted-foreground">
                {(isZh ? plan.migration.zh : plan.migration.en).map((line) => (
                  <li key={line}>• {line}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-fd-border bg-fd-muted/45 p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                <ShieldCheck className="size-3.5 text-[#2F6A44] dark:text-[#7FC29A]" />
                <span>{isZh ? '隐私与计费边界' : 'Privacy & Billing Boundary'}</span>
              </div>
              <p className="text-xs leading-relaxed text-fd-muted-foreground">
                {isZh ? plan.billing.zh : plan.billing.en}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href={`/${resolvedLang}/docs/getting-started/install-and-migrate/`}
              className="inline-flex items-center gap-1 rounded-lg border border-fd-border bg-fd-card px-3 py-1.5 text-xs font-semibold text-fd-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-primary"
            >
              <span>{isZh ? '安装与迁移全解' : 'Full Install Guide'}</span>
              <ArrowRight className="size-3.5" />
            </Link>
            <Link
              href={`/${resolvedLang}/docs/getting-started/accounts-and-billing/`}
              className="inline-flex items-center gap-1 rounded-lg border border-fd-border bg-fd-card px-3 py-1.5 text-xs font-semibold text-fd-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-primary"
            >
              <span>{isZh ? '计费与 Credits 测算' : 'Billing & Credits Calc'}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
