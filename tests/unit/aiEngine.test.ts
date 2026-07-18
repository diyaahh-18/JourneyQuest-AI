import { describe, expect, it } from 'vitest';
import {
  enrichQuest,
  generateProceduralQuest,
  offlineOracleReply,
  sanitizeQuestFromAi,
} from '../../src/utils/aiEngine';
import type { DestinationQuest } from '../../src/types';

describe('aiEngine.generateProceduralQuest', () => {
  it('generates a Japan quest with required fields', () => {
    const q = generateProceduralQuest('japan', 2000, 3, 'adventure');
    expect(q.kingdomName).toMatch(/Sakura|Japan/i);
    expect(q.itinerary).toHaveLength(3);
    expect(q.packingList.length).toBeGreaterThan(0);
    expect(q.npcGuides.length).toBeGreaterThan(0);
    expect(q.survival).toBeDefined();
    expect(q.forecast).toHaveLength(3);
    expect(q.expenses).toEqual([]);
    expect(q.itinerary[0].tasks[0].timeOfDay).toBeTruthy();
  });

  it('clamps extreme days and still works for custom destinations', () => {
    const q = generateProceduralQuest('Reykjavik', 999999, 99, 'luxury');
    expect(q.duration).toBeLessThanOrEqual(14);
    expect(q.budget).toBeLessThanOrEqual(100000);
    expect(q.destination).toBeTruthy();
  });

  it('sanitizes malicious destination labels', () => {
    const q = generateProceduralQuest('<script>x</script>Paris', 1000, 2, 'solo');
    expect(q.destination).not.toMatch(/script/i);
  });
});

describe('aiEngine.enrichQuest', () => {
  it('fills missing survival and forecast', () => {
    const bare = {
      destination: 'Goa',
      kingdomName: 'Beach',
      emoji: '🏖️',
      duration: 2,
      budget: 800,
      travelStyle: 'budget',
      weather: 'sunny' as const,
      itinerary: [
        {
          day: 1,
          title: 'Day 1',
          tasks: [
            {
              id: 't1',
              text: 'Beach',
              completed: false,
              xpReward: 50,
              type: 'side' as const,
            },
          ],
        },
      ],
      packingList: [],
      npcGuides: [],
    };
    const e = enrichQuest(bare);
    expect(e.survival?.phrases.length).toBeGreaterThan(0);
    expect(e.forecast?.length).toBe(2);
    expect(e.expenses).toEqual([]);
  });
});

describe('aiEngine.sanitizeQuestFromAi', () => {
  it('sanitizes untrusted AI payload', () => {
    const dirty = {
      destination: '<hack>',
      kingdomName: 'Evil<script>',
      emoji: '🐉',
      duration: 999,
      budget: -50,
      travelStyle: 'adventure',
      weather: 'lava' as unknown as DestinationQuest['weather'],
      itinerary: [
        {
          day: 1,
          title: 'Day',
          tasks: [
            {
              id: '1',
              text: '<img onerror=x>',
              completed: false,
              xpReward: 9999,
              type: 'weird' as unknown as 'side',
            },
          ],
        },
      ],
      packingList: [],
      npcGuides: [],
    } as DestinationQuest;

    const clean = sanitizeQuestFromAi(dirty, {
      destination: 'Safe',
      duration: 3,
      budget: 1000,
      travelStyle: 'adventure',
    });

    expect(clean.destination).not.toContain('<');
    expect(clean.duration).toBeLessThanOrEqual(14);
    expect(clean.budget).toBeGreaterThanOrEqual(100);
    expect(clean.weather).toBe('sunny');
    expect(clean.itinerary[0].tasks[0].type).toBe('side');
    expect(clean.itinerary[0].tasks[0].xpReward).toBeLessThanOrEqual(500);
  });
});

describe('aiEngine.offlineOracleReply', () => {
  it('answers food and safety intents', () => {
    expect(offlineOracleReply('Japan', 'what should I eat?')).toMatch(/food|tavern|Hungry|water/i);
    expect(offlineOracleReply('Paris', 'is it safe from scams?')).toMatch(/Emergency|scam|sharp/i);
  });
});
