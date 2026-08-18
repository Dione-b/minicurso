import { create } from 'zustand';
import type { FilterType, Period } from '../types';

interface FilterState {
  type: FilterType;
  period: Period;
  from: string | null;
  to: string | null;
  setType: (type: FilterType) => void;
  setPeriod: (period: Period) => void;
  setCustomRange: (from: string, to: string) => void;
  reset: () => void;
}

const initialState = {
  type: 'all' as FilterType,
  period: '30d' as Period,
  from: null as string | null,
  to: null as string | null,
};

export const useFilterStore = create<FilterState>()((set) => ({
  ...initialState,
  setType: (type) => set({ type }),
  setPeriod: (period) => set({ period, from: null, to: null }),
  setCustomRange: (from, to) => set({ period: 'custom', from, to }),
  reset: () => set(initialState),
}));