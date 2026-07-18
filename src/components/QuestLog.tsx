import React, { useState } from 'react';
import type { Player, DestinationQuest } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { formatQuestExport, timeSlotEmoji, timeSlotLabel } from '../utils/travelLore';
import { BookOpen, Award, CheckSquare, Square, Share2, Check, Clock } from 'lucide-react';
import { onEnterOrSpace } from '../utils/a11y';

interface QuestLogProps {
  player: Player;
  quest: DestinationQuest;
  onUpdatePlayer: (updatedPlayer: Player) => void;
  onTaskToggle: (dayIndex: number, taskId: string, completed: boolean) => void;
}

export const QuestLog: React.FC<QuestLogProps> = ({
  player,
  quest,
  onUpdatePlayer,
  onTaskToggle,
}) => {
  const [selectedDay, setSelectedDay] = useState(1);
  const [levelUpAlert, setLevelUpAlert] = useState<{ show: boolean; badge: string } | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('timeline');
  const [copied, setCopied] = useState(false);

  const activeDayQuest = quest.itinerary.find(d => d.day === selectedDay) || quest.itinerary[0];

  const handleToggle = (taskId: string, currentCompleted: boolean, xpReward: number) => {
    const nextCompleted = !currentCompleted;
    
    // Play sounds
    if (nextCompleted) {
      soundEffects.playCoin();
    } else {
      soundEffects.playSelect();
    }

    // Report change back to main state
    onTaskToggle(selectedDay - 1, taskId, nextCompleted);

    // Compute updated XP
    let newXp = player.xp + (nextCompleted ? xpReward : -xpReward);
    let newLevel = player.level;
    let newBadges = [...player.badges];

    // Simple level up thresholds (every 300 XP is a level up)
    const xpThreshold = 300;
    
    if (newXp >= newLevel * xpThreshold) {
      newLevel += 1;
      soundEffects.playLevelUp();
      
      // Unlock a badge
      let badgeName = '';
      if (newLevel === 2) badgeName = 'Novice Explorer 🧭';
      else if (newLevel === 3) badgeName = 'Tavern Regular 🍜';
      else if (newLevel === 4) badgeName = 'Boss Slayer ⚔️';
      else badgeName = 'Elite Traveler 👑';

      if (!newBadges.includes(badgeName)) {
        newBadges.push(badgeName);
        setLevelUpAlert({ show: true, badge: badgeName });
      }
    } else if (newXp < (newLevel - 1) * xpThreshold && newLevel > 1) {
      newLevel -= 1; // Level down if unchecked
    }

    onUpdatePlayer({
      ...player,
      level: newLevel,
      xp: Math.max(0, newXp),
      badges: newBadges,
    });
  };

  const getXPPercentage = () => {
    const threshold = 300;
    const currentLevelXp = player.xp % threshold;
    return (currentLevelXp / threshold) * 100;
  };

  const exportScroll = async () => {
    const text = formatQuestExport(
      quest.kingdomName,
      quest.destination,
      quest.duration,
      quest.budget,
      quest.itinerary,
      quest.packingList
    );
    try {
      await navigator.clipboard.writeText(text);
      soundEffects.playCoin();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      soundEffects.playError();
    }
  };

  const dayDone = activeDayQuest.tasks.filter((t) => t.completed).length;
  const dayTotal = activeDayQuest.tasks.length;

  const sortedTasks = [...activeDayQuest.tasks].sort((a, b) => {
    const order = ['dawn', 'morning', 'afternoon', 'evening', 'night'];
    return order.indexOf(a.timeOfDay || 'morning') - order.indexOf(b.timeOfDay || 'morning');
  });

  return (
    <div className="w-full bg-rpg-panel border-4 border-rpg-border p-5 shadow-pixel flex flex-col gap-5 select-none">
      
      {/* XP Bar Header */}
      <div className="bg-rpg-dark border-4 border-black p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-pixel-in">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-rpg-gold border-2 border-black flex items-center justify-center font-retro text-base text-black rounded-sm shadow-pixel">
            {player.level}
          </div>
          <div>
            <span className="font-retro text-[9px] text-rpg-gold block uppercase">{player.name} THE {player.characterClass}</span>
            <span className="font-retro text-[8px] text-rpg-textMuted uppercase">EXPEDITION EXPERIENCE LOG</span>
          </div>
        </div>

        {/* XP Bar slider */}
        <div className="flex-1 max-w-md">
          <div className="flex justify-between font-retro text-[8px] text-rpg-text mb-1">
            <span>XP: {player.xp}</span>
            <span>NEXT LEVEL: {player.level * 300} XP</span>
          </div>
          <div className="w-full bg-rpg-panelLight border-2 border-black h-5 relative flex items-center">
            <div 
              className="bg-rpg-blue h-full transition-all duration-300"
              style={{ width: `${getXPPercentage()}%` }}
            ></div>
            <div className="absolute inset-0 flex items-center justify-center font-retro text-[8px] text-white">
              {Math.round(getXPPercentage())}%
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={exportScroll}
          className="flex items-center gap-1.5 font-retro text-[8px] border-2 border-rpg-border px-3 py-2 bg-rpg-panelLight hover:border-rpg-gold text-rpg-gold"
          title="Copy itinerary as text"
          aria-label={copied ? 'Itinerary copied to clipboard' : 'Copy itinerary to clipboard'}
        >
          {copied ? <Check size={12} aria-hidden /> : <Share2 size={12} aria-hidden />}
          {copied ? 'COPIED!' : 'SHARE SCROLL'}
        </button>
      </div>

      {/* Day Select Tabs */}
      <div className="flex border-b-4 border-rpg-border pb-1 overflow-x-auto gap-2 items-end">
        {quest.itinerary.map(d => {
          const done = d.tasks.filter((t) => t.completed).length;
          return (
            <button
              key={d.day}
              onClick={() => { soundEffects.playSelect(); setSelectedDay(d.day); }}
              className={`px-4 py-2 font-retro text-[9px] border-t-4 border-x-4 border-black transition-all ${
                selectedDay === d.day
                  ? 'bg-rpg-panelLight text-rpg-gold -mb-1 pt-3'
                  : 'bg-rpg-dark text-rpg-textMuted hover:text-white'
              }`}
            >
              DAY {d.day}
              <span className="block text-[6px] mt-0.5 opacity-70">{done}/{d.tasks.length}</span>
            </button>
          );
        })}
        <div className="ml-auto flex gap-1 pb-1">
          <button
            type="button"
            onClick={() => { soundEffects.playSelect(); setViewMode('timeline'); }}
            className={`px-2 py-1 font-retro text-[7px] border ${viewMode === 'timeline' ? 'border-rpg-gold text-rpg-gold' : 'border-rpg-border text-rpg-textMuted'}`}
          >
            TIMELINE
          </button>
          <button
            type="button"
            onClick={() => { soundEffects.playSelect(); setViewMode('list'); }}
            className={`px-2 py-1 font-retro text-[7px] border ${viewMode === 'list' ? 'border-rpg-gold text-rpg-gold' : 'border-rpg-border text-rpg-textMuted'}`}
          >
            LIST
          </button>
        </div>
      </div>

      {/* Active Day Quest Log */}
      <div className="bg-rpg-dark border-4 border-rpg-border p-4 shadow-pixel-in min-h-[220px]">
        <div className="font-retro text-xs text-rpg-gold border-b border-rpg-border pb-2 mb-4 flex items-center justify-between gap-2 uppercase flex-wrap">
          <span className="flex items-center gap-1.5">
            <BookOpen size={14} /> {activeDayQuest.title}
          </span>
          <span className="font-retro text-[8px] text-rpg-textMuted normal-case">
            {dayDone}/{dayTotal} cleared
          </span>
        </div>

        {viewMode === 'timeline' ? (
          <div className="relative flex flex-col gap-0 pl-2">
            <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-rpg-border" />
            {sortedTasks.map((task) => (
              <div key={task.id} className="relative flex gap-3 pb-4">
                <div className="relative z-10 w-8 h-8 shrink-0 rounded-full bg-rpg-panel border-2 border-rpg-border flex items-center justify-center text-sm">
                  {task.timeOfDay ? timeSlotEmoji(task.timeOfDay) : '⏱'}
                </div>
                <div
                  role="checkbox"
                  aria-checked={task.completed}
                  tabIndex={0}
                  aria-label={`${task.completed ? 'Completed' : 'Incomplete'}: ${task.text}`}
                  onClick={() => handleToggle(task.id, task.completed, task.xpReward)}
                  onKeyDown={(e) =>
                    onEnterOrSpace(e, () => handleToggle(task.id, task.completed, task.xpReward))
                  }
                  className={`flex-1 p-3 border-2 cursor-pointer transition-all ${
                    task.completed
                      ? 'bg-rpg-panelLight border-rpg-green opacity-70'
                      : 'bg-rpg-panel border-rpg-border hover:border-rpg-borderActive'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1 font-retro text-[7px] text-rpg-textMuted">
                    <Clock size={9} />
                    {task.timeOfDay ? timeSlotLabel(task.timeOfDay) : 'Flexible'}
                    {task.estimatedMinutes ? ` · ~${task.estimatedMinutes}m` : ''}
                  </div>
                  <div className="flex items-start gap-2">
                    {task.completed ? (
                      <CheckSquare size={14} className="text-rpg-green shrink-0 mt-0.5" />
                    ) : (
                      <Square size={14} className="text-rpg-gold shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <span className={`font-mono text-xs block ${task.completed ? 'line-through text-rpg-textMuted' : 'text-rpg-text'}`}>
                        {task.text}
                      </span>
                      {task.locationHint && (
                        <span className="font-retro text-[7px] text-rpg-blue block mt-1">📍 {task.locationHint}</span>
                      )}
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`text-[7px] font-retro px-1.5 py-0.5 border ${
                          task.type === 'boss' ? 'bg-rpg-red border-red-800 text-white' :
                          task.type === 'tavern' ? 'bg-rpg-gold border-yellow-700 text-black' :
                          'bg-rpg-blue border-blue-900 text-white'
                        }`}>
                          {task.type.toUpperCase()}
                        </span>
                        <span className="text-[8px] font-retro text-rpg-green">+{task.xpReward} XP</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {activeDayQuest.tasks.map((task) => (
              <div
                key={task.id}
                role="checkbox"
                aria-checked={task.completed}
                tabIndex={0}
                aria-label={`${task.completed ? 'Completed' : 'Incomplete'}: ${task.text}`}
                onClick={() => handleToggle(task.id, task.completed, task.xpReward)}
                onKeyDown={(e) =>
                  onEnterOrSpace(e, () => handleToggle(task.id, task.completed, task.xpReward))
                }
                className={`flex items-start gap-3 p-3 border-2 cursor-pointer transition-all ${
                  task.completed
                    ? 'bg-rpg-panelLight border-rpg-green opacity-70'
                    : 'bg-rpg-panel border-rpg-border hover:border-rpg-borderActive'
                }`}
              >
                <div className="mt-0.5 text-rpg-gold flex-shrink-0">
                  {task.completed ? (
                    <CheckSquare size={16} className="text-rpg-green" />
                  ) : (
                    <Square size={16} />
                  )}
                </div>

                <div className="flex-1">
                  <span className={`font-mono text-xs block ${task.completed ? 'line-through text-rpg-textMuted' : 'text-rpg-text'}`}>
                    {task.text}
                  </span>
                  
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className={`text-[7px] font-retro px-1.5 py-0.5 border ${
                      task.type === 'boss' ? 'bg-rpg-red border-red-800 text-white' :
                      task.type === 'tavern' ? 'bg-rpg-gold border-yellow-700 text-black' :
                      'bg-rpg-blue border-blue-900 text-white'
                    }`}>
                      {task.type.toUpperCase()}
                    </span>
                    <span className="text-[8px] font-retro text-rpg-green">+{task.xpReward} XP</span>
                    {task.timeOfDay && (
                      <span className="text-[7px] font-retro text-rpg-textMuted">
                        {timeSlotEmoji(task.timeOfDay)} {timeSlotLabel(task.timeOfDay)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* LEVEL UP MODAL */}
      {levelUpAlert && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-6 z-50">
          <div className="w-full max-w-sm bg-rpg-panel border-4 border-rpg-gold p-6 shadow-pixel text-center flex flex-col items-center gap-4 animate-bounce">
            <div className="text-4xl">👑✨</div>
            <span className="font-retro text-sm text-rpg-gold crt-flicker">LEVEL UP CELEBRATION!</span>
            <p className="font-retro text-[10px] leading-relaxed text-white">
              Congratulations! Your travel reputation has risen to Level {player.level}!
            </p>
            <div className="bg-rpg-dark border-4 border-black p-3 text-center text-xs font-retro text-rpg-green w-full shadow-pixel-in flex items-center justify-center gap-2">
              <Award size={16} /> {levelUpAlert.badge}
            </div>
            <button
              onClick={() => { soundEffects.playCoin(); setLevelUpAlert(null); }}
              className="pixel-btn pixel-btn-gold px-8 mt-2"
            >
              PROCEED, HERO!
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
