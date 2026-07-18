import { useState, useEffect } from 'react';
import type { Player, DestinationQuest, JournalEntry } from './types';
import { soundEffects } from './utils/soundEffects';
import { StartMenu } from './components/StartMenu';
import { CharacterCreator } from './components/CharacterCreator';
import { GuildHall } from './components/GuildHall';
import { WorldMap } from './components/WorldMap';
import { QuestLog } from './components/QuestLog';
import { BudgetWallet } from './components/BudgetWallet';
import { Inventory } from './components/Inventory';
import { NPCGuides } from './components/NPCGuides';
import { Passport } from './components/Passport';
import { Marketplace } from './components/Marketplace';
import { PostcardCamera } from './components/PostcardCamera';
import { Volume2, VolumeX, BookOpen, Coins, Luggage, MessageSquare, Book, Store, Camera, Newspaper, LogOut, ArrowLeftRight } from 'lucide-react';

export default function App() {
  const [screen, setScreen] = useState<'start' | 'creator' | 'guild' | 'map' | 'dashboard'>('start');
  const [player, setPlayer] = useState<Player | null>(null);
  const [quest, setQuest] = useState<DestinationQuest | null>(null);
  const [activeTab, setActiveTab] = useState<'quest' | 'budget' | 'inventory' | 'npc' | 'passport' | 'shop' | 'camera' | 'journal'>('quest');
  const [hasSaveState, setHasSaveState] = useState(false);
  const [muted, setMuted] = useState(soundEffects.getMuted());

  // Check for existing save state on mount
  useEffect(() => {
    const savedData = localStorage.getItem('journeyquest_save');
    if (savedData) {
      setHasSaveState(true);
    }
  }, []);

  const handleNewAdventure = () => {
    setScreen('creator');
  };

  const handleContinue = () => {
    try {
      const savedData = localStorage.getItem('journeyquest_save');
      if (savedData) {
        const { savedPlayer, savedQuest } = JSON.parse(savedData);
        setPlayer(savedPlayer);
        setQuest(savedQuest);
        setScreen('dashboard');
        soundEffects.playCoin();
      }
    } catch (e) {
      console.error('Failed to load save state:', e);
      soundEffects.playError();
    }
  };

  const handleConfirmCharacter = (newPlayer: Player) => {
    setPlayer(newPlayer);
    setScreen('guild');
  };

  const handleQuestGenerated = (newQuest: DestinationQuest) => {
    setQuest(newQuest);
    // Populate player inventory based on generated packing items
    if (player) {
      setPlayer(prev => prev ? { ...prev, inventory: newQuest.packingList } : null);
    }
    setScreen('map');
  };

  const handleEnterKingdom = () => {
    setScreen('dashboard');
    // Save state instantly on entering
    saveGameState(player, quest);
  };

  const handleUpdatePlayer = (updatedPlayer: Player) => {
    setPlayer(updatedPlayer);
    saveGameState(updatedPlayer, quest);
  };

  const handleUpdateQuest = (updatedQuest: DestinationQuest) => {
    setQuest(updatedQuest);
    saveGameState(player, updatedQuest);
  };

  // Sync checklist edits back to main itinerary lists
  const handleTaskToggle = (dayIndex: number, taskId: string, completed: boolean) => {
    if (!quest || !player) return;

    const updatedItinerary = [...quest.itinerary];
    const targetDay = { ...updatedItinerary[dayIndex] };
    
    targetDay.tasks = targetDay.tasks.map(task => {
      if (task.id === taskId) {
        return { ...task, completed };
      }
      return task;
    });
    
    updatedItinerary[dayIndex] = targetDay;
    const nextQuest = { ...quest, itinerary: updatedItinerary };
    setQuest(nextQuest);

    // Auto-update adventure log/diary for checking/unchecking tasks
    const taskObj = targetDay.tasks.find(t => t.id === taskId);
    if (taskObj && completed) {
      const newEntryText = `Expedition Day ${dayIndex + 1}: I successfully achieved the objective "${taskObj.text}". This grants me an additional reward of +${taskObj.xpReward} reputation XP points.`;
      
      const newEntry: JournalEntry = {
        id: `diary-${Date.now()}`,
        date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
        kingdom: quest.kingdomName,
        entryText: newEntryText
      };

      const updatedPlayer = {
        ...player,
        journal: [newEntry, ...player.journal]
      };
      setPlayer(updatedPlayer);
      saveGameState(updatedPlayer, nextQuest);
    } else {
      saveGameState(player, nextQuest);
    }
  };

  const handleAddJournalEntry = (entry: JournalEntry) => {
    if (!player) return;
    const updatedPlayer = {
      ...player,
      journal: [entry, ...player.journal]
    };
    setPlayer(updatedPlayer);
    saveGameState(updatedPlayer, quest);
  };

  const saveGameState = (p: Player | null, q: DestinationQuest | null) => {
    if (!p || !q) return;
    localStorage.setItem('journeyquest_save', JSON.stringify({ savedPlayer: p, savedQuest: q }));
    setHasSaveState(true);
  };

  const handleLogout = () => {
    soundEffects.playSelect();
    setScreen('start');
  };

  const toggleMute = () => {
    const isMuted = soundEffects.toggleMute();
    setMuted(isMuted);
    if (!isMuted) {
      soundEffects.playCoin();
    }
  };

  return (
    <main className="w-full min-h-screen bg-rpg-dark text-rpg-text relative select-none">
      {/* CRT overlay for vintage vibe */}
      <div className="crt-overlay pointer-events-none"></div>

      {/* 1. Title Screen */}
      {screen === 'start' && (
        <StartMenu
          onNewAdventure={handleNewAdventure}
          onContinue={handleContinue}
          hasSaveState={hasSaveState}
        />
      )}

      {/* 2. Character Creator */}
      {screen === 'creator' && (
        <CharacterCreator
          onConfirm={handleConfirmCharacter}
          onBack={() => { setScreen('start'); }}
        />
      )}

      {/* 3. Guild Hall Interview */}
      {screen === 'guild' && player && (
        <GuildHall
          player={player}
          onQuestGenerated={handleQuestGenerated}
          onBack={() => { setScreen('creator'); }}
        />
      )}

      {/* 4. World Map Overworld */}
      {screen === 'map' && player && quest && (
        <WorldMap
          player={player}
          quest={quest}
          onEnterKingdom={handleEnterKingdom}
        />
      )}

      {/* 5. Main Dashboard */}
      {screen === 'dashboard' && player && quest && (
        <div className="w-full min-h-screen flex flex-col p-4 md:p-6 bg-grid-pattern">
          
          {/* Top Status Bar */}
          <div className="w-full bg-rpg-panel border-4 border-rpg-border p-4 shadow-pixel flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="text-3xl animate-bounce" style={{ animationDuration: '3s' }}>
                {player.characterClass === 'mage' ? '🧙' :
                 player.characterClass === 'warrior' ? '🛡️' :
                 player.characterClass === 'rogue' ? '🗡️' : '🤠'}
              </span>
              <div>
                <span className="font-retro text-[9px] text-rpg-gold block uppercase">
                  {player.name} THE {player.characterClass} (LV. {player.level})
                </span>
                <span className="font-retro text-[8px] text-rpg-textMuted uppercase">
                  ACTIVE QUEST: {quest.kingdomName}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="font-retro text-xs text-rpg-gold flex items-center gap-1.5 bg-rpg-dark px-3 py-1.5 border-2 border-rpg-border rounded shadow-pixel-in">
                🪙 {player.gold} GP
              </div>

              {/* Sound Controls */}
              <button 
                onClick={toggleMute}
                className="p-2 bg-rpg-panelLight border-2 border-rpg-border text-rpg-gold hover:text-white"
                title="Toggle Mute"
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>

              <button 
                onClick={() => { soundEffects.playSelect(); setScreen('map'); }}
                className="flex items-center gap-1 font-retro text-[8px] border-2 border-rpg-border hover:border-white px-3 py-2 bg-rpg-panelLight text-white"
              >
                <ArrowLeftRight size={10} /> WORLD MAP
              </button>

              <button 
                onClick={handleLogout}
                className="flex items-center gap-1 font-retro text-[8px] border-2 border-rpg-red hover:border-white px-3 py-2 bg-red-950 text-rpg-red"
              >
                <LogOut size={10} /> SAVE & EXIT
              </button>
            </div>
          </div>

          {/* Core Content Layout */}
          <div className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Sidebar Navigation */}
            <div className="lg:col-span-3 bg-rpg-panel border-4 border-rpg-border p-4 shadow-pixel flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible">
              <span className="font-retro text-[8px] text-rpg-textMuted uppercase mb-2 hidden lg:block">QUEST MENU</span>
              
              <button
                onClick={() => { soundEffects.playSelect(); setActiveTab('quest'); }}
                className={`flex items-center gap-2 py-2 px-3 border-2 font-retro text-[8px] text-left min-w-[120px] lg:min-w-0 transition-all ${
                  activeTab === 'quest' ? 'border-rpg-gold bg-rpg-panelLight text-rpg-gold' : 'border-transparent hover:border-rpg-border'
                }`}
              >
                <BookOpen size={12} /> QUEST LOG
              </button>

              <button
                onClick={() => { soundEffects.playSelect(); setActiveTab('budget'); }}
                className={`flex items-center gap-2 py-2 px-3 border-2 font-retro text-[8px] text-left min-w-[120px] lg:min-w-0 transition-all ${
                  activeTab === 'budget' ? 'border-rpg-gold bg-rpg-panelLight text-rpg-gold' : 'border-transparent hover:border-rpg-border'
                }`}
              >
                <Coins size={12} /> GOLD WALLET
              </button>

              <button
                onClick={() => { soundEffects.playSelect(); setActiveTab('inventory'); }}
                className={`flex items-center gap-2 py-2 px-3 border-2 font-retro text-[8px] text-left min-w-[120px] lg:min-w-0 transition-all ${
                  activeTab === 'inventory' ? 'border-rpg-gold bg-rpg-panelLight text-rpg-gold' : 'border-transparent hover:border-rpg-border'
                }`}
              >
                <Luggage size={12} /> INVENTORY BAG
              </button>

              <button
                onClick={() => { soundEffects.playSelect(); setActiveTab('npc'); }}
                className={`flex items-center gap-2 py-2 px-3 border-2 font-retro text-[8px] text-left min-w-[120px] lg:min-w-0 transition-all ${
                  activeTab === 'npc' ? 'border-rpg-gold bg-rpg-panelLight text-rpg-gold' : 'border-transparent hover:border-rpg-border'
                }`}
              >
                <MessageSquare size={12} /> CHAT NPCS
              </button>

              <button
                onClick={() => { soundEffects.playSelect(); setActiveTab('passport'); }}
                className={`flex items-center gap-2 py-2 px-3 border-2 font-retro text-[8px] text-left min-w-[120px] lg:min-w-0 transition-all ${
                  activeTab === 'passport' ? 'border-rpg-gold bg-rpg-panelLight text-rpg-gold' : 'border-transparent hover:border-rpg-border'
                }`}
              >
                <Book size={12} /> PASSPORT
              </button>

              <button
                onClick={() => { soundEffects.playSelect(); setActiveTab('shop'); }}
                className={`flex items-center gap-2 py-2 px-3 border-2 font-retro text-[8px] text-left min-w-[120px] lg:min-w-0 transition-all ${
                  activeTab === 'shop' ? 'border-rpg-gold bg-rpg-panelLight text-rpg-gold' : 'border-transparent hover:border-rpg-border'
                }`}
              >
                <Store size={12} /> UPGRADE SHOP
              </button>

              <button
                onClick={() => { soundEffects.playSelect(); setActiveTab('camera'); }}
                className={`flex items-center gap-2 py-2 px-3 border-2 font-retro text-[8px] text-left min-w-[120px] lg:min-w-0 transition-all ${
                  activeTab === 'camera' ? 'border-rpg-gold bg-rpg-panelLight text-rpg-gold' : 'border-transparent hover:border-rpg-border'
                }`}
              >
                <Camera size={12} /> PIXEL CAMERA
              </button>

              <button
                onClick={() => { soundEffects.playSelect(); setActiveTab('journal'); }}
                className={`flex items-center gap-2 py-2 px-3 border-2 font-retro text-[8px] text-left min-w-[120px] lg:min-w-0 transition-all ${
                  activeTab === 'journal' ? 'border-rpg-gold bg-rpg-panelLight text-rpg-gold' : 'border-transparent hover:border-rpg-border'
                }`}
              >
                <Newspaper size={12} /> HERO DIARY ({player.journal.length})
              </button>
            </div>

            {/* Active view Panel content */}
            <div className="lg:col-span-9">
              {activeTab === 'quest' && (
                <QuestLog
                  player={player}
                  quest={quest}
                  onUpdatePlayer={handleUpdatePlayer}
                  onTaskToggle={handleTaskToggle}
                />
              )}

              {activeTab === 'budget' && (
                <BudgetWallet
                  player={player}
                  quest={quest}
                  onUpdatePlayer={handleUpdatePlayer}
                />
              )}

              {activeTab === 'inventory' && (
                <Inventory
                  player={player}
                  quest={quest}
                  onUpdateQuest={handleUpdateQuest}
                />
              )}

              {activeTab === 'npc' && (
                <NPCGuides
                  player={player}
                  quest={quest}
                />
              )}

              {activeTab === 'passport' && (
                <Passport
                  player={player}
                  quest={quest}
                />
              )}

              {activeTab === 'shop' && (
                <Marketplace
                  player={player}
                  onUpdatePlayer={handleUpdatePlayer}
                />
              )}

              {activeTab === 'camera' && (
                <PostcardCamera
                  player={player}
                  quest={quest}
                  onAddJournalEntry={handleAddJournalEntry}
                />
              )}

              {activeTab === 'journal' && (
                <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col gap-5 select-none">
                  
                  {/* Header info */}
                  <div className="bg-rpg-dark border-4 border-black p-4 flex items-center gap-3 shadow-pixel-in">
                    <Newspaper size={24} className="text-rpg-gold" />
                    <div>
                      <span className="font-retro text-[9px] text-rpg-gold block">ADVENTURER DIARY LOG</span>
                      <span className="font-retro text-[8px] text-rpg-textMuted uppercase">CHRONOLOGICAL ADVENTURES RECORDER</span>
                    </div>
                  </div>

                  {/* Diary Scroll list */}
                  <div className="flex flex-col gap-4 max-h-[480px] overflow-y-auto pr-1">
                    {player.journal.length > 0 ? (
                      player.journal.map((entry) => (
                        <div key={entry.id} className="bg-rpg-dark border-2 border-rpg-border p-4 shadow-pixel-in flex flex-col gap-2 relative">
                          <div className="flex justify-between items-center border-b border-rpg-border pb-1 text-[8.5px] font-retro text-rpg-gold">
                            <span>📜 {entry.kingdom.toUpperCase()}</span>
                            <span>{entry.date}</span>
                          </div>
                          <p className="font-mono text-xs leading-relaxed text-rpg-text whitespace-pre-line">
                            {entry.entryText}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center font-retro text-[8px] text-rpg-textMuted p-10 uppercase border border-dashed border-rpg-border">
                        📖 Diary scroll is blank. Take snapshots or complete quest objectives to write diary logs automatically!
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </main>
  );
}
