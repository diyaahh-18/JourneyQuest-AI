import React, { useState } from 'react';
import type { Player } from '../types';
import { soundEffects } from '../utils/soundEffects';
import { Shield, Sparkles, Compass, Footprints, ChevronLeft, UserCheck } from 'lucide-react';

interface CharacterCreatorProps {
  onConfirm: (player: Player) => void;
  onBack: () => void;
}

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({ onConfirm, onBack }) => {
  const [name, setName] = useState('Adventurer');
  const [charClass, setCharClass] = useState<Player['characterClass']>('explorer');
  const [outfitColor, setOutfitColor] = useState('#22c55e'); // Green
  const [pet, setPet] = useState<Player['pet']>('cat');
  const [backpack, setBackpack] = useState<Player['backpack']>('canvas');
  const [travelStyle, setTravelStyle] = useState<Player['travelStyle']>('adventure');
  const [difficulty, setDifficulty] = useState<Player['difficulty']>('casual');

  const classes = [
    { id: 'explorer', name: 'Explorer', icon: <Compass className="text-rpg-blue" />, perk: '+10% Speed & Map vision' },
    { id: 'warrior', name: 'Warrior', icon: <Shield className="text-rpg-red" />, perk: '-15% Packing fatigue' },
    { id: 'mage', name: 'Mage', icon: <Sparkles className="text-rpg-purple" />, perk: 'Reveal hidden gem sites' },
    { id: 'rogue', name: 'Rogue', icon: <Footprints className="text-rpg-gold" />, perk: '10% discount at taverns' },
  ] as const;

  const pets = [
    { id: 'cat', name: 'Pixel Cat', emoji: '🐱', perk: '+5% Inn rest HP' },
    { id: 'dragon', name: 'Tiny Drake', emoji: '🐉', perk: 'Fire protection' },
    { id: 'slime', name: 'Blue Slime', emoji: '💧', perk: 'Rain immunity' },
    { id: 'none', name: 'No Pet', emoji: '❌', perk: 'Pure solo run' },
  ] as const;

  const backpacks = [
    { id: 'canvas', name: 'Canvas Pack', emoji: '🎒', perk: 'Standard slots' },
    { id: 'leather', name: 'Leather Satchel', emoji: '💼', perk: 'Extra inventory' },
    { id: 'golden', name: 'Gold Satchel', emoji: '👛', perk: 'Cosmetic aura' },
  ] as const;

  const colors = [
    { name: 'Forest Green', hex: '#22c55e' },
    { name: 'Ruby Red', hex: '#ef4444' },
    { name: 'Mana Blue', hex: '#3b82f6' },
    { name: 'Arcane Purple', hex: '#a855f7' },
    { name: 'Shadow Black', hex: '#1e293b' },
  ];

  const handleSelect = () => {
    soundEffects.playSelect();
  };

  const handleCreate = () => {
    if (!name.trim()) {
      soundEffects.playError();
      return;
    }
    soundEffects.playLevelUp();
    
    const startingGold = difficulty === 'casual' ? 2500 : 800;

    const newPlayer: Player = {
      name: name.trim(),
      characterClass: charClass,
      outfitColor,
      pet,
      backpack,
      travelStyle,
      difficulty,
      level: 1,
      xp: 0,
      gold: startingGold,
      completedKingdoms: [],
      badges: [],
      inventory: [],
      journal: []
    };

    onConfirm(newPlayer);
  };

  // Helper to render class pixel avatar as interactive SVG
  const renderPixelSprite = () => {
    let headColor = '#fed7aa'; // light skin
    let eyeColor = '#000';
    let hairColor = '#b45309'; // brown

    if (charClass === 'mage') hairColor = '#cbd5e1'; // grey wizard
    if (charClass === 'rogue') hairColor = '#475569'; // dark hood

    return (
      <svg viewBox="0 0 16 16" className="w-32 h-32 image-rendering-pixelated retro-float" style={{ shapeRendering: 'crispEdges' }}>
        {/* Shadow */}
        <ellipse cx="8" cy="14" rx="5" ry="1.5" fill="#000000" opacity="0.3" />
        
        {/* Boots */}
        <rect x="5" y="12" width="2" height="2" fill="#582f0e" />
        <rect x="9" y="12" width="2" height="2" fill="#582f0e" />

        {/* Outfit Body - color changes dynamically */}
        <rect x="5" y="7" width="6" height="5" fill={outfitColor} />
        {/* Chest Plate / Accents */}
        {charClass === 'warrior' && <rect x="7" y="8" width="2" height="3" fill="#94a3b8" />}
        {charClass === 'explorer' && <rect x="7" y="7" width="2" height="4" fill="#d97706" />}
        {charClass === 'mage' && <rect x="6" y="7" width="4" height="2" fill="#facc15" />}
        {charClass === 'rogue' && <rect x="5" y="7" width="6" height="2" fill="#0f172a" />}

        {/* Arms */}
        <rect x="4" y="8" width="1" height="3" fill={outfitColor} />
        <rect x="11" y="8" width="1" height="3" fill={outfitColor} />
        <rect x="4" y="11" width="1" height="1" fill={headColor} />
        <rect x="11" y="11" width="1" height="1" fill={headColor} />

        {/* Head */}
        <rect x="5" y="3" width="6" height="4" fill={headColor} />
        
        {/* Eyes */}
        <rect x="6" y="4" width="1" height="1" fill={eyeColor} />
        <rect x="9" y="4" width="1" height="1" fill={eyeColor} />

        {/* Hair / Headwear */}
        <rect x="5" y="2" width="6" height="1" fill={hairColor} />
        <rect x="4" y="3" width="1" height="2" fill={hairColor} />
        <rect x="11" y="3" width="1" height="2" fill={hairColor} />

        {/* Class Hat / Item */}
        {charClass === 'mage' && (
          <>
            <path d="M 4 2 L 12 2 L 8 0 Z" fill="#475569" />
            <circle cx="8" cy="1" r="0.5" fill="#facc15" />
          </>
        )}
        {charClass === 'explorer' && (
          <rect x="5" y="1" width="6" height="1" fill="#78350f" />
        )}
      </svg>
    );
  };

  return (
    <div className="w-full min-h-screen bg-rpg-dark bg-grid-pattern text-rpg-text p-6 flex flex-col items-center">
      
      {/* Header Navigation */}
      <div className="w-full max-w-4xl flex items-center justify-between border-b-4 border-rpg-border pb-4 mb-6">
        <button 
          onClick={() => { handleSelect(); onBack(); }}
          className="flex items-center gap-1.5 font-retro text-[9px] text-rpg-text hover:text-rpg-gold border-2 border-rpg-border px-3 py-2 bg-rpg-panel"
        >
          <ChevronLeft size={12} /> BACK
        </button>
        <h2 className="font-retro text-sm text-rpg-gold tracking-wider">ADVENTURER REGISTRY</h2>
        <div className="w-16"></div> {/* Spacer */}
      </div>

      {/* Main Grid Creator */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left column: Visual Avatar Rendering */}
        <div className="md:col-span-4 bg-rpg-panel border-4 border-rpg-border p-6 shadow-pixel flex flex-col items-center justify-center">
          <div className="w-full text-center border-b-2 border-rpg-border pb-3 mb-6">
            <span className="font-retro text-[10px] text-rpg-textMuted">AVATAR PREVIEW</span>
          </div>

          <div className="w-full aspect-square flex items-center justify-center bg-rpg-dark border-4 border-black shadow-pixel-in relative overflow-hidden mb-6">
            {renderPixelSprite()}
            
            {/* Pet rendering alongside */}
            {pet !== 'none' && (
              <div className="absolute bottom-4 right-4 text-3xl animate-bounce">
                {pets.find(p => p.id === pet)?.emoji}
              </div>
            )}

            {/* Backpack rendering */}
            <div className="absolute bottom-4 left-4 text-3xl">
              {backpacks.find(b => b.id === backpack)?.emoji}
            </div>
          </div>

          <div className="w-full text-center">
            <span className="font-retro text-xs text-rpg-gold">{name}</span>
            <div className="text-[9px] font-retro text-rpg-textMuted uppercase mt-1">
              Lv.1 {charClass}
            </div>
          </div>
        </div>

        {/* Right column: Form & Customization selectors */}
        <div className="md:col-span-8 bg-rpg-panel border-4 border-rpg-border p-6 shadow-pixel flex flex-col gap-6">
          
          {/* Name Field */}
          <div>
            <label className="block font-retro text-[10px] text-rpg-gold mb-2">CHARACTER NAME</label>
            <input
              type="text"
              maxLength={15}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-rpg-dark border-4 border-rpg-border p-3 text-rpg-text font-retro text-[11px] focus:outline-none focus:border-rpg-gold uppercase"
            />
          </div>

          {/* Class selection */}
          <div>
            <label className="block font-retro text-[10px] text-rpg-gold mb-2">CHOOSE CLASS</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {classes.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { handleSelect(); setCharClass(c.id); }}
                  className={`flex flex-col items-center gap-1.5 p-3 border-4 text-center transition-all ${
                    charClass === c.id 
                      ? 'border-rpg-gold bg-rpg-panelLight text-white shadow-pixel' 
                      : 'border-rpg-border bg-rpg-dark text-rpg-textMuted hover:border-rpg-borderActive'
                  }`}
                >
                  {c.icon}
                  <span className="font-retro text-[9px] font-bold">{c.name}</span>
                  <span className="text-[8px] leading-tight block text-rpg-green mt-1">{c.perk}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Outfit Color Selector */}
          <div>
            <label className="block font-retro text-[10px] text-rpg-gold mb-2">OUTFIT COLOR</label>
            <div className="flex flex-wrap gap-3">
              {colors.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => { handleSelect(); setOutfitColor(c.hex); }}
                  style={{ backgroundColor: c.hex }}
                  className={`w-8 h-8 border-4 transition-transform hover:scale-105 ${
                    outfitColor === c.hex ? 'border-white scale-110 shadow-pixel' : 'border-black'
                  }`}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Secondary selection row (Pet, Backpack, Difficulty) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pet */}
            <div>
              <label className="block font-retro text-[10px] text-rpg-gold mb-2">PET COMPANION</label>
              <select
                value={pet}
                onChange={(e) => { handleSelect(); setPet(e.target.value as Player['pet']); }}
                className="w-full bg-rpg-dark border-4 border-rpg-border p-2 text-rpg-text font-retro text-[10px] focus:outline-none focus:border-rpg-gold"
              >
                {pets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.emoji} {p.name} ({p.perk})
                  </option>
                ))}
              </select>
            </div>

            {/* Backpack */}
            <div>
              <label className="block font-retro text-[10px] text-rpg-gold mb-2">BACKPACK RELIC</label>
              <select
                value={backpack}
                onChange={(e) => { handleSelect(); setBackpack(e.target.value as Player['backpack']); }}
                className="w-full bg-rpg-dark border-4 border-rpg-border p-2 text-rpg-text font-retro text-[10px] focus:outline-none focus:border-rpg-gold"
              >
                {backpacks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.emoji} {b.name} ({b.perk})
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block font-retro text-[10px] text-rpg-gold mb-2">DIFFICULTY</label>
              <select
                value={difficulty}
                onChange={(e) => { handleSelect(); setDifficulty(e.target.value as Player['difficulty']); }}
                className="w-full bg-rpg-dark border-4 border-rpg-border p-2 text-rpg-text font-retro text-[10px] focus:outline-none focus:border-rpg-gold"
              >
                <option value="casual">Casual (2500 Gold)</option>
                <option value="survival">Survivalist (800 Gold)</option>
              </select>
            </div>
          </div>

          {/* Travel Style Selector */}
          <div>
            <label className="block font-retro text-[10px] text-rpg-gold mb-2">TRAVEL STYLE PREFERENCE</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {(['adventure', 'luxury', 'family', 'solo', 'budget'] as const).map((style) => (
                <button
                  key={style}
                  onClick={() => { handleSelect(); setTravelStyle(style); }}
                  className={`py-2 border-4 font-retro text-[8px] uppercase ${
                    travelStyle === style 
                      ? 'border-rpg-gold bg-rpg-panelLight text-white shadow-pixel' 
                      : 'border-rpg-border bg-rpg-dark text-rpg-textMuted hover:border-rpg-borderActive'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Create Button */}
          <button
            onClick={handleCreate}
            className="w-full flex items-center justify-center gap-2 py-4 bg-rpg-green hover:bg-green-400 text-rpg-dark font-retro text-xs border-4 border-black shadow-pixel-green mt-4 active:translate-y-1 active:shadow-none"
          >
            <UserCheck size={16} />
            REGISTER TRAVEL ADVENTURER
          </button>

        </div>
      </div>

    </div>
  );
};
