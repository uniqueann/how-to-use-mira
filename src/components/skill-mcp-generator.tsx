'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { Check, Copy, Database, Plug, Sparkles, Terminal } from 'lucide-react';

export interface SkillMcpGeneratorProps {
  lang?: 'zh' | 'en';
}

type GeneratorTab = 'skill' | 'mcp' | 'livedata';

async function copyClip(text: string): Promise<boolean> {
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

export function SkillMcpGenerator({ lang }: SkillMcpGeneratorProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [tab, setTab] = useState<GeneratorTab>('skill');
  const [skillName, setSkillName] = useState('pr-precheck');
  const [skillScope, setSkillScope] = useState<'workspace' | 'global'>('workspace');
  const [mcpTransport, setMcpTransport] = useState<'stdio' | 'http'>('stdio');
  const [mcpName, setMcpName] = useState('github-audit');
  const [liveDomain, setLiveDomain] = useState<'seo-traffic' | 'social-sentiment' | 'repo-intel'>('seo-traffic');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const output = useMemo(() => {
    if (tab === 'skill') {
      const cleanName = skillName.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-') || 'pr-precheck';
      const targetDir =
        skillScope === 'workspace'
          ? `.mirasim/skills/${cleanName}/SKILL.md`
          : `~/.mirasim/skills/${cleanName}/SKILL.md`;
      return {
        label: targetDir,
        code: `# ${targetDir}
---
name: ${cleanName}
description: ${isZh ? '提交 PR 前自动跑静态检查、类型校验并汇总 diff 风险点' : 'Run pre-PR lint, typecheck, and summarize high-risk diffs'}
---

1. 运行 git diff --stat origin/main...HEAD，列出改动模块。
2. 执行项目测试与构建命令（如 npm run build / pytest）。
3. 仅报告真实失败或高风险边缘问题，用 /${cleanName} 在输入区触发。

# 等效 ui-cli 一键创建命令：
mirasim ui-cli skill create \\
  --name "${cleanName}" \\
  --scope ${skillScope} \\
  --description "Pre-PR lint, typecheck & diff risk summary" \\
  --instructions "Run tests/build and report blocking diff risks"`,
      };
    }

    if (tab === 'mcp') {
      const cleanMcp = mcpName.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-') || 'github-audit';
      const addCmd =
        mcpTransport === 'stdio'
          ? `mirasim ui-cli mcp add --name ${cleanMcp} --command npx --arg -y --arg @modelcontextprotocol/server-github --env GITHUB_PERSONAL_ACCESS_TOKEN=$GH_TOKEN --scope workspace`
          : `mirasim ui-cli mcp add --name ${cleanMcp} --url https://mcp.example.com/sse --scope workspace`;

      return {
        label: mcpTransport === 'stdio' ? 'stdio MCP + Health Probe' : 'Remote HTTP/SSE MCP + Health Probe',
        code: `# 1. 注册自定义 MCP（支持 workspace / global）
${addCmd}

# 2. 立即执行实时握手探活（确认 toolCount > 0）
mirasim ui-cli mcp health --name ${cleanMcp} --scope workspace

# 3. 也可以从官方 MCP Registry 直搜或导入现有 Claude/Codex 配置
mirasim ui-cli connectors search "${cleanMcp}"
mirasim ui-cli connectors import --scan`,
      };
    }

    const templates: Record<typeof liveDomain, string> = {
      'seo-traffic': `# Live Data 实战提示词（35 平台全网数据 · 免 API Key · 个人 Plus / 额度可用）
请用内置 Live Data 工具直接拉取竞品域名过去 90 天变化趋势：
1. 对比 example-a.com 与 example-b.com 的自然流量、核心来源国家与热门页面；
2. 抽取 Google Search / Reddit / YouTube 近 30 天高频讨论词；
3. 按「可直接落地的 SEO 着陆页选题」输出 Markdown 表格并保存为研究交付物。`,
      'social-sentiment': `# Live Data 实战提示词（社媒舆情与发布时机）
请调用内置 Live Data 检索 X / Reddit / Product Hunt / Hacker News 近 14 天关于 "AI coding workspace" 的真实用户吐槽：
1. 按「性能卡顿 / 计费困惑 / 迁移成本 / 多人协作」四类聚类并附上原贴链接；
2. 总结最适合写进产品首页或更新日志的 3 句痛点文案。`,
      'repo-intel': `# Live Data 实战提示词（开源社区与竞品发行雷达）
请用内置 Live Data 汇总 GitHub / npm / Hacker News 上目标项目近 30 天 Release 与高频 Issue：
1. 列出 Breaking Changes 与用户集中反馈的回归 Bug；
2. 对比我们当前分支的依赖版本，给出升级风险清单。`,
    };

    return {
      label: 'Built-in 35-Platform Live Data Prompt',
      code: templates[liveDomain],
    };
  }, [tab, skillName, skillScope, mcpTransport, mcpName, liveDomain, isZh]);

  const handleCopy = async () => {
    const ok = await copyClip(output.code);
    if (ok) {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="mira-card not-prose my-6 overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-muted/55 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-fd-primary" />
          <span className="text-sm font-semibold text-fd-foreground sm:text-base">
            {isZh ? 'Skill / MCP / Live Data 模板生成器' : 'Skill, MCP & Live Data Template Generator'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="mira-cta inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          <span>{copied ? (isZh ? '已复制' : 'Copied') : isZh ? '复制模板' : 'Copy Template'}</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-fd-border bg-fd-card px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setTab('skill')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            tab === 'skill'
              ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
              : 'border-fd-border bg-fd-muted/45 text-fd-muted-foreground hover:text-fd-foreground'
          }`}
        >
          <Terminal className="size-3.5" />
          <span>{isZh ? 'Skill (.mirasim/skills)' : 'Skill (.mirasim/skills)'}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('mcp')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            tab === 'mcp'
              ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
              : 'border-fd-border bg-fd-muted/45 text-fd-muted-foreground hover:text-fd-foreground'
          }`}
        >
          <Plug className="size-3.5" />
          <span>{isZh ? '自定义 MCP + 探活' : 'Custom MCP + Health'}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('livedata')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            tab === 'livedata'
              ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
              : 'border-fd-border bg-fd-muted/45 text-fd-muted-foreground hover:text-fd-foreground'
          }`}
        >
          <Database className="size-3.5" />
          <span>{isZh ? '35 平台 Live Data' : '35-Platform Live Data'}</span>
        </button>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {tab === 'skill' ? (
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-fd-muted-foreground">
              <span>{isZh ? 'Skill 标识:' : 'Skill ID:'}</span>
              <input
                type="text"
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                className="rounded-lg border border-fd-border bg-fd-background px-2.5 py-1 font-mono text-xs text-fd-foreground"
              />
            </label>
            <div className="flex items-center gap-1.5">
              {(['workspace', 'global'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSkillScope(s)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs ${
                    skillScope === s
                      ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                      : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground'
                  }`}
                >
                  --scope {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'mcp' ? (
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-fd-muted-foreground">
              <span>{isZh ? '服务名:' : 'Name:'}</span>
              <input
                type="text"
                value={mcpName}
                onChange={(e) => setMcpName(e.target.value)}
                className="rounded-lg border border-fd-border bg-fd-background px-2.5 py-1 font-mono text-xs text-fd-foreground"
              />
            </label>
            <div className="flex items-center gap-1.5">
              {(['stdio', 'http'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMcpTransport(t)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs ${
                    mcpTransport === t
                      ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                      : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'livedata' ? (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'seo-traffic', zh: '竞品流量与关键词', en: 'Traffic & SEO' },
                  { id: 'social-sentiment', zh: 'X / Reddit 社媒舆情', en: 'Social Sentiment' },
                  { id: 'repo-intel', zh: '开源生态与版本雷达', en: 'OSS Release Intel' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLiveDomain(item.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    liveDomain === item.id
                      ? 'border-fd-primary bg-fd-primary/15 text-fd-primary'
                      : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground'
                  }`}
                >
                  {isZh ? item.zh : item.en}
                </button>
              ))}
            </div>
            <p className="text-xs text-fd-muted-foreground">
              {isZh
                ? '提示（v0.0.937+）：左侧栏默认显示 Plugins 入口，可在 Plugins › All 按 Connectors、Skills 与 Mira plugins 分组浏览，并逐个开启或关闭各个 Live Data 平台。'
                : 'Tip (v0.0.937+): Plugins sits in the left sidebar by default — browse Plugins › All grouped by Connectors, Skills, and Mira plugins, and toggle Live Data platforms one by one.'}
            </p>
          </div>
        ) : null}

        <div>
          <div className="mb-1.5 font-mono text-[11px] text-fd-muted-foreground">
            {output.label}
          </div>
          <pre className="overflow-x-auto rounded-lg border border-fd-border bg-[#161616] p-3.5 font-mono text-xs leading-relaxed text-[#ECEBE7]">
            <code>{output.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
