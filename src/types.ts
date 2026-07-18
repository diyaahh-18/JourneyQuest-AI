export interface Player {
  name: string;
  characterClass: 'explorer' | 'warrior' | 'mage' | 'rogue';
  outfitColor: string;
  pet: 'cat' | 'dragon' | 'slime' | 'none';
  backpack: 'canvas' | 'leather' | 'golden';
  travelStyle: 'adventure' | 'luxury' | 'family' | 'solo' | 'budget';
  difficulty: 'casual' | 'survival';
  level: number;
  xp: number;
  gold: number;
  completedKingdoms: string[];
  badges: string[];
  inventory: PackingItem[];
  journal: JournalEntry[];
}

export interface JournalEntry {
  id: string;
  date: string;
  kingdom: string;
  entryText: string;
  screenshot?: string; // Base64 or mock URL
}

export interface PackingItem {
  id: string;
  name: string;
  icon: string; // emoji or lucide icon name
  category: 'gear' | 'clothing' | 'documents' | 'supplies' | 'electronics';
  packed: boolean;
  importance: 'critical' | 'optional';
  lore: string; // AI Guild Master's explanation of why it's needed
}

export type TaskTimeSlot = 'dawn' | 'morning' | 'afternoon' | 'evening' | 'night';

export interface QuestTask {
  id: string;
  text: string;
  completed: boolean;
  xpReward: number;
  type: 'boss' | 'side' | 'tavern'; // boss = major attraction, side = activity, tavern = dinner
  timeOfDay?: TaskTimeSlot;
  estimatedMinutes?: number;
  locationHint?: string;
}

export interface DayQuest {
  day: number;
  title: string;
  tasks: QuestTask[];
  theme?: string;
}

export interface NPCGuide {
  id: string;
  name: string;
  role: 'Innkeeper' | 'Tavern Keeper' | 'Fast Travel Guide' | 'Scholar' | 'Merchant';
  avatarEmoji: string;
  dialogue: string;
  tips: string[];
}

export type ExpenseCategory = 'inn' | 'tavern' | 'portal' | 'merchant' | 'misc';

export interface ExpenseEntry {
  id: string;
  label: string;
  amount: number; // in trip budget currency (USD/GP)
  category: ExpenseCategory;
  day: number;
  localAmount?: number;
  localCurrency?: string;
  createdAt: string;
}

export interface PhraseCard {
  id: string;
  local: string;
  english: string;
  pronunciation?: string;
  situation: string;
}

export interface SurvivalKit {
  emergencyNumber: string;
  embassyTip: string;
  waterFoodTip: string;
  scamsToAvoid: string[];
  weatherAlert: string;
  phrases: PhraseCard[];
  localCurrency: string;
  currencyRateNote: string;
}

export interface DayForecast {
  day: number;
  weather: 'sunny' | 'rainy' | 'snowy' | 'stormy' | 'cloudy';
  highC: number;
  lowC: number;
  note: string;
}

export interface RandomEvent {
  id: string;
  title: string;
  description: string;
  type: 'blessing' | 'challenge' | 'discovery';
  goldDelta: number;
  xpDelta: number;
  resolved: boolean;
}

export interface DestinationQuest {
  destination: string;
  kingdomName: string;
  emoji: string;
  duration: number;
  budget: number;
  travelStyle: string;
  weather: 'sunny' | 'rainy' | 'snowy' | 'stormy';
  itinerary: DayQuest[];
  packingList: PackingItem[];
  npcGuides: NPCGuide[];
  expenses?: ExpenseEntry[];
  survival?: SurvivalKit;
  forecast?: DayForecast[];
  dailyEvent?: RandomEvent | null;
}

export interface MarketplaceItem {
  id: string;
  name: string;
  cost: number;
  category: 'backpack' | 'pet' | 'outfit';
  value: string; // The specific setting it unlocks
  purchased: boolean;
  emoji: string;
}
