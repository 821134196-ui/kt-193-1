import { create } from 'zustand';
import type { ImageSource, ExtractedColor, ColorClassification } from '../types';
import { processImage, ProcessedImage } from '../utils/imageProcessor';
import { extractColors, classifyColors } from '../utils/colorExtractor';

interface ImageState {
  currentImage: ImageSource | null;
  processedImage: ProcessedImage | null;
  extractedColors: ExtractedColor[];
  classification: ColorClassification | null;
  isExtracting: boolean;
  extractionProgress: number;
  error: string | null;

  setImage: (image: ImageSource) => Promise<void>;
  extractAndClassify: (colorCount?: number) => Promise<void>;
  clearImage: () => void;
  setExtractedColors: (colors: ExtractedColor[]) => void;
  setClassification: (classification: ColorClassification) => void;
}

export const useImageStore = create<ImageState>((set, get) => ({
  currentImage: null,
  processedImage: null,
  extractedColors: [],
  classification: null,
  isExtracting: false,
  extractionProgress: 0,
  error: null,

  setImage: async (image: ImageSource) => {
    set({ currentImage: image, error: null });

    try {
      set({ isExtracting: true, extractionProgress: 20 });
      const processed = await processImage(image.dataUrl);
      set({ processedImage: processed, extractionProgress: 40 });
    } catch (error) {
      set({ error: '图像处理失败，请重试', isExtracting: false });
    }
  },

  extractAndClassify: async (colorCount: number = 10) => {
    const { processedImage } = get();
    if (!processedImage) {
      set({ error: '请先上传图片' });
      return;
    }

    set({ isExtracting: true, extractionProgress: 50 });

    try {
      const colors = await extractColors(processedImage.pixels, {
        colorCount,
        includeNeutrals: true,
      });
      set({ extractedColors: colors, extractionProgress: 75 });

      const classification = classifyColors(colors);
      set({ classification, extractionProgress: 100, isExtracting: false });
    } catch (error) {
      set({ error: '色彩提取失败，请重试', isExtracting: false });
    }
  },

  clearImage: () => {
    set({
      currentImage: null,
      processedImage: null,
      extractedColors: [],
      classification: null,
      isExtracting: false,
      extractionProgress: 0,
      error: null,
    });
  },

  setExtractedColors: (colors: ExtractedColor[]) => {
    set({ extractedColors: colors });
  },

  setClassification: (classification: ColorClassification) => {
    set({ classification });
  },
}));
