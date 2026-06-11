import { useState, useCallback, useRef } from 'react';
import { Upload, Link, Clipboard, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/Tabs';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { useImageStore } from '../../store/useImageStore';
import { useUIStore } from '../../store/useUIStore';
import { useClipboardPaste } from '../../hooks/useClipboardPaste';
import { fileToDataUrl, captureUrl } from '../../utils/imageProcessor';
import { copyToClipboard } from '../../utils/exportFormatter';
import type { ImageSource } from '../../types';
import { generateId } from '../../utils/colorUtils';

export function ImageUploader() {
  const [dragOver, setDragOver] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { currentImage, isExtracting, extractionProgress, error, setImage, extractAndClassify, clearImage } = useImageStore();
  const { setActiveTab, showNotification, paletteColorCount } = useUIStore();

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showNotification('error', '请上传图片文件');
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      const image: ImageSource = {
        id: generateId(),
        type: 'upload',
        dataUrl,
        name: file.name,
        timestamp: Date.now(),
      } as ImageSource;

      await setImage(image);
      showNotification('success', '图片加载成功，正在提取色彩...');
      await extractAndClassify(paletteColorCount);
      setActiveTab('palette');
    } catch (err) {
      showNotification('error', '图片处理失败，请重试');
    }
  }, [setImage, extractAndClassify, paletteColorCount, setActiveTab, showNotification]);

  const handlePaste = useCallback(async (image: ImageSource) => {
    await setImage(image);
    showNotification('success', '截图粘贴成功，正在提取色彩...');
    await extractAndClassify(paletteColorCount);
    setActiveTab('palette');
  }, [setImage, extractAndClassify, paletteColorCount, setActiveTab, showNotification]);

  useClipboardPaste({ onPaste: handlePaste });

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      await handleFile(file);
    }
  }, [handleFile]);

  const handleUrlCapture = useCallback(async () => {
    if (!urlInput) {
      showNotification('error', '请输入 URL');
      return;
    }

    setIsCapturing(true);
    try {
      const dataUrl = await captureUrl(urlInput);
      if (!dataUrl) {
        showNotification('error', '截图失败，请尝试其他方式');
        return;
      }

      const image: ImageSource = {
        id: generateId(),
        type: 'url',
        url: urlInput,
        dataUrl,
        name: urlInput,
        timestamp: Date.now(),
      } as ImageSource;

      await setImage(image);
      showNotification('success', '截图成功，正在提取色彩...');
      await extractAndClassify(paletteColorCount);
      setActiveTab('palette');
    } catch (err) {
      showNotification('error', 'URL 截图失败，请重试或上传图片');
    } finally {
      setIsCapturing(false);
    }
  }, [urlInput, setImage, extractAndClassify, paletteColorCount, setActiveTab, showNotification]);

  const handlePasteFromClipboard = useCallback(async () => {
    try {
      const data = await navigator.clipboard.read();
      for (const item of data) {
        for (const type of item.types) {
          if (type.startsWith('image/')) {
            const blob = await item.getType(type);
            const dataUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });

            const image: ImageSource = {
              id: generateId(),
              type: 'paste',
              dataUrl,
              name: `Clipboard ${new Date().toLocaleTimeString()}`,
              timestamp: Date.now(),
            } as ImageSource;

            await handlePaste(image);
            return;
          }
        }
      }
      showNotification('error', '剪贴板中没有图片');
    } catch (err) {
      showNotification('error', '无法访问剪贴板，请使用 Ctrl+V 粘贴');
    }
  }, [handlePaste, showNotification]);

  const handleCopyColor = useCallback(async (hex: string) => {
    await copyToClipboard(hex);
    showNotification('success', `已复制 ${hex}`);
  }, [showNotification]);

  return (
    <Card glass>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-teal-400" />
          图像采集
        </CardTitle>
        {currentImage && (
          <Button variant="ghost" size="sm" onClick={clearImage} icon={<X className="w-4 h-4" />}>
            清除
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {currentImage ? (
          <div className="space-y-4">
            <div className="relative rounded-lg overflow-hidden border border-slate-700/50 bg-slate-900/50">
              <img
                src={currentImage.dataUrl}
                alt={currentImage.name}
                className="w-full h-64 object-contain"
              />
              {isExtracting && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center">
                  <Loader2 className="w-10 h-10 text-teal-400 animate-spin mb-4" />
                  <div className="w-64 bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-teal-500 to-emerald-400 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${extractionProgress}%` }}
                    />
                  </div>
                  <p className="text-slate-300 mt-2 text-sm">正在提取色彩... {extractionProgress}%</p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">{currentImage.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" size="sm">
                    {currentImage.type === 'upload' ? '本地上传' : currentImage.type === 'url' ? 'URL 截图' : '剪贴板'}
                  </Badge>
                  <span className="text-slate-500 text-xs">
                    {new Date(currentImage.timestamp).toLocaleString('zh-CN')}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  icon={<Upload className="w-4 h-4" />}
                >
                  更换图片
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => extractAndClassify(paletteColorCount)}
                  loading={isExtracting}
                >
                  重新提取
                </Button>
              </div>
            </div>
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}
          </div>
        ) : (
          <Tabs defaultValue="upload">
            <TabsList>
              <TabsTrigger value="upload" icon={<Upload className="w-4 h-4" />}>
                上传图片
              </TabsTrigger>
              <TabsTrigger value="url" icon={<Link className="w-4 h-4" />}>
                URL 截图
              </TabsTrigger>
              <TabsTrigger value="paste" icon={<Clipboard className="w-4 h-4" />}>
                粘贴截图
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload">
              <div
                className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 cursor-pointer
                  ${dragOver
                    ? 'border-teal-500 bg-teal-500/10'
                    : 'border-slate-700 hover:border-slate-600 hover:bg-slate-800/50'
                  }`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-white font-medium mb-1">拖拽图片到此处</p>
                <p className="text-slate-500 text-sm">或点击选择文件</p>
                <p className="text-slate-600 text-xs mt-3">支持 JPG、PNG、GIF、WebP 等格式</p>
              </div>
            </TabsContent>

            <TabsContent value="url">
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Input
                    placeholder="输入网页 URL，如 https://example.com"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    icon={<Link className="w-4 h-4" />}
                    onKeyDown={(e) => e.key === 'Enter' && handleUrlCapture()}
                  />
                  <Button
                    onClick={handleUrlCapture}
                    loading={isCapturing}
                    disabled={!urlInput}
                  >
                    {isCapturing ? '截图中...' : '开始截图'}
                  </Button>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                  <p className="text-amber-400 text-sm">
                    ⚠️ 由于跨域限制，部分网站可能无法正确截图。建议使用上传图片或粘贴截图的方式获取更准确的结果。
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="paste">
              <div className="border-2 border-dashed border-slate-700 rounded-xl p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800 flex items-center justify-center">
                  <Clipboard className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-white font-medium mb-1">按 <kbd className="px-2 py-1 bg-slate-700 rounded text-sm">Ctrl + V</kbd> 粘贴截图</p>
                <p className="text-slate-500 text-sm mb-4">或点击下方按钮读取剪贴板</p>
                <Button onClick={handlePasteFromClipboard} icon={<Clipboard className="w-4 h-4" />}>
                  从剪贴板读取
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}
