import type {
  DayForecast,
  PhraseCard,
  RandomEvent,
  SurvivalKit,
  TaskTimeSlot,
} from '../types';

const TIME_CYCLE: TaskTimeSlot[] = ['morning', 'afternoon', 'evening', 'night', 'dawn'];

export function assignTimeSlots<T extends { type: string }>(
  tasks: T[]
): (T & { timeOfDay: TaskTimeSlot; estimatedMinutes: number })[] {
  return tasks.map((t, i) => {
    let timeOfDay = TIME_CYCLE[i % TIME_CYCLE.length];
    if (t.type === 'tavern') timeOfDay = i === 0 ? 'morning' : 'evening';
    if (t.type === 'boss') timeOfDay = 'afternoon';
    const estimatedMinutes =
      t.type === 'boss' ? 180 : t.type === 'tavern' ? 75 : 90;
    return { ...t, timeOfDay, estimatedMinutes };
  });
}

export function timeSlotLabel(slot: TaskTimeSlot): string {
  const map: Record<TaskTimeSlot, string> = {
    dawn: 'Dawn 05:30',
    morning: 'Morning 09:00',
    afternoon: 'Afternoon 13:30',
    evening: 'Evening 18:00',
    night: 'Night 21:00',
  };
  return map[slot];
}

export function timeSlotEmoji(slot: TaskTimeSlot): string {
  const map: Record<TaskTimeSlot, string> = {
    dawn: '🌅',
    morning: '☀️',
    afternoon: '🌤',
    evening: '🌆',
    night: '🌙',
  };
  return map[slot];
}

type LorePack = {
  localCurrency: string;
  currencyRateNote: string;
  emergencyNumber: string;
  embassyTip: string;
  waterFoodTip: string;
  scamsToAvoid: string[];
  weatherAlert: string;
  phrases: Omit<PhraseCard, 'id'>[];
};

const DEFAULT_LORE: LorePack = {
  localCurrency: 'Local Coins',
  currencyRateNote: 'Carry mixed cash + card. ATMs often charge a small portal tax.',
  emergencyNumber: '112 / local emergency line',
  embassyTip: 'Save your embassy or consulate address offline before departure.',
  waterFoodTip: 'Start with bottled water if unsure. Street food: busy stalls = fresher pots.',
  scamsToAvoid: [
    'Unsolicited "help" near ticket portals',
    'Too-good taxi quotes without meter runes',
    'QR payment requests from strangers',
  ],
  weatherAlert: 'Check the morning forecast scroll before boss hikes.',
  phrases: [
    { local: 'Hello', english: 'Hello', situation: 'Greeting NPCs' },
    { local: 'Thank you', english: 'Thank you', situation: 'Leaving taverns' },
    { local: 'How much?', english: 'How much?', situation: 'Merchant haggling' },
    { local: 'Help!', english: 'Help!', situation: 'Emergency' },
  ],
};

