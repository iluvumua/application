
import { create } from 'zustand';
import type { Bill, Meter } from '@/lib/types';
import { useAnomaliesStore } from './use-anomalies-store';
import { useBillingSettingsStore } from './use-billing-settings-store';
import { parse } from 'date-fns';
import { fr } from 'date-fns/locale';

const monthNames = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
];

type TensionFilter = "all" | "Basse Tension" | "Moyen Tension Forfaitaire" | "Moyen Tension Tranche Horaire";
interface BillingState {
  bills: Bill[];
  loading: boolean;
  fetchBills: () => Promise<void>;
  addBill: (bill: Omit<Bill, 'id'>) => Promise<void>;
  updateBill: (updatedBill: Bill) => Promise<void>;
  selectedMonth: string;
  selectedYear: string;
  billingSearchTerm: string;
  tensionFilter: TensionFilter;
  setSelectedMonth: (month: string) => void;
  setSelectedYear: (year: string) => void;
  setBillingSearchTerm: (term: string) => void;
  setTensionFilter: (filter: TensionFilter) => void;
}

const API_BASE = 'http://localhost:8080/api';

const getMonthNumber = (monthName: string) => {
    try {
        const date = parse(monthName, "LLLL yyyy", new Date(), { locale: fr });
        if (!isNaN(date.getTime())) {
            return date.getFullYear() * 100 + date.getMonth();
        }
    } catch(e) {}
    return 0;
}

export const useBillingStore = create<BillingState>((set, get) => ({
  bills: [],
  loading: false,
  fetchBills: async () => {
    set({ loading: true });
    try {
      const response = await fetch(`${API_BASE}/bills`);
      const bills = await response.json();
      set({ bills, loading: false });
    } catch (error) {
      console.error('Failed to fetch bills', error);
      set({ loading: false });
    }
  },
  addBill: async (newBill) => {
    try {
      const response = await fetch(`${API_BASE}/bills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBill),
      });
      const savedBill = await response.json();

      // Anomaly logic
      const allBills = get().bills;
      const { settings } = useBillingSettingsStore.getState();
      const { costThresholdPercent, consumptionThresholdPercent } = settings.anomalies;

      const meterBills = allBills
          .filter(b => b.meterId === savedBill.meterId)
          .sort((a, b) => getMonthNumber(b.month) - getMonthNumber(a.month));

      const latestExistingBill = meterBills[0];

      let isLatestBill = true;
      if (latestExistingBill) {
          isLatestBill = getMonthNumber(savedBill.month) > getMonthNumber(latestExistingBill.month);
      }

      // Only perform anomaly check if the new bill is the most recent one.
      if (isLatestBill && latestExistingBill && latestExistingBill.nombreMois && savedBill.nombreMois) {
        const prevCostPerMonth = latestExistingBill.amount / latestExistingBill.nombreMois;
        const newCostPerMonth = savedBill.amount / savedBill.nombreMois;
        const prevConsumptionPerMonth = latestExistingBill.consumptionKWh / latestExistingBill.nombreMois;
        const newConsumptionPerMonth = savedBill.consumptionKWh / savedBill.nombreMois;

        const costExceeded = newCostPerMonth > prevCostPerMonth * (1 + costThresholdPercent / 100);
        const consumptionExceeded = newConsumptionPerMonth > prevConsumptionPerMonth * (1 + consumptionThresholdPercent / 100);

        let anomalyMessages: string[] = [];

        if (costExceeded) {
            anomalyMessages.push(`Le coût a augmenté de plus de ${costThresholdPercent}%.`);
        }
        if (consumptionExceeded) {
            anomalyMessages.push(`La consommation a augmenté de plus de ${consumptionThresholdPercent}%.`);
        }

        if (anomalyMessages.length > 0) {
          const { addAnomaly } = useAnomaliesStore.getState();
          addAnomaly({
              id: `ANOM-${Date.now()}`,
              billId: savedBill.id,
              meterId: savedBill.meterId,
              message: `Facture ${savedBill.id}: ${anomalyMessages.join(' ')}`,
              date: new Date().toISOString().split('T')[0],
          });
        }
      }

      set((state) => ({
        bills: [savedBill, ...state.bills],
      }));
    } catch (error) {
      console.error('Failed to add bill', error);
    }
  },
  updateBill: async (updatedBill) => {
    try {
      await fetch(`${API_BASE}/bills/${updatedBill.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedBill),
      });
      set((state) => ({
        bills: state.bills.map((item) =>
          item.id === updatedBill.id ? updatedBill : item
        ),
      }));
    } catch (error) {
      console.error('Failed to update bill', error);
    }
  },
  selectedMonth: monthNames[new Date().getMonth()],
  selectedYear: new Date().getFullYear().toString(),
  billingSearchTerm: "",
  tensionFilter: "all",
  setSelectedMonth: (month) => set({ selectedMonth: month }),
  setSelectedYear: (year) => set({ selectedYear: year }),
  setBillingSearchTerm: (term) => set({ billingSearchTerm: term }),
  setTensionFilter: (filter) => set({ tensionFilter: filter }),
}));

    
