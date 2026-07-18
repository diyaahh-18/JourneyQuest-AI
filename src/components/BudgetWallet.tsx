import React, { useState, useEffect } from 'react';
import type { Player, DestinationQuest } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { Landmark, Compass, Coffee, ShoppingBag, Coins } from 'lucide-react';

interface BudgetWalletProps {
  player: Player;
  quest: DestinationQuest;
  onUpdatePlayer: (updatedPlayer: Player) => void;
}

export const BudgetWallet: React.FC<BudgetWalletProps> = ({
  player,
  quest,
  onUpdatePlayer,
}) => {
  // Budget breakdown
  const [innAllocation, setInnAllocation] = useState(Math.round(quest.budget * 0.4));
  const [tavernAllocation, setTavernAllocation] = useState(Math.round(quest.budget * 0.25));
  const [portalAllocation, setPortalAllocation] = useState(Math.round(quest.budget * 0.2));
  const [merchantAllocation, setMerchantAllocation] = useState(Math.round(quest.budget * 0.15));

  // Animated Gold states
  const totalAllocated = innAllocation + tavernAllocation + portalAllocation + merchantAllocation;
  const remainingGold = Math.max(0, quest.budget - totalAllocated);
  const [displayRemaining, setDisplayRemaining] = useState(remainingGold);

  // Animating the gold coins counter smoothly
  useEffect(() => {
    if (displayRemaining === remainingGold) return;

    const diff = remainingGold - displayRemaining;
    const step = diff > 0 ? 5 : -5;
    
    const timer = setInterval(() => {
      setDisplayRemaining(prev => {
        const next = prev + step;
        if ((step > 0 && next >= remainingGold) || (step < 0 && next <= remainingGold)) {
          clearInterval(timer);
          return remainingGold;
        }
        
        // Play click sound on ticks
        if (Math.random() > 0.6) {
          soundEffects.playDialogueBlip();
        }
        return next;
      });
    }, 15);

    return () => clearInterval(timer);
  }, [remainingGold, displayRemaining]);

  const handleSliderChange = (category: 'inn' | 'tavern' | 'portal' | 'merchant', value: number) => {
    soundEffects.playSelect();
    
    if (category === 'inn') setInnAllocation(value);
    if (category === 'tavern') setTavernAllocation(value);
    if (category === 'portal') setPortalAllocation(value);
    if (category === 'merchant') setMerchantAllocation(value);
  };

  const saveBudgetSettings = () => {
    soundEffects.playCoin();
    // Update player gold in case difficulty changed
    onUpdatePlayer({
      ...player,
      gold: remainingGold
    });
  };

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col gap-6 select-none">
      
      {/* Coins Counter Header */}
      <div className="bg-rpg-dark border-4 border-black p-4 flex items-center justify-between shadow-pixel-in relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="text-3xl coin-spin text-rpg-gold flex items-center justify-center">
            🪙
          </div>
          <div>
            <span className="font-retro text-[9px] text-rpg-gold block">REALM BUDGET WALLET</span>
            <span className="font-retro text-[8px] text-rpg-textMuted uppercase">MANAGE YOUR GOLD COINS</span>
          </div>
        </div>
        
        <div className="text-right">
          <span className="font-retro text-[8px] text-rpg-textMuted block">REMAINING GOLD</span>
          <div className="font-retro text-xl text-rpg-gold flex items-center justify-end gap-1">
            🪙 {displayRemaining} <span className="text-[10px] text-rpg-text">GP</span>
          </div>
        </div>
      </div>

      {/* Breakdown allocation bars */}
      <div className="flex flex-col gap-4">
        
        {/* Lodging / Inns */}
        <div className="bg-rpg-panelLight border-2 border-rpg-border p-3 flex flex-col gap-2">
          <div className="flex justify-between items-center font-retro text-[9px]">
            <span className="text-rpg-purple flex items-center gap-1.5"><Landmark size={12} /> INNS (HOTELS)</span>
            <span>{innAllocation} GP</span>
          </div>
          <input
            type="range"
            min={100}
            max={2000}
            step={50}
            value={innAllocation}
            onChange={(e) => handleSliderChange('inn', parseInt(e.target.value))}
            className="w-full h-2 bg-rpg-dark rounded appearance-none cursor-pointer accent-rpg-purple"
          />
          <div className="w-full bg-rpg-dark h-3 rounded overflow-hidden">
            <div className="bg-rpg-purple h-full" style={{ width: `${(innAllocation / quest.budget) * 100}%` }}></div>
          </div>
        </div>

        {/* Restaurants / Taverns */}
        <div className="bg-rpg-panelLight border-2 border-rpg-border p-3 flex flex-col gap-2">
          <div className="flex justify-between items-center font-retro text-[9px]">
            <span className="text-rpg-gold flex items-center gap-1.5"><Coffee size={12} /> TAVERNS (RESTAURANTS)</span>
            <span>{tavernAllocation} GP</span>
          </div>
          <input
            type="range"
            min={100}
            max={1500}
            step={50}
            value={tavernAllocation}
            onChange={(e) => handleSliderChange('tavern', parseInt(e.target.value))}
            className="w-full h-2 bg-rpg-dark rounded appearance-none cursor-pointer accent-rpg-gold"
          />
          <div className="w-full bg-rpg-dark h-3 rounded overflow-hidden">
            <div className="bg-rpg-gold h-full" style={{ width: `${(tavernAllocation / quest.budget) * 100}%` }}></div>
          </div>
        </div>

        {/* Flights / Fast Travel Portals */}
        <div className="bg-rpg-panelLight border-2 border-rpg-border p-3 flex flex-col gap-2">
          <div className="flex justify-between items-center font-retro text-[9px]">
            <span className="text-rpg-blue flex items-center gap-1.5"><Compass size={12} /> PORTALS (FAST TRAVEL)</span>
            <span>{portalAllocation} GP</span>
          </div>
          <input
            type="range"
            min={100}
            max={1500}
            step={50}
            value={portalAllocation}
            onChange={(e) => handleSliderChange('portal', parseInt(e.target.value))}
            className="w-full h-2 bg-rpg-dark rounded appearance-none cursor-pointer accent-rpg-blue"
          />
          <div className="w-full bg-rpg-dark h-3 rounded overflow-hidden">
            <div className="bg-rpg-blue h-full" style={{ width: `${(portalAllocation / quest.budget) * 100}%` }}></div>
          </div>
        </div>

        {/* Shopping / Merchants */}
        <div className="bg-rpg-panelLight border-2 border-rpg-border p-3 flex flex-col gap-2">
          <div className="flex justify-between items-center font-retro text-[9px]">
            <span className="text-rpg-green flex items-center gap-1.5"><ShoppingBag size={12} /> MERCHANT (SHOPPING)</span>
            <span>{merchantAllocation} GP</span>
          </div>
          <input
            type="range"
            min={50}
            max={1000}
            step={25}
            value={merchantAllocation}
            onChange={(e) => handleSliderChange('merchant', parseInt(e.target.value))}
            className="w-full h-2 bg-rpg-dark rounded appearance-none cursor-pointer accent-rpg-green"
          />
          <div className="w-full bg-rpg-dark h-3 rounded overflow-hidden">
            <div className="bg-rpg-green h-full" style={{ width: `${(merchantAllocation / quest.budget) * 100}%` }}></div>
          </div>
        </div>

      </div>

      {/* Summary Box */}
      <div className="bg-rpg-dark border-2 border-rpg-border p-3 font-sans text-xs flex flex-col gap-1.5 text-rpg-textMuted leading-relaxed">
        <div className="flex justify-between font-retro text-[8px] text-white">
          <span>ALLOCATION BUDGET SUMMARY</span>
          <span className={totalAllocated > quest.budget ? 'text-rpg-red font-bold' : 'text-rpg-green font-bold'}>
            {totalAllocated} / {quest.budget} GP
          </span>
        </div>
        {totalAllocated > quest.budget && (
          <p className="text-rpg-red font-retro text-[8px] mt-1 uppercase">
            ⚠️ Danger: You have over-allocated your gold! Reduce spending or trigger debt debuff.
          </p>
        )}
      </div>

      <button
        onClick={saveBudgetSettings}
        disabled={totalAllocated > quest.budget}
        className={`w-full py-3.5 font-retro text-xs border-4 border-black shadow-pixel transition-all ${
          totalAllocated > quest.budget
            ? 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-50 shadow-none'
            : 'bg-rpg-gold text-rpg-dark hover:bg-yellow-400 shadow-pixel-gold active:translate-y-0.5 active:shadow-none'
        }`}
      >
        <Coins size={14} className="inline mr-1.5 -mt-0.5" /> LOCK GOLD ALLOCATIONS
      </button>

    </div>
  );
};
