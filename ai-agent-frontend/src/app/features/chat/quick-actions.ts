export type QuickActionType = 'flight' | 'hotel' | 'weather' | 'budget';

export interface QuickAction {
  type: QuickActionType;
  emoji: string;
  label: string;
  hint: string;
}

export const QUICK_ACTIONS: readonly QuickAction[] = [
  { type: 'flight', emoji: '✈️', label: 'Flights', hint: 'Search fares' },
  { type: 'hotel', emoji: '🏨', label: 'Hotels', hint: 'Find stays' },
  { type: 'weather', emoji: '⛅', label: 'Weather', hint: 'Forecasts' },
  { type: 'budget', emoji: '💰', label: 'Budget', hint: 'Plan a trip' },
];
