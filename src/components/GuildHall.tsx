import React, { useState, useEffect } from 'react';
import type { Player, DestinationQuest } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { generateProceduralQuest, generateGeminiQuest } from '../utils/aiEngine';
import { Sparkles, Calendar, BadgeDollarSign, Footprints, MessageSquare, KeyRound, CheckCircle } from 'lucide-react';

interface GuildHallProps {
  player: Player;
  onQuestGenerated: (quest: DestinationQuest) => void;
  onBack: () => void;
}

export const GuildHall: React.FC<GuildHallProps> = ({ player, onQuestGenerated, onBack }) => {
  const [step, setStep] = useState(0);
  const [destination, setDestination] = useState('');
  const [customDestination, setCustomDestination] = useState('');
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState(1500);
  const [companions, setCompanions] = useState('solo');
  const [companionName, setCompanionName] = useState('');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  
  // Dialogue states
  const [dialogueText, setDialogueText] = useState('');
  const [fullDialogue, setFullDialogue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Quest Planning loading state
  const [isPlanning, setIsPlanning] = useState(false);
  const [planProgress, setPlanProgress] = useState(0);
  const [planText, setPlanText] = useState('Brewing Travel Potions...');

  const presetDestinations = [
    { id: 'japan', name: 'Sakura Kingdom 🌸', desc: 'Japan' },
    { id: 'goa', name: 'Beach Kingdom 🏖️', desc: 'Goa' },
    { id: 'paris', name: 'Royal Kingdom 👑', desc: 'Paris' },
    { id: 'dubai', name: 'Golden Desert 🏜️', desc: 'Dubai' }
  ];

  // Run typewriter effect when fullDialogue changes
  useEffect(() => {
    let index = 0;
    setDialogueText('');
    setIsTyping(true);

    const interval = setInterval(() => {
      if (index < fullDialogue.length) {
        setDialogueText(prev => prev + fullDialogue.charAt(index));
        // Play blip on alternate characters to make it sound good
        if (index % 2 === 0) {
          soundEffects.playDialogueBlip();
        }
        index++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [fullDialogue]);

  // Handle NPC dialog flow
  useEffect(() => {
    switch (step) {
      case 0:
        setFullDialogue(`Welcome, ${player.name} the ${player.characterClass}! I am the Travel Guild Master. I see you travel with your pet ${player.pet !== 'none' ? player.pet : 'none'} and carry the ${player.backpack}. Where shall we travel in this world?`);
        break;
      case 1:
        setFullDialogue(`Ah, interesting choice! And how many sun cycles (days) will this expedition last? Planners recommend between 1 and 7 days.`);
        break;
      case 2:
        setFullDialogue(`Excellent. How much gold coins are you willing to allocate from your vaults for lodging, food, and portals?`);
        break;
      case 3:
        setFullDialogue(`Understood. Who is in your adventuring party? Are you going solo, or with companions?`);
        break;
      case 4:
        setFullDialogue(`Almost ready! Do you wish to power up my planning spells with an OpenAI/Gemini API key, or use my built-in Procedural Spellbook?`);
        break;
      default:
        break;
    }
  }, [step, player]);

  const nextStep = () => {
    if (isTyping) {
      // Skip typing animation
      setDialogueText(fullDialogue);
      setIsTyping(false);
      return;
    }
    soundEffects.playSelect();
    
    // Validations
    if (step === 0 && !destination && !customDestination) {
      soundEffects.playError();
      return;
    }

    setStep(prev => prev + 1);
  };

  const selectDestinationPreset = (id: string) => {
    soundEffects.playSelect();
    setDestination(id);
    setCustomDestination('');
  };

  const handleStartPlanning = async () => {
    soundEffects.playCoin();
    setIsPlanning(true);
    setPlanProgress(0);
    
    // Save API key if entered
    if (apiKey) {
      localStorage.setItem('gemini_api_key', apiKey);
    } else {
      localStorage.removeItem('gemini_api_key');
    }

    // Dynamic loading messages
    const loadingPhases = [
      { p: 15, text: 'Consulting Kingdom Maps...' },
      { p: 40, text: 'Summoning local Innkeepers (Hotels)...' },
      { p: 65, text: 'Inspecting Tavern Menus (Restaurants)...' },
      { p: 85, text: 'Calculating Weather Runes...' },
      { p: 100, text: 'Quest Log Completed!' }
    ];

    let currentPhaseIdx = 0;
    const interval = setInterval(async () => {
      setPlanProgress(prev => {
        const next = prev + 5;
        
        if (next >= loadingPhases[currentPhaseIdx].p) {
          setPlanText(loadingPhases[currentPhaseIdx].text);
          soundEffects.playSelect();
          currentPhaseIdx++;
        }

        if (next >= 100) {
          clearInterval(interval);
          
          const finalDest = customDestination || presetDestinations.find(d => d.id === destination)?.desc || destination;
          const finalParty = companions === 'solo' ? 'Solo' : `Party of 2 (${companionName || 'Companion'})`;
          
          // Call generator
          setTimeout(async () => {
            let quest: DestinationQuest;
            if (apiKey) {
              quest = await generateGeminiQuest(apiKey, finalDest, budget, days, player.travelStyle, finalParty);
            } else {
              quest = generateProceduralQuest(finalDest, budget, days, player.travelStyle);
            }
            onQuestGenerated(quest);
          }, 500);
          return 100;
        }
        return next;
      });
    }, 150);
  };

  return (
    <div className="w-full min-h-screen bg-rpg-dark bg-grid-pattern text-rpg-text p-6 flex flex-col items-center justify-center">
      
      {!isPlanning ? (
        <div className="w-full max-w-2xl bg-rpg-panel border-4 border-rpg-border p-6 shadow-pixel flex flex-col gap-6 relative">
          
          {/* Guild Master Sprite Header */}
          <div className="flex items-center gap-4 bg-rpg-dark border-4 border-black p-3 shadow-pixel-in">
            <div className="text-4xl w-14 h-14 bg-rpg-panelLight border-2 border-rpg-border flex items-center justify-center rounded-full animate-bounce">
              🧙‍♂️
            </div>
            <div className="flex-1">
              <span className="font-retro text-[9px] text-rpg-gold block">GUILD MASTER</span>
              <p className="font-mono text-xs leading-relaxed min-h-[50px] text-rpg-text">
                {dialogueText}
                {isTyping && <span className="animate-ping">|</span>}
              </p>
            </div>
          </div>

          {/* Form Step Contents */}
          <div className="border-t-4 border-rpg-border pt-4 min-h-[220px] flex flex-col justify-between">
            
            {/* Step 0: Destination */}
            {step === 0 && (
              <div className="flex flex-col gap-4">
                <span className="font-retro text-[10px] text-rpg-gold flex items-center gap-1.5">
                  <Footprints size={12} /> SELECT KINGDOM DESTINATION
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {presetDestinations.map(d => (
                    <button
                      key={d.id}
                      onClick={() => selectDestinationPreset(d.id)}
                      className={`py-3 border-4 font-retro text-[9px] transition-all text-left px-3 flex flex-col justify-center ${
                        destination === d.id
                          ? 'border-rpg-gold bg-rpg-panelLight text-white shadow-pixel'
                          : 'border-rpg-border bg-rpg-dark text-rpg-textMuted hover:border-rpg-borderActive'
                      }`}
                    >
                      <span className="font-bold">{d.name}</span>
                      <span className="text-[7px] text-rpg-textMuted lowercase mt-0.5">Explore {d.desc}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-2">
                  <span className="font-retro text-[8px] text-rpg-textMuted block mb-1">OR ENTER CUSTOM KINGDOM</span>
                  <input
                    type="text"
                    placeholder="Enter Destination (e.g. New York, Italy)"
                    value={customDestination}
                    onChange={(e) => {
                      setCustomDestination(e.target.value);
                      setDestination(''); // Clear preset
                    }}
                    className="w-full bg-rpg-dark border-4 border-rpg-border p-2.5 text-rpg-gold font-retro text-[10px] focus:outline-none focus:border-rpg-gold uppercase"
                  />
                </div>
              </div>
            )}

            {/* Step 1: Duration */}
            {step === 1 && (
              <div className="flex flex-col gap-4">
                <span className="font-retro text-[10px] text-rpg-gold flex items-center gap-1.5">
                  <Calendar size={12} /> DURATION (DAYS)
                </span>
                
                <div className="bg-rpg-dark border-4 border-rpg-border p-6 flex flex-col items-center justify-center gap-4">
                  <div className="font-retro text-2xl text-rpg-green">
                    {days} <span className="text-xs">DAYS</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={7}
                    value={days}
                    onChange={(e) => { soundEffects.playSelect(); setDays(parseInt(e.target.value)); }}
                    className="w-full h-3 bg-rpg-panelLight rounded-lg appearance-none cursor-pointer accent-rpg-gold"
                  />
                  <div className="flex justify-between w-full font-retro text-[8px] text-rpg-textMuted">
                    <span>1 DAY</span>
                    <span>3 DAYS</span>
                    <span>5 DAYS</span>
                    <span>7 DAYS</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Budget */}
            {step === 2 && (
              <div className="flex flex-col gap-4">
                <span className="font-retro text-[10px] text-rpg-gold flex items-center gap-1.5">
                  <BadgeDollarSign size={12} /> BUDGET VAULT (GOLD COINS)
                </span>

                <div className="bg-rpg-dark border-4 border-rpg-border p-6 flex flex-col items-center justify-center gap-4">
                  <div className="font-retro text-2xl text-rpg-gold flex items-center gap-2">
                    🪙 {budget} <span className="text-xs">GOLD</span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={5000}
                    step={100}
                    value={budget}
                    onChange={(e) => { soundEffects.playSelect(); setBudget(parseInt(e.target.value)); }}
                    className="w-full h-3 bg-rpg-panelLight rounded-lg appearance-none cursor-pointer accent-rpg-gold"
                  />
                  <div className="flex justify-between w-full font-retro text-[8px] text-rpg-textMuted">
                    <span>500 GOLD (BUDGET)</span>
                    <span>2500 GOLD (MODERATE)</span>
                    <span>5000 GOLD (LUXURY)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Companions */}
            {step === 3 && (
              <div className="flex flex-col gap-4">
                <span className="font-retro text-[10px] text-rpg-gold flex items-center gap-1.5">
                  <MessageSquare size={12} /> PARTY MEMBERS
                </span>
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => { soundEffects.playSelect(); setCompanions('solo'); }}
                    className={`py-4 border-4 font-retro text-[9px] uppercase ${
                      companions === 'solo'
                        ? 'border-rpg-gold bg-rpg-panelLight text-white shadow-pixel'
                        : 'border-rpg-border bg-rpg-dark text-rpg-textMuted hover:border-rpg-borderActive'
                    }`}
                  >
                    🚶 Solo Run
                  </button>
                  <button
                    onClick={() => { soundEffects.playSelect(); setCompanions('party'); }}
                    className={`py-4 border-4 font-retro text-[9px] uppercase ${
                      companions === 'party'
                        ? 'border-rpg-gold bg-rpg-panelLight text-white shadow-pixel'
                        : 'border-rpg-border bg-rpg-dark text-rpg-textMuted hover:border-rpg-borderActive'
                    }`}
                  >
                    👥 Co-Op Party
                  </button>
                </div>

                {companions === 'party' && (
                  <div className="mt-3">
                    <span className="font-retro text-[8px] text-rpg-textMuted block mb-1">PARTY MEMBER NAME</span>
                    <input
                      type="text"
                      placeholder="Enter Companion Name"
                      value={companionName}
                      onChange={(e) => setCompanionName(e.target.value)}
                      className="w-full bg-rpg-dark border-4 border-rpg-border p-2.5 text-rpg-gold font-retro text-[10px] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Step 4: API Key configuration */}
            {step === 4 && (
              <div className="flex flex-col gap-4">
                <span className="font-retro text-[10px] text-rpg-gold flex items-center gap-1.5">
                  <KeyRound size={12} /> API KEY CONFIGURATION (OPTIONAL)
                </span>
                <p className="text-[10px] text-rpg-textMuted leading-relaxed bg-rpg-dark p-3 border-2 border-rpg-border font-sans">
                  Enter your **Google Gemini API Key** to invoke live AI travel spellcasting. The Guild Master will generate completely custom itineraries in real-time. If empty, the app utilizes the **Procedural offline databases**.
                </p>
                <input
                  type="password"
                  placeholder="Paste Gemini API Key here..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full bg-rpg-dark border-4 border-rpg-border p-2.5 text-rpg-gold font-mono text-[10px] focus:outline-none focus:border-rpg-gold"
                />
                {apiKey && (
                  <div className="flex items-center gap-1.5 text-rpg-green font-retro text-[8px]">
                    <CheckCircle size={10} /> GEMINI ARCANE KEY READY
                  </div>
                )}
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex justify-between items-center mt-6 pt-4 border-t-2 border-rpg-border">
              <button
                onClick={() => {
                  soundEffects.playSelect();
                  if (step > 0) {
                    setStep(prev => prev - 1);
                  } else {
                    onBack();
                  }
                }}
                className="px-4 py-2 font-retro text-[9px] text-rpg-text hover:text-rpg-gold border-2 border-rpg-border bg-rpg-dark"
              >
                PREV
              </button>
              
              {step < 4 ? (
                <button
                  onClick={nextStep}
                  className="pixel-btn pixel-btn-gold"
                >
                  NEXT
                </button>
              ) : (
                <button
                  onClick={handleStartPlanning}
                  className="pixel-btn pixel-btn-green flex items-center gap-2"
                >
                  <Sparkles size={10} /> GENERATE QUEST LOG
                </button>
              )}
            </div>

          </div>

        </div>
      ) : (
        /* Quest Planning Loading Overlay */
        <div className="w-full max-w-md bg-rpg-panel border-4 border-rpg-border p-6 shadow-pixel flex flex-col items-center justify-center gap-6">
          <div className="text-4xl animate-bounce">🧙‍♂️✨</div>
          <span className="font-retro text-xs text-rpg-gold tracking-widest uppercase crt-flicker">CASTING TRAVEL SPELLS</span>
          
          {/* Progress Bar */}
          <div className="w-full bg-rpg-dark border-4 border-black p-1 shadow-pixel-in relative h-10 flex items-center">
            <div 
              className="bg-rpg-green h-full transition-all duration-150"
              style={{ width: `${planProgress}%` }}
            ></div>
            <div className="absolute inset-0 flex items-center justify-center font-retro text-[9px] text-white text-retro-stroke">
              {planProgress}%
            </div>
          </div>

          <div className="font-retro text-[8px] text-rpg-textMuted uppercase mt-1">
            {planText}
          </div>
        </div>
      )}

    </div>
  );
};
