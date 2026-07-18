import React, { useRef, useEffect, useState } from 'react';
import type { Player, DestinationQuest } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { CloudSun, Moon, Sun, CloudRain, Snowflake, Wind, Play } from 'lucide-react';

interface WorldMapProps {
  player: Player;
  quest: DestinationQuest;
  onEnterKingdom: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({ player, quest, onEnterKingdom }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [timeOfDay, setTimeOfDay] = useState<'day' | 'sunset' | 'night'>('day');
  const weather = quest.weather;
  const [arrived, setArrived] = useState(false);
  const [charPos, setCharPos] = useState({ x: 120, y: 180 }); // Center village
  
  // Target position on map depending on kingdom
  const getTargetCoords = () => {
    const dest = quest.destination.toLowerCase();
    if (dest.includes('japan') || dest.includes('sakura')) return { x: 380, y: 100 }; // Top Right Forest
    if (dest.includes('goa') || dest.includes('beach') || dest.includes('coast')) return { x: 80, y: 220 }; // Bottom Left Coast
    if (dest.includes('paris') || dest.includes('royal')) return { x: 260, y: 90 }; // Center Top Royal
    if (dest.includes('dubai') || dest.includes('desert')) return { x: 420, y: 260 }; // Bottom Right Desert
    return { x: 240, y: 220 }; // Fallback center bottom
  };

  const targetCoords = getTargetCoords();

  // Handle Day/Night Cycle transition loop
  useEffect(() => {
    const cycle = ['day', 'sunset', 'night'] as const;
    const interval = setInterval(() => {
      setTimeOfDay(prev => {
        const nextIdx = (cycle.indexOf(prev) + 1) % cycle.length;
        return cycle[nextIdx];
      });
    }, 12000); // Cycle every 12 seconds
    return () => clearInterval(interval);
  }, []);

  // Character movement animation towards target
  useEffect(() => {
    let startX = 240; // Village Center
    let startY = 160;
    let currentStep = 0;
    const totalSteps = 120; // 2 seconds animation at 60fps

    const moveTimer = setInterval(() => {
      currentStep++;
      const ratio = currentStep / totalSteps;

      // Linear interpolation with a slight bounce
      const nextX = startX + (targetCoords.x - startX) * ratio;
      // Parabolic arc for vertical movement (jump walk)
      const jumpHeight = 15;
      const nextY = startY + (targetCoords.y - startY) * ratio - Math.abs(Math.sin(ratio * Math.PI * 8)) * jumpHeight;

      setCharPos({ x: nextX, y: nextY });

      // Footstep ticking sound effect
      if (currentStep % 15 === 0 && currentStep < totalSteps) {
        soundEffects.playSelect();
      }

      if (currentStep >= totalSteps) {
        clearInterval(moveTimer);
        setCharPos({ x: targetCoords.x, y: targetCoords.y });
        setArrived(true);
        soundEffects.playCoin(); // Celebrate arrival
      }
    }, 30);

    return () => clearInterval(moveTimer);
  }, [quest]);

  // Main Canvas Render loop (Map, Fog of war, weather, day/night)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId: number;
    let particleOffset = 0;

    // Grid sizes
    const width = canvas.width;
    const height = canvas.height;
    const tileSize = 20;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw procedural tile map grid
      for (let x = 0; x < width; x += tileSize) {
        for (let y = 0; y < height; y += tileSize) {
          // Default grass
          ctx.fillStyle = '#1c4a27'; // Dark forest grass
          
          // Mountain region (Top grid)
          if (y < 60) {
            ctx.fillStyle = '#2f3542'; // Dark stone
          }
          // Ocean region (Bottom-left coast)
          else if (x < 120 && y > 180) {
            ctx.fillStyle = '#0f386b'; // Ocean blue
          }
          // Desert region (Bottom-right desert)
          else if (x > 320 && y > 200) {
            ctx.fillStyle = '#d97706'; // Golden desert sand
          }
          // Snowy region (Top-right peaks)
          else if (x > 340 && y < 80) {
            ctx.fillStyle = '#f8fafc'; // Snowy white
          }
          
          ctx.fillRect(x, y, tileSize, tileSize);
          
          // Draw grid borders very faintly
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, tileSize, tileSize);
        }
      }

      // 2. Draw map decorations (procedural shapes representing mountains, trees, castles)
      // Mountains
      drawMountain(ctx, 40, 40, 25);
      drawMountain(ctx, 100, 30, 20);
      drawMountain(ctx, 160, 40, 30);
      drawMountain(ctx, 400, 30, 25, true); // Snow mountain

      // Trees in forest (Left/Center)
      drawTree(ctx, 180, 100);
      drawTree(ctx, 210, 120);
      drawTree(ctx, 140, 90);
      drawTree(ctx, 360, 140); // Sakura tree area

