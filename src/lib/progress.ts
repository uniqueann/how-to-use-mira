'use client';

import { useCallback, useSyncExternalStore } from 'react';

export const PROGRESS_STORAGE_KEY = 'how-to-use-mira-progress';
export const PROGRESS_EVENT = 'mira-progress-change';

export type DocStage =
  | 'beginner'
  | 'daily'
  | 'advanced'
  | 'playbook'
  | 'reference';

export interface DocCatalogItem {
  id: string;
  slug: string;
  zhTitle: string;
  enTitle: string;
  stage: DocStage;
}

export const DOC_CATALOG: readonly DocCatalogItem[] = [
  {
    id: 'index',
    slug: '/docs',
    zhTitle: '认识 Mira、AFV 隐私与 11 种 Agent',
    enTitle: 'Meet Mira, AFV Privacy & 11 Native Agents',
    stage: 'beginner',
  },
  {
    id: 'install-and-migrate',
    slug: '/docs/getting-started/install-and-migrate',
    zhTitle: '全端安装与 Orca / Conductor / CC Switch 迁移',
    enTitle: 'Install Everywhere & Migrate from Orca / Conductor',
    stage: 'beginner',
  },
  {
    id: 'accounts-and-billing',
    slug: '/docs/getting-started/accounts-and-billing',
    zhTitle: '多账号轮换、BYO Key 与 Mira Credits 控本',
    enTitle: 'Account Rotation, BYO Keys & Mira Credits',
    stage: 'beginner',
  },
  {
    id: 'sessions-and-worktrees',
    slug: '/docs/core/sessions-and-worktrees',
    zhTitle: '11 Agent 并发、引导分叉与 Git Worktree',
    enTitle: 'Parallel Sessions, Steer/Fork & Git Worktrees',
    stage: 'daily',
  },
  {
    id: 'views-workspace-and-island',
    slug: '/docs/core/views-workspace-and-island',
    zhTitle: '7 大视图、工作区 Git 图谱与灵动岛',
    enTitle: '7 Views, Workspace Git Graph & Turn Island',
    stage: 'daily',
  },
  {
    id: 'goals-and-automations',
    slug: '/docs/core/goals-and-automations',
    zhTitle: '/goal 目标编排与 Cron 定时自动化',
    enTitle: '/goal Orchestration & Cron Automations',
    stage: 'daily',
  },
  {
    id: 'spaces-and-sandboxes',
    slug: '/docs/core/spaces-and-sandboxes',
    zhTitle: '三种空间选型与 Seatbelt / bubblewrap 沙盒',
    enTitle: 'Spaces Tiering & Seatbelt / bubblewrap Sandboxes',
    stage: 'daily',
  },
  {
    id: 'mira-bot-and-assistants',
    slug: '/docs/advanced/mira-bot-and-assistants',
    zhTitle: 'Mira Bot 协调器、助手团与事项下钻',
    enTitle: 'Mira Bot Triage, Assistants & Session Handoff',
    stage: 'advanced',
  },
  {
    id: 'skills-mcp-and-live-data',
    slug: '/docs/advanced/skills-mcp-and-live-data',
    zhTitle: 'Skills、自定义 MCP 与 35 平台 Live Data',
    enTitle: 'Skills, Custom MCP & 35-Platform Live Data',
    stage: 'advanced',
  },
  {
    id: 'computer-use-and-apps',
    slug: '/docs/advanced/computer-use-and-apps',
    zhTitle: 'Computer Use 浏览器隔离、空间应用与公开变现',
    enTitle: 'Computer Use, Space Apps & Public Publishing',
    stage: 'advanced',
  },
  {
    id: 'cli-uicli-and-mobile',
    slug: '/docs/advanced/cli-uicli-and-mobile',
    zhTitle: 'mirasim CLI、ui-cli 脚本化与手机端闭环',
    enTitle: 'mirasim CLI, ui-cli Scripting & Mobile Loop',
    stage: 'advanced',
  },
  {
    id: 'real-world-playbooks',
    slug: '/docs/recipes/real-world-playbooks',
    zhTitle: '五大真实代码仓实战剧本（Playbooks）',
    enTitle: '5 Real-World Engineering Playbooks',
    stage: 'playbook',
  },
  {
    id: 'whats-new',
    slug: '/docs/reference/whats-new',
    zhTitle: '人话版更新雷达 (v0.0.859 → v0.0.894)',
    enTitle: "What's New Radar (v0.0.859 → v0.0.894)",
    stage: 'reference',
  },
  {
    id: 'cheatsheet-and-faq',
    slug: '/docs/reference/cheatsheet-and-faq',
    zhTitle: '全量 CLI / 快捷键速查与避坑 FAQ',
    enTitle: 'CLI & Shortcut Cheat Sheet + FAQ',
    stage: 'reference',
  },
] as const;

