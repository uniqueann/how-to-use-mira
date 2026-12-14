'use client';

import { useMemo, useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Globe,
  Laptop,
  Shield,
  Terminal,
} from 'lucide-react';

export interface SpaceSandboxAdvisorProps {
  lang?: 'zh' | 'en';
}

type ScenarioId = 'solo' | 'fleet' | 'cloud247' | 'enterprise';
type HostOsId = 'macos' | 'linux' | 'windows' | 'cloud';
type RegionId = 'global' | 'cn-hk-mo';

export function SpaceSandboxAdvisor({ lang }: SpaceSandboxAdvisorProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [scenario, setScenario] = useState<ScenarioId>('fleet');
  const [hostOs, setHostOs] = useState<HostOsId>('linux');
  const [region, setRegion] = useState<RegionId>('global');

  const advice = useMemo(() => {
    let tierZh = '本机免费 E2EE 协作空间（$0）';
    let tierEn = 'Free Local E2EE Collab Space ($0)';
    let specZh = '含主人 1 + 3 协作者 + 100 观察者，端到端加密直连';
    let specEn = 'Owner + 3 collaborators + 100 observers over E2EE relay';

    if (scenario === 'cloud247') {
      tierZh = '托管云空间（$49+/月）';
      tierEn = 'Managed Cloud Space ($49+/mo)';
      specZh = 'Linux 2C4G / 4C8G / 8C16G 或 Apple Silicon 10C16G macOS，合盖 24h 常驻';
      specEn = 'Linux 2C4G/4C8G/8C16G or Apple Silicon 10C16G macOS; always-on';
    } else if (scenario === 'enterprise') {
      tierZh = '企业版（$30+/席/月）';
      tierEn = 'Enterprise ($30+/seat/mo)';
      specZh = '统一席位与额度池、SSO/SCIM、审计日志及内网 vLLM 私有化部署';
      specEn = 'Pooled seats & credits, SSO/SCIM, audit logs, and private vLLM';
    } else if (scenario === 'fleet') {
      tierZh = '个人 Plus ($19/30天) 或 空间 Plus ($19+/空间/月)';
      tierEn = 'Personal Plus ($19/30d) or Spaces Plus ($19+/space/mo)';
      specZh = '跨机最多 10 台 Space Network 组网、6 席位与按工作区沙盒分权限';
      specEn = 'Up to 10-machine Space Network, 6 seats, workspace sandboxing & publish';
    }

    const sandboxCheck: Record<HostOsId, { ok: boolean; zh: string; en: string; cmd: string }> = {
      macos: {
        ok: true,
        zh: 'macOS 原生 Seatbelt 沙盒开箱可用，支持按工作区隔离读写与出站网络，无需额外装包。',
        en: 'macOS native Seatbelt sandbox works out of the box with zero extra binaries.',
        cmd: 'mirasim ui-cli spaces status && mirasim ui-cli permissions',
      },
      linux: {
        ok: true,
        zh: 'Linux 沙盒需要 root 权限预装 bubblewrap + socat + setpriv（缺任一会导致挂载或网络转发失败）。',
        en: 'Linux workspace sandboxing requires root to install bubblewrap, socat, and setpriv.',
        cmd: 'sudo apt-get install -y bubblewrap socat util-linux && which bwrap socat setpriv',
      },
      windows: {
        ok: false,
        zh: '注意：Windows 客户端当前暂不支持工作区沙盒与 /goal 看板。建议将强隔离任务转发到 Space Network 里的 Linux 节点或托管云空间。',
        en: 'Limit: Windows lacks workspace sandboxes and /goal boards. Route isolated jobs to a Linux node or Cloud Space.',
        cmd: 'mirasim ui-cli spaces task --on build-linux --agent claude --prompt "Run isolated test suite"',
      },
      cloud: {
        ok: true,
        zh: '托管云空间自带隔离环境与合盖常驻，可通过 Web (mira.pro/spaces) 或手机端随时接管。',
        en: 'Managed Cloud Spaces ship isolated out of the box and stay reachable 24/7 from Web and mobile.',
        cmd: 'mirasim ui-cli machines list && mirasim ui-cli spaces list',
      },
    };

    const regionWarning =
      region === 'cn-hk-mo'
        ? {
            zh: '地区合规提示：mira.pro 明确标注团队空间目前暂未对中国大陆、香港和澳门开放；个人本地工作台与自有账号可独立使用。',
            en: 'Regional note: mira.pro notes team spaces are not yet available in mainland China, Hong Kong, or Macau. Local own-account usage still works.',
          }
        : null;

    return {
      tierZh,
      tierEn,
      specZh,
      specEn,
      sandbox: sandboxCheck[hostOs],
      regionWarning,
    };
  }, [scenario, hostOs, region]);

  const scenarios: { id: ScenarioId; zh: string; en: string }[] = [
    { id: 'solo', zh: '个人本机+手机联动', en: 'Solo Host + Mobile' },
    { id: 'fleet', zh: '多机组网 / 6席团队', en: '10-Host Fleet / 6 Seats' },
    { id: 'cloud247', zh: '合盖 24h 云端长跑', en: '24/7 Cloud Hosting' },
    { id: 'enterprise', zh: '企业合规 / 内网 vLLM', en: 'Enterprise / Private vLLM' },
  ];

  const osOptions: { id: HostOsId; zh: string; en: string }[] = [
    { id: 'macos', zh: 'macOS', en: 'macOS' },
    { id: 'linux', zh: 'Linux', en: 'Linux' },
    { id: 'windows', zh: 'Windows', en: 'Windows' },
    { id: 'cloud', zh: '托管云机', en: 'Cloud Space' },
  ];

  return (
    <div className="mira-card not-prose my-6 overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/55 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <Shield className="size-4 text-fd-primary" />
          <span className="text-sm font-semibold text-fd-foreground sm:text-base">
            {isZh ? '空间 tier 与 OS 沙盒选型顾问' : 'Space Tier & OS Sandbox Advisor'}
          </span>
        </div>
        <span className="font-mono text-[11px] text-fd-muted-foreground">
          Seatbelt · bubblewrap · Cloud
        </span>
      </div>

      <div className="grid gap-4 border-b border-fd-border p-4 sm:p-5 md:grid-cols-3">
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
            <Cloud className="size-3.5 text-fd-primary" />
            <span>{isZh ? '1. 使用场景' : '1. Scenario'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {scenarios.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScenario(item.id)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  scenario === item.id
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
            <Laptop className="size-3.5 text-[#2F6A44] dark:text-[#7FC29A]" />
            <span>{isZh ? '2. 运行宿主系统' : '2. Host OS'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {osOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setHostOs(item.id)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  hostOs === item.id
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
            <Globe className="size-3.5 text-[#B47812] dark:text-[#F2C661]" />
            <span>{isZh ? '3. 所在地区' : '3. Region'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setRegion('global')}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                region === 'global'
                  ? 'border-[#B47812] bg-[#B47812]/12 text-[#9A630C] dark:border-[#F2C661] dark:bg-[#F2C661]/15 dark:text-[#F2C661]'
                  : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              {isZh ? '海外 / 全球可用区' : 'Global Regions'}
            </button>
            <button
              type="button"
              onClick={() => setRegion('cn-hk-mo')}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                region === 'cn-hk-mo'
                  ? 'border-[#C2413B] bg-[#C2413B]/12 text-[#C2413B] dark:border-[#FF9991] dark:bg-[#FF9991]/15 dark:text-[#FF9991]'
                  : 'border-fd-border bg-fd-muted/50 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              {isZh ? '中国大陆 / 港澳' : 'Mainland CN / HK / MO'}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        <div className="rounded-xl border border-fd-primary/30 bg-fd-primary/8 p-3.5">
          <div className="text-xs font-mono text-fd-primary">
            {isZh ? '推荐空间方案' : 'Recommended Tier'}
          </div>
          <div className="mt-1 text-base font-semibold text-fd-foreground">
            {isZh ? advice.tierZh : advice.tierEn}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-fd-muted-foreground">
            {isZh ? advice.specZh : advice.specEn}
          </p>
        </div>

        <div
          className={`rounded-xl border p-3.5 ${
            advice.sandbox.ok
              ? 'border-[#2F6A44]/30 bg-[#2F6A44]/8 dark:border-[#7FC29A]/30 dark:bg-[#7FC29A]/10'
              : 'border-[#B47812]/35 bg-[#B47812]/8 dark:border-[#F2C661]/35 dark:bg-[#F2C661]/10'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-fd-foreground">
            {advice.sandbox.ok ? (
              <CheckCircle2 className="size-4 text-[#2F6A44] dark:text-[#7FC29A]" />
            ) : (
              <AlertTriangle className="size-4 text-[#B47812] dark:text-[#F2C661]" />
            )}
            <span>{isZh ? '工作区沙盒检查' : 'Sandbox Check'}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">
            {isZh ? advice.sandbox.zh : advice.sandbox.en}
          </p>
        </div>

        {advice.regionWarning ? (
          <div className="rounded-xl border border-[#C2413B]/35 bg-[#C2413B]/8 p-3.5 dark:border-[#FF9991]/35 dark:bg-[#FF9991]/10">
            <div className="flex items-start gap-2 text-xs leading-relaxed text-fd-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#C2413B] dark:text-[#FF9991]" />
              <span>{isZh ? advice.regionWarning.zh : advice.regionWarning.en}</span>
            </div>
          </div>
        ) : null}

        <div className="rounded-lg border border-fd-border bg-[#161616] px-3.5 py-2.5 font-mono text-xs text-[#ECEBE7]">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] text-[#B4B3AE]">
            <Terminal className="size-3 text-[#7499F2]" />
            <span>{isZh ? '验证命令' : 'Verification Command'}</span>
          </div>
          <code className="break-all">{advice.sandbox.cmd}</code>
        </div>
      </div>
    </div>
  );
}
