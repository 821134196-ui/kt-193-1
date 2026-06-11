import React, { useMemo, useState } from 'react';
import { Copy, Download, Settings, Check, Code, FileJson, FileCode, Palette } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/Tabs';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { useTokenStore } from '../../store/useTokenStore';
import { useUIStore } from '../../store/useUIStore';
import {
  formatExport,
  copyToClipboard,
  downloadFile,
  getExportFilename,
  getMimeType,
} from '../../utils/exportFormatter';
import type { ExportFormat } from '../../types';

const formatIcons: Record<ExportFormat, React.ReactNode> = {
  css: <Code className="w-4 h-4" />,
  scss: <FileCode className="w-4 h-4" />,
  tailwind: <Palette className="w-4 h-4" />,
  figma: <FileJson className="w-4 h-4" />,
  'design-tokens': <FileJson className="w-4 h-4" />,
};

const formatLabels: Record<ExportFormat, string> = {
  css: 'CSS 变量',
  scss: 'SCSS 变量',
  tailwind: 'Tailwind',
  figma: 'Figma Tokens',
  'design-tokens': 'Design Tokens',
};

export function ExportPanel() {
  const { currentTheme, activeMode } = useTokenStore();
  const { exportOptions, updateExportOptions, showNotification } = useUIStore();
  const [showOptions, setShowOptions] = useState(false);
  const [copied, setCopied] = useState(false);

  const exportedContent = useMemo(() => {
    if (!currentTheme) return '';
    return formatExport(currentTheme, exportOptions);
  }, [currentTheme, exportOptions]);

  const handleCopy = async () => {
    if (!exportedContent) return;
    const success = await copyToClipboard(exportedContent);
    if (success) {
      setCopied(true);
      showNotification('success', '已复制到剪贴板');
      setTimeout(() => setCopied(false), 2000);
    } else {
      showNotification('error', '复制失败，请手动复制');
    }
  };

  const handleDownload = () => {
    if (!currentTheme || !exportedContent) return;
    const filename = getExportFilename(currentTheme, exportOptions.format);
    const mimeType = getMimeType(exportOptions.format);
    downloadFile(exportedContent, filename, mimeType);
    showNotification('success', `已下载 ${filename}`);
  };

  const handleFormatChange = (format: ExportFormat) => {
    updateExportOptions({ format });
  };

  if (!currentTheme) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5 text-teal-400" />
            多格式导出
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64 text-slate-400">
          请先上传图片并提取色彩以生成可导出的 Token
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-teal-400" />
            多格式导出
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="info" className="text-xs">
              {activeMode === 'light' ? '亮色模式' : '暗色模式'}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowOptions(!showOptions)}
              className={showOptions ? 'bg-slate-700/50' : ''}
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
        {showOptions && (
          <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700/50 space-y-4">
            <h4 className="text-sm font-medium text-slate-300">导出选项</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs text-slate-400">变量前缀</label>
                <Input
                  value={exportOptions.prefix}
                  onChange={(e) => updateExportOptions({ prefix: e.target.value })}
                  placeholder="color-"
                  size="sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs text-slate-400">缩进大小</label>
                <Input
                  type="number"
                  min="1"
                  max="8"
                  value={exportOptions.indentSize}
                  onChange={(e) => updateExportOptions({ indentSize: parseInt(e.target.value) || 2 })}
                  size="sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportOptions.includeSemantic}
                  onChange={(e) => updateExportOptions({ includeSemantic: e.target.checked })}
                  className="rounded border-slate-600 bg-slate-700 text-teal-500 focus:ring-teal-500"
                />
                <span className="text-sm text-slate-300">包含语义 Token</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportOptions.includeDarkMode}
                  onChange={(e) => updateExportOptions({ includeDarkMode: e.target.checked })}
                  className="rounded border-slate-600 bg-slate-700 text-teal-500 focus:ring-teal-500"
                />
                <span className="text-sm text-slate-300">包含暗色模式</span>
              </label>
            </div>
          </div>
        )}

        <Tabs value={exportOptions.format} onValueChange={(v) => handleFormatChange(v as ExportFormat)}>
          <TabsList className="flex-wrap">
            {(['css', 'scss', 'tailwind', 'figma', 'design-tokens'] as ExportFormat[]).map((format) => (
              <TabsTrigger key={format} value={format} icon={formatIcons[format]}>
                {formatLabels[format]}
              </TabsTrigger>
            ))}
          </TabsList>

          {(['css', 'scss', 'tailwind', 'figma', 'design-tokens'] as ExportFormat[]).map((format) => (
            <TabsContent key={format} value={format} className="flex-1 flex flex-col gap-4 mt-4">
              <div className="flex-1 overflow-hidden">
                <pre className="h-full overflow-auto p-4 bg-slate-900 rounded-lg border border-slate-700/50 text-xs font-mono text-slate-300">
                  <code>{exportedContent}</code>
                </pre>
              </div>

              <div className="flex gap-3">
                <Button variant="primary" className="flex-1" onClick={handleCopy}>
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      复制代码
                    </>
                  )}
                </Button>
                <Button variant="secondary" className="flex-1" onClick={handleDownload}>
                  <Download className="w-4 h-4" />
                  下载文件
                </Button>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