export const VALID_DOC_IDS = new Set(DOC_CATALOG.map((doc) => doc.id));

export const DEFAULT_DOC_TOTALS: Record<string, number> = {
  index: 4,
  'install-and-migrate': 4,
  'accounts-and-billing': 4,
  'sessions-and-worktrees': 4,
  'views-workspace-and-island': 4,
  'goals-and-automations': 4,
  'spaces-and-sandboxes': 4,
  'mira-bot-and-assistants': 4,
  'skills-mcp-and-live-data': 4,
  'computer-use-and-apps': 4,
  'cli-uicli-and-mobile': 4,
  'real-world-playbooks': 5,
  'whats-new': 4,
  'cheatsheet-and-faq': 4,
};

export interface LearningProgressState {
  checked: Record<string, string[]>;
  completedIds: string[];
  totals: Record<string, number>;
}

const EMPTY_PROGRESS: LearningProgressState = {
  checked: {},
  completedIds: [],
  totals: {},
};

let cachedRaw: string | null | undefined;
let cachedSnapshot: LearningProgressState = EMPTY_PROGRESS;

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

function parseProgressRaw(raw: string | null): LearningProgressState {
  if (!raw) return EMPTY_PROGRESS;

  try {
    const parsed = JSON.parse(raw) as Partial<LearningProgressState> | null;
    if (!parsed || typeof parsed !== 'object') {
      return EMPTY_PROGRESS;
    }

    const checked: Record<string, string[]> = {};
    if (parsed.checked && typeof parsed.checked === 'object') {
      for (const [docId, items] of Object.entries(parsed.checked)) {
        const cleanItems = normalizeStringArray(items);
        if (cleanItems.length > 0) {
          checked[docId] = cleanItems;
        }
      }
    }

    const totals: Record<string, number> = {};
    if (parsed.totals && typeof parsed.totals === 'object') {
      for (const [docId, count] of Object.entries(parsed.totals)) {
        if (typeof count === 'number' && Number.isFinite(count) && count > 0) {
          totals[docId] = Math.floor(count);
        }
      }
    }

    let completedIds: string[];
    if (Array.isArray(parsed.completedIds)) {
      completedIds = normalizeStringArray(parsed.completedIds).filter((id) =>
        VALID_DOC_IDS.has(id),
      );
    } else {
      completedIds = DOC_CATALOG.filter((doc) => {
        const total = totals[doc.id] ?? DEFAULT_DOC_TOTALS[doc.id] ?? 0;
        const count = checked[doc.id]?.length ?? 0;
        return total > 0 && count >= total;
      }).map((doc) => doc.id);
    }

    return {
      checked,
      completedIds,
      totals,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function writeProgress(state: LearningProgressState): LearningProgressState {
  if (typeof window === 'undefined') return state;

  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedSnapshot = state;
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
  } catch {
    // Ignore storage quota or privacy mode restrictions cleanly.
  }

  return state;
}

function getClientSnapshot(): LearningProgressState {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;

  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedRaw = raw;
    cachedSnapshot = parseProgressRaw(raw);
    return cachedSnapshot;
  } catch {
    return EMPTY_PROGRESS;
  }
}

function getServerSnapshot(): LearningProgressState {
  return EMPTY_PROGRESS;
}

function subscribeProgress(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleCustom = () => {
    listener();
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PROGRESS_STORAGE_KEY) {
      listener();
    }
  };

  window.addEventListener(PROGRESS_EVENT, handleCustom);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(PROGRESS_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

/**
 * SSR-safe read of persisted learning progress state.
 */
export function readProgress(): LearningProgressState {
  return getClientSnapshot();
}

/**
 * Look up a guide entry in DOC_CATALOG by ID.
 */
export function getDocById(docId: string): DocCatalogItem | undefined {
  return DOC_CATALOG.find((doc) => doc.id === docId);
}

/**
 * Return the next guide after `docId` in learning order, or null if last/unknown.
 */
export function getNextDoc(docId: string): DocCatalogItem | null {
  const index = DOC_CATALOG.findIndex((doc) => doc.id === docId);
  if (index < 0 || index >= DOC_CATALOG.length - 1) {
    return null;
  }
  return DOC_CATALOG[index + 1];
}

function countValidChecked(
  items: string[] | undefined,
  totalItems: number,
): number {
  if (!items || items.length === 0 || totalItems <= 0) return 0;

  let allNumeric = true;
  let validNumericCount = 0;

  for (const id of items) {
    const num = Number(id);
    if (Number.isInteger(num) && String(num) === id) {
      if (num >= 0 && num < totalItems) {
        validNumericCount += 1;
      }
    } else {
      allNumeric = false;
      break;
    }
  }

  return allNumeric ? validNumericCount : Math.min(items.length, totalItems);
}

/**
 * Determine whether a guide has been completed.
 */
export function isDocComplete(
  docId: string,
  totalItems?: number,
  state?: LearningProgressState,
): boolean {
  const current = state ?? readProgress();
  if (typeof totalItems === 'number') {
    if (totalItems <= 0) return false;
    return countValidChecked(current.checked[docId], totalItems) >= totalItems;
  }

  if (current.completedIds.includes(docId)) {
    return true;
  }

  const knownTotal = current.totals[docId] ?? DEFAULT_DOC_TOTALS[docId] ?? 0;
  if (knownTotal <= 0) return false;
  return countValidChecked(current.checked[docId], knownTotal) >= knownTotal;
}

/**
 * Return ordered IDs of completed guides in DOC_CATALOG.
 */
export function getCompletedIds(state?: LearningProgressState): string[] {
  const current = state ?? readProgress();
  return DOC_CATALOG.filter((doc) =>
    isDocComplete(doc.id, undefined, current),
  ).map((doc) => doc.id);
}

/**
 * Return the count of mastered guides (0..DOC_CATALOG.length).
 */
export function getCompletedCount(state?: LearningProgressState): number {
  return getCompletedIds(state).length;
}

/**
 * Return the first incomplete guide in learning order, or null if all are mastered.
 */
export function getNextIncompleteDoc(
  state?: LearningProgressState,
): DocCatalogItem | null {
  const current = state ?? readProgress();
  const completed = new Set(getCompletedIds(current));
  return DOC_CATALOG.find((doc) => !completed.has(doc.id)) ?? null;
}

/**
 * Register the actual checklist item count when an InteractiveChecklist mounts.
 */
export function registerDocItemTotal(
  docId: string,
  totalItems: number,
): LearningProgressState {
  const current = readProgress();
  if (totalItems <= 0) return current;

  const prevTotal = current.totals[docId];
  const checkedCount = countValidChecked(current.checked[docId], totalItems);
  const wasCompleted = current.completedIds.includes(docId);

  let nextCompletedIds = current.completedIds;
  if (checkedCount >= totalItems && !wasCompleted && VALID_DOC_IDS.has(docId)) {
    nextCompletedIds = [...current.completedIds, docId];
  } else if (checkedCount > 0 && checkedCount < totalItems && wasCompleted) {
    nextCompletedIds = current.completedIds.filter((id) => id !== docId);
  }

  if (prevTotal === totalItems && nextCompletedIds === current.completedIds) {
    return current;
  }

  return writeProgress({
    checked: current.checked,
    totals: {
      ...current.totals,
      [docId]: totalItems,
    },
    completedIds: nextCompletedIds,
  });
}

/**
 * Toggle a checklist item for a guide and sync completion state.
 */
export function toggleChecklistItem(
  docId: string,
  itemId: string,
  totalItems?: number,
): LearningProgressState {
  const current = readProgress();
  const existing = current.checked[docId] ?? [];
  const exists = existing.includes(itemId);
  const nextItems = exists
    ? existing.filter((id) => id !== itemId)
    : [...existing, itemId];

  const nextChecked = { ...current.checked };
  if (nextItems.length > 0) {
    nextChecked[docId] = nextItems;
  } else {
    delete nextChecked[docId];
  }

  const nextTotals =
    typeof totalItems === 'number' && totalItems > 0
      ? { ...current.totals, [docId]: Math.floor(totalItems) }
      : current.totals;

  const targetTotal = nextTotals[docId] ?? DEFAULT_DOC_TOTALS[docId] ?? 0;

  let nextCompletedIds = current.completedIds.filter((id) => id !== docId);
  if (
    targetTotal > 0 &&
    countValidChecked(nextItems, targetTotal) >= targetTotal &&
    VALID_DOC_IDS.has(docId)
  ) {
    nextCompletedIds = [...nextCompletedIds, docId];
  }

  return writeProgress({
    checked: nextChecked,
    completedIds: nextCompletedIds,
    totals: nextTotals,
  });
}

/**
 * Explicitly mark a guide complete or incomplete.
 */
export function setDocCompleted(
  docId: string,
  completed: boolean,
): LearningProgressState {
  const current = readProgress();
  if (!VALID_DOC_IDS.has(docId)) return current;

  const hasId = current.completedIds.includes(docId);
  const hasChecked = Boolean(current.checked[docId]?.length);
  if (completed === hasId && (completed || !hasChecked)) {
    return current;
  }

  const nextCompletedIds = completed
    ? hasId
      ? current.completedIds
      : [...current.completedIds, docId]
    : current.completedIds.filter((id) => id !== docId);

  let nextChecked = current.checked;
  if (!completed && hasChecked) {
    nextChecked = { ...current.checked };
    delete nextChecked[docId];
  }

  return writeProgress({
    ...current,
    checked: nextChecked,
    completedIds: nextCompletedIds,
  });
}

/**
 * Clear all persisted learning progress.
 */
export function resetProgress(): LearningProgressState {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;

  try {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    cachedRaw = null;
    cachedSnapshot = EMPTY_PROGRESS;
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
  } catch {
    // Ignore storage errors cleanly.
  }

  return EMPTY_PROGRESS;
}

/**
 * React hook subscribed to localStorage + custom window sync events.
 */
export function useLearningProgress() {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getClientSnapshot,
    getServerSnapshot,
  );

  const completedIds = getCompletedIds(progress);
  const completedCount = completedIds.length;
  const totalDocs = DOC_CATALOG.length;
  const nextDoc = getNextIncompleteDoc(progress);

  const toggleItem = useCallback(
    (docId: string, itemId: string, totalItems?: number) => {
      toggleChecklistItem(docId, itemId, totalItems);
    },
    [],
  );

  const registerTotal = useCallback((docId: string, totalItems: number) => {
    registerDocItemTotal(docId, totalItems);
  }, []);

  const setCompleted = useCallback((docId: string, completed: boolean) => {
    setDocCompleted(docId, completed);
  }, []);

  const reset = useCallback(() => {
    resetProgress();
  }, []);

  const checkDocComplete = useCallback(
    (docId: string, totalItems?: number) =>
      isDocComplete(docId, totalItems, progress),
    [progress],
  );

  return {
    progress,
    checked: progress.checked,
    completedIds,
    completedCount,
    totalDocs,
    nextDoc,
    isDocComplete: checkDocComplete,
    toggleItem,
    registerTotal,
    setCompleted,
    reset,
  };
}
