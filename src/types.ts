/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ImageStyle {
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
}

export interface CharacterReference {
  name: string;
  appearance: string;
}

export interface EnvironmentReference {
  name: string;
  visualDetails: string;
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
  cleanScript?: string;
  characters?: CharacterReference[];
  environments?: EnvironmentReference[];
  stylePrompt?: string;
  imagePrompts: ImagePrompt[];
  hasGeneratedPrompts: boolean;
  isAlreadyCleaned?: boolean;
  scriptMode?: 'standard' | 'timestamped';
}
