import React, { useState } from 'react';
import type { Player, DestinationQuest, PackingItem } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { ShieldAlert, Luggage } from 'lucide-react';

interface InventoryProps {
  player: Player;
  quest: DestinationQuest;
  onUpdateQuest: (updatedQuest: DestinationQuest) => void;
}

export const Inventory: React.FC<InventoryProps> = ({
  player,
  quest,
  onUpdateQuest,
}) => {
  const [selectedItem, setSelectedItem] = useState<PackingItem | null>(quest.packingList[0] || null);

  const handleItemSelect = (item: PackingItem) => {
    soundEffects.playSelect();
    setSelectedItem(item);
  };

  const handleTogglePack = (itemId: string) => {
    soundEffects.playCoin();
    const updatedList = quest.packingList.map(item => {
      if (item.id === itemId) {
        const nextPacked = !item.packed;
        // Update selectedItem state if it was toggled
        if (selectedItem && selectedItem.id === itemId) {
          setSelectedItem({ ...item, packed: nextPacked });
        }
        return { ...item, packed: nextPacked };
      }
      return item;
    });

    onUpdateQuest({
      ...quest,
      packingList: updatedList
    });
  };

  // Stats calculation
  const totalItems = quest.packingList.length;
  const packedItems = quest.packingList.filter(item => item.packed).length;
  const packedPercent = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;

  // Render empty slots to pad the inventory grid (makes it look like a real RPG grid)
  const emptySlotsCount = Math.max(0, 16 - totalItems);
  const emptySlots = Array.from({ length: emptySlotsCount });

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col gap-5 select-none">
      
      {/* Header Stat Board */}
      <div className="bg-rpg-dark border-4 border-black p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-pixel-in">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🎒</span>
          <div>
            <span className="font-retro text-[9px] text-rpg-gold block">ADVENTURER INVENTORY</span>
            <span className="font-retro text-[8px] text-rpg-textMuted uppercase">PREPARE YOUR EXPEDITION GEAR</span>
          </div>
        </div>

        {/* Packed percent bar */}
        <div className="flex-1 max-w-md">
          <div className="flex justify-between font-retro text-[8px] text-rpg-text mb-1">
            <span>PACKED STATS: {packedItems} / {totalItems} ITEMS</span>
            <span>{packedPercent}%</span>
          </div>
          <div className="w-full bg-rpg-panelLight border-2 border-black h-4 relative flex items-center">
            <div 
              className="bg-rpg-green h-full transition-all duration-300"
              style={{ width: `${packedPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Left Side: Inventory Item Grid (16-slots grid) */}
        <div className="md:col-span-6 flex flex-col gap-3">
          <span className="font-retro text-[9px] text-rpg-gold uppercase block">BAG SLOTS ({player.backpack.toUpperCase()})</span>
          <div className="grid grid-cols-4 gap-2.5 bg-rpg-dark border-4 border-black p-3.5 shadow-pixel-in aspect-square">
            {quest.packingList.map((item) => (
              <button
                key={item.id}
                onClick={() => handleItemSelect(item)}
                className={`aspect-square border-4 flex flex-col items-center justify-center relative transition-all ${
                  selectedItem?.id === item.id 
                    ? 'border-rpg-gold bg-rpg-panelLight' 
                    : 'border-rpg-border bg-rpg-panel hover:border-rpg-borderActive'
                }`}
              >
                {/* Item emoji icon */}
                <span className={`text-2xl transition-all ${item.packed ? 'opacity-100' : 'opacity-40 filter grayscale'}`}>
                  {item.icon}
                </span>

                {/* Packed green badge check */}
                {item.packed && (
                  <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-rpg-green border border-black flex items-center justify-center text-[7px] text-black font-bold">
                    ✓
                  </div>
                )}
                
                {/* Critical item indicator */}
                {item.importance === 'critical' && !item.packed && (
                  <div className="absolute bottom-0 left-0 w-3 h-3 bg-rpg-red border border-black flex items-center justify-center text-[6px] text-white font-bold animate-pulse">
                    !
                  </div>
                )}
              </button>
            ))}

            {/* Empty grid paddings */}
            {emptySlots.map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="aspect-square border-4 border-[#242436] bg-[#0c0c14] opacity-20"
              ></div>
            ))}
          </div>
        </div>

        {/* Right Side: Guild Master Item Lore & Details */}
        <div className="md:col-span-6 bg-rpg-panelLight border-4 border-rpg-border p-4 shadow-pixel flex flex-col justify-between min-h-[260px]">
          {selectedItem ? (
            <div className="flex flex-col gap-4">
              
              {/* Item Info Card */}
              <div className="flex items-center gap-3 border-b-2 border-rpg-border pb-3">
                <span className="text-4xl p-2 bg-rpg-dark border-2 border-black shadow-pixel">{selectedItem.icon}</span>
                <div>
                  <h4 className="font-retro text-xs text-rpg-gold leading-tight">{selectedItem.name.toUpperCase()}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[7px] font-retro px-1.5 py-0.5 border border-rpg-border bg-rpg-dark text-rpg-textMuted uppercase">
                      {selectedItem.category}
                    </span>
                    {selectedItem.importance === 'critical' ? (
                      <span className="text-[7px] font-retro px-1.5 py-0.5 border border-red-800 bg-rpg-red text-white uppercase flex items-center gap-0.5 animate-pulse">
                        <ShieldAlert size={8} /> CRITICAL
                      </span>
                    ) : (
                      <span className="text-[7px] font-retro px-1.5 py-0.5 border border-blue-900 bg-rpg-blue text-white uppercase">
                        OPTIONAL
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Guild Master Explanation Box */}
              <div className="bg-rpg-dark border-2 border-black p-3 rounded flex gap-2">
                <div className="text-xl">🧙‍♂️</div>
                <div className="flex-1">
                  <span className="font-retro text-[7px] text-rpg-gold block">GUILD MASTER LORE:</span>
                  <p className="font-mono text-[11px] leading-relaxed text-rpg-text mt-0.5">
                    "{selectedItem.lore}"
                  </p>
                </div>
              </div>

              {/* Pack Trigger */}
              <div className="pt-2">
                <button
                  onClick={() => handleTogglePack(selectedItem.id)}
                  className={`w-full py-3 font-retro text-[9px] border-4 border-black shadow-pixel flex items-center justify-center gap-1.5 active:translate-y-0.5 active:shadow-none ${
                    selectedItem.packed
                      ? 'bg-rpg-red text-white shadow-[4px_4px_0_0_#801c1c]'
                      : 'bg-rpg-green text-rpg-dark shadow-pixel-green'
                  }`}
                >
                  <Luggage size={12} />
                  {selectedItem.packed ? 'UNPACK ITEM (MOVE TO CHEST)' : 'PACK ITEM (EQUIP TO SLOTS)'}
                </button>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-rpg-textMuted font-retro text-[9px] gap-2">
              <span>🎒 SELECT AN ITEM SLOT TO VIEW PROPERTIES</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
