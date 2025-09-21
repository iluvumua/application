
export type Equipment = {
  id: string;
  name: string;
  type: string; // indoor, outdoor
  state: string; // en cours, en service
  designation?: string;
  typeChassis?: string;
  description?: string;
  coordX?: number;
  coordY?: number;
  location?: string;
  fournisseur?: string;
  status?: string;
  dateMiseEnService?: string;
  lastUpdate?: string;
  verifiedBy?: string;
  dateDemandeResiliation?: string;
  dateResiliationEquipement?: string;
  building?: Building;
  meter?: Meter;
};

export type Building = {
  id: string;
  code: string;
  name: string;
  commune: string;
  localisation?: string;
  address: string;
  propriete: string;
  nature: string[];
  coordX?: number;
  coordY?: number;
  googleMapsUrl?: string;
  meterId?: string;
  meter?: Meter;
  equipments?: Equipment[];
};

export type Bill = {
  id: string; // Auto-generated: referenceFacteur-YYYYMM
  meterId: string; // ID of the meter
  month: string;
  amount: number;
  consumptionKWh: number;
  typeTension: 'Basse Tension' | 'Moyen Tension Forfaitaire' | 'Moyen Tension Tranche Horaire';
  conformeSTEG?: boolean;
  montantSTEG?: number;
  nombreMois?: number;
  description?: string;

  // Basse tension fields
  ancienIndex?: number;
  nouveauIndex?: number;
  tranche1?: number;
  tranche2?: number;
  tranche3?: number;
  tranche4?: number;
  surtaxe_municipale_bt?: number;
  frais_transition_energetique_bt?: number;
  tva_percent?: number;
  redevances_fixes?: number;

  // Moyen tension horaire fields
  ancien_index_jour?: number;
  nouveau_index_jour?: number;
  ancien_index_pointe?: number;
  nouveau_index_pointe?: number;
  ancien_index_soir?: number;
  nouveau_index_soir?: number;
  ancien_index_nuit?: number;
  nouveau_index_nuit?: number;
  coefficient_jour?: number;
  coefficient_pointe?: number;
  coefficient_soir?: number;
  coefficient_nuit?: number;
  prix_unitaire_jour?: number;
  prix_unitaire_pointe?: number;
  prix_unitaire_soir?: number;
  prix_unitaire_nuit?: number;
  consommation_jour?: number;
  consommation_pointe?: number;
  consommation_soir?: number;
  consommation_nuit?: number;
  prime_puissance_mth?: number;
  depassement_puissance?: number;
  location_materiel?: number;
  frais_intervention?: number;
  frais_relance?: number;
  frais_retard?: number;
  tva_consommation?: number;
  tva_redevance?: number;
  contribution_rtt_mth?: number;
  surtaxe_municipale_mth?: number;
  avance_sur_consommation_mth?: number;
  cos_phi?: number;
  coefficient_k?: number;

  // Moyen tension forfaitaire fields
  mtf_ancien_index?: number;
  mtf_nouveau_index?: number;
  coefficient_multiplicateur?: number;
  perte_en_charge?: number;
  perte_a_vide?: number;
  pu_consommation?: number;
  prime_puissance?: number;
  tva_consommation_percent?: number;
  tva_redevance_percent?: number;
  contribution_rtt?: number;
  surtaxe_municipale?: number;
  avance_consommation?: number;
  bonification?: number;
  frais_location_mtf?: number;
  frais_intervention_mtf?: number;
  frais_relance_mtf?: number;
  frais_retard_mtf?: number;
};

export type Meter = {
    id: string;
    numeroCompteur: string;
    policeNumber?: string;
    description?: string;
    typeTension?: string;
    status: string;
    dateMiseEnService?: string;
    lastUpdate?: string;
    step1Data?: string;
    step2Data?: string;
    step3Data?: string;
    building?: Building;
    equipments?: Equipment[];
    // Additional properties used in billing
    referenceFacteur?: string;
    indexDepart?: number;
    indexDepartJour?: number;
    indexDepartPointe?: number;
    indexDepartSoir?: number;
    indexDepartNuit?: number;
    associationHistory?: string[];
}
