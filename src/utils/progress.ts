import type { DestinationQuest, PackingItem, QuestTask } from '../types';

export interface ProgressStats {
  total: number;
  done: number;
  pct: number;
}

export function computeTaskProgress(quest: DestinationQuest | null): ProgressStats {
  if (!quest?.itinerary?.length) return { total: 0, done: 0, pct: 0 };
  const tasks: QuestTask[] = quest.itinerary.flatMap((d) => d.tasks || []);
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  return { total, done, pct };
}

export function computePackProgress(
  packingList: PackingItem[] | undefined | null
): ProgressStats {
  if (!packingList?.length) return { total: 0, done: 0, pct: 0 };
  const total = packingList.length;
  const done = packingList.filter((i) => i.packed).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  return { total, done, pct };
}

export function computeSpendProgress(
  budget: number,
  expenses: { amount: number }[] | undefined | null
): { spent: number; pct: number; remaining: number } {
  const safeBudget = budget > 0 ? budget : 0;
  const spent = (expenses || []).reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const pct = safeBudget ? Math.min(100, Math.round((spent / safeBudget) * 100)) : 0;
  return { spent, pct, remaining: safeBudget - spent };
}

export function isCampaignComplete(quest: DestinationQuest | null): boolean {
  if (!quest?.itinerary?.length) return false;
  return quest.itinerary.every((d) => (d.tasks || []).every((t) => t.completed));
}

/** XP helpers used by QuestLog */
export const XP_PER_LEVEL = 300;

export function xpProgressInLevel(xp: number, level: number): number {
  const threshold = level * XP_PER_LEVEL;
  const prev = (level - 1) * XP_PER_LEVEL;
  const span = threshold - prev || XP_PER_LEVEL;
  const into = Math.max(0, xp - prev);
  return Math.min(100, Math.round((into / span) * 100));
}
