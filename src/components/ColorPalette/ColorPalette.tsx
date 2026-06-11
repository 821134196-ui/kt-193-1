import { useState, useMemo } from 'react';
import { Palette, Copy, Check, Sparkles, Sun, Moon, Thermometer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useImageStore } from '../../store/useImageStore';
import { useTokenStore } from '../../store/useTokenStore';
import { useUIStore } from '../../store/useUIStore';
import { useHistoryStore } from '../../store/useHistoryStore';
import { copyToClipboard } from '../../utils/exportFormatter';
import { getHarmonyLabel, getHarmonyDescription } from '../../utils/colorExtractor';
import type { ExtractedColor, ColorRole } from '../../types';
import { COLOR_SCALES } from '../../types';

export function ColorPalette() {
  const { extractedColors, classification } = useImageStore();
  const { currentTheme, generateFromClassification, activeMode, setMode } = useTokenStore();
  const { showNotification, setActiveTab, paletteColorCount, setPaletteColorCount } = useUIStore();
  const { addToHistory } = useHistoryStore();

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedColor, setExpandedColor] = useState<string | null>(null);

  const temperatureColors = useMemo(() => {
    return extractedColors.map(c => ({
      ...c,
      tempColor: c.temperature === 'warm' ? '#f97316' : c.temperature === 'cool' ? '#3b82f6' : '#6b7280',
    }));
  }, [extractedColors]);

  const handleCopyColor = async (hex: string, id: string) => {
    await copyToClipboard(hex);
    setCopiedId(id);
    showNotification('success', `已复制 ${hex}`);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleGenerateTokens = async () => {
    if (!classification) return;

    generateFromClassification(classification, activeMode);
    showNotification('success', 'Token 生成成功！');
    setActiveTab('tokens');

    const { currentImage } = useImageStore.getState();
    const { currentTheme: theme } = useTokenStore.getState();
    if (currentImage && theme) {
      addToHistory(currentImage, theme);
    }
  };

  const roleLabels: Record<ColorRole, { label: string; color: string }> = {
    primary: { label: '主色', color: 'bg-teal-500/20 text-teal-400 border-teal-500/30' },
    secondary: { label: '辅色', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    accent: { label: '强调色', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    neutral: { label: '中性色', color: 'bg-slate-500/20 text-slate-400 border-slate-500/30' },
  };

  const getColorRole = (colorId: string): ColorRole | null => {
    if (!classification) return null;
    if (classification.primary.id === colorId) return 'primary';
    if (classification.secondary.id === colorId) return 'secondary';
    if (classification.accent.id === colorId) return 'accent';
    if (classification.neutrals.some(n => n.id === colorId)) return 'neutral';
    return null;
  };

  if (extractedColors.length === 0) {
    return (
      <Card glass>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-teal-400" />
            调色板
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Palette className="w-16 h-16 text-slate-700 mb-4" />
          <p className="text-slate-400 mb-2">尚未提取色彩</p>
          <p className="text-slate-600 text-sm">请先上传图片或粘贴截图</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card glass>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-teal-400" />
            调色板
          </CardTitle>
          {classification && (
            <Badge variant="info" className="flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              {getHarmonyLabel(classification.harmony)}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1">
            <Button
              variant="ghost"
              size="sm"
              className={paletteColorCount === 5 ? 'bg-slate-700 text-white' : ''}
              onClick={() => setPaletteColorCount(5)}
            >
              5 色
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={paletteColorCount === 10 ? 'bg-slate-700 text-white' : ''}
              onClick={() => setPaletteColorCount(10)}
            >
              10 色
            </Button>
          </div>
          <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1">
            <Button
              variant="ghost"
              size="sm"
              className={activeMode === 'light' ? 'bg-slate-700 text-white' : ''}
              onClick={() => setMode('light')}
              icon={<Sun className="w-4 h-4" />}
            />
            <Button
              variant="ghost"
              size="sm"
              className={activeMode === 'dark' ? 'bg-slate-700 text-white' : ''}
              onClick={() => setMode('dark')}
              icon={<Moon className="w-4 h-4" />}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {classification && (
          <div className="bg-gradient-to-r from-teal-500/10 via-emerald-500/10 to-cyan-500/10 border border-teal-500/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-teal-400" />
              <span className="text-white font-medium">
                {getHarmonyLabel(classification.harmony)}
              </span>
            </div>
            <p className="text-slate-400 text-sm">
              {getHarmonyDescription(classification.harmony)}
            </p>
          </div>
        )}

        <div>
          <h4 className="text-white font-medium mb-3">色彩分类</h4>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {classification && (['primary', 'secondary', 'accent'] as ColorRole[]).map(role => {
              const color = classification[role] as ExtractedColor;
              const roleInfo = roleLabels[role];
              return (
                <div
                  key={role}
                  className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 hover:border-slate-600 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Badge className={roleInfo.color}>{roleInfo.label}</Badge>
                    <span className="text-slate-500 text-xs">{(color.weight * 100).toFixed(1)}%</span>
                  </div>
                  <div
                    className="w-full h-16 rounded-lg mb-3 cursor-pointer hover:scale-105 transition-transform"
                    style={{ backgroundColor: color.hex }}
                    onClick={() => handleCopyColor(color.hex, color.id)}
                  />
                  <div className="flex items-center justify-between">
                    <code className="text-slate-300 font-mono text-sm">{color.hex}</code>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => handleCopyColor(color.hex, color.id)}
                    >
                      {copiedId === color.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="text-white font-medium mb-3">完整调色板 ({extractedColors.length} 色)</h4>
          <div className="grid grid-cols-5 lg:grid-cols-10 gap-2">
            {temperatureColors.map((color, index) => {
              const role = getColorRole(color.id);
              const isExpanded = expandedColor === color.id;

              return (
                <div key={color.id} className="relative group">
                  <div
                    className={`aspect-square rounded-lg cursor-pointer transition-all duration-200
                      ${isExpanded ? 'ring-2 ring-teal-400 scale-110 z-10' : 'hover:scale-105'}`}
                    style={{ backgroundColor: color.hex }}
                    onClick={() => setExpandedColor(isExpanded ? null : color.id)}
                  />
                  <div className="absolute -top-1 -left-1">
                    <span className="text-[10px] bg-slate-900/80 text-white px-1 py-0.5 rounded">
                      {index + 1}
                    </span>
                  </div>
                  {role && (
                    <div className="absolute -top-1 -right-1">
                      <span
                        className={`text-[9px] px-1 py-0.5 rounded text-white font-medium`}
                        style={{ backgroundColor: color.hex, filter: 'brightness(0.7)' }}
                      >
                        {roleLabels[role].label}
                      </span>
                    </div>
                  )}

                  {isExpanded && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-xl z-20 w-48">
                      <div className="flex items-center justify-between mb-2">
                        <code className="text-white font-mono text-sm">{color.hex}</code>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleCopyColor(color.hex, color.id)}
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">RGB</span>
                          <span className="text-slate-300 font-mono">{color.rgb.join(', ')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">HSL</span>
                          <span className="text-slate-300 font-mono">
                            {color.hsl.map(v => v.toFixed(0)).join(', ')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">占比</span>
                          <span className="text-slate-300">{(color.weight * 100).toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500">色温</span>
                          <Badge
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1"
                            style={{ borderColor: color.tempColor, color: color.tempColor }}
                          >
                            <Thermometer className="w-3 h-3" />
                            {color.temperature === 'warm' ? '暖色' : color.temperature === 'cool' ? '冷色' : '中性'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {currentTheme && (
          <div>
            <h4 className="text-white font-medium mb-3">色阶预览</h4>
            <div className="space-y-3">
              {(Object.entries(currentTheme.colors) as [ColorRole, typeof currentTheme.colors.primary][]).map(([role, token]) => (
                <div key={role} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <Badge className={roleLabels[role].color}>{token.displayName}</Badge>
                    <span className="text-slate-500 text-xs font-mono">{token.name}</span>
                  </div>
                  <div className="flex rounded-lg overflow-hidden border border-slate-700/50">
                    {COLOR_SCALES.map(level => (
                      <div
                        key={level}
                        className="flex-1 aspect-square cursor-pointer hover:scale-y-110 transition-transform relative group"
                        style={{ backgroundColor: token.scale[level] }}
                        onClick={() => handleCopyColor(token.scale[level], `${role}-${level}`)}
                        title={token.scale[level]}
                      >
                        <div className="absolute inset-0 flex items-end justify-center pb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[9px] bg-black/50 text-white px-1 rounded font-mono">
                            {level}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button
            variant="primary"
            size="lg"
            onClick={handleGenerateTokens}
            icon={<Sparkles className="w-5 h-5" />}
            disabled={!classification || !!currentTheme}
          >
            {currentTheme ? 'Token 已生成' : '生成设计 Token'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
