import React, { useState } from 'react';
import type { Player, DestinationQuest, NPCGuide } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { ShieldAlert, Award, Compass, Languages } from 'lucide-react';

interface NPCGuidesProps {
  player: Player;
  quest: DestinationQuest;
}

export const NPCGuides: React.FC<NPCGuidesProps> = ({ quest }) => {
  const [selectedNpc, setSelectedNpc] = useState<NPCGuide | null>(quest.npcGuides[0] || null);
  const [dialogText, setDialogText] = useState<string>(quest.npcGuides[0]?.dialogue || '');
  const [activeQuestion, setActiveQuestion] = useState<string | null>(null);

  const handleNpcSelect = (npc: NPCGuide) => {
    soundEffects.playSelect();
    setSelectedNpc(npc);
    setDialogText(npc.dialogue);
    setActiveQuestion(null);
  };

  const handleAskQuestion = (questionType: 'tips' | 'phrase' | 'gem' | 'currency') => {
    if (!selectedNpc) return;
    soundEffects.playDialogueBlip();
    setActiveQuestion(questionType);

    const dest = quest.destination;

    // Generate dynamic responses based on role and destination
    switch (questionType) {
      case 'tips':
        setDialogText(`"${selectedNpc.tips[0] || 'Observe local decorum.'} Additionally, be sure to keep your inventory slots secured in tourist grids."`);
        break;
      case 'phrase':
        let phrase = "Hello / Thank you";
        if (dest.toLowerCase().includes('japan')) phrase = "'Konnichiwa' means Hello, and 'Arigatou Gozaimasu' means Thank you very much. Use them to gain respect buffs!";
        else if (dest.toLowerCase().includes('paris')) phrase = "'Bonjour' means Hello, and 'Merci Beaucoup' means Thank you very much. Remember to speak it entering taverns!";
        else if (dest.toLowerCase().includes('goa')) phrase = "'Namaste' or 'Dhanyavad' are recognized. Local bards also greet with Portuguese 'Como vai' (How are you).";
        else if (dest.toLowerCase().includes('dubai')) phrase = "'Marhaba' is Hello, and 'Shukran' is Thank you. Standard greetings trigger friendship buffs.";
        else phrase = "'Hello' and 'Thank you' in local tongue will charm shopkeepers.";
        
        setDialogText(`"Here is a key translation scroll: ${phrase}"`);
        break;
      case 'gem':
        setDialogText(`"Rumors speak of a legendary secret spot: ${selectedNpc.tips[1] || 'Venture off the main road.'} Only seasoned explorers find it!"`);
        break;
      case 'currency':
        let rate = "1 USD = 1 Realm Coin";
        if (dest.toLowerCase().includes('japan')) rate = "1 USD is roughly equivalent to 150 Golden Yen. Watch out for ATM transfer tax fees.";
        else if (dest.toLowerCase().includes('paris')) rate = "1 USD is roughly equivalent to 0.90 Royal Euros. ATMs in castle grids are safest.";
        else if (dest.toLowerCase().includes('goa')) rate = "1 USD is roughly equivalent to 83 Rupees. Tavern keepers prefer cash over scrolls.";
        else if (dest.toLowerCase().includes('dubai')) rate = "1 USD is locked at 3.67 Dirhams. Currency conversion portals are abundant at the airport.";
        else rate = `1 USD converts to local gold at standard rates. Always carry cash for local mounts.`;

        setDialogText(`"The current market conversion rate: ${rate}"`);
        break;
    }
  };

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col gap-5 select-none">
      
      {/* Header HUD */}
      <div className="bg-rpg-dark border-4 border-black p-4 flex items-center gap-3 shadow-pixel-in">
        <span className="text-3xl">👥</span>
        <div>
          <span className="font-retro text-[9px] text-rpg-gold block">NPC TAVERN AND GUIDES</span>
          <span className="font-retro text-[8px] text-rpg-textMuted uppercase">TALK TO LOCAL INHABITANTS FOR STATS & SECRETS</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Left column: NPC Roster List */}
        <div className="md:col-span-4 flex flex-col gap-2.5">
          <span className="font-retro text-[9px] text-rpg-gold uppercase block">GUILD ROSTER</span>
          <div className="flex flex-col gap-2">
            {quest.npcGuides.map((npc) => (
              <button
                key={npc.id}
                onClick={() => handleNpcSelect(npc)}
                className={`w-full p-3 border-4 text-left flex items-center gap-3 transition-all ${
                  selectedNpc?.id === npc.id
                    ? 'border-rpg-gold bg-rpg-panelLight shadow-pixel'
                    : 'border-rpg-border bg-rpg-dark text-rpg-textMuted hover:border-rpg-borderActive'
                }`}
              >
                <span className="text-2xl bg-rpg-dark border-2 border-black rounded-full p-1.5 flex items-center justify-center">
                  {npc.avatarEmoji}
                </span>
                <div className="flex-1">
                  <h4 className="font-retro text-[9.5px] leading-tight text-white">{npc.name}</h4>
                  <span className="font-retro text-[7px] text-rpg-gold block mt-0.5">{npc.role.toUpperCase()}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right column: Dialog Bubble and Interactive Dialogue choices */}
        <div className="md:col-span-8 bg-rpg-dark border-4 border-black p-4 shadow-pixel-in flex flex-col justify-between min-h-[300px]">
          {selectedNpc ? (
            <div className="flex flex-col h-full justify-between gap-5">
              
              {/* NPC Bubble dialog */}
              <div className="flex items-start gap-4">
                <span className="text-4xl p-2 bg-rpg-panelLight border-4 border-rpg-border shadow-pixel">{selectedNpc.avatarEmoji}</span>
                <div className="flex-1 bg-rpg-panel border-4 border-rpg-border p-3.5 relative">
                  {/* Speech triangle notch */}
                  <div className="absolute left-[-16px] top-4 w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-r-[12px] border-r-rpg-border"></div>
                  
                  <span className="font-retro text-[8px] text-rpg-gold block mb-1">{selectedNpc.name.toUpperCase()} says:</span>
                  <p className="font-mono text-xs leading-relaxed text-rpg-text">
                    {dialogText}
                  </p>
                </div>
              </div>

              {/* Dialogue Choices */}
              <div className="flex flex-col gap-2">
                <span className="font-retro text-[8px] text-rpg-textMuted uppercase mb-1">SELECT CONVERSATION BRANCH:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => handleAskQuestion('tips')}
                    className={`p-2.5 border-2 text-left font-retro text-[8px] flex items-center gap-1.5 transition-all ${
                      activeQuestion === 'tips' ? 'border-rpg-gold bg-rpg-panel' : 'border-rpg-border hover:border-rpg-borderActive bg-rpg-panelLight'
                    }`}
                  >
                    <ShieldAlert size={10} className="text-rpg-red" /> 1. Ask for local safety advice
                  </button>

                  <button
                    onClick={() => handleAskQuestion('phrase')}
                    className={`p-2.5 border-2 text-left font-retro text-[8px] flex items-center gap-1.5 transition-all ${
                      activeQuestion === 'phrase' ? 'border-rpg-gold bg-rpg-panel' : 'border-rpg-border hover:border-rpg-borderActive bg-rpg-panelLight'
                    }`}
                  >
                    <Languages size={10} className="text-rpg-blue" /> 2. Learn basic language phrases
                  </button>

                  <button
                    onClick={() => handleAskQuestion('gem')}
                    className={`p-2.5 border-2 text-left font-retro text-[8px] flex items-center gap-1.5 transition-all ${
                      activeQuestion === 'gem' ? 'border-rpg-gold bg-rpg-panel' : 'border-rpg-border hover:border-rpg-borderActive bg-rpg-panelLight'
                    }`}
                  >
                    <Award size={10} className="text-rpg-gold" /> 3. Inquire about hidden sights
                  </button>

                  <button
                    onClick={() => handleAskQuestion('currency')}
                    className={`p-2.5 border-2 text-left font-retro text-[8px] flex items-center gap-1.5 transition-all ${
                      activeQuestion === 'currency' ? 'border-rpg-gold bg-rpg-panel' : 'border-rpg-border hover:border-rpg-borderActive bg-rpg-panelLight'
                    }`}
                  >
                    <Compass size={10} className="text-rpg-green" /> 4. Review currency exchange rates
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-rpg-textMuted font-retro text-[9px]">
              SELECT AN NPC ON THE LEFT TO INITIATE CHAT
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
