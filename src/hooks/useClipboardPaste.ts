import { useEffect, useCallback } from 'react';
import { getClipboardImage } from '../utils/imageProcessor';
import type { ImageSource } from '../types';
import { generateId } from '../utils/colorUtils';

interface UseClipboardPasteOptions {
  onPaste: (image: ImageSource) => void;
  enabled?: boolean;
}

export function useClipboardPaste({ onPaste, enabled = true }: UseClipboardPasteOptions) {
  const handlePaste = useCallback(async (e: ClipboardEvent) => {
    if (!enabled) return;

    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        const blob = item.getAsFile();
        if (!blob) continue;

        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target?.result as string;
          const image: ImageSource = {
            id: generateId(),
            type: 'paste',
            dataUrl,
            name: `Pasted Image ${new Date().toLocaleTimeString()}`,
            timestamp: Date.now(),
          } as ImageSource;
          onPaste(image);
        };
        reader.readAsDataURL(blob);
        return;
      }
    }
  }, [onPaste, enabled]);

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [handlePaste, enabled]);

  const readFromClipboard = useCallback(async (): Promise<ImageSource | null> => {
    const dataUrl = await getClipboardImage();
    if (!dataUrl) return null;

    return {
      id: generateId(),
      type: 'paste',
      dataUrl,
      name: `Clipboard Image ${new Date().toLocaleTimeString()}`,
      timestamp: Date.now(),
    } as ImageSource;
  }, []);

  return { readFromClipboard };
}
