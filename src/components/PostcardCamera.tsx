import React, { useState } from 'react';
import type { Player, DestinationQuest, JournalEntry } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { Camera, Image, Check, Save } from 'lucide-react';

interface PostcardCameraProps {
  player: Player;
  quest: DestinationQuest;
  onAddJournalEntry: (entry: JournalEntry) => void;
}

export const PostcardCamera: React.FC<PostcardCameraProps> = ({
  player,
  quest,
  onAddJournalEntry,
}) => {
  const [photoFlash, setPhotoFlash] = useState(false);
  const [generatedPostcard, setGeneratedPostcard] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const triggerCamera = () => {
    soundEffects.playCameraClick();
    setPhotoFlash(true);
    setIsSaved(false);

    setTimeout(() => {
      setPhotoFlash(false);
      // Determine postcard style based on kingdom
      setGeneratedPostcard(quest.destination.toLowerCase());
    }, 200);
  };

  const saveToJournal = () => {
    if (!generatedPostcard) return;
    soundEffects.playCoin();

    // Draft postcard text
    const completedTasks = quest.itinerary.flatMap(d => d.tasks).filter(t => t.completed).length;
    const totalTasks = quest.itinerary.flatMap(d => d.tasks).length;

    const entryText = `Dear Diary, my quest in the ${quest.kingdomName} has been legendary! I have traversed ${quest.duration} days of wilderness and resolved ${completedTasks}/${totalTasks} quests. Equipped with my ${player.backpack} and accompanied by my trusty pet ${player.pet !== 'none' ? player.pet : 'companion'}, I have leveled up to Lv.${player.level}. My gold vaults still hold ${player.gold} coins. Till the next adventure!`;

    const entry: JournalEntry = {
      id: `journal-${Date.now()}`,
      date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
      kingdom: quest.kingdomName,
      entryText,
    };

    onAddJournalEntry(entry);
    setIsSaved(true);
  };

  // Render pixelated postcard vectors dynamically using CSS gradients
  const renderPostcardArt = () => {
    const dest = quest.destination.toLowerCase();
    
    // Default gradients
    let bgGradient = 'from-indigo-600 to-pink-500';
    let artSymbol = '🏰';
    let caption = 'GREETINGS FROM MYSTIC LANDS';

    if (dest.includes('japan') || dest.includes('sakura')) {
      bgGradient = 'from-pink-300 via-purple-300 to-rose-400';
      artSymbol = '🌸🏔️🌸';
      caption = 'GREETINGS FROM SAKURA KINGDOM';
    } else if (dest.includes('goa') || dest.includes('beach')) {
      bgGradient = 'from-amber-400 via-orange-400 to-sky-500';
      artSymbol = '🏖️🌅🌴';
      caption = 'GREETINGS FROM BEACH KINGDOM';
    } else if (dest.includes('paris') || dest.includes('royal')) {
      bgGradient = 'from-blue-600 via-purple-500 to-red-400';
      artSymbol = '🗼🏰🥐';
      caption = 'GREETINGS FROM ROYAL KINGDOM';
    } else if (dest.includes('dubai') || dest.includes('desert')) {
      bgGradient = 'from-yellow-500 via-amber-500 to-orange-600';
      artSymbol = '🏜️🐪🏢';
      caption = 'GREETINGS FROM GOLDEN DESERT';
    }

    return (
      <div className={`w-full max-w-sm bg-gradient-to-br ${bgGradient} border-8 border-white p-5 shadow-pixel flex flex-col justify-between aspect-[1.58] text-black relative select-none rounded`}>
        {/* Postcard stamp effect */}
        <div className="absolute top-4 right-4 w-12 h-14 bg-white border border-gray-400 p-1 flex flex-col items-center justify-between text-[6px] font-retro text-gray-500">
          <span>STAMP</span>
          <span className="text-xl">✈️</span>
          <span>Lv.{player.level}</span>
        </div>

        {/* Postcard content */}
        <div className="flex-1 flex flex-col justify-between mt-2">
          <div>
            <span className="font-retro text-[9px] uppercase tracking-widest text-retro-stroke text-white drop-shadow-md">
              {caption}
            </span>
          </div>

          <div className="text-center text-4xl my-2 animate-bounce">
            {artSymbol}
          </div>

          <div className="flex justify-between items-end border-t border-black/30 pt-2 font-mono text-[7px] text-black/80 leading-relaxed">
            <div className="max-w-[70%]">
              <p>Adventures logged: {quest.duration} Sun Cycles.</p>
              <p>Explorer: {player.name} ({player.characterClass})</p>
            </div>
            <div className="font-retro text-[6px] text-right font-bold text-white bg-black/60 px-1 py-0.5">
              JOURNEYQUEST AI
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col items-center gap-5 select-none relative">
      
      {/* Photo Flash Overlay */}
      {photoFlash && (
        <div className="fixed inset-0 bg-white z-50 animate-ping"></div>
      )}

      {/* Header hud */}
      <div className="w-full bg-rpg-dark border-4 border-black p-4 flex items-center justify-between shadow-pixel-in">
        <div className="flex items-center gap-3">
          <Camera className="text-rpg-blue" size={24} />
          <div>
            <span className="font-retro text-[9px] text-rpg-gold block">PIXEL CAMERA EXPORTER</span>
            <span className="font-retro text-[8px] text-rpg-textMuted uppercase">SNAP A PHOTO TO COMPILE A JOURNEY POSTCARD</span>
          </div>
        </div>
      </div>

      {/* Camera Viewfinder / Shutter Console */}
      {!generatedPostcard ? (
        <div className="w-full max-w-sm aspect-[1.58] bg-black border-4 border-black shadow-pixel-in relative flex flex-col items-center justify-center gap-4 text-rpg-textMuted">
          
          {/* Viewfinder crosshairs */}
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-rpg-border"></div>
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-rpg-border"></div>
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-rpg-border"></div>
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-rpg-border"></div>

          <Image size={40} className="opacity-40" />
          <span className="font-retro text-[8px]">READY TO CAPTURE QUEST DETAILS</span>
          
          <button
            onClick={triggerCamera}
            className="pixel-btn pixel-btn-gold px-6 mt-2"
          >
            SNAP PHOTO
          </button>
        </div>
      ) : (
        /* Rendered Postcard & Actions */
        <div className="flex flex-col items-center gap-4 w-full">
          {renderPostcardArt()}

          <div className="flex gap-3 w-full max-w-sm">
            <button
              onClick={() => setGeneratedPostcard(null)}
              className="flex-1 py-3 bg-rpg-panelLight hover:bg-rpg-border text-rpg-text font-retro text-[9px] border-4 border-black"
            >
              RETAKE
            </button>

            {isSaved ? (
              <div className="flex-1 py-3 bg-rpg-dark border-4 border-black text-rpg-green font-retro text-[9px] flex items-center justify-center gap-1.5 shadow-pixel-in">
                <Check size={12} /> RECORDED IN DIARY
              </div>
            ) : (
              <button
                onClick={saveToJournal}
                className="flex-1 py-3 bg-rpg-green hover:bg-green-400 text-rpg-dark font-retro text-[9px] border-4 border-black shadow-pixel-green flex items-center justify-center gap-1.5 active:translate-y-0.5 active:shadow-none"
              >
                <Save size={12} /> SAVE JOURNAL ENTRY
              </button>
            )}
          </div>
        </div>
      )}

      {/* Description */}
      <div className="bg-rpg-dark border-2 border-rpg-border p-3 text-[10px] text-rpg-textMuted max-w-sm text-center leading-relaxed">
        Taking a photo synthesizes your current traveler level, budget gold metrics, and checked off itinerary days into an 8-bit postcard to share with other kingdoms.
      </div>

    </div>
  );
};