const LORE_BY_KEY: Record<string, LorePack> = {
  japan: {
    localCurrency: 'JPY (Yen)',
    currencyRateNote: '~150 JPY ≈ 1 USD. Many shrines & ramen dens are cash-first.',
    emergencyNumber: '110 (police) · 119 (fire/ambulance)',
    embassyTip: 'Register trip advice with your embassy if staying over a week.',
    waterFoodTip: 'Tap water is safe. Konbini food is legendary HP recovery.',
    scamsToAvoid: [
      'Overpriced "tourist only" taxi detours',
      'Fake temple donation pressure',
      'Unlicensed tour touts at major stations',
    ],
    weatherAlert: 'June rains & summer humidity — pack a compact water shield.',
    phrases: [
      { local: 'こんにちは', english: 'Hello', pronunciation: 'Konnichiwa', situation: 'Day greeting' },
      { local: 'ありがとうございます', english: 'Thank you very much', pronunciation: 'Arigatou gozaimasu', situation: 'Respect buff' },
      { local: 'すみません', english: 'Excuse me / Sorry', pronunciation: 'Sumimasen', situation: 'Crowds & shops' },
      { local: 'いくらですか？', english: 'How much is it?', pronunciation: 'Ikura desu ka?', situation: 'Merchants' },
      { local: '助けて！', english: 'Help!', pronunciation: 'Tasukete!', situation: 'Emergency' },
    ],
  },
  goa: {
    localCurrency: 'INR (Rupees)',
    currencyRateNote: '~83 INR ≈ 1 USD. Small beach shacks prefer cash.',
    emergencyNumber: '112 · Tourist police in major beaches',
    embassyTip: 'Keep passport photocopy separate from the original scroll.',
    waterFoodTip: 'Bottled water recommended. Choose busy seafood grills.',
    scamsToAvoid: [
      'Scooter rental deposit traps',
      'Fake "government" beach fees',
      'Unmetered late-night taxis',
    ],
    weatherAlert: 'Monsoon season can flood trails — check ferry/portal status.',
    phrases: [
      { local: 'Namaste', english: 'Hello', situation: 'Greeting' },
      { local: 'Dhanyavad', english: 'Thank you', situation: 'Gratitude' },
      { local: 'Kitna hai?', english: 'How much?', situation: 'Bargaining' },
      { local: 'Como vai?', english: 'How are you? (local Portuguese flavor)', situation: 'Friendly banter' },
      { local: 'Help!', english: 'Help!', situation: 'Emergency' },
    ],
  },
  paris: {
    localCurrency: 'EUR (Euro)',
    currencyRateNote: '~0.90 EUR ≈ 1 USD. Cards widely accepted; keep coins for toilets.',
    emergencyNumber: '112 · 17 (police)',
    embassyTip: 'Photo your passport & EHIC/insurance card before metro runs.',
    waterFoodTip: 'Tap water is fine. Bakery lines = quality signal.',
    scamsToAvoid: [
      'Petition / friendship bracelet rings near landmarks',
      'Pickpockets on Metro Line 1',
      'Fake ticket inspectors',
    ],
    weatherAlert: 'Sudden rain debuffs are common — trench cloak recommended.',
    phrases: [
      { local: 'Bonjour', english: 'Hello', situation: 'Always greet first' },
      { local: 'Merci beaucoup', english: 'Thank you very much', situation: 'Taverns' },
      { local: "S'il vous plaît", english: 'Please', pronunciation: 'See voo play', situation: 'Requests' },
      { local: "Où est… ?", english: 'Where is…?', pronunciation: 'Oo eh…?', situation: 'Navigation' },
      { local: "À l'aide !", english: 'Help!', pronunciation: 'Ah led!', situation: 'Emergency' },
    ],
  },
  dubai: {
    localCurrency: 'AED (Dirham)',
    currencyRateNote: '3.67 AED ≈ 1 USD (pegged). Cards dominate malls.',
    emergencyNumber: '999 (police) · 998 (ambulance)',
    embassyTip: 'Dress modestly in heritage areas; respect local customs buffs.',
    waterFoodTip: 'Hydrate constantly outdoors. Mall food courts are safe grinds.',
    scamsToAvoid: [
      'Unofficial desert safari hawkers',
      'Gold souk pressure sales',
      'Taxi apps vs street quotes — prefer metered/app',
    ],
    weatherAlert: 'Extreme heat midday — schedule boss fights for dusk.',
    phrases: [
      { local: 'Marhaba', english: 'Hello', situation: 'Greeting' },
      { local: 'Shukran', english: 'Thank you', situation: 'Gratitude' },
      { local: 'Bikam?', english: 'How much?', situation: 'Souks' },
      { local: 'Afwan', english: "You're welcome / Excuse me", situation: 'Politeness' },
      { local: 'Musaada!', english: 'Help!', situation: 'Emergency' },
    ],
  },
  italy: {
    localCurrency: 'EUR (Euro)',
    currencyRateNote: 'Cards OK in cities; cash for markets & tiny trattorias.',
    emergencyNumber: '112',
    embassyTip: 'Validate regional train tickets before boarding or risk fines.',
    waterFoodTip: 'Fountain water is often potable. Avoid tourist-trap menus near monuments.',
    scamsToAvoid: [
      'Gladiator photo fee ambushes in Rome',
      'Pickpockets on crowded trams',
      'Unlicensed taxi at airports',
    ],
    weatherAlert: 'Summer heat in inland cities — siesta hours are wise.',
    phrases: [
      { local: 'Buongiorno', english: 'Good day', situation: 'Greeting' },
      { local: 'Grazie mille', english: 'Thanks a lot', situation: 'Gratitude' },
      { local: 'Quanto costa?', english: 'How much?', situation: 'Shopping' },
      { local: "Dov'è…?", english: 'Where is…?', situation: 'Directions' },
      { local: 'Aiuto!', english: 'Help!', situation: 'Emergency' },
    ],
  },
  bali: {
    localCurrency: 'IDR (Rupiah)',
    currencyRateNote: 'Large notes common. Small bills help for offerings & warungs.',
    emergencyNumber: '112 · Tourist police in Denpasar/Kuta',
    embassyTip: 'Scooter insurance + helmet are non-negotiable relics.',
    waterFoodTip: 'Bottled water. Warungs with locals = best flavor XP.',
    scamsToAvoid: [
      'Fake ticket sellers at temples',
      'Taxi "broken meter" stories',
      'Overpriced beach equipment rentals',
    ],
    weatherAlert: 'Tropical downpours are short but fierce — pack quick-dry gear.',
    phrases: [
      { local: 'Om Swastiastu', english: 'Hello (Balinese)', situation: 'Greeting' },
      { local: 'Terima kasih', english: 'Thank you', situation: 'Gratitude' },
      { local: 'Berapa harganya?', english: 'How much?', situation: 'Markets' },
      { local: 'Permisi', english: 'Excuse me', situation: 'Crowds' },
      { local: 'Tolong!', english: 'Help!', situation: 'Emergency' },
    ],
  },
  nyc: {
    localCurrency: 'USD',
    currencyRateNote: 'Cards everywhere. Keep a metro card / OMNY ready.',
    emergencyNumber: '911',
    embassyTip: 'Watch bag zips on subway cars during rush hour raids.',
    waterFoodTip: 'Food cart classics are fine; avoid mystery meat late night.',
    scamsToAvoid: [
      'CD / petition scams in Times Square',
      'Fake taxi without medallion',
      'Overly friendly "tour guides" near stations',
    ],
    weatherAlert: 'Winter wind tunnels between towers — layer up.',
    phrases: [
      { local: "How's it going?", english: 'Casual hello', situation: 'Locals' },
      { local: 'Thanks a ton', english: 'Thank you', situation: 'Service' },
      { local: 'How much is that?', english: 'Price check', situation: 'Shops' },
      { local: 'Which way to…?', english: 'Directions', situation: 'Navigation' },
      { local: 'Help!', english: 'Help!', situation: 'Emergency' },
    ],
  },
  thailand: {
    localCurrency: 'THB (Baht)',
    currencyRateNote: '~35 THB ≈ 1 USD. Cash for street stalls & temples.',
    emergencyNumber: '191 (police) · 1669 (medical)',
    embassyTip: 'Dress modestly at temples; remove shoes at sacred thresholds.',
    waterFoodTip: 'Bottled water. Busy street carts with high turnover win.',
    scamsToAvoid: [
      'Gem shop detours from tuk-tuks',
      'Closed temple "special route" tricks',
      'ATM skimmers — use bank lobbies',
    ],
    weatherAlert: 'Hot season + monsoon swings — light clothes + rain shell.',
    phrases: [
      { local: 'Sawadee krap/ka', english: 'Hello', situation: 'Greeting' },
      { local: 'Khop khun krap/ka', english: 'Thank you', situation: 'Gratitude' },
      { local: 'Tao rai?', english: 'How much?', situation: 'Markets' },
      { local: 'Phoot phasa anggrit dai mai?', english: 'Do you speak English?', situation: 'Help' },
      { local: 'Chuay duay!', english: 'Help!', situation: 'Emergency' },
    ],
  },
};

