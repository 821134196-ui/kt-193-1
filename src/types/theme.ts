import type { ThemeTokens, ThemeMode } from './token';
import type { ImageSource } from './color';

export interface HistoryItem {
  id: string;
  name: string;
  image: ImageSource;
  tokens: ThemeTokens;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface AppState {
  currentImage: ImageSource | null;
  isExtracting: boolean;
  isGenerating: boolean;
  extractionProgress: number;
  activeTab: 'upload' | 'palette' | 'tokens' | 'preview' | 'contrast' | 'export';
  themeMode: ThemeMode;
  showHistory: boolean;
}

export type ExportFormat = 'css' | 'tailwind' | 'figma' | 'design-tokens' | 'scss';

export interface ExportOptions {
  format: ExportFormat;
  includeSemantic: boolean;
  includeDarkMode: boolean;
  prefix: string;
  indentSize: number;
}
