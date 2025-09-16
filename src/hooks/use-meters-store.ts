
import { create } from 'zustand';
import type { Meter } from '@/lib/types';

interface MeterState {
  meters: Meter[];
  loading: boolean;
  fetchMeters: () => Promise<void>;
  addMeter: (meter: Omit<Meter, 'id'>) => Promise<void>;
  updateMeter: (updatedMeter: Meter) => Promise<void>;
}

const API_BASE = 'http://localhost:8080/api';

export const useMetersStore = create<MeterState>((set, get) => ({
  meters: [],
  loading: false,
  fetchMeters: async () => {
    set({ loading: true });
    try {
      const response = await fetch(`${API_BASE}/meters`);
      const meters = await response.json();
      set({ meters, loading: false });
    } catch (error) {
      console.error('Failed to fetch meters', error);
      set({ loading: false });
    }
  },
  addMeter: async (newMeter) => {
    try {
      const response = await fetch(`${API_BASE}/meters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMeter),
      });
      const savedMeter = await response.json();
      set((state) => ({
        meters: [savedMeter, ...state.meters],
      }));
    } catch (error) {
      console.error('Failed to add meter', error);
    }
  },
  updateMeter: async (updatedMeter) => {
    try {
      await fetch(`${API_BASE}/meters/${updatedMeter.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMeter),
      });
      set((state) => ({
        meters: state.meters.map((item) =>
          item.id === updatedMeter.id ? updatedMeter : item
        ),
      }));
    } catch (error) {
      console.error('Failed to update meter', error);
    }
  },
}));