function matchKey(destination: string): string | null {
  const d = destination.toLowerCase();
  const keys = Object.keys(LORE_BY_KEY);
  for (const key of keys) {
    if (d.includes(key) || key.includes(d)) return key;
  }
  if (d.includes('rome') || d.includes('venice') || d.includes('florence')) return 'italy';
  if (d.includes('indonesia') || d.includes('ubud') || d.includes('canggu')) return 'bali';
  if (d.includes('new york') || d.includes('manhattan') || d.includes('brooklyn')) return 'nyc';
  if (d.includes('bangkok') || d.includes('phuket') || d.includes('chiang')) return 'thailand';
  if (d.includes('tokyo') || d.includes('kyoto') || d.includes('osaka')) return 'japan';
  if (d.includes('france')) return 'paris';
  if (d.includes('uae') || d.includes('abu dhabi')) return 'dubai';
  if (d.includes('india') || d.includes('mumbai')) return 'goa';
  return null;
}

export function buildSurvivalKit(destination: string): SurvivalKit {
  const key = matchKey(destination);
  const pack = (key && LORE_BY_KEY[key]) || DEFAULT_LORE;
  return {
    emergencyNumber: pack.emergencyNumber,
    embassyTip: pack.embassyTip,
    waterFoodTip: pack.waterFoodTip,
    scamsToAvoid: pack.scamsToAvoid,
    weatherAlert: pack.weatherAlert,
    localCurrency: pack.localCurrency,
    currencyRateNote: pack.currencyRateNote,
    phrases: pack.phrases.map((p, i) => ({ ...p, id: `phrase-${i}` })),
  };
}

