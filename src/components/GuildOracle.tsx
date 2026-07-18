import React, { useRef, useState, useEffect } from 'react';
import type { DestinationQuest, Player } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { askGuildOracle, offlineOracleReply } from '../utils/aiEngine';
import { Sparkles, Send, Bot } from 'lucide-react';

interface GuildOracleProps {
  player: Player;
  quest: DestinationQuest;
}

type ChatMsg = { id: string; role: 'user' | 'oracle'; text: string };

const QUICK = [
  'What should I eat?',
  'Any scams to avoid?',
  'How do I get around?',
  'What should I pack?',
  'Teach me useful phrases',
  'Is this destination good for my budget?',
];

const ENV_KEY = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() || '';

export const GuildOracle: React.FC<GuildOracleProps> = ({ player, quest }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'oracle',
      text: `Greetings, ${player.name}. I am the Guild Oracle for ${quest.kingdomName}. Ask me about food, transit, safety, packing, culture, or budgets — and I shall cast insight.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;

    soundEffects.playDialogueBlip();
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const apiKey = localStorage.getItem('gemini_api_key') || ENV_KEY;
      let reply: string;
      if (apiKey) {
        const history = messages
          .filter((m) => m.id !== 'welcome')
          .slice(-6)
          .map((m) => ({
            role: (m.role === 'user' ? 'user' : 'model') as 'user' | 'model',
            text: m.text,
          }));
        reply = await askGuildOracle(
          apiKey,
          quest.destination,
          quest.kingdomName,
          player.name,
          q,
          history
        );
      } else {
        reply = offlineOracleReply(quest.destination, q);
      }
      soundEffects.playSelect();
      setMessages((prev) => [
        ...prev,
        { id: `o-${Date.now()}`, role: 'oracle', text: reply },
      ]);
    } catch {
      soundEffects.playError();
      const fallback = offlineOracleReply(quest.destination, q);
      setMessages((prev) => [
        ...prev,
        {
          id: `o-${Date.now()}`,
          role: 'oracle',
          text: `(Arcane interference — offline lore) ${fallback}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col gap-4 select-none min-h-[520px]">
      <div className="bg-rpg-dark border-4 border-black p-4 flex items-center gap-3 shadow-pixel-in">
        <Bot className="text-rpg-purple" size={22} />
        <div className="flex-1">
          <span className="font-retro text-[9px] text-rpg-gold block">GUILD ORACLE</span>
          <span className="font-retro text-[8px] text-rpg-textMuted uppercase">
            Live AI travel counsel · {quest.destination}
          </span>
        </div>
        <Sparkles size={14} className="text-rpg-gold animate-pulse" />
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => send(q)}
            className="px-2 py-1 border border-rpg-border bg-rpg-dark font-retro text-[7px] text-rpg-textMuted hover:border-rpg-gold hover:text-rpg-gold disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat */}
      <div className="flex-1 bg-rpg-dark border-4 border-black p-3 shadow-pixel-in overflow-y-auto max-h-[340px] flex flex-col gap-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[90%] p-2.5 border-2 font-mono text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-rpg-panelLight border-rpg-gold text-white'
                  : 'bg-rpg-panel border-rpg-border text-rpg-text'
              }`}
            >
              {m.role === 'oracle' && (
                <span className="font-retro text-[7px] text-rpg-gold block mb-1">🧙 GUILD MASTER</span>
              )}
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="font-retro text-[8px] text-rpg-textMuted animate-pulse">
            Casting insight runes...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask the Guild Master anything..."
          disabled={loading}
          className="flex-1 bg-rpg-dark border-4 border-rpg-border p-2.5 font-mono text-xs text-rpg-text focus:outline-none focus:border-rpg-gold disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="pixel-btn pixel-btn-green px-3 disabled:opacity-50"
        >
          <Send size={12} />
        </button>
      </form>
    </div>
  );
};
