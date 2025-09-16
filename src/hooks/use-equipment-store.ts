
import { create } from 'zustand';
import type { Equipment } from '@/lib/types';

interface EquipmentState {
  equipment: Equipment[];
  loading: boolean;
  fetchEquipment: () => Promise<void>;
  addEquipment: (equipment: Omit<Equipment, 'id'>) => Promise<void>;
  updateEquipment: (updatedEquipment: Equipment) => Promise<void>;
}

const API_BASE = 'http://localhost:8080/api';

export const useEquipmentStore = create<EquipmentState>((set, get) => ({
  equipment: [],
  loading: false,
  fetchEquipment: async () => {
    set({ loading: true });
    try {
      const response = await fetch(`${API_BASE}/equipments`);
      const equipment = await response.json();
      set({ equipment, loading: false });
    } catch (error) {
      console.error('Failed to fetch equipment', error);
      set({ loading: false });
    }
  },
  addEquipment: async (newEquipment) => {
    try {
      const response = await fetch(`${API_BASE}/equipments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEquipment),
      });
      const savedEquipment = await response.json();
      set((state) => ({
        equipment: [savedEquipment, ...state.equipment],
      }));
    } catch (error) {
      console.error('Failed to add equipment', error);
    }
  },
  updateEquipment: async (updatedEquipment) => {
    try {
      await fetch(`${API_BASE}/equipments/${updatedEquipment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedEquipment),
      });
      set((state) => ({
        equipment: state.equipment.map((item) =>
          item.id === updatedEquipment.id ? updatedEquipment : item
        ),
      }));
    } catch (error) {
      console.error('Failed to update equipment', error);
    }
  },
}));
