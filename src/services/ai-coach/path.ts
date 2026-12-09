import { api } from '../api';

/**
 * Long-horizon views: the path tree and the strength-v2 block.
 */

export type PathTier = 'novice' | 'beginner' | 'intermediate' | 'advanced';

export type PathBranchId = 'muscle' | 'powerbuilding' | 'strength';

export type PathNodeState = 'completed' | 'current' | 'available' | 'locked';

export interface PathTierNode {
  tier: PathTier;
  label: string;
  state: PathNodeState;
}

export interface PathBranch {
  id: PathBranchId;
  label: string;
  icon: string;
  isCurrent: boolean;
  tiers: PathTierNode[];
}

export interface PathMilestone {
  id: string;
  label: string;
  description: string;
  icon: string;
  kind: 'consistency' | 'strength';
  achieved: boolean;
  progress: number;
  current: number;
  target: number;
  unit: string;
}

/** GET /ai-coach/strength-v2/block — the whole strength-v2 block, every session computed ahead. */
export type StrengthLift = 'squat' | 'bench' | 'deadlift';

export interface StrengthBlockRow { sets: number; reps: number; weight: number; rpe: number; rpeCeiling: number; pct: number }

export interface StrengthBlockSession {
  date: string;
  week: number;
  label: string;
  past: boolean;
  lightWeek: boolean;
  held: StrengthLift[];
  lifts: { lift: StrengthLift; dayClass: 'L' | 'M' | 'H' | 'T'; benchmark: StrengthBlockRow | null; rows: StrengthBlockRow[] }[];
  variation: { name: string; row: StrengthBlockRow } | null;
  accessories: { name: string; sets: number; reps: number; rpe: number }[];
}

export interface StrengthBlock {
  template: 'prep' | 'competition' | 'transition';
  startDate: string;
  weeks: number;
  trainingMax: Partial<Record<StrengthLift, number>>;
  rosterChosen: boolean;
  today: string;
  nextSessionDate: string;
  sessions: StrengthBlockSession[];
}

export interface PathTree {
  currentBranchId: PathBranchId;
  currentTier: PathTier;
  foundation: PathNodeState;
  branches: PathBranch[];
  milestones: PathMilestone[];
  nextMilestones: PathMilestone[];
}

export const pathApi = {
  /** null for anyone not on strength engine v2. */
  getStrengthBlock: async (): Promise<StrengthBlock | null> => {
    const { data } = await api.get<{ data: StrengthBlock | null }>('/ai-coach/strength-v2/block');
    return data.data;
  },

  getPathTree: async (): Promise<PathTree> => {
    const { data } = await api.get<{ data: PathTree }>('/ai-coach/path-tree');
    return data.data;
  },
};
