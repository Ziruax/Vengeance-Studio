/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ImageStyle {
  MEXICAN_WESTERN_1930S = 'mexican-western-1930s',
  FACELESS_SILHOUETTE = 'faceless-silhouette',
  TELENOVELA_DRAMA = 'telenovela-drama',
  FINANCE_SKETCHNOTE = 'finance-sketchnote',
  CINEMATIC = 'cinematic',
  NOIR = 'noir',
  GRITTY = 'gritty',
  ETHEREAL = 'ethereal',
  REALISTIC = 'realistic',
  GOTHIC = 'gothic',
  CYBERPUNK = 'cyberpunk',
  VINTAGE = 'vintage',
  ANIME = 'anime',
  STEAMPUNK = 'steampunk',
  SURREALIST = 'surrealist',
  MINIMALIST = 'minimalist',
  WATERCOLOR = 'watercolor',
  OIL_PAINTING = 'oil-painting',
  SKETCH = 'sketch',
  PIXAR_3D = 'pixar-3d',
  VAPORWAVE = 'vaporwave',
  NOIR_90S = 'noir-90s',
  STICKMAN = 'stickman',
  QALB_NOOR = 'qalb-noor',
  CUSTOM = 'custom'
}

export interface ImagePrompt {
  id: string;
  timestamp: number;
  prompt: string;
  scriptLine?: string;
  status?: 'pending' | 'in-progress' | 'completed' | 'error';
  duration?: number;
  phase?: 'hook' | 'body';
}

export interface DynamicPacingConfig {
  enabled: boolean;
  hookCutoffSec: number; // 30, 45, 60 (1m), 90 (1.5m) (default 45s)
  hookMinSec: number;    // 1, 2, 3 (default 3s)
  hookMaxSec: number;    // 5, 6, 7, 8, 9, 10 (default 5s)
  bodyMinSec: number;    // 15, 20, 25, 30 (default 20s)
  bodyMaxSec: number;    // 30, 40, 50, 60, 70 (default 50s)
}

export const DEFAULT_DYNAMIC_PACING: DynamicPacingConfig = {
  enabled: false,
  hookCutoffSec: 45,
  hookMinSec: 3,
  hookMaxSec: 5,
  bodyMinSec: 20,
  bodyMaxSec: 50,
};

export interface CharacterReference {
  name: string;
  appearance: string;
  dressColor?: string; // Exact locked primary/secondary dress/clothing colors (e.g. "Crimson Red / Charcoal Black")
  outfit?: string;     // Exact locked garment items (e.g. "Fitted crimson wool sweater, charcoal trousers, dark leather belt")
}

export interface EnvironmentReference {
  name: string;
  visualDetails: string;
}

export interface PackagingInputs {
  preset: string; // 'lo-que-nadie-vio' | 'historias-de-infieles' | 'mi-familia-me-traiciono'
  thumbnailPreset: string; // e.g. 'split-50-50', 'extreme-70-30', 'dramatic-confrontation', etc.
  titleDescPreset: string; // e.g. 'high-ctr-drama', 'family-betrayal', 'inheritance-justice', etc.
  language?: string; // Target language for thumbnail prompt, titles & description (e.g. 'Spanish', 'English', etc.)
  internalTitle: string;
  genre: 'CORPORATE' | 'SURVIVAL' | 'INFIDELITY' | 'INHERITANCE';
  protagonistName?: string; // Canonical character name (e.g. "MATEO", "SARAH") for consistency
  antagonistName?: string; // Canonical antagonist name (e.g. "DIEGO", "MR_HARRINGTON")
  accompliceName?: string; // Canonical accomplice name (e.g. "DOÑA_CARMEN")
  protagonistJob?: string;
  cityYear?: string;
  proofObject: string;
  humiliationQuote: string;
  ceoVisualDesc: string; // Antagonist (Boss / Partner / Family Rival)
  accompliceVisualDesc?: string; // Accomplice (e.g. Mother-in-law, Sister-in-law, Relative)
  protagonistVisualDesc: string;
  summary3Lines: string;
}

export interface V7VillainQuoteCandidate {
  quote: string;
  realism_1_10: number;
  anger_1_10: number;
  total: number;
}

export interface V7ThumbnailCopySet {
  storyGenreDetected?: string;
  coreLocationDetected?: string;
  coreRelationDetected?: string;
  villainQuoteCandidatesScored?: V7VillainQuoteCandidate[];
  villainQuoteSelected?: string;
  setupWhite: string;
  villainQuoteCyan: string;
  heroReactionPink: string;
  twistYellow: string;
  payoffRed: string;
  totalWordCount?: number;
  mainWomanDynamic?: string;
  backgroundSceneTurningPoint?: string;
  circle1ScriptScene?: string;
  circle2ScriptScene?: string;
  circle3ScriptScene?: string;
}

export interface JusticeStampVariation {
  id: number;
  setup: string; // 4-6 words, first person, white
  insult: string; // 4-6 words, ALL CAPS, cyan, most cruel quote
  payoff: string; // action + specific time, yellow on red stamp (e.g., DIVORCED HIM AT 3AM)
  totalWords: number;
  ideogramPrompt: string;
}

export interface JusticeStampResult {
  protagonistDescription?: string;
  variations: JusticeStampVariation[];
}

export interface StoryWallLine {
  lineNum: number;
  text: string;
  color: 'white' | 'cyan' | 'yellow' | 'pink' | 'yellow-bar' | 'red-bar';
  role: 'hook-setup' | 'cruel-quote' | 'escalation' | 'payoff-bar';
}

export interface StoryWallVariation {
  id: number;
  lines: StoryWallLine[];
  formattedLinesText: string;
  bottomBar1Yellow: string; // Bottom bar 1: Yellow highlight bar with black text
  bottomBar2Red: string; // Bottom bar 2: Red highlight bar with yellow text
  ideogramPrompt: string;
}

export interface StoryWallResult {
  protagonistDescription?: string;
  variations: StoryWallVariation[];
}

export interface PackagingResult {
  preset: string;
  language?: string;
  thumbnailPreset?: string;
  thumbnailPrompt: string;
  overlayTextSuggestion: string;
  v7CopySet?: V7ThumbnailCopySet;
  justiceStamp?: JusticeStampResult;
  storyWall?: StoryWallResult;
  titles: {
    variantA: string; // Directa
    variantB: string; // Pregunta / Intriga
    variantC: string; // Objeto prueba
  };
  description: {
    hookLine: string;
    contextParagraph: string;
    callToAction: string;
    pinnedCommentQuestion: string;
    hashtags: string[];
    timestampMarkers: string;
    fullText: string;
  };
  generatedAt: string;
}

export interface ProjectState {
  text: string;
  language: string;
  imageStyle: ImageStyle;
  customStyle?: string;
  isGenerating: boolean;
  durationEstimate: number;
  customDuration?: number;
  sceneTiming: number;
  targetBeatCount?: number;
  batchSize?: number;
  minBeatDuration?: number;
  cleanScript?: string;
  characters?: CharacterReference[];
  environments?: EnvironmentReference[];
  stylePrompt?: string;
  imagePrompts: ImagePrompt[];
  hasGeneratedPrompts: boolean;
  isAlreadyCleaned?: boolean;
  scriptMode?: 'standard' | 'timestamped';
  activeTab?: 'storyboard' | 'packaging';
  packagingInputs?: PackagingInputs;
  packagingResult?: PackagingResult;
  isGeneratingPackaging?: boolean;
  dynamicPacingConfig?: DynamicPacingConfig;
}
