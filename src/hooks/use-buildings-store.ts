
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

      // Convert backend Long IDs to string for frontend
      const convertedBuildings = buildings.map((building: any) => ({
        ...building,
        id: building.id.toString(),
        coordX: building.coordX || undefined,
        coordY: building.coordY || undefined,
        googleMapsUrl: building.googleMapsUrl || undefined,
      }));

      set({ buildings: convertedBuildings, loading: false });
    } catch (error) {
      console.error('Failed to fetch buildings', error);
      set({ loading: false });
    }
  },
  addBuilding: async (newBuilding) => {
    try {
      // Convert data for backend compatibility
      const buildingToSend = {
        ...newBuilding,
        coordX: newBuilding.coordX || null,
        coordY: newBuilding.coordY || null,
        googleMapsUrl: newBuilding.googleMapsUrl || null,
      };

      const response = await fetch(`${API_BASE}/buildings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildingToSend),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const savedBuilding = await response.json();

      // Convert backend Long ID back to string for frontend
      const frontendBuilding = {
        ...savedBuilding,
        id: savedBuilding.id.toString(),
        coordX: savedBuilding.coordX || undefined,
        coordY: savedBuilding.coordY || undefined,
        googleMapsUrl: savedBuilding.googleMapsUrl || undefined,
      };

      set((state) => ({
        buildings: [frontendBuilding, ...state.buildings],
      }));
    } catch (error) {
      console.error('Failed to add building', error);
      throw error; // Re-throw to allow form to handle error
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
