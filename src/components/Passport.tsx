import React, { useState } from 'react';
import type { Player, DestinationQuest } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { Book, ChevronLeft, ChevronRight } from 'lucide-react';

interface PassportProps {
  player: Player;
  quest: DestinationQuest;
}

export const Passport: React.FC<PassportProps> = ({ player, quest }) => {
  const [page, setPage] = useState(0); // 0 = Credentials, 1 = Stamps, 2 = Badges

  const handlePageTurn = (dir: 'next' | 'prev') => {
    soundEffects.playSelect();
    if (dir === 'next') setPage(prev => Math.min(2, prev + 1));
    else setPage(prev => Math.max(0, prev - 1));
  };

  // Stamp collection database
  const stamps = [
    { id: 'japan', name: 'Sakura Kingdom 🌸', date: '18 JUL 2026', unlocked: player.completedKingdoms.includes('japan') || quest.destination.toLowerCase().includes('japan') },
    { id: 'goa', name: 'Beach Kingdom 🏖️', date: '18 JUL 2026', unlocked: player.completedKingdoms.includes('goa') || quest.destination.toLowerCase().includes('goa') },
    { id: 'paris', name: 'Royal Kingdom 👑', date: '18 JUL 2026', unlocked: player.completedKingdoms.includes('paris') || quest.destination.toLowerCase().includes('paris') },
    { id: 'dubai', name: 'Golden Desert 🏜️', date: '18 JUL 2026', unlocked: player.completedKingdoms.includes('dubai') || quest.destination.toLowerCase().includes('dubai') }
  ];

  // Achievements database
  const achievements = [
    { id: 'budget', title: 'Gold Master 🏅', desc: 'Saved gold on allocations', icon: '🪙', unlocked: player.badges.includes('Gold Master 🧭') || player.gold > 500 },
    { id: 'food', title: 'Food Hunter 🏅', desc: 'Checked off tavern quests', icon: '🍜', unlocked: player.level >= 2 },
    { id: 'explorer', title: 'Explorer 🏅', desc: 'Completed boss objectives', icon: '🧭', unlocked: player.badges.some(b => b.includes('Explorer')) },
    { id: 'solo', title: 'Solo Hero 🏅', desc: 'Undertook a solo quest', icon: '🚶', unlocked: player.travelStyle === 'solo' },
    { id: 'family', title: 'Family Planner 🏅', desc: 'Coordinated family party', icon: '👥', unlocked: player.travelStyle === 'family' },
    { id: 'luxury', title: 'Gold Emperor 🏅', desc: 'Initiated a luxury run', icon: '💎', unlocked: player.travelStyle === 'luxury' },
  ];

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col items-center gap-5 select-none">
      
      {/* HUD title */}
      <div className="w-full bg-rpg-dark border-4 border-black p-4 flex items-center justify-between shadow-pixel-in">
        <div className="flex items-center gap-3">
          <Book className="text-rpg-gold" size={24} />
          <div>
            <span className="font-retro text-[9px] text-rpg-gold block">PIXEL PASSPORT</span>
            <span className="font-retro text-[8px] text-rpg-textMuted uppercase">DOCUMENTING YOUR ADVENTURES</span>
          </div>
        </div>
        <div className="font-retro text-[9px] text-rpg-textMuted">
          PAGE {page + 1} / 3
        </div>
      </div>

      {/* Passport Book Body */}
      <div className="w-full max-w-md bg-[#582f0e] border-4 border-[#3e1c00] p-4 shadow-pixel relative">
        {/* Inner book borders */}
        <div className="bg-[#f5ebe0] border-2 border-black p-4 min-h-[300px] text-rpg-dark flex flex-col justify-between shadow-pixel-in relative overflow-hidden">
          
          {/* Page 0: Credentials */}
          {page === 0 && (
            <div className="flex flex-col h-full justify-between gap-4">
              <div className="border-b-2 border-dashed border-gray-400 pb-2">
                <span className="font-retro text-[8px] text-gray-500 block uppercase">GUILD PASSPORT DECREE</span>
                <h3 className="font-retro text-[11px] text-black uppercase mt-1">TRAVELER REGISTRY</h3>
              </div>

              <div className="flex gap-4 items-center">
                {/* Photo space */}
                <div className="w-20 h-24 bg-gray-300 border-2 border-black flex flex-col items-center justify-center relative font-retro text-[7px] text-gray-500">
                  <span className="text-3xl">👤</span>
                  <div className="absolute bottom-1 bg-black text-[6px] text-white px-1">LV.{player.level}</div>
                </div>

                <div className="flex-1 font-mono text-[10px] flex flex-col gap-1.5 text-black">
                  <div><strong>NAME:</strong> {player.name.toUpperCase()}</div>
                  <div><strong>CLASS:</strong> {player.characterClass.toUpperCase()}</div>
                  <div><strong>PET:</strong> {player.pet.toUpperCase()}</div>
                  <div><strong>BACKPACK:</strong> {player.backpack.toUpperCase()}</div>
                  <div><strong>GOLD:</strong> 🪙 {player.gold} GP</div>
                  <div><strong>REP:</strong> {player.xp} XP</div>
                </div>
              </div>

              <div className="border-t-2 border-dashed border-gray-400 pt-2 text-center text-[7px] font-retro text-gray-500 leading-relaxed uppercase">
                📜 This document certifies travel validation by order of the Guild Master.
              </div>
            </div>
          )}

          {/* Page 1: Stamps */}
          {page === 1 && (
            <div className="flex flex-col h-full justify-between gap-4">
              <div className="border-b-2 border-dashed border-gray-400 pb-2">
                <span className="font-retro text-[8px] text-gray-500 block uppercase">GATE TRANSIT PORTALS</span>
                <h3 className="font-retro text-[11px] text-black uppercase mt-1">VISITED STAMPS</h3>
              </div>

              <div className="grid grid-cols-2 gap-3 my-2 flex-1">
                {stamps.map((s) => (
                  <div
                    key={s.id}
                    className={`aspect-[3/2] border-2 border-dashed border-gray-400 flex flex-col items-center justify-center p-2 rounded transition-all relative ${
                      s.unlocked ? 'bg-orange-100/60 border-orange-400 scale-102 rotate-[2deg]' : 'opacity-30'
                    }`}
                  >
                    {s.unlocked ? (
                      <>
                        {/* Circular ink stamp look */}
                        <div className="border-2 border-orange-500 text-orange-500 rounded-full px-2 py-1 flex flex-col items-center justify-center text-center rotate-[-10deg]">
                          <span className="font-retro text-[8px] font-bold leading-none">{s.name}</span>
                          <span className="text-[6px] font-mono mt-1 font-bold">{s.date}</span>
                        </div>
                      </>
                    ) : (
                      <span className="font-retro text-[7px] text-gray-400">LOCKED PORTAL</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="text-center text-[7px] font-retro text-gray-500 uppercase border-t border-gray-300 pt-1">
                Stamps automatically ink upon arriving at Kingdom gates.
              </div>
            </div>
          )}

          {/* Page 2: Badges/Achievements */}
          {page === 2 && (
            <div className="flex flex-col h-full justify-between gap-4">
              <div className="border-b-2 border-dashed border-gray-400 pb-2">
                <span className="font-retro text-[8px] text-gray-500 block uppercase">HERO RECORDS</span>
                <h3 className="font-retro text-[11px] text-black uppercase mt-1">MEDALS & BADGES</h3>
              </div>

              <div className="grid grid-cols-2 gap-2 overflow-y-auto max-h-[180px] pr-1">
                {achievements.map((a) => (
                  <div
                    key={a.id}
                    className={`p-2 border border-gray-300 rounded flex gap-1.5 items-center ${
                      a.unlocked ? 'bg-green-50 border-green-300' : 'opacity-40 filter grayscale'
                    }`}
                  >
                    <span className="text-xl">{a.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-retro text-[7.5px] font-bold leading-tight truncate text-black">{a.title}</h4>
                      <span className="text-[6.5px] font-sans text-gray-600 leading-tight block mt-0.5">{a.desc}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center text-[7px] font-retro text-gray-500 uppercase border-t border-gray-300 pt-1">
                Level up and check off daily logs to complete achievements.
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Page controls */}
      <div className="flex justify-between items-center w-full max-w-sm">
        <button
          onClick={() => handlePageTurn('prev')}
          disabled={page === 0}
          className={`flex items-center gap-1 py-2 px-3 border-2 border-rpg-border font-retro text-[8px] ${
            page === 0 ? 'opacity-30 cursor-not-allowed' : 'bg-rpg-panel hover:text-rpg-gold text-white'
          }`}
        >
          <ChevronLeft size={10} /> PREV PAGE
        </button>

        <button
          onClick={() => handlePageTurn('next')}
          disabled={page === 2}
          className={`flex items-center gap-1 py-2 px-3 border-2 border-rpg-border font-retro text-[8px] ${
            page === 2 ? 'opacity-30 cursor-not-allowed' : 'bg-rpg-panel hover:text-rpg-gold text-white'
          }`}
        >
          NEXT PAGE <ChevronRight size={10} />
        </button>
      </div>

    </div>
  );
};
