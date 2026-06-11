import { create } from 'zustand';
import type { ThemeMode, ExportOptions, ExportFormat } from '../types';

type ActiveTab = 'upload' | 'palette' | 'tokens' | 'preview' | 'contrast' | 'export';

interface UIState {
  activeTab: ActiveTab;
  showHistory: boolean;
  showExportPanel: boolean;
  exportOptions: ExportOptions;
  paletteColorCount: 5 | 10;
  showAdvanced: boolean;
  notification: {
    show: boolean;
    type: 'success' | 'error' | 'info';
    message: string;
  } | null;

  setActiveTab: (tab: ActiveTab) => void;
  toggleHistory: () => void;
  setShowHistory: (show: boolean) => void;
  setShowExportPanel: (show: boolean) => void;
  setExportFormat: (format: ExportFormat) => void;
  updateExportOptions: (options: Partial<ExportOptions>) => void;
  setPaletteColorCount: (count: 5 | 10) => void;
  toggleAdvanced: () => void;
  showNotification: (type: 'success' | 'error' | 'info', message: string) => void;
  hideNotification: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeTab: 'upload',
  showHistory: true,
  showExportPanel: false,
  exportOptions: {
    format: 'css',
    includeSemantic: true,
    includeDarkMode: true,
    prefix: 'color-',
    indentSize: 2,
  },
  paletteColorCount: 10,
  showAdvanced: false,
  notification: null,

  setActiveTab: (tab) => set({ activeTab: tab }),
  toggleHistory: () => set((state) => ({ showHistory: !state.showHistory })),
  setShowHistory: (show) => set({ showHistory: show }),
  setShowExportPanel: (show) => set({ showExportPanel: show }),

  setExportFormat: (format) =>
    set((state) => ({
      exportOptions: { ...state.exportOptions, format },
    })),

  updateExportOptions: (options) =>
    set((state) => ({
      exportOptions: { ...state.exportOptions, ...options },
    })),

  setPaletteColorCount: (count) => set({ paletteColorCount: count }),
  toggleAdvanced: () => set((state) => ({ showAdvanced: !state.showAdvanced })),

  showNotification: (type, message) => {
    set({ notification: { show: true, type, message } });
    setTimeout(() => set({ notification: null }), 3000);
  },

  hideNotification: () => set({ notification: null }),
}));
