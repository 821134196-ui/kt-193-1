export type RGB = [number, number, number];
export type HSL = [number, number, number];
export type LAB = [number, number, number];

export type ColorTemperature = 'warm' | 'cool' | 'neutral';
export type ColorHarmony = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';

export interface ExtractedColor {
  id: string;
  hex: string;
  rgb: RGB;
  hsl: HSL;
  lab: LAB;
  weight: number;
  luminance: number;
  saturation: number;
  temperature: ColorTemperature;
}

export interface ColorClassification {
  primary: ExtractedColor;
  secondary: ExtractedColor;
  accent: ExtractedColor;
  neutrals: ExtractedColor[];
  palette: ExtractedColor[];
  harmony: ColorHarmony;
}

export interface ContrastResult {
  foreground: string;
  background: string;
  ratio: number;
  aa: boolean;
  aaa: boolean;
  aaLarge: boolean;
  aaaLarge: boolean;
  level: 'pass' | 'fail' | 'warning';
  suggestion?: string;
}

export interface ImageSource {
  type: 'upload' | 'url' | 'paste';
  url?: string;
  dataUrl: string;
  name: string;
  timestamp: number;
}
