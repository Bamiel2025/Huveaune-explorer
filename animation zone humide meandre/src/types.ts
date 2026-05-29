export type SimulationPhase = 'etiage' | 'montee' | 'crue' | 'decrue';

export type RiverType = 'naturel' | 'amenage';

export interface PhaseInfo {
  id: SimulationPhase;
  name: string;
  scientificName: string;
  description: string;
  wetlandEffect: string;
  meanderEffect: string;
  ripisylveEffect: string;
  riskLevel: 'Faible' | 'Modéré' | 'Élevé' | 'Très Élevé';
  waterLevelPct: number; // 0 to 100
  flowSpeed: number; // e.g., m3/s or relative value
  spongeSaturation: number; // 0 to 100
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GlossaryItem {
  term: string;
  category: string;
  definition: string;
  role: string;
  icon: string;
}
