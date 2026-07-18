import React, { useState } from 'react';
import type { Player, MarketplaceItem } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { Store, Coins, Check } from 'lucide-react';

interface MarketplaceProps {
  player: Player;
  onUpdatePlayer: (updatedPlayer: Player) => void;
}

export const Marketplace: React.FC<MarketplaceProps> = ({ player, onUpdatePlayer }) => {
  const [shopItems, setShopItems] = useState<MarketplaceItem[]>([
    { id: 'pet-slime', name: 'Pet Blue Slime', cost: 800, category: 'pet', value: 'slime', purchased: player.pet === 'slime', emoji: '💧' },
    { id: 'pet-dragon', name: 'Pet Tiny Drake', cost: 1500, category: 'pet', value: 'dragon', purchased: player.pet === 'dragon', emoji: '🐉' },
    { id: 'pack-leather', name: 'Leather Satchel', cost: 600, category: 'backpack', value: 'leather', purchased: player.backpack === 'leather', emoji: '💼' },
    { id: 'pack-golden', name: 'Golden Backpack', cost: 1200, category: 'backpack', value: 'golden', purchased: player.backpack === 'golden', emoji: '👛' },
    { id: 'color-red', name: 'Crimson Red Skin', cost: 400, category: 'outfit', value: '#ef4444', purchased: player.outfitColor === '#ef4444', emoji: '🔴' },
    { id: 'color-purple', name: 'Void Purple Skin', cost: 400, category: 'outfit', value: '#a855f7', purchased: player.outfitColor === '#a855f7', emoji: '🟣' },
  ]);

  const handlePurchase = (item: MarketplaceItem) => {
    if (player.gold < item.cost) {
      soundEffects.playError();
      return;
    }

    soundEffects.playLevelUp(); // Victory chime for purchase!
    
    // Deduct gold
    const nextGold = player.gold - item.cost;
    
    // Mark as purchased
    setShopItems(prev => prev.map(si => si.id === item.id ? { ...si, purchased: true } : si));

    // Update player parameters depending on purchased category
    const updatedPlayer = { ...player, gold: nextGold };

    if (item.category === 'pet') {
      updatedPlayer.pet = item.value as Player['pet'];
    } else if (item.category === 'backpack') {
      updatedPlayer.backpack = item.value as Player['backpack'];
    } else if (item.category === 'outfit') {
      updatedPlayer.outfitColor = item.value;
    }

    onUpdatePlayer(updatedPlayer);
  };

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col gap-5 select-none">
      
      {/* Header board */}
      <div className="bg-rpg-dark border-4 border-black p-4 flex items-center justify-between shadow-pixel-in">
        <div className="flex items-center gap-3">
          <Store className="text-rpg-green" size={24} />
          <div>
            <span className="font-retro text-[9px] text-rpg-gold block">COSMETIC MARKETPLACE</span>
            <span className="font-retro text-[8px] text-rpg-textMuted uppercase">EXCHANGE SPARE GOLD COINS FOR ACCESSORIES</span>
          </div>
        </div>

        <div className="text-right flex items-center gap-2 bg-rpg-panelLight border-2 border-rpg-border px-3 py-1 text-xs font-retro text-rpg-gold">
          <Coins size={14} className="coin-spin" />
          {player.gold} GP
        </div>
      </div>

      {/* Grid of Items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {shopItems.map((item) => (
          <div
            key={item.id}
            className={`border-4 p-3 flex flex-col justify-between bg-rpg-dark gap-3 ${
              item.purchased ? 'border-rpg-border opacity-70' : 'border-rpg-border hover:border-rpg-borderActive'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl bg-rpg-panel border-2 border-black p-2 rounded shadow-pixel">{item.emoji}</span>
              <div>
                <h4 className="font-retro text-[9px] text-white leading-tight">{item.name}</h4>
                <span className="text-[7.5px] font-retro text-rpg-textMuted uppercase mt-1 block">{item.category}</span>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 border-t border-rpg-border pt-2">
              <div className="font-retro text-[8px] text-rpg-gold">
                🪙 {item.cost} GP
              </div>

              {item.purchased ? (
                <div className="flex items-center gap-1 font-retro text-[8.5px] text-rpg-green">
                  <Check size={12} /> EQUIPPED
                </div>
              ) : (
                <button
                  onClick={() => handlePurchase(item)}
                  disabled={player.gold < item.cost}
                  className={`py-1.5 px-3 font-retro text-[8.5px] border-2 border-black transition-all ${
                    player.gold >= item.cost
                      ? 'bg-rpg-green text-rpg-dark hover:bg-green-400 active:translate-y-0.5'
                      : 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-50'
                  }`}
                >
                  BUY ITEM
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
