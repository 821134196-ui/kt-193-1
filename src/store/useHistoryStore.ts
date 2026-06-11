import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { HistoryItem, ThemeTokens, ImageSource } from '../types';

interface HistoryState {
  history: HistoryItem[];
  favorites: string[];
  maxHistoryItems: number;

  addToHistory: (image: ImageSource, tokens: ThemeTokens, name?: string) => void;
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;
  toggleFavorite: (id: string) => void;
  getHistoryItem: (id: string) => HistoryItem | undefined;
  loadFromHistory: (id: string) => { image: ImageSource; tokens: ThemeTokens } | null;
  updateHistoryItem: (id: string, updates: Partial<HistoryItem>) => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      history: [],
      favorites: [],
      maxHistoryItems: 20,

      addToHistory: (image, tokens, name) => {
        const { history, maxHistoryItems } = get();

        const item: HistoryItem = {
          id: tokens.id,
          name: name || tokens.name,
          image,
          tokens,
          isFavorite: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const newHistory = [item, ...history].slice(0, maxHistoryItems);
        set({ history: newHistory });
      },

      removeFromHistory: (id) => {
        const { history, favorites } = get();
        set({
          history: history.filter((item) => item.id !== id),
          favorites: favorites.filter((fid) => fid !== id),
        });
      },

      clearHistory: () => {
        set({ history: [], favorites: [] });
      },

      toggleFavorite: (id) => {
        const { favorites, history } = get();
        const isFavorite = favorites.includes(id);

        const updatedHistory = history.map((item) =>
          item.id === id ? { ...item, isFavorite: !isFavorite, updatedAt: Date.now() } : item
        );

        set({
          history: updatedHistory,
          favorites: isFavorite
            ? favorites.filter((fid) => fid !== id)
            : [...favorites, id],
        });
      },

      getHistoryItem: (id) => {
        return get().history.find((item) => item.id === id);
      },

      loadFromHistory: (id) => {
        const item = get().getHistoryItem(id);
        if (!item) return null;
        return { image: item.image, tokens: item.tokens };
      },

      updateHistoryItem: (id, updates) => {
        const { history } = get();
        const updatedHistory = history.map((item) =>
          item.id === id ? { ...item, ...updates, updatedAt: Date.now() } : item
        );
        set({ history: updatedHistory });
      },
    }),
    {
      name: 'color-extractor-history',
      partialize: (state) => ({
        history: state.history,
        favorites: state.favorites,
      }),
    }
  )
);
