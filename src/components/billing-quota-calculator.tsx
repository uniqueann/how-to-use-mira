'use client';

import { useMemo, useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Coins,
  Layers,
  Terminal,
} from 'lucide-react';

export interface BillingQuotaCalculatorProps {
  lang?: 'zh' | 'en';
}

type ModelTierId = 'claude-2x' | 'gpt-5x' | 'gemini-2x' | 'mixed';

interface TierMeta {
  id: ModelTierId;
  zhLabel: string;
  enLabel: string;
  multiplier: number;
  zhNote: string;
  enNote: string;
}

const MODEL_TIERS: TierMeta[] = [
  {
    id: 'claude-2x',
    zhLabel: 'Claude Opus / Sonnet (2×)',
    enLabel: 'Claude Opus / Sonnet (2x)',
    multiplier: 2,
    zhNote: '日常代码主力，竞价相对官方约 2× 用量（2026-12-31 复核价目表倍率示例：Opus 5.6/5.5 为 2.5×、Sonnet 5.6/5.5 为 1.25×）',
    enNote: 'Core coding tier (~2x usage vs official API; 2026-12-31 verified models table burn multipliers: Opus 5.6/5.5 2.5x, Sonnet 5.6/5.5 1.25x)',
  },
  {
    id: 'gpt-5x',
    zhLabel: 'GPT-6.2 / 6.3 限时 (5×)',
    enLabel: 'GPT-6.2 / 6.3 Promo (5x)',
    multiplier: 5,
    zhNote: '2026-12-23 起 GPT 限时调整为 5× 用量倍数（价目表 Astra 2×：1.6/8/0.08，Sol 0.5×：0.4/2/0.02）',
    enNote: 'GPT limited-time tier at 5x usage as of 2026-12-23 (pricing table: Astra 2x burn = 1.6/8/0.08, Sol 0.5x = 0.4/2/0.02)',
  },
  {
    id: 'gemini-2x',
    zhLabel: 'Gemini 4 限时 (2×)',
    enLabel: 'Gemini 4 Promo (2x)',
    multiplier: 2,
    zhNote: '顶栏限时活动标注同等额度 2×（至 2 月 1 日 08:00 UTC）；2026-12-31 复核价目表内 Gemini 分组未标限时，请以 mira.pro/models 实时扣费为准',
    enNote: 'Top banner advertises 2x usage through Feb 1, 08:00 UTC; the 2026-12-31 verified models table lists Gemini without a promo tag—verify live rates on mira.pro/models',
  },
  {
    id: 'mixed',
    zhLabel: '工程混合估算 (综合 2.5×)',
    enLabel: 'Mixed Fleet (~2.5x blended)',
    multiplier: 2.5,
    zhNote: '假设 60% Claude (2×) + 25% GPT 限时 (5×) + 15% Gemini 混跑',
    enNote: 'Assumes 60% Claude (2x) + 25% GPT promo (5x) + 15% Gemini mix',
  },
];

