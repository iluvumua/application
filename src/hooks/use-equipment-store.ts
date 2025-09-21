
import { create } from 'zustand';
import type { Equipment } from '@/lib/types';

interface EquipmentState {
  equipment: Equipment[];
  loading: boolean;
  fetchEquipment: () => Promise<void>;
  addEquipment: (equipment: Omit<Equipment, 'id'>) => Promise<void>;
  updateEquipment: (updatedEquipment: Equipment) => Promise<void>;
  associateWithMeter: (equipmentId: string, meterId: string) => Promise<void>;
  getEquipmentByMeter: (meterId: string) => Promise<Equipment[]>;
  validateAssociation: (equipmentId: string, meterId: string) => Promise<boolean>;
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
  associateWithMeter: async (equipmentId, meterId) => {
    try {
      const response = await fetch(`${API_BASE}/equipments/${equipmentId}/associate-meter/${meterId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        const updatedEquipment = await response.json();
        set((state) => ({
          equipment: state.equipment.map((item) =>
            item.id === equipmentId ? updatedEquipment : item
          ),
        }));
      }
    } catch (error) {
      console.error('Failed to associate equipment with meter', error);
    }
  },
  getEquipmentByMeter: async (meterId) => {
    try {
      const response = await fetch(`${API_BASE}/equipments/by-meter/${meterId}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch equipment by meter', error);
      return [];
    }
  },
  validateAssociation: async (equipmentId, meterId) => {
    try {
      const response = await fetch(`${API_BASE}/equipments/${equipmentId}/validate-association/${meterId}`);
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Failed to validate association', error);
      return false;
    }
  },
}));
