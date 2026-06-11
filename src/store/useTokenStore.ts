import { create } from 'zustand';
import type {
  ThemeTokens,
  ThemeMode,
  ColorRole,
  ColorScale,
  ColorToken,
  SemanticTokens,
} from '../types';
import {
  generateThemeTokens,
  generateColorScale,
  generateDarkTheme,
  generateSemanticTokens,
} from '../utils/tokenGenerator';
import { checkThemeContrast, ThemeContrastReport } from '../utils/contrastChecker';
import { ColorClassification } from '../types';

interface TokenState {
  currentTheme: ThemeTokens | null;
  darkTheme: ThemeTokens | null;
  contrastReport: ThemeContrastReport | null;
  isGenerating: boolean;
  activeMode: ThemeMode;

  generateFromClassification: (classification: ColorClassification, mode?: ThemeMode, name?: string) => void;
  updateColorToken: (role: ColorRole, updates: Partial<ColorToken>) => void;
  updateColorScale: (role: ColorRole, level: ColorScale, value: string) => void;
  updateTokenName: (role: ColorRole, name: string, displayName: string) => void;
  updateSemanticToken: (key: keyof SemanticTokens, value: string) => void;
  toggleMode: () => void;
  setMode: (mode: ThemeMode) => void;
  regenerateDarkTheme: () => void;
  updateThemeName: (name: string) => void;
  clearTokens: () => void;
  recomputeContrast: () => void;
}

export const useTokenStore = create<TokenState>((set, get) => ({
  currentTheme: null,
  darkTheme: null,
  contrastReport: null,
  isGenerating: false,
  activeMode: 'light',

  generateFromClassification: (classification, mode = 'light', name) => {
    set({ isGenerating: true });

    const lightTheme = generateThemeTokens(classification, 'light', name);
    const darkTheme = generateDarkTheme(lightTheme);

    const contrastReport = checkThemeContrast(lightTheme);

    set({
      currentTheme: lightTheme,
      darkTheme,
      contrastReport,
      isGenerating: false,
      activeMode: mode,
    });
  },

  updateColorToken: (role, updates) => {
    const { currentTheme, activeMode } = get();
    if (!currentTheme) return;

    const updatedColors = { ...currentTheme.colors };
    updatedColors[role] = { ...updatedColors[role], ...updates };

    const updatedTheme = {
      ...currentTheme,
      colors: updatedColors,
      semantic: generateSemanticTokens(updatedColors, activeMode),
      updatedAt: Date.now(),
    };

    const contrastReport = checkThemeContrast(updatedTheme);

    set({ currentTheme: updatedTheme, contrastReport });
  },

  updateColorScale: (role, level, value) => {
    const { currentTheme, activeMode } = get();
    if (!currentTheme) return;

    const token = currentTheme.colors[role];
    const updatedScale = { ...token.scale, [level]: value };

    get().updateColorToken(role, { scale: updatedScale });
  },

  updateTokenName: (role, name, displayName) => {
    get().updateColorToken(role, { name, displayName });
  },

  updateSemanticToken: (key, value) => {
    const { currentTheme } = get();
    if (!currentTheme) return;

    const updatedSemantic = { ...currentTheme.semantic, [key]: value };
    const updatedTheme = {
      ...currentTheme,
      semantic: updatedSemantic,
      updatedAt: Date.now(),
    };

    const contrastReport = checkThemeContrast(updatedTheme);

    set({ currentTheme: updatedTheme, contrastReport });
  },

  toggleMode: () => {
    const { activeMode, currentTheme, darkTheme } = get();
    const newMode = activeMode === 'light' ? 'dark' : 'light';

    if (newMode === 'dark' && darkTheme) {
      const contrastReport = checkThemeContrast(darkTheme);
      set({ activeMode: newMode, currentTheme: darkTheme, contrastReport });
    } else if (newMode === 'light') {
      const { currentTheme: dark, darkTheme: light } = get();
      if (light) {
        const contrastReport = checkThemeContrast(light);
        set({ activeMode: newMode, currentTheme: light, darkTheme: dark, contrastReport });
      }
    }
  },

  setMode: (mode) => {
    const { darkTheme } = get();

    if (mode === 'dark' && darkTheme) {
      const contrastReport = checkThemeContrast(darkTheme);
      set({ activeMode: mode, currentTheme: darkTheme, contrastReport });
    } else if (mode === 'light') {
      const { darkTheme: dark } = get();
      if (dark) {
        const contrastReport = checkThemeContrast(dark);
        set({ activeMode: mode, currentTheme: dark, contrastReport });
      }
    }
  },

  regenerateDarkTheme: () => {
    const { currentTheme } = get();
    if (!currentTheme) return;

    const darkTheme = generateDarkTheme(currentTheme);
    const contrastReport = checkThemeContrast(darkTheme);

    set({ darkTheme, contrastReport });
  },

  updateThemeName: (name) => {
    const { currentTheme } = get();
    if (!currentTheme) return;

    set({
      currentTheme: { ...currentTheme, name, updatedAt: Date.now() },
    });
  },

  clearTokens: () => {
    set({
      currentTheme: null,
      darkTheme: null,
      contrastReport: null,
      isGenerating: false,
      activeMode: 'light',
    });
  },

  recomputeContrast: () => {
    const { currentTheme } = get();
    if (!currentTheme) return;

    const contrastReport = checkThemeContrast(currentTheme);
    set({ contrastReport });
  },
}));
