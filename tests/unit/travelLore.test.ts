import { describe, expect, it } from 'vitest';
import {
  assignTimeSlots,
  buildForecast,
  buildSurvivalKit,
  formatQuestExport,
  rollDailyEvent,
  timeSlotLabel,
} from '../../src/utils/travelLore';

describe('travelLore', () => {
  it('builds survival kit for known destinations', () => {
    const japan = buildSurvivalKit('Tokyo, Japan');
    expect(japan.emergencyNumber).toMatch(/110|119/);
    expect(japan.phrases.length).toBeGreaterThan(2);
    expect(japan.localCurrency).toMatch(/JPY|Yen/i);
  });

  it('builds fallback survival kit for unknown places', () => {
    const kit = buildSurvivalKit('Atlantis');
    expect(kit.emergencyNumber).toBeTruthy();
    expect(kit.phrases.length).toBeGreaterThan(0);
  });

  it('builds multi-day forecast', () => {
    const f = buildForecast(3, 'rainy');
    expect(f).toHaveLength(3);
    expect(f[0].day).toBe(1);
    expect(f[0].weather).toBe('rainy');
  });

  it('assigns time slots to tasks', () => {
    const tasks = assignTimeSlots([
      { type: 'boss', text: 'A' },
      { type: 'tavern', text: 'B' },
      { type: 'side', text: 'C' },
    ]);
    expect(tasks[0].timeOfDay).toBe('afternoon');
    expect(tasks.every((t) => t.estimatedMinutes > 0)).toBe(true);
  });

  it('rolls daily events', () => {
    const e = rollDailyEvent();
    expect(e.id).toBeTruthy();
    expect(e.resolved).toBe(false);
    expect(['blessing', 'challenge', 'discovery']).toContain(e.type);
  });

  it('formats export scroll', () => {
    const text = formatQuestExport(
      'Sakura Kingdom',
      'Japan',
      2,
      1500,
      [
        {
          day: 1,
          title: 'Neon',
          tasks: [{ text: 'Climb tower', type: 'boss', completed: false }],
        },
      ],
      [{ name: 'Passport', packed: true }]
    );
    expect(text).toContain('JOURNEYQUEST');
    expect(text).toContain('Climb tower');
    expect(text).toContain('Passport');
  });

  it('labels time slots', () => {
    expect(timeSlotLabel('morning')).toMatch(/Morning/i);
  });
});