export function buildForecast(
  days: number,
  base: 'sunny' | 'rainy' | 'snowy' | 'stormy'
): DayForecast[] {
  const variants: DayForecast['weather'][] = ['sunny', 'cloudy', 'rainy', 'sunny', 'stormy', 'snowy'];
  return Array.from({ length: days }, (_, i) => {
    const weather =
      i === 0 ? base : variants[(i + base.length) % variants.length];
    const high =
      weather === 'snowy' ? 2 : weather === 'rainy' ? 18 : weather === 'stormy' ? 22 : 28;
    const low = high - (weather === 'snowy' ? 6 : 8);
    const notes: Record<string, string> = {
      sunny: 'Clear skies — perfect for outdoor boss fights.',
      cloudy: 'Soft light for postcard screenshots.',
      rainy: 'Water shield recommended for open-world grids.',
      stormy: 'Delay rooftop quests; tavern day is wise.',
      snowy: 'Traction boots + hot cocoa tavern buff.',
    };
    return {
      day: i + 1,
      weather,
      highC: high + (i % 3),
      lowC: low + (i % 2),
      note: notes[weather],
    };
  });
}

const EVENT_POOL: Omit<RandomEvent, 'id' | 'resolved'>[] = [
  {
    title: 'Merchant Festival',
    description: 'Street vendors offer a rare 15% gold discount on souvenirs today.',
    type: 'blessing',
    goldDelta: 40,
    xpDelta: 25,
  },
  {
    title: 'Portal Delay',
    description: 'A metro strike slows fast travel. Reroute via walking paths.',
    type: 'challenge',
    goldDelta: -20,
    xpDelta: 40,
  },
  {
    title: 'Hidden Mural',
    description: 'You discover a secret alley mural — postcard XP awaits.',
    type: 'discovery',
    goldDelta: 10,
    xpDelta: 60,
  },
  {
    title: 'Tavern Special',
    description: 'Chef offers a free tasting platter for completing a food quest.',
    type: 'blessing',
    goldDelta: 0,
    xpDelta: 35,
  },
  {
    title: 'Pickpocket Attempt',
    description: 'You foil a rogue near the plaza. Stay vigilant in crowds.',
    type: 'challenge',
    goldDelta: 0,
    xpDelta: 50,
  },
  {
    title: 'Local Guide Gift',
    description: 'An NPC gifts a handwritten map of secret viewpoints.',
    type: 'discovery',
    goldDelta: 15,
    xpDelta: 45,
  },
];

export function rollDailyEvent(): RandomEvent {
  const base = EVENT_POOL[Math.floor(Math.random() * EVENT_POOL.length)];
  return {
    ...base,
    id: `event-${Date.now()}`,
    resolved: false,
  };
}

export function formatQuestExport(
  kingdomName: string,
  destination: string,
  duration: number,
  budget: number,
  itinerary: { day: number; title: string; tasks: { text: string; type: string; completed: boolean }[] }[],
  packing: { name: string; packed: boolean }[]
): string {
  const lines: string[] = [
    `⚔️ JOURNEYQUEST — ${kingdomName}`,
    `Destination: ${destination}`,
    `Duration: ${duration} days | Budget: ${budget} GP`,
    '',
    '--- QUEST LOG ---',
  ];
  for (const day of itinerary) {
    lines.push(`\nDay ${day.day}: ${day.title}`);
    for (const t of day.tasks) {
      lines.push(`  [${t.completed ? 'x' : ' '}] (${t.type}) ${t.text}`);
    }
  }
  lines.push('\n--- PACKING ---');
  for (const p of packing) {
    lines.push(`  [${p.packed ? 'x' : ' '}] ${p.name}`);
  }
  lines.push('\nGenerated with JourneyQuest AI 🗡️');
  return lines.join('\n');
}
