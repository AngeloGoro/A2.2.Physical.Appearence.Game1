export type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_END' | 'GAME_OVER';

export type HeightCategory = 'tall' | 'medium height' | 'short';

export type BuildType =
  | 'slim'
  | 'thin'
  | 'skinny'
  | 'overweight'
  | 'fit'
  | 'curvy'
  | 'petite';

export type HairLength = 'long' | 'medium-length' | 'short';
export type HairShape = 'straight' | 'wavy' | 'curly';
export type HairColor = 'black' | 'brown' | 'blonde' | 'red' | 'ginger' | 'gray';

export type FeatureType =
  | 'glasses'
  | 'beard'
  | 'moustache'
  | 'wrinkles'
  | 'freckles';

export type GenderPresentation = 'female' | 'male';
export type SkinTone = 'fair' | 'light' | 'medium' | 'tan' | 'deep';

export interface SuspectProfile {
  id: string;
  codename: string;
  gender: GenderPresentation;
  heightMeters: number; // e.g., 1.82, 1.70, 1.58
  heightCategory: HeightCategory;
  build: BuildType;
  hairLength: HairLength;
  hairShape: HairShape;
  hairColor: HairColor;
  features: FeatureType[];
  skinTone: SkinTone;
  shirtColor: string;
  accentColor: string;
  isCulprit: boolean;
  mismatchReason?: string; // Specific feedback if this distractor is clicked
}

export interface TraitBreakdownItem {
  label: string; // e.g., "Height", "Build", "Hair (Length + Shape + Color)", "Feature"
  value: string; // e.g., "tall (1.82m)"
  grammarRule: string; // e.g., "is + adjective" or "has + length + shape + color + hair"
}

export interface LevelData {
  level: number;
  caseTitle: string;
  difficultyLabel: string;
  focusTip: string;
  witnessStatement: string;
  matchingTraits: TraitBreakdownItem[];
  suspects: SuspectProfile[];
}

export interface RoundResult {
  level: number;
  caseTitle: string;
  solved: boolean;
  firstTry: boolean;
  wrongAttempts: number;
  pointsEarned: number;
  timeRemaining: number;
}
