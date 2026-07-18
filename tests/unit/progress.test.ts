import { describe, expect, it } from 'vitest';
import {
  computePackProgress,
  computeSpendProgress,
  computeTaskProgress,
  isCampaignComplete,
  xpProgressInLevel,
  XP_PER_LEVEL,
} from '../../src/utils/progress';
import type { DestinationQuest } from '../../src/types';

const sampleQuest = (completed: boolean[]): DestinationQuest => ({
  destination: 'Japan',
  kingdomName: 'Sakura Kingdom',
  emoji: '🌸',
  duration: 1,
  budget: 1000,
  travelStyle: 'adventure',
  weather: 'sunny',
  itinerary: [
    {
      day: 1,
      title: 'Day 1',
      tasks: completed.map((c, i) => ({
        id: `t${i}`,
        text: `Task ${i}`,
        completed: c,
        xpReward: 100,
        type: 'side' as const,
      })),
    },
  ],
  packingList: [
    {
      id: 'p1',
      name: 'Passport',
      icon: '✈️',
      category: 'documents',
      packed: true,
      importance: 'critical',
      lore: 'Need',
    },
    {
      id: 'p2',
      name: 'Shoes',
      icon: '👟',
      category: 'clothing',
      packed: false,
      importance: 'optional',
      lore: 'Walk',
    },
  ],
  npcGuides: [],
  expenses: [{ id: 'e1', label: 'Ramen', amount: 25, category: 'tavern', day: 1, createdAt: '' }],
});

describe('progress helpers', () => {
  it('computes task progress', () => {
    const q = sampleQuest([true, false, true]);
    expect(computeTaskProgress(q)).toEqual({ total: 3, done: 2, pct: 67 });
    expect(computeTaskProgress(null)).toEqual({ total: 0, done: 0, pct: 0 });
  });

  it('computes packing progress', () => {
    const q = sampleQuest([]);
    expect(computePackProgress(q.packingList)).toEqual({ total: 2, done: 1, pct: 50 });
  });

  it('computes spend progress', () => {
    const q = sampleQuest([]);
    const s = computeSpendProgress(q.budget, q.expenses);
    expect(s.spent).toBe(25);
    expect(s.remaining).toBe(975);
    expect(s.pct).toBe(3);
  });

  it('detects campaign complete', () => {
    expect(isCampaignComplete(sampleQuest([true, true]))).toBe(true);
    expect(isCampaignComplete(sampleQuest([true, false]))).toBe(false);
  });

  it('computes XP bar percentage', () => {
    expect(XP_PER_LEVEL).toBe(300);
    expect(xpProgressInLevel(150, 1)).toBe(50);
    expect(xpProgressInLevel(300, 1)).toBe(100);
  });
});
