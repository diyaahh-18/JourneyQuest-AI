import React, { useState, useEffect } from 'react';
import type { Player, DestinationQuest } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { generateProceduralQuest, generateGeminiQuest } from '../utils/aiEngine';
import { Sparkles, Calendar, BadgeDollarSign, Footprints, MessageSquare, KeyRound, CheckCircle, Zap } from 'lucide-react';

interface GuildHallProps {
  player: Player;
  onQuestGenerated: (quest: DestinationQuest) => void;
  onBack: () => void;
}

const ENV_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() || '';

const STEP_LABELS = ['Kingdom', 'Days', 'Gold', 'Party', 'AI Spell'];

export const GuildHall: React.FC<GuildHallProps> = ({ player, onQuestGenerated, onBack }) => {
  const [step, setStep] = useState(0);
  const [destination, setDestination] = useState('');
  const [customDestination, setCustomDestination] = useState('');
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState(1500);
  const [companions, setCompanions] = useState('solo');
  const [companionName, setCompanionName] = useState('');
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem('gemini_api_key') || ENV_API_KEY
  );
  const [useLiveAi, setUseLiveAi] = useState(
    () => Boolean(localStorage.getItem('gemini_api_key') || ENV_API_KEY)
  );
  
  // Dialogue states
  const [dialogueText, setDialogueText] = useState('');
  const [fullDialogue, setFullDialogue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Quest Planning loading state
  const [isPlanning, setIsPlanning] = useState(false);
  const [planProgress, setPlanProgress] = useState(0);
  const [planText, setPlanText] = useState('Brewing Travel Potions...');
  const [planError, setPlanError] = useState<string | null>(null);

  const presetDestinations = [
    { id: 'japan', name: 'Sakura Kingdom 🌸', desc: 'Japan' },
    { id: 'goa', name: 'Beach Kingdom 🏖️', desc: 'Goa' },
    { id: 'paris', name: 'Royal Kingdom 👑', desc: 'Paris' },
    { id: 'dubai', name: 'Golden Desert 🏜️', desc: 'Dubai' },
    { id: 'italy', name: 'Marble Republic 🇮🇹', desc: 'Italy' },
    { id: 'bali', name: 'Island of Temples 🌴', desc: 'Bali' },
    { id: 'thailand', name: 'Kingdom of Smiles 🐘', desc: 'Thailand' },
    { id: 'nyc', name: 'Neon Boroughs 🗽', desc: 'New York' },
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
        setFullDialogue(
          useLiveAi && apiKey
            ? `Arcane link detected! Gemini spellcasting is armed. Shall we forge your custom Quest Log with live AI, or fall back to my Procedural Spellbook?`
            : `Almost ready! Power my planning spells with Gemini AI, or use the built-in Procedural Spellbook.`
        );
        break;
      default:
        break;
    }
  }, [step, player, useLiveAi, apiKey]);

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
    setPlanError(null);
    
    const activeKey = useLiveAi ? (apiKey || ENV_API_KEY) : '';

    // Persist override key only when user typed one (env key stays in .env)
    if (apiKey && apiKey !== ENV_API_KEY) {
      localStorage.setItem('gemini_api_key', apiKey);
    } else if (!apiKey) {
      localStorage.removeItem('gemini_api_key');
    }

    // Dynamic loading messages
    const loadingPhases = [
      { p: 15, text: activeKey ? 'Channeling Gemini Arcana...' : 'Consulting Kingdom Maps...' },
      { p: 40, text: 'Summoning local Innkeepers (Hotels)...' },
      { p: 65, text: 'Inspecting Tavern Menus (Restaurants)...' },
      { p: 85, text: 'Calculating Weather Runes...' },
      { p: 100, text: 'Quest Log Completed!' }
    ];

    let currentPhaseIdx = 0;
    const interval = setInterval(() => {
      setPlanProgress(prev => {
        const next = prev + 5;
        
        if (currentPhaseIdx < loadingPhases.length && next >= loadingPhases[currentPhaseIdx].p) {
          setPlanText(loadingPhases[currentPhaseIdx].text);
          soundEffects.playSelect();
          currentPhaseIdx++;
        }

        if (next >= 100) {
          clearInterval(interval);
          
          const finalDest = customDestination || presetDestinations.find(d => d.id === destination)?.desc || destination;
          const finalParty = companions === 'solo' ? 'Solo' : `Party of 2 (${companionName || 'Companion'})`;
          
          setTimeout(async () => {
            try {
              let quest: DestinationQuest;
              if (activeKey) {
                setPlanText('Weaving live AI itinerary...');
                quest = await generateGeminiQuest(activeKey, finalDest, budget, days, player.travelStyle, finalParty);
              } else {
                quest = generateProceduralQuest(finalDest, budget, days, player.travelStyle);
              }
              onQuestGenerated(quest);
            } catch (err) {
              console.error(err);
              setPlanError('Spell fizzled — using procedural fallback.');
              const quest = generateProceduralQuest(finalDest, budget, days, player.travelStyle);
              setTimeout(() => onQuestGenerated(quest), 800);
            }
          }, 400);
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
          
          {/* Wizard step progress */}
          <div className="flex items-center justify-between gap-1 px-1">
            {STEP_LABELS.map((label, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <div key={label} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                  <div className="w-full flex items-center">
                    {i > 0 && (
                      <div className={`h-1 flex-1 ${done || active ? 'bg-rpg-gold' : 'bg-rpg-border'}`} />
                    )}
                    <div
                      className={`w-6 h-6 shrink-0 flex items-center justify-center font-retro text-[8px] border-2 border-black ${
                        done
                          ? 'bg-rpg-green text-black'
                          : active
                            ? 'bg-rpg-gold text-black step-dot-active'
                            : 'bg-rpg-dark text-rpg-textMuted'
                      }`}
                    >
                      {done ? '✓' : i + 1}
                    </div>
                    {i < STEP_LABELS.length - 1 && (
                      <div className={`h-1 flex-1 ${done ? 'bg-rpg-gold' : 'bg-rpg-border'}`} />
                    )}
                  </div>
                  <span className={`font-retro text-[6px] uppercase truncate w-full text-center ${active ? 'text-rpg-gold' : 'text-rpg-textMuted'}`}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Guild Master Sprite Header */}
          <div className="flex items-center gap-4 bg-rpg-dark border-4 border-black p-3 shadow-pixel-in">
            <div className="text-4xl w-14 h-14 bg-rpg-panelLight border-2 border-rpg-border flex items-center justify-center rounded-full animate-bounce">
              🧙‍♂️
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-retro text-[9px] text-rpg-gold block">GUILD MASTER</span>
                {(apiKey || ENV_API_KEY) && (
                  <span className="font-retro text-[6px] text-rpg-green flex items-center gap-1 border border-rpg-green/40 px-1.5 py-0.5">
                    <Zap size={8} /> AI LINK READY
                  </span>
                )}
              </div>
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
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-[200px] overflow-y-auto pr-1">
                  {presetDestinations.map(d => (
                    <button
                      key={d.id}
                      onClick={() => selectDestinationPreset(d.id)}
                      className={`py-2.5 border-4 font-retro text-[8px] transition-all text-left px-2 flex flex-col justify-center ${
                        destination === d.id
                          ? 'border-rpg-gold bg-rpg-panelLight text-white shadow-pixel'
                          : 'border-rpg-border bg-rpg-dark text-rpg-textMuted hover:border-rpg-borderActive'
                      }`}
                    >
                      <span className="font-bold leading-tight">{d.name}</span>
                      <span className="text-[6px] text-rpg-textMuted lowercase mt-0.5">Explore {d.desc}</span>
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
                  <KeyRound size={12} /> AI SPELLCASTING
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => { soundEffects.playSelect(); setUseLiveAi(true); }}
                    className={`py-3 border-4 font-retro text-[8px] uppercase text-left px-3 ${
                      useLiveAi
                        ? 'border-rpg-gold bg-rpg-panelLight text-white shadow-pixel'
                        : 'border-rpg-border bg-rpg-dark text-rpg-textMuted hover:border-rpg-borderActive'
                    }`}
                  >
                    ✨ Live Gemini AI
                    <span className="block text-[6px] text-rpg-textMuted mt-1 normal-case">Custom quests</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { soundEffects.playSelect(); setUseLiveAi(false); }}
                    className={`py-3 border-4 font-retro text-[8px] uppercase text-left px-3 ${
                      !useLiveAi
                        ? 'border-rpg-gold bg-rpg-panelLight text-white shadow-pixel'
                        : 'border-rpg-border bg-rpg-dark text-rpg-textMuted hover:border-rpg-borderActive'
                    }`}
                  >
                    📜 Procedural Book
                    <span className="block text-[6px] text-rpg-textMuted mt-1 normal-case">Offline presets</span>
                  </button>
                </div>

                {useLiveAi && (
                  <>
                    {ENV_API_KEY && (
                      <div className="flex items-center gap-1.5 text-rpg-green font-retro text-[8px] bg-rpg-dark border-2 border-rpg-green/40 p-2">
                        <CheckCircle size={10} /> PROJECT KEY LOADED FROM ENV — READY TO CAST
                      </div>
                    )}
                    <p className="text-[10px] text-rpg-textMuted leading-relaxed bg-rpg-dark p-3 border-2 border-rpg-border font-sans">
                      Override with another Gemini key if needed. Leave blank to use the project key.
                    </p>
                    <input
                      type="password"
                      placeholder={ENV_API_KEY ? 'Optional override key…' : 'Paste Gemini API Key here...'}
                      value={apiKey === ENV_API_KEY ? '' : apiKey}
                      onChange={(e) => setApiKey(e.target.value || ENV_API_KEY)}
                      className="w-full bg-rpg-dark border-4 border-rpg-border p-2.5 text-rpg-gold font-mono text-[10px] focus:outline-none focus:border-rpg-gold"
                    />
                  </>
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
          {planError && (
            <div className="font-retro text-[7px] text-rpg-red uppercase text-center">{planError}</div>
          )}
        </div>
      )}

    </div>
  );
};
