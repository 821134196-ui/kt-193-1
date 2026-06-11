import type {
  ExtractedColor,
  ColorClassification,
  ColorToken,
  ColorRole,
  ColorScale,
  ThemeTokens,
  ThemeMode,
  SemanticTokens,
} from '../types';
import { COLOR_SCALES } from '../types';
import {
  rgbToHex,
  rgbToLab,
  labToRgb,
  hexToRgb,
  hslToRgb,
  generateId,
  clamp,
} from './colorUtils';

const SCALE_LIGHTNESS: Record<ColorScale, number> = {
  '50': 97,
  '100': 92,
  '200': 85,
  '300': 76,
  '400': 65,
  '500': 55,
  '600': 45,
  '700': 35,
  '800': 24,
  '900': 13,
};

const ROLE_NAMES: Record<ColorRole, { name: string; displayName: string }> = {
  primary: { name: 'primary', displayName: '主色' },
  secondary: { name: 'secondary', displayName: '辅色' },
  accent: { name: 'accent', displayName: '强调色' },
  neutral: { name: 'neutral', displayName: '中性色' },
};

export function generateColorScale(baseHex: string): Record<ColorScale, string> {
  const [r, g, b] = hexToRgb(baseHex);
  const [L, a, bChannel] = rgbToLab(r, g, b);

  const scale: Record<ColorScale, string> = {} as Record<ColorScale, string>;

  for (const level of COLOR_SCALES) {
    const targetL = SCALE_LIGHTNESS[level];
    const [newR, newG, newB] = labToRgb(targetL, a, bChannel);
    scale[level] = rgbToHex(newR, newG, newB);
  }

  return scale;
}

export function createColorToken(
  color: ExtractedColor,
  role: ColorRole,
  customName?: string,
  customDisplayName?: string
): ColorToken {
  const nameInfo = ROLE_NAMES[role];
  return {
    role,
    name: customName || nameInfo.name,
    displayName: customDisplayName || nameInfo.displayName,
    scale: generateColorScale(color.hex),
    baseColor: color,
  };
}

export function generateSemanticTokens(
  colors: Record<ColorRole, ColorToken>,
  mode: ThemeMode
): SemanticTokens {
  const primary = colors.primary.scale;
  const secondary = colors.secondary.scale;
  const accent = colors.accent.scale;
  const neutral = colors.neutral.scale;

  if (mode === 'light') {
    return {
      background: neutral['50'],
      surface: '#ffffff',
      surfaceHover: neutral['100'],
      text: neutral['900'],
      textSecondary: neutral['700'],
      textMuted: neutral['500'],
      border: neutral['200'],
      borderHover: neutral['300'],
      success: findClosestColor(colors, 'green', primary['600']),
      successForeground: '#ffffff',
      warning: findClosestColor(colors, 'yellow', '#d97706'),
      warningForeground: '#ffffff',
      error: findClosestColor(colors, 'red', '#dc2626'),
      errorForeground: '#ffffff',
      info: findClosestColor(colors, 'blue', secondary['600']),
      infoForeground: '#ffffff',
    };
  }

  return {
    background: neutral['950'] || neutral['900'],
    surface: neutral['900'],
    surfaceHover: neutral['800'],
    text: neutral['50'],
    textSecondary: neutral['300'],
    textMuted: neutral['500'],
    border: neutral['800'],
    borderHover: neutral['700'],
    success: findClosestColor(colors, 'green', primary['400']),
    successForeground: neutral['900'],
    warning: findClosestColor(colors, 'yellow', '#fbbf24'),
    warningForeground: neutral['900'],
    error: findClosestColor(colors, 'red', '#f87171'),
    errorForeground: neutral['900'],
    info: findClosestColor(colors, 'blue', secondary['400']),
    infoForeground: neutral['900'],
  };
}

function findClosestColor(
  colors: Record<ColorRole, ColorToken>,
  hueFamily: string,
  fallback: string
): string {
  const targetHues: Record<string, number> = {
    red: 0,
    orange: 30,
    yellow: 50,
    green: 120,
    blue: 220,
    purple: 280,
  };

  const targetHue = targetHues[hueFamily] || 0;

  const allColors = Object.values(colors).flatMap(token =>
    Object.entries(token.scale).map(([level, hex]) => ({
      hex,
      level,
      hue: hexToHue(hex),
    }))
  );

  const closest = allColors.reduce((prev, curr) => {
    const prevDiff = Math.abs(circularDiff(prev.hue, targetHue));
    const currDiff = Math.abs(circularDiff(curr.hue, targetHue));
    return currDiff < prevDiff ? curr : prev;
  });

  const hueDiff = Math.abs(circularDiff(closest.hue, targetHue));
  if (hueDiff > 60) {
    return fallback;
  }

  return closest.hex;
}

