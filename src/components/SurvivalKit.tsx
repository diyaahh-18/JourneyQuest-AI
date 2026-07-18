import React, { useState } from 'react';
import type { DestinationQuest, Player, RandomEvent } from '../types';
import { soundEffects } from '../utils/soundEffects';
import {
  ShieldAlert,
  Phone,
  Cloud,
  Languages,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';

interface SurvivalKitProps {
  player: Player;
  quest: DestinationQuest;
  onUpdatePlayer: (player: Player) => void;
  onUpdateQuest: (quest: DestinationQuest) => void;
  onToast?: (t: { kind?: 'success' | 'info' | 'achievement' | 'warn'; title: string; body?: string }) => void;
}

export const SurvivalKitPanel: React.FC<SurvivalKitProps> = ({
  player,
  quest,
  onUpdatePlayer,
  onUpdateQuest,
  onToast,
}) => {
  const survival = quest.survival;
  const forecast = quest.forecast || [];
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tab, setTab] = useState<'safety' | 'phrases' | 'weather' | 'event'>('safety');

  if (!survival) {
    return (
      <div className="bg-rpg-panel border-4 border-rpg-border p-6 font-retro text-[9px] text-rpg-textMuted">
        Survival scroll not found for this realm.
      </div>
    );
  }

  const copyPhrase = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      soundEffects.playSelect();
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      soundEffects.playError();
    }
  };

  const resolveEvent = (event: RandomEvent) => {
    if (event.resolved) return;
    soundEffects.playLevelUp();
    const nextGold = Math.max(0, player.gold + event.goldDelta);
    const nextXp = Math.max(0, player.xp + event.xpDelta);
    onUpdatePlayer({ ...player, gold: nextGold, xp: nextXp });
    onUpdateQuest({
      ...quest,
      dailyEvent: { ...event, resolved: true },
    });
    onToast?.({
      kind: event.type === 'challenge' ? 'warn' : 'achievement',
      title: event.title,
      body: `${event.goldDelta >= 0 ? '+' : ''}${event.goldDelta} GP · +${event.xpDelta} XP`,
    });
  };

  const event = quest.dailyEvent;

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col gap-5 select-none">
      <div className="bg-rpg-dark border-4 border-black p-4 flex items-center gap-3 shadow-pixel-in">
        <ShieldAlert className="text-rpg-red" size={22} />
        <div>
          <span className="font-retro text-[9px] text-rpg-gold block">SURVIVAL SCROLL</span>
          <span className="font-retro text-[8px] text-rpg-textMuted uppercase">
            Safety · Phrases · Weather · Daily events
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['safety', 'Safety'],
            ['phrases', 'Phrases'],
            ['weather', 'Weather'],
            ['event', 'Daily Event'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              soundEffects.playSelect();
              setTab(id);
            }}
            className={`px-3 py-2 font-retro text-[8px] border-2 ${
              tab === id
                ? 'border-rpg-gold bg-rpg-panelLight text-rpg-gold'
                : 'border-rpg-border bg-rpg-dark text-rpg-textMuted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'safety' && (
        <div className="flex flex-col gap-3">
          <div className="bg-rpg-dark border-2 border-rpg-red/50 p-3 flex gap-3">
            <Phone size={16} className="text-rpg-red shrink-0 mt-0.5" />
            <div>
              <span className="font-retro text-[8px] text-rpg-red block">EMERGENCY LINE</span>
              <span className="font-mono text-sm text-white">{survival.emergencyNumber}</span>
            </div>
          </div>
          <div className="bg-rpg-dark border-2 border-rpg-border p-3">
            <span className="font-retro text-[8px] text-rpg-gold block mb-1">EMBASSY / DOCS</span>
            <p className="font-mono text-xs text-rpg-text leading-relaxed">{survival.embassyTip}</p>
          </div>
          <div className="bg-rpg-dark border-2 border-rpg-border p-3">
            <span className="font-retro text-[8px] text-rpg-gold block mb-1">FOOD & WATER</span>
            <p className="font-mono text-xs text-rpg-text leading-relaxed">{survival.waterFoodTip}</p>
          </div>
          <div className="bg-rpg-dark border-2 border-rpg-border p-3">
            <span className="font-retro text-[8px] text-rpg-gold block mb-2 flex items-center gap-1">
              <AlertTriangle size={10} /> SCAMS TO AVOID
            </span>
            <ul className="flex flex-col gap-1.5">
              {survival.scamsToAvoid.map((s) => (
                <li key={s} className="font-mono text-xs text-rpg-text flex gap-2">
                  <span className="text-rpg-red">▸</span> {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-rpg-dark border-2 border-rpg-border p-3">
            <span className="font-retro text-[8px] text-rpg-gold block mb-1">CURRENCY</span>
            <p className="font-mono text-xs text-rpg-text">
              <strong className="text-rpg-gold">{survival.localCurrency}</strong> — {survival.currencyRateNote}
            </p>
          </div>
        </div>
      )}

      {tab === 'phrases' && (
        <div className="flex flex-col gap-2">
          <span className="font-retro text-[8px] text-rpg-textMuted flex items-center gap-1">
            <Languages size={10} /> TAP TO COPY LOCAL PHRASE
          </span>
          {survival.phrases.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => copyPhrase(p.id, p.local)}
              className="text-left bg-rpg-dark border-2 border-rpg-border hover:border-rpg-gold p-3 flex items-start gap-3"
            >
              <div className="flex-1">
                <div className="font-mono text-sm text-rpg-gold">{p.local}</div>
                <div className="font-mono text-xs text-rpg-text mt-0.5">{p.english}</div>
                {p.pronunciation && (
                  <div className="font-retro text-[7px] text-rpg-blue mt-1">/{p.pronunciation}/</div>
                )}
                <div className="font-retro text-[7px] text-rpg-textMuted mt-1 uppercase">{p.situation}</div>
              </div>
              {copiedId === p.id ? (
                <Check size={14} className="text-rpg-green shrink-0" />
              ) : (
                <Copy size={14} className="text-rpg-textMuted shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}

      {tab === 'weather' && (
        <div className="flex flex-col gap-3">
          <div className="bg-rpg-dark border-2 border-rpg-blue/40 p-3 flex gap-2">
            <Cloud size={14} className="text-rpg-blue shrink-0" />
            <p className="font-mono text-xs text-rpg-text">{survival.weatherAlert}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {forecast.map((f) => (
              <div key={f.day} className="bg-rpg-dark border-2 border-rpg-border p-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-retro text-[8px] text-rpg-gold">DAY {f.day}</span>
                  <span className="font-retro text-[8px] text-white uppercase">{f.weather}</span>
                </div>
                <div className="font-mono text-xs text-rpg-textMuted">
                  {f.lowC}°–{f.highC}°C
                </div>
                <p className="font-mono text-[11px] text-rpg-text mt-1 leading-snug">{f.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'event' && (
        <div className="flex flex-col gap-3">
          {event ? (
            <div
              className={`bg-rpg-dark border-4 p-4 ${
                event.type === 'blessing'
                  ? 'border-rpg-green'
                  : event.type === 'challenge'
                    ? 'border-rpg-red'
                    : 'border-rpg-gold'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={14} className="text-rpg-gold" />
                <span className="font-retro text-[9px] text-rpg-gold uppercase">{event.title}</span>
                <span className="font-retro text-[7px] text-rpg-textMuted ml-auto uppercase">
                  {event.type}
                </span>
              </div>
              <p className="font-mono text-xs text-rpg-text leading-relaxed mb-3">{event.description}</p>
              <div className="font-retro text-[8px] text-rpg-textMuted mb-3">
                Reward: {event.goldDelta >= 0 ? '+' : ''}
                {event.goldDelta} GP · +{event.xpDelta} XP
              </div>
              {event.resolved ? (
                <div className="font-retro text-[8px] text-rpg-green">✓ EVENT RESOLVED</div>
              ) : (
                <button
                  type="button"
                  onClick={() => resolveEvent(event)}
                  className="pixel-btn pixel-btn-green"
                >
                  CLAIM / RESOLVE
                </button>
              )}
            </div>
          ) : (
            <div className="font-retro text-[8px] text-rpg-textMuted p-6 border border-dashed border-rpg-border text-center">
              No random event active. Generate a new quest to roll the dice.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