export function BillingQuotaCalculator({ lang }: BillingQuotaCalculatorProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [monthlyApiSpend, setMonthlyApiSpend] = useState<number>(80);
  const [tier, setTier] = useState<ModelTierId>('claude-2x');
  const [subAccounts, setSubAccounts] = useState<number>(2);
  const [enablePlus, setEnablePlus] = useState<boolean>(true);

  const selectedTier = MODEL_TIERS.find((t) => t.id === tier) ?? MODEL_TIERS[0];

  const calc = useMemo(() => {
    const rawCreditsNeeded = monthlyApiSpend / selectedTier.multiplier;
    const paygCost = Math.max(10, Math.ceil(rawCreditsNeeded));

    const plusIncludedCredits = 10;
    const extraCreditsNeeded = Math.max(0, rawCreditsNeeded - plusIncludedCredits);
    const extraPackCost = extraCreditsNeeded / 1.5;
    const plusTotalCost = 19 + extraPackCost;

    const subMonthlyEst = subAccounts * 20;
    const breakEvenPackSpend = 18;
    const plusSavesMoney = plusTotalCost < paygCost;

    return {
      rawCreditsNeeded: rawCreditsNeeded.toFixed(1),
      paygCost: paygCost.toFixed(1),
      plusIncludedCredits,
      extraPackCost: extraPackCost.toFixed(1),
      plusTotalCost: plusTotalCost.toFixed(1),
      subMonthlyEst,
      breakEvenPackSpend,
      plusSavesMoney,
    };
  }, [monthlyApiSpend, selectedTier, subAccounts]);

  return (
    <div className="mira-card not-prose my-6 overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-muted/55 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="inline-flex size-8 items-center justify-center rounded-lg border border-fd-primary/30 bg-fd-primary/12 text-fd-primary">
            <Calculator className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-fd-foreground sm:text-base">
              {isZh
                ? 'Mira 三源计费与个人 Plus 回本测算器'
                : 'Mira Billing Route & Plus Break-Even Calculator'}
            </h3>
            <p className="text-xs text-fd-muted-foreground">
              {isZh
                ? '对比自有订阅轮换 ($0)、BYO API Key 与 Mira Credits (2×–5× 竞价 + Plus 50% 加赠)'
                : 'Compare Own Account Rotation ($0), BYO Keys, Pay-As-You-Go Credits, and Personal Plus (+50% bonus)'}
            </p>
          </div>
        </div>

        <span className="rounded-full border border-[#B47812]/30 bg-[#B47812]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#9A630C] dark:border-[#F2C661]/30 dark:bg-[#F2C661]/12 dark:text-[#F2C661]">
          {isZh ? '$1 = 1 额度 · $10 起充 · 6 个月有效' : '$1 = 1 Credit · $10 Min · 6-Mo Expiry'}
        </span>
      </div>

      <div className="grid gap-5 border-b border-fd-border p-4 sm:p-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
              <span className="text-fd-foreground">
                {isZh ? '月等效官方 API 用量' : 'Monthly Equivalent Official API Spend'}
              </span>
              <span className="font-mono text-sm font-bold text-fd-primary">
                ${monthlyApiSpend} / mo
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={400}
              step={10}
              value={monthlyApiSpend}
              onChange={(e) => setMonthlyApiSpend(Number(e.target.value))}
              className="w-full accent-[#2A58C0] dark:accent-[#7499F2]"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-fd-muted-foreground">
              <span>$10</span>
              <span>$100</span>
              <span>$250</span>
              <span>$400</span>
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-xs font-medium text-fd-foreground">
              {isZh ? '主力模型竞价倍率档位' : 'Model Bidding Multiplier Tier'}
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {MODEL_TIERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTier(item.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                    tier === item.id
                      ? 'border-fd-primary bg-fd-primary/12 font-semibold text-fd-primary'
                      : 'border-fd-border bg-fd-muted/45 text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  {isZh ? item.zhLabel : item.enLabel}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-fd-muted-foreground">
              {isZh ? selectedTier.zhNote : selectedTier.enNote}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-fd-muted-foreground">
              {isZh
                ? '口径提示：本测算器按「相对官方 API 用量倍数（2×–5×，越高越省）」估算；2026-12-31 复核 mira.pro/models 仍为 9 厂商 29 个模型并显示「倍率 ×」列（按约 95% 缓存每 1000 万 Token 扣减额度，如 Opus 5.6/5.5 为 2.5×、Sonnet 5.6/5.5 为 1.25×、GPT-6.2/6.3 Astra 为 2×、MiMo V2.6 Pro 为 0.143×、Kimi K3.2 Flash 为 0.127×，数值越大扣费越快，倍率与单价自 2026-12-29 起无变动）。'
                : 'Note: This calculator uses effective usage vs. official API rates (2x–5x, higher = cheaper). As verified on 2026-12-31, mira.pro/models remains at 9 providers / 29 models with a "Multiplier ×" burn column (credits per 10M tokens at ~95% cache reads: Opus 5.6/5.5 2.5x, Sonnet 5.6/5.5 1.25x, GPT-6.2/6.3 Astra 2x, MiMo V2.6 Pro 0.143x, Kimi K3.2 Flash 0.127x; higher = faster spend, rates unchanged since 2026-12-29).'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-fd-border bg-fd-muted/40 p-3">
              <div className="text-[11px] text-fd-muted-foreground">
                {isZh ? '自有订阅账号池' : 'Own Sub Accounts'}
              </div>
              <div className="mt-1.5 flex items-center gap-1.5">
                {[1, 2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setSubAccounts(count)}
                    className={`cursor-pointer rounded border px-2 py-0.5 font-mono text-xs ${
                      subAccounts === count
                        ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground'
                        : 'border-fd-border bg-fd-card text-fd-muted-foreground'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-fd-border bg-fd-muted/40 p-3">
              <div className="text-[11px] text-fd-muted-foreground">
                {isZh ? '个人 Plus ($19/30天)' : 'Personal Plus ($19/30d)'}
              </div>
              <button
                type="button"
                onClick={() => setEnablePlus((v) => !v)}
                className={`mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  enablePlus
                    ? 'border-[#2F6A44] bg-[#2F6A44]/15 text-[#2F6A44] dark:border-[#7FC29A] dark:bg-[#7FC29A]/15 dark:text-[#7FC29A]'
                    : 'border-fd-border bg-fd-card text-fd-muted-foreground'
                }`}
              >
                <CheckCircle2 className="size-3.5" />
                <span>{enablePlus ? (isZh ? '已开启 +50% 加赠' : 'Enabled (+50%)') : isZh ? '未开启' : 'Off'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-fd-border bg-fd-muted/40 p-3.5">
              <div className="font-mono text-[11px] text-fd-muted-foreground">
                {isZh ? '方案 A · 自有订阅轮换' : 'Route A · Own Accounts'}
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-[#2F6A44] dark:text-[#7FC29A]">
                $0 <span className="text-xs font-normal text-fd-muted-foreground">Mira fee</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">
                {isZh
                  ? `约 $${calc.subMonthlyEst}/月 外部订阅费；${subAccounts} 个号按缓存与重置倒计时自动轮换，触限可等重置后自动续跑。`
                  : `~$${calc.subMonthlyEst}/mo external subs; ${subAccounts} accounts auto-rotate on cache & reset windows.`}
              </p>
            </div>

            <div className="rounded-xl border border-fd-border bg-fd-muted/40 p-3.5">
              <div className="font-mono text-[11px] text-fd-muted-foreground">
                {isZh ? '方案 B · 随用随付 Credits' : 'Route B · PAYG Credits'}
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-fd-primary">
                ${calc.paygCost}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">
                {isZh
                  ? `等效消耗约 ${calc.rawCreditsNeeded} 额度（$10 起充）；相比 $${monthlyApiSpend} 原生 API 省下约 $${Math.max(0, monthlyApiSpend - Number(calc.paygCost)).toFixed(0)}。`
                  : `Uses ~${calc.rawCreditsNeeded} credits ($10 min pack), saving vs $${monthlyApiSpend} direct API rates.`}
              </p>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                enablePlus && calc.plusSavesMoney
                  ? 'border-[#2F6A44]/40 bg-[#2F6A44]/10 dark:border-[#7FC29A]/40 dark:bg-[#7FC29A]/10'
                  : 'border-fd-border bg-fd-muted/40'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-fd-muted-foreground">
                <span>{isZh ? '方案 C · 个人 Plus' : 'Route C · Personal Plus'}</span>
                <Coins className="size-3.5 text-[#B47812] dark:text-[#F2C661]" />
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-fd-foreground">
                ${calc.plusTotalCost}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">
                {isZh
                  ? `含 10 额度 + 买包多送 50%（补购 $${calc.extraPackCost}）。净多花 $9，当月增购达 $${calc.breakEvenPackSpend} 即反超回本，另赠 10 台组网 + 35 平台 Live Data。`
                  : `Includes 10 credits + 50% bonus on top-ups ($${calc.extraPackCost} extra). Net $9 fee breaks even at $${calc.breakEvenPackSpend} top-up, plus 10-machine Space Network & Live Data.`}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#C2413B]/30 bg-[#C2413B]/8 px-3.5 py-3 dark:border-[#FF9991]/30 dark:bg-[#FF9991]/10">
            <div className="flex items-start gap-2 text-xs leading-relaxed text-fd-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#C2413B] dark:text-[#FF9991]" />
              <div>
                <strong>
                  {isZh
                    ? '重要红线：三类计费来源互不自动回落！'
                    : 'Hard Rule: Billing sources NEVER auto-fallback across each other!'}
                </strong>{' '}
                {isZh
                  ? '自有订阅触限只会等待或在同一订阅池内换号，不会自动切去扣你的 BYO API Key 或 Mira Credits；需按会话手动切换 route（own / platform）。（注：v0.1.1 起「单个智能体用量耗尽时自动切换至其他智能体继续当前任务」属于智能体层任务接力续跑，而非三大计费来源之间的静默回落扣款。）'
                  : 'Rate-limited own subscriptions wait or rotate within your own pool—they will not silently drain BYO API Keys or Mira Credits. Switch route explicitly per session. (Note: v0.1.1 auto-switching to another agent when one agent’s usage runs out is agent-level task continuity, not silent cross-source billing fallback.)'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-fd-border bg-[#161616] px-3.5 py-2.5 font-mono text-xs text-[#ECEBE7]">
            <span className="inline-flex items-center gap-2">
              <Terminal className="size-3.5 text-[#7499F2]" />
              mirasim ui-cli traffic --days 7 --group-by agent
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#B4B3AE]">
              <Layers className="size-3" />
              {isZh ? '5 维单次调用账本导出' : '5-dimension call ledger'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
