import React, { useState, useEffect } from 'react';
import { soundEffects } from '../utils/soundEffects';
import { Volume2, VolumeX, Users, Calendar, Play, FileText } from 'lucide-react';

interface StartMenuProps {
  onNewAdventure: () => void;
  onContinue: () => void;
  hasSaveState: boolean;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  onNewAdventure,
  onContinue,
  hasSaveState,
}) => {
  const [muted, setMuted] = useState(soundEffects.getMuted());
  const [activeTab, setActiveTab] = useState<'main' | 'multiplayer' | 'challenge'>('main');
  const [multiplayerCode, setMultiplayerCode] = useState('');
  const [joinedRoom, setJoinedRoom] = useState(false);
  const [messages, setMessages] = useState<{ sender: string; text: string }[]>([
    { sender: "System", text: "Co-op lobby initialized." },
    { sender: "TravelerBob", text: "Ready to vote on the Beach Kingdom itinerary!" }
  ]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    // Sound effect on load
    soundEffects.playSelect();
  }, []);

  const handleMuteToggle = () => {
    const isMuted = soundEffects.toggleMute();
    setMuted(isMuted);
    if (!isMuted) {
      soundEffects.playCoin();
    }
  };

  const selectOption = () => {
    soundEffects.playSelect();
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    soundEffects.playDialogueBlip();
    setMessages(prev => [...prev, { sender: "You", text: newMessage }]);
    setNewMessage('');
    
    // NPC/Friend reply after a delay
    setTimeout(() => {
      soundEffects.playDialogueBlip();
      setMessages(prev => [...prev, { sender: "TravelerBob", text: "That sounds like a legendary plan!" }]);
    }, 1500);
  };

  return (
    <div
      className="relative w-full min-h-screen bg-rpg-dark bg-grid-pattern flex flex-col items-center justify-between p-6 select-none overflow-hidden"
      role="region"
      aria-label="JourneyQuest start menu"
    >
      
      {/* Sound Controller */}
      <button 
        type="button"
        onClick={handleMuteToggle}
        className="absolute top-6 right-6 p-3 bg-rpg-panel border-4 border-rpg-border text-rpg-gold hover:text-white hover:border-rpg-borderActive transition-colors z-20 shadow-pixel"
        title="Toggle Audio"
        aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
        aria-pressed={muted}
      >
        {muted ? <VolumeX size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />}
      </button>

      {/* Parallax Cloud Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-[-150px] w-96 h-12 bg-rpg-border opacity-20 blur-md rounded-full animate-[pulse_6s_infinite_ease-in-out]"></div>
        <div className="absolute top-1/3 right-[-100px] w-80 h-10 bg-rpg-border opacity-20 blur-md rounded-full animate-[pulse_4s_infinite_ease-in-out_1s]"></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-16 bg-rpg-panelLight opacity-10 blur-lg rounded-full"></div>
      </div>

      {/* Header / Logo */}
      <div className="mt-16 text-center z-10 flex flex-col items-center">
        <div className="text-xs font-retro text-rpg-gold tracking-widest uppercase mb-4 animate-[pulse_2s_infinite]">
          ★ Your next adventure begins before you leave home ★
        </div>
        <h1 className="text-4xl md:text-6xl font-retro text-retro-stroke text-rpg-gold font-bold tracking-tight mb-2 crt-flicker">
          JOURNEYQUEST
        </h1>
        <div className="px-4 py-1 bg-rpg-red border-2 border-black text-[9px] font-retro text-white shadow-pixel rotate-[-2deg] uppercase">
          AI Travel OS v1.0
        </div>
      </div>

      {/* Interactive Tabs */}
      <div className="w-full max-w-md bg-rpg-panel border-4 border-rpg-border p-6 shadow-pixel z-10 my-8">
        {activeTab === 'main' && (
          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={() => { selectOption(); onNewAdventure(); }}
              className="w-full flex items-center justify-center gap-3 py-4 bg-rpg-gold hover:bg-yellow-400 text-rpg-dark font-retro text-xs border-4 border-black shadow-pixel-gold transition-transform active:translate-y-1 active:shadow-none"
              aria-label="Start a new adventure"
            >
              <Play size={16} fill="black" aria-hidden />
              NEW ADVENTURE
            </button>

            <button
              type="button"
              disabled={!hasSaveState}
              onClick={() => { selectOption(); onContinue(); }}
              className={`w-full flex items-center justify-center gap-3 py-4 font-retro text-xs border-4 border-black transition-all ${
                hasSaveState
                  ? 'bg-rpg-green text-rpg-dark hover:bg-green-400 shadow-pixel-green active:translate-y-1 active:shadow-none'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-50'
              }`}
              aria-label={hasSaveState ? 'Continue saved journey' : 'No saved journey available'}
              aria-disabled={!hasSaveState}
            >
              <FileText size={16} aria-hidden />
              CONTINUE JOURNEY
            </button>

            <div className="grid grid-cols-2 gap-3 mt-2">
              <button
                onClick={() => { selectOption(); setActiveTab('multiplayer'); }}
                className="py-3 bg-rpg-panelLight border-4 border-rpg-border text-rpg-text hover:text-rpg-blue hover:border-rpg-blue font-retro text-[9px] shadow-pixel transition-transform active:translate-y-0.5"
              >
                <Users className="inline mr-1 -mt-0.5" size={12} />
                MULTIPLAYER
              </button>

              <button
                onClick={() => { selectOption(); setActiveTab('challenge'); }}
                className="py-3 bg-rpg-panelLight border-4 border-rpg-border text-rpg-text hover:text-rpg-purple hover:border-rpg-purple font-retro text-[9px] shadow-pixel transition-transform active:translate-y-0.5"
              >
                <Calendar className="inline mr-1 -mt-0.5" size={12} />
                DAILY CHALLENGE
              </button>
            </div>
          </div>
        )}

        {activeTab === 'multiplayer' && (
          <div className="flex flex-col gap-4">
            <h3 className="font-retro text-[11px] text-rpg-blue border-b-2 border-rpg-border pb-2 uppercase flex items-center gap-2">
              <Users size={14} /> Multiplayer Co-Op Lobby
            </h3>
            
            {!joinedRoom ? (
              <div className="flex flex-col gap-3">
                <p className="text-[10px] text-rpg-textMuted leading-relaxed">
                  Join a shared Guild Hall to plan itineraries, vote on Inns & Taverns, and chat in real-time with friends.
                </p>
                <input
                  type="text"
                  placeholder="Enter Room Code (e.g. QUEST-987)"
                  value={multiplayerCode}
                  onChange={(e) => setMultiplayerCode(e.target.value.toUpperCase())}
                  className="w-full bg-rpg-dark border-4 border-rpg-border p-3 text-rpg-gold font-retro text-[10px] focus:outline-none focus:border-rpg-blue"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => { selectOption(); setJoinedRoom(true); }}
                    className="flex-1 py-3 bg-rpg-blue hover:bg-blue-400 text-rpg-dark font-retro text-[10px] border-4 border-black shadow-[4px_4px_0_0_#1e6ca8] active:translate-y-0.5 active:shadow-none"
                  >
                    JOIN ROOM
                  </button>
                  <button
                    onClick={() => { selectOption(); setActiveTab('main'); }}
                    className="py-3 px-4 bg-rpg-panelLight hover:bg-rpg-border text-rpg-text font-retro text-[10px] border-4 border-black"
                  >
                    BACK
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-64 justify-between">
                <div className="bg-rpg-dark border-2 border-rpg-border p-2 rounded flex-1 overflow-y-auto font-mono text-[9px] mb-2 flex flex-col gap-1.5">
                  {messages.map((m, i) => (
                    <div key={i} className="leading-snug">
                      <span className={`font-retro text-[8px] ${
                        m.sender === 'System' ? 'text-rpg-purple' :
                        m.sender === 'You' ? 'text-rpg-green' : 'text-rpg-blue'
                      }`}>{m.sender}:</span> {m.text}
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1 bg-rpg-dark border-2 border-rpg-border p-2 text-rpg-text font-mono text-[10px] focus:outline-none focus:border-rpg-blue"
                  />
                  <button
                    type="submit"
                    className="px-3 bg-rpg-green text-rpg-dark font-retro text-[9px] border-2 border-black"
                  >
                    SEND
                  </button>
                </form>
                <button
                  onClick={() => { selectOption(); setJoinedRoom(false); }}
                  className="mt-3 py-1 bg-rpg-red text-white font-retro text-[8px] border-2 border-black"
                >
                  LEAVE LOBBY
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'challenge' && (
          <div className="flex flex-col gap-3">
            <h3 className="font-retro text-[11px] text-rpg-purple border-b-2 border-rpg-border pb-2 uppercase flex items-center gap-2">
              <Calendar size={14} /> Daily Challenges
            </h3>
            <div className="bg-rpg-dark border-2 border-rpg-border p-3 flex flex-col gap-2 shadow-pixel-in">
              <div className="text-[10px] font-retro text-rpg-gold">WEEKEND WARRIOR</div>
              <p className="text-[10px] text-rpg-textMuted leading-relaxed">
                Generate and pack for a 3-day quest to any Beach Kingdom in under 2 minutes.
              </p>
              <div className="text-[9px] text-rpg-green">REWARD: +300 Gold & "Speed Runner" Badge</div>
            </div>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => { selectOption(); onNewAdventure(); }}
                className="flex-1 py-3 bg-rpg-purple hover:bg-purple-400 text-white font-retro text-[10px] border-4 border-black shadow-[4px_4px_0_0_#8025ab]"
              >
                ACCEPT QUEST
              </button>
              <button
                onClick={() => { selectOption(); setActiveTab('main'); }}
                className="py-3 px-4 bg-rpg-panelLight hover:bg-rpg-border text-rpg-text font-retro text-[10px] border-4 border-black"
              >
                BACK
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer credits */}
      <div className="mb-4 text-center z-10">
        <p className="font-retro text-[7px] text-rpg-textMuted tracking-wider">
          © Gemini DeepMind Travel Syndicate. All Rights Reserved.
        </p>
      </div>

    </div>
  );
};
