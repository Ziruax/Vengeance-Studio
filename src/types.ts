/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ImageStyle {
  TELENOVELA_DRAMA = 'telenovela-drama',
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
}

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

export interface PackagingResult {
  preset: string;
  language?: string;
  thumbnailPrompt: string;
  overlayTextSuggestion: string;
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
}