function hexToHue(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  let rn = r / 255;
  let gn = g / 255;
  let bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;

  if (max !== min) {
    const d = max - min;
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      case bn:
        h = ((rn - gn) / d + 4) / 6;
        break;
    }
  }

  return h * 360;
}

function circularDiff(a: number, b: number): number {
  let diff = a - b;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return diff;
}

export function generateThemeTokens(
  classification: ColorClassification,
  mode: ThemeMode = 'light',
  name?: string
): ThemeTokens {
  const neutralBase = classification.neutrals[2] || classification.primary;

  const colorTokens: Record<ColorRole, ColorToken> = {
    primary: createColorToken(classification.primary, 'primary'),
    secondary: createColorToken(classification.secondary, 'secondary'),
    accent: createColorToken(classification.accent, 'accent'),
    neutral: createColorToken(neutralBase, 'neutral'),
  };

  const timestamp = Date.now();

  return {
    id: generateId(),
    name: name || `主题 ${new Date(timestamp).toLocaleString('zh-CN')}`,
    colors: colorTokens,
    semantic: generateSemanticTokens(colorTokens, mode),
    classification,
    mode,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function adjustColorLightness(hex: string, lightnessDelta: number): string {
  const [r, g, b] = hexToRgb(hex);
  const [L, a, bChannel] = rgbToLab(r, g, b);
  const newL = clamp(L + lightnessDelta, 0, 100);
  const [newR, newG, newB] = labToRgb(newL, a, bChannel);
  return rgbToHex(newR, newG, newB);
}

export function mixColors(hex1: string, hex2: string, ratio: number): string {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);

  const r = Math.round(r1 * (1 - ratio) + r2 * ratio);
  const g = Math.round(g1 * (1 - ratio) + g2 * ratio);
  const b = Math.round(b1 * (1 - ratio) + b2 * ratio);

  return rgbToHex(r, g, b);
}

export function generateNameSuggestions(color: ExtractedColor): string[] {
  const { hsl, temperature } = color;
  const hue = hsl[0];
  const saturation = hsl[1];
  const lightness = hsl[2];

  const suggestions: string[] = [];

  const hueNames: Array<{ range: [number, number]; names: string[] }> = [
    { range: [0, 15], names: ['red', 'crimson', 'ruby'] },
    { range: [15, 45], names: ['orange', 'amber', 'peach'] },
    { range: [45, 75], names: ['yellow', 'gold', 'sunflower'] },
    { range: [75, 150], names: ['green', 'emerald', 'mint'] },
    { range: [150, 210], names: ['cyan', 'teal', 'turquoise'] },
    { range: [210, 270], names: ['blue', 'indigo', 'navy'] },
    { range: [270, 330], names: ['purple', 'violet', 'fuchsia'] },
    { range: [330, 360], names: ['pink', 'rose', 'magenta'] },
  ];

  for (const { range, names } of hueNames) {
    if (hue >= range[0] && hue < range[1]) {
      suggestions.push(...names);
      break;
    }
  }

  if (saturation < 20) {
    suggestions.push('neutral', 'gray', 'muted');
  }

  if (lightness > 80) {
    suggestions.push('light', 'pale', 'soft');
  } else if (lightness < 30) {
    suggestions.push('dark', 'deep', 'rich');
  }

  if (temperature === 'warm') {
    suggestions.push('warm', 'sunset', 'fire');
  } else if (temperature === 'cool') {
    suggestions.push('cool', 'ocean', 'ice');
  }

  return [...new Set(suggestions)].slice(0, 6);
}

export function generateDarkTheme(lightTheme: ThemeTokens): ThemeTokens {
  const darkColors: Record<ColorRole, ColorToken> = {} as Record<ColorRole, ColorToken>;

  for (const [role, token] of Object.entries(lightTheme.colors)) {
    const invertedScale: Record<ColorScale, string> = {} as Record<ColorScale, string>;
    const scales = Object.entries(token.scale) as [ColorScale, string][];

    for (let i = 0; i < scales.length; i++) {
      const [level] = scales[i];
      const invertedIndex = scales.length - 1 - i;
      invertedScale[level] = scales[invertedIndex][1];
    }

    darkColors[role as ColorRole] = {
      ...token,
      scale: invertedScale,
    };
  }

  const timestamp = Date.now();

  return {
    ...lightTheme,
    id: generateId(),
    name: lightTheme.name + ' (暗色)',
    colors: darkColors,
    semantic: generateSemanticTokens(darkColors, 'dark'),
    classification: lightTheme.classification,
    mode: 'dark',
    updatedAt: timestamp,
  };
}
