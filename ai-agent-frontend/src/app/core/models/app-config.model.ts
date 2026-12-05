export interface Destination {
  name: string;
  tagline: string;
  emoji: string;
}

export interface PromptGroup {
  label: string;
  emoji: string;
  prompts: string[];
}

export type TravelStyle = 'budget' | 'comfort' | 'luxury';

export interface BudgetPreset {
  title: string;
  emoji: string;
  destination: string;
  nights: number;
  travellers: number;
  budget: number;
  style: TravelStyle;
}

export interface AppConfig {
  appName: string;
  tagline: string;
  origin: string;
  travelDate: string;
  travelDateLabel: string;
  destinations: Destination[];
  promptGroups: PromptGroup[];
  budgetPresets: BudgetPreset[];
}
