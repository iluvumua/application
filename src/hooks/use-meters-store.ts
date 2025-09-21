
import { create } from 'zustand';
import type { Meter } from '@/lib/types';

interface MeterState {
  meters: Meter[];
  loading: boolean;
  fetchMeters: () => Promise<void>;
  addMeter: (meter: Omit<Meter, 'id'>) => Promise<void>;
  updateMeter: (updatedMeter: Meter, oldId?: string) => Promise<void>;
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8080/api';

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
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const savedMeter = await response.json();
      // Merge savedMeter with newMeter to ensure all input data is preserved
      const mergedMeter = { ...newMeter, ...savedMeter };
      set((state) => ({
        meters: [mergedMeter, ...state.meters],
      }));
    } catch (error) {
      console.error('Failed to add meter', error);
      throw error;
    }
  },
  updateMeter: async (updatedMeter, oldId) => {
    try {
      const urlId = oldId || updatedMeter.id;
      const response = await fetch(`${API_BASE}/meters/${urlId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMeter),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const savedMeter = await response.json();
      set((state) => ({
        meters: state.meters.map((item) =>
          item.id === urlId ? savedMeter : item
        ),
      }));
    } catch (error) {
      console.error('Failed to update meter', error);
      throw error;
    }
  },
}));