      // Desert Cactus
      drawCactus(ctx, 380, 240);
      drawCactus(ctx, 430, 220);

      // Water Waves
      drawWave(ctx, 40, 220, particleOffset);
      drawWave(ctx, 90, 260, particleOffset + 2);

      // Center Village Castle (Starting Point)
      drawCastle(ctx, 240, 160, '🏰', 'Village');

      // 3. Draw Destination Kingdom
      let kingdomEmoji = quest.emoji;
      let kingdomLabel = quest.kingdomName;
      drawCastle(ctx, targetCoords.x, targetCoords.y, kingdomEmoji, kingdomLabel);

      // 4. Draw Animated Player Character
      drawPlayer(ctx, charPos.x, charPos.y, player.outfitColor);

      // 5. Ambient Day/Night Lighting Overlay
      if (timeOfDay === 'sunset') {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.25)'; // Orange sunset glow
        ctx.fillRect(0, 0, width, height);
      } else if (timeOfDay === 'night') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)'; // Dark night overlay
        ctx.fillRect(0, 0, width, height);

        // Twinkling stars
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 15; i++) {
          const starX = (Math.sin(i + particleOffset * 0.05) * 0.5 + 0.5) * width;
          const starY = (Math.cos(i * 3 + particleOffset * 0.02) * 0.5 + 0.5) * height;
          if (Math.random() > 0.3) {
            ctx.fillRect(starX, starY, 2, 2);
          }
        }
      }

      // 6. Fog of War Cloud dissipation overlay
      // We clear the clouds around the center village and target coordinates
      const cloudGrad = ctx.createRadialGradient(240, 160, 60, 240, 160, 200);
      cloudGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      cloudGrad.addColorStop(1, 'rgba(230, 230, 240, 0.85)');

      // Draw clouds except where character cleared
      ctx.save();
      ctx.beginPath();
      ctx.arc(240, 160, 90, 0, Math.PI * 2);
      ctx.arc(targetCoords.x, targetCoords.y, 90, 0, Math.PI * 2);
      ctx.rect(0, 0, width, height);
      ctx.clip('evenodd');
      ctx.fillStyle = 'rgba(241, 245, 249, 0.8)'; // Soft cloud fog
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // 7. Weather effects animation overlay
      particleOffset += 1;
      if (weather === 'rainy') {
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 40; i++) {
          const rx = (i * 17 + particleOffset * 3) % width;
          const ry = (i * 23 + particleOffset * 8) % height;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 3, ry + 12);
          ctx.stroke();
        }
      } else if (weather === 'snowy') {
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 45; i++) {
          const sx = (i * 13 + Math.sin(particleOffset * 0.02 + i) * 15) % width;
          const sy = (i * 11 + particleOffset * 2) % height;
          ctx.beginPath();
          ctx.arc(sx, sy, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (weather === 'stormy') {
        // Sandstorm (dusty brown winds sweeping)
        ctx.fillStyle = 'rgba(196, 126, 26, 0.15)';
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = 'rgba(217, 119, 6, 0.3)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 15; i++) {
          const wx = (i * 45 + particleOffset * 9) % width;
          const wy = (i * 31 + Math.sin(particleOffset * 0.05 + i) * 10) % height;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + 40, wy + 2);
          ctx.stroke();
        }
      } else if (weather === 'sunny') {
        // Subtle diagonal solar flares
        const flareGrad = ctx.createLinearGradient(0, 0, width, height);
        flareGrad.addColorStop(0, 'rgba(253, 224, 71, 0.08)');
        flareGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = flareGrad;
        ctx.fillRect(0, 0, width, height);
      }

      animFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animFrameId);
    };
  }, [quest, timeOfDay, weather, charPos]);

  // Drawing helpers for procedural pixel-style elements on canvas
  const drawMountain = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, isSnow = false) => {
    ctx.beginPath();
    ctx.moveTo(x, y + size);
    ctx.lineTo(x + size, y - size);
    ctx.lineTo(x + size * 2, y + size);
    ctx.closePath();
    ctx.fillStyle = isSnow ? '#64748b' : '#334155';
    ctx.fill();
    
    // Mountain cap
    if (isSnow) {
      ctx.beginPath();
      ctx.moveTo(x + size * 0.6, y + size * 0.2);
      ctx.lineTo(x + size, y - size);
      ctx.lineTo(x + size * 1.4, y + size * 0.2);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  };

  const drawTree = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    // Trunk
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 2, y, 4, 10);
    // Leaves
    ctx.beginPath();
    ctx.arc(x, y - 4, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#15803d';
    ctx.fill();
  };

  const drawCactus = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = '#166534';
    ctx.fillRect(x - 2, y, 4, 15);
    ctx.fillRect(x - 6, y + 4, 4, 3);
    ctx.fillRect(x - 6, y + 2, 2, 4);
    ctx.fillRect(x + 2, y + 7, 4, 3);
    ctx.fillRect(x + 4, y + 5, 2, 4);
  };

  const drawWave = (ctx: CanvasRenderingContext2D, x: number, y: number, offset: number) => {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const cycle = Math.sin(offset * 0.05) * 5;
    ctx.moveTo(x + cycle, y);
    ctx.quadraticCurveTo(x + 10 + cycle, y - 4, x + 20 + cycle, y);
    ctx.stroke();
  };

  const drawCastle = (ctx: CanvasRenderingContext2D, x: number, y: number, emoji: string, name: string) => {
    ctx.font = '22px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, x, y);

    // Label banner
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(name.substring(0, 15).toUpperCase(), x, y + 22);
  };

  const drawPlayer = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string) => {
    // Small pixel figure
    ctx.fillStyle = '#fed7aa'; // head
    ctx.fillRect(x - 4, y - 10, 8, 8);
    ctx.fillStyle = '#000000'; // eyes
    ctx.fillRect(x - 3, y - 8, 2, 2);
    ctx.fillRect(x + 1, y - 8, 2, 2);
    
    ctx.fillStyle = color; // shirt
    ctx.fillRect(x - 5, y - 2, 10, 8);
    
    ctx.fillStyle = '#451a03'; // boots
    ctx.fillRect(x - 4, y + 6, 3, 3);
    ctx.fillRect(x + 1, y + 6, 3, 3);
  };

  return (
    <div className="w-full min-h-screen bg-rpg-dark p-6 flex flex-col items-center select-none">
      
      {/* HUD Header */}
      <div className="w-full max-w-4xl bg-rpg-panel border-4 border-rpg-border p-4 mb-4 shadow-pixel flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🧙‍♂️</span>
          <div>
            <span className="font-retro text-[9px] text-rpg-gold block">OVERWORLD ADVENTURE</span>
            <div className="font-retro text-xs text-white uppercase leading-snug">
              Traveling to {quest.kingdomName}
            </div>
          </div>
        </div>

        {/* Ambient Selectors */}
        <div className="flex items-center gap-3">
          {/* Time indicator */}
          <div className="flex items-center gap-1.5 bg-rpg-dark border-2 border-rpg-border px-3 py-1.5 font-retro text-[8px] text-rpg-text">
            {timeOfDay === 'day' && <Sun size={12} className="text-yellow-400" />}
            {timeOfDay === 'sunset' && <CloudSun size={12} className="text-orange-400" />}
            {timeOfDay === 'night' && <Moon size={12} className="text-indigo-400" />}
            <span className="uppercase">{timeOfDay}CYCLE</span>
          </div>

          {/* Weather indicator */}
          <div className="flex items-center gap-1.5 bg-rpg-dark border-2 border-rpg-border px-3 py-1.5 font-retro text-[8px] text-rpg-text">
            {weather === 'sunny' && <Sun size={12} className="text-yellow-300 animate-spin" style={{ animationDuration: '6s' }} />}
            {weather === 'rainy' && <CloudRain size={12} className="text-blue-400" />}
            {weather === 'snowy' && <Snowflake size={12} className="text-slate-100" />}
            {weather === 'stormy' && <Wind size={12} className="text-amber-600" />}
            <span className="uppercase">{weather}</span>
          </div>
        </div>
      </div>

      {/* Overworld Canvas Box */}
      <div className="w-full max-w-4xl bg-black border-4 border-black shadow-pixel-in relative overflow-hidden flex items-center justify-center">
        <canvas 
          ref={canvasRef} 
          width={480} 
          height={320} 
          className="w-full max-h-[500px] object-contain image-rendering-pixelated bg-[#102d18]"
        />
        
        {/* Clouds drift text overlay */}
        {!arrived && (
          <div className="absolute top-4 left-4 bg-rpg-panelLight border-2 border-black p-2 font-retro text-[8px] text-white shadow-pixel animate-pulse">
            🚶 EXPEDITION IN PROGRESS...
          </div>
        )}
      </div>

      {/* Travel Actions Console */}
      <div className="w-full max-w-4xl mt-4">
        {arrived ? (
          <button
            onClick={() => { soundEffects.playLevelUp(); onEnterKingdom(); }}
            className="w-full py-4 bg-rpg-green hover:bg-green-400 text-rpg-dark font-retro text-xs border-4 border-black shadow-pixel-green flex items-center justify-center gap-2 animate-bounce"
          >
            <Play size={16} fill="black" />
            ENTER {quest.kingdomName.toUpperCase()}
          </button>
        ) : (
          <div className="w-full bg-rpg-panel border-4 border-rpg-border p-4 text-center font-retro text-[9px] text-rpg-textMuted uppercase">
            🕰️ Character is traversing the wilderness. Fog of war is dissipating...
          </div>
        )}
      </div>

    </div>
  );
};
