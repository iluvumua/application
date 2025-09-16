
import { create } from 'zustand';
import type { Building } from '@/lib/types';

interface BuildingState {
  buildings: Building[];
  loading: boolean;
  fetchBuildings: () => Promise<void>;
  addBuilding: (building: Omit<Building, 'id'>) => Promise<void>;
  updateBuilding: (updatedBuilding: Building) => Promise<void>;
}

const API_BASE = 'http://localhost:8080/api';

export const useBuildingsStore = create<BuildingState>((set, get) => ({
  buildings: [],
  loading: false,
  fetchBuildings: async () => {
    set({ loading: true });
    try {
      const response = await fetch(`${API_BASE}/buildings`);
      const buildings = await response.json();
      set({ buildings, loading: false });
    } catch (error) {
      console.error('Failed to fetch buildings', error);
      set({ loading: false });
    }
  },
  addBuilding: async (newBuilding) => {
    try {
      const response = await fetch(`${API_BASE}/buildings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBuilding),
      });
      const savedBuilding = await response.json();
      set((state) => ({
        buildings: [savedBuilding, ...state.buildings],
      }));
    } catch (error) {
      console.error('Failed to add building', error);
    }
  },
  updateBuilding: async (updatedBuilding) => {
    try {
      await fetch(`${API_BASE}/buildings/${updatedBuilding.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedBuilding),
      });
      set((state) => ({
        buildings: state.buildings.map((item) =>
          item.id === updatedBuilding.id ? updatedBuilding : item
        ),
      }));
    } catch (error) {
      console.error('Failed to update building', error);
    }
  },
}));
