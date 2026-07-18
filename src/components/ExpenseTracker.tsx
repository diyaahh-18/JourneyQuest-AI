import React, { useMemo, useState } from 'react';
import type { DestinationQuest, ExpenseCategory, ExpenseEntry, Player } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { Receipt, Plus, Trash2, PieChart } from 'lucide-react';

interface ExpenseTrackerProps {
  player: Player;
  quest: DestinationQuest;
  onUpdateQuest: (quest: DestinationQuest) => void;
  onUpdatePlayer: (player: Player) => void;
}

const CATEGORIES: { id: ExpenseCategory; label: string; emoji: string }[] = [
  { id: 'inn', label: 'Inns', emoji: '🏨' },
  { id: 'tavern', label: 'Taverns', emoji: '🍜' },
  { id: 'portal', label: 'Portals', emoji: '🚇' },
  { id: 'merchant', label: 'Merchant', emoji: '🛍️' },
  { id: 'misc', label: 'Misc', emoji: '🎲' },
];

export const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({
  quest,
  onUpdateQuest,
  player,
  onUpdatePlayer,
}) => {
  const expenses = quest.expenses ?? [];
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState(25);
  const [category, setCategory] = useState<ExpenseCategory>('tavern');
  const [day, setDay] = useState(1);

  const totalSpent = useMemo(
    () => (quest.expenses ?? []).reduce((s, e) => s + e.amount, 0),
    [quest.expenses]
  );
  const remaining = quest.budget - totalSpent;
  const pct = Math.min(100, Math.round((totalSpent / Math.max(1, quest.budget)) * 100));

  const byCategory = useMemo(() => {
    const map: Record<ExpenseCategory, number> = {
      inn: 0,
      tavern: 0,
      portal: 0,
      merchant: 0,
      misc: 0,
    };
    for (const e of quest.expenses ?? []) map[e.category] += e.amount;
    return map;
  }, [quest.expenses]);

  const addExpense = () => {
    if (!label.trim() || amount <= 0) {
      soundEffects.playError();
      return;
    }
    soundEffects.playCoin();
    const entry: ExpenseEntry = {
      id: `exp-${Date.now()}`,
      label: label.trim(),
      amount,
      category,
      day,
      localCurrency: quest.survival?.localCurrency,
      createdAt: new Date().toISOString(),
    };
    onUpdateQuest({ ...quest, expenses: [entry, ...expenses] });
    // Soft gold feedback — spending gold from player purse if they have it
    if (player.gold > 0) {
      onUpdatePlayer({
        ...player,
        gold: Math.max(0, player.gold - Math.min(amount, 15)),
      });
    }
    setLabel('');
  };

  const removeExpense = (id: string) => {
    soundEffects.playSelect();
    onUpdateQuest({
      ...quest,
      expenses: expenses.filter((e) => e.id !== id),
    });
  };

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col gap-5 select-none">
      <div className="bg-rpg-dark border-4 border-black p-4 flex items-center justify-between shadow-pixel-in gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <Receipt className="text-rpg-gold" size={22} />
          <div>
            <span className="font-retro text-[9px] text-rpg-gold block">EXPENSE LEDGER</span>
            <span className="font-retro text-[8px] text-rpg-textMuted uppercase">
              Track gold spent on the road · {quest.survival?.localCurrency || 'Local currency'}
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="font-retro text-[7px] text-rpg-textMuted block">REMAINING BUDGET</span>
          <span className={`font-retro text-sm ${remaining < 0 ? 'text-rpg-red' : 'text-rpg-green'}`}>
            🪙 {remaining} / {quest.budget}
          </span>
        </div>
      </div>

      {/* Spend bar */}
      <div>
        <div className="flex justify-between font-retro text-[7px] text-rpg-textMuted mb-1">
          <span>SPENT {totalSpent} GP ({pct}%)</span>
          <span>{remaining < 0 ? 'OVER BUDGET!' : 'ON TRACK'}</span>
        </div>
        <div className="h-4 bg-rpg-dark border-2 border-black overflow-hidden">
          <div
            className={`h-full transition-all ${remaining < 0 ? 'bg-rpg-red' : 'bg-rpg-gold'}`}
            style={{ width: `${Math.min(100, pct)}%` }}
          />
        </div>
      </div>

      {/* Category chips */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {CATEGORIES.map((c) => (
          <div key={c.id} className="bg-rpg-dark border-2 border-rpg-border p-2 text-center">
            <div className="text-lg">{c.emoji}</div>
            <div className="font-retro text-[7px] text-rpg-textMuted">{c.label}</div>
            <div className="font-retro text-[9px] text-rpg-gold">🪙 {byCategory[c.id]}</div>
          </div>
        ))}
      </div>

      {/* Add form */}
      <div className="bg-rpg-dark border-4 border-rpg-border p-4 flex flex-col gap-3">
        <span className="font-retro text-[8px] text-rpg-gold flex items-center gap-1">
          <Plus size={10} /> LOG NEW EXPENSE
        </span>
        <input
          type="text"
          placeholder="What did you buy? (e.g. Metro day pass)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-full bg-rpg-panel border-2 border-rpg-border p-2 font-mono text-xs text-rpg-text focus:outline-none focus:border-rpg-gold"
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <label className="flex flex-col gap-1">
            <span className="font-retro text-[6px] text-rpg-textMuted">AMOUNT GP</span>
            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(Math.max(1, parseInt(e.target.value) || 0))}
              className="bg-rpg-panel border-2 border-rpg-border p-2 font-retro text-[10px] text-rpg-gold"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-retro text-[6px] text-rpg-textMuted">DAY</span>
            <select
              value={day}
              onChange={(e) => setDay(parseInt(e.target.value))}
              className="bg-rpg-panel border-2 border-rpg-border p-2 font-retro text-[10px] text-rpg-text"
            >
              {Array.from({ length: quest.duration }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  Day {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="font-retro text-[6px] text-rpg-textMuted">CATEGORY</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="bg-rpg-panel border-2 border-rpg-border p-2 font-retro text-[10px] text-rpg-text"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="button" onClick={addExpense} className="pixel-btn pixel-btn-gold self-start">
          <Plus size={10} className="inline mr-1" /> ADD TO LEDGER
        </button>
      </div>

      {/* List */}
      <div className="flex flex-col gap-2 max-h-[280px] overflow-y-auto">
        <span className="font-retro text-[8px] text-rpg-textMuted flex items-center gap-1">
          <PieChart size={10} /> TRANSACTION LOG ({expenses.length})
        </span>
        {expenses.length === 0 ? (
          <div className="border border-dashed border-rpg-border p-6 text-center font-retro text-[8px] text-rpg-textMuted">
            No expenses logged yet. Track meals, tickets, and loot as you go.
          </div>
        ) : (
          expenses.map((e) => (
            <div
              key={e.id}
              className="flex items-center gap-3 bg-rpg-dark border-2 border-rpg-border p-2.5"
            >
              <span className="text-lg">
                {CATEGORIES.find((c) => c.id === e.category)?.emoji || '🎲'}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-mono text-xs text-rpg-text truncate">{e.label}</div>
                <div className="font-retro text-[7px] text-rpg-textMuted">
                  Day {e.day} · {e.category}
                </div>
              </div>
              <span className="font-retro text-[10px] text-rpg-gold shrink-0">-{e.amount}</span>
              <button
                type="button"
                onClick={() => removeExpense(e.id)}
                className="text-rpg-red hover:text-white p-1"
                title="Remove"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
