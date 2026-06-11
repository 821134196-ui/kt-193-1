import { useState, useCallback } from 'react';
import { Settings, Edit3, Check, X, RefreshCw, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { useTokenStore } from '../../store/useTokenStore';
import { useUIStore } from '../../store/useUIStore';
import { COLOR_SCALES, type ColorRole, type ColorScale } from '../../types';
import { generateNameSuggestions, generateColorScale } from '../../utils/tokenGenerator';
import { copyToClipboard } from '../../utils/exportFormatter';

export function TokenEditor() {
  const { currentTheme, updateTokenName, updateColorScale, updateSemanticToken, updateThemeName } = useTokenStore();
  const { showNotification, showAdvanced, toggleAdvanced, setActiveTab } = useUIStore();

  const [editingRole, setEditingRole] = useState<ColorRole | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingDisplayName, setEditingDisplayName] = useState('');
  const [editingThemeName, setEditingThemeName] = useState(false);
  const [themeNameInput, setThemeNameInput] = useState('');

  const roleLabels: Record<ColorRole, { label: string; color: string }> = {
    primary: { label: '主色', color: 'bg-teal-500/20 text-teal-400 border-teal-500/30' },
    secondary: { label: '辅色', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    accent: { label: '强调色', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    neutral: { label: '中性色', color: 'bg-slate-500/20 text-slate-400 border-slate-500/30' },
  };

  const handleStartEdit = useCallback((role: ColorRole) => {
    if (!currentTheme) return;
    const token = currentTheme.colors[role];
    setEditingRole(role);
    setEditingName(token.name);
    setEditingDisplayName(token.displayName);
  }, [currentTheme]);

  const handleSaveEdit = useCallback(() => {
    if (!editingRole || !currentTheme) return;

    updateTokenName(editingRole, editingName, editingDisplayName);
    setEditingRole(null);
    showNotification('success', 'Token 名称已更新');
  }, [editingRole, editingName, editingDisplayName, currentTheme, updateTokenName, showNotification]);

  const handleCancelEdit = useCallback(() => {
    setEditingRole(null);
  }, []);

  const handleScaleChange = useCallback(async (role: ColorRole, level: ColorScale, value: string) => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(value)) {
      showNotification('error', '请输入有效的 HEX 颜色值');
      return;
    }
    updateColorScale(role, level, value);
    await copyToClipboard(value);
    showNotification('success', `已更新并复制 ${value}`);
  }, [updateColorScale, showNotification]);

  const handleRegenerateScale = useCallback((role: ColorRole, baseHex: string) => {
    if (!currentTheme) return;
    const newScale = generateColorScale(baseHex);
    const token = currentTheme.colors[role];

    Object.entries(newScale).forEach(([level, value]) => {
      updateColorScale(role, level as ColorScale, value);
    });

    showNotification('success', `${token.displayName} 色阶已重新生成`);
  }, [currentTheme, updateColorScale, showNotification]);

  const handleStartThemeNameEdit = useCallback(() => {
    if (!currentTheme) return;
    setEditingThemeName(true);
    setThemeNameInput(currentTheme.name);
  }, [currentTheme]);

  const handleSaveThemeName = useCallback(() => {
    if (!themeNameInput.trim()) {
      showNotification('error', '主题名称不能为空');
      return;
    }
    updateThemeName(themeNameInput.trim());
    setEditingThemeName(false);
    showNotification('success', '主题名称已更新');
  }, [themeNameInput, updateThemeName, showNotification]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    if (!editingRole) return;

    const displayNames: Record<string, string> = {
      brand: '品牌色',
      success: '成功色',
      warning: '警告色',
      danger: '危险色',
      info: '信息色',
      neutral: '中性色',
      primary: '主色',
      secondary: '辅色',
      accent: '强调色',
      red: '红色',
      orange: '橙色',
      yellow: '黄色',
      green: '绿色',
      cyan: '青色',
      blue: '蓝色',
      purple: '紫色',
      pink: '粉色',
    };

    setEditingName(suggestion);
    setEditingDisplayName(displayNames[suggestion] || suggestion);
  }, [editingRole]);

  const handleSemanticCopy = useCallback(async (value: string, key: string) => {
    await copyToClipboard(value);
    showNotification('success', `已复制 ${key}: ${value}`);
  }, [showNotification]);

  const semanticLabels: Record<string, string> = {
    background: '背景',
    surface: '表面',
    surfaceHover: '表面悬停',
    text: '文本',
    textSecondary: '次要文本',
    textMuted: '弱化文本',
    border: '边框',
    borderHover: '边框悬停',
    success: '成功',
    successForeground: '成功前景',
    warning: '警告',
    warningForeground: '警告前景',
    error: '错误',
    errorForeground: '错误前景',
    info: '信息',
    infoForeground: '信息前景',
  };

  if (!currentTheme) {
    return (
      <Card glass>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-teal-400" />
            Token 编辑器
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Settings className="w-16 h-16 text-slate-700 mb-4" />
          <p className="text-slate-400 mb-2">尚未生成 Token</p>
          <p className="text-slate-600 text-sm mb-4">请先在调色板页面生成设计 Token</p>
          <Button onClick={() => setActiveTab('palette')}>前往调色板</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card glass>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-teal-400" />
            Token 编辑器
          </CardTitle>
          <Badge variant={currentTheme.mode === 'dark' ? 'info' : 'warning'}>
            {currentTheme.mode === 'dark' ? '暗色模式' : '亮色模式'}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleAdvanced}
            icon={<Lightbulb className="w-4 h-4" />}
          >
            {showAdvanced ? '隐藏高级' : '显示高级'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-slate-500 text-sm mb-1">主题名称</p>
              {editingThemeName ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={themeNameInput}
                    onChange={(e) => setThemeNameInput(e.target.value)}
                    className="w-64"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveThemeName();
                      if (e.key === 'Escape') setEditingThemeName(false);
                    }}
                  />
                  <Button variant="primary" size="sm" onClick={handleSaveThemeName} icon={<Check className="w-4 h-4" />} />
                  <Button variant="ghost" size="sm" onClick={() => setEditingThemeName(false)} icon={<X className="w-4 h-4" />} />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-white">{currentTheme.name}</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={handleStartThemeNameEdit}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>
            <div className="text-right">
              <p className="text-slate-500 text-sm">创建时间</p>
              <p className="text-slate-300 text-sm">
                {new Date(currentTheme.createdAt).toLocaleString('zh-CN')}
              </p>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-white font-medium mb-4">颜色 Token</h4>
          <div className="space-y-4">
            {(Object.entries(currentTheme.colors) as [ColorRole, typeof currentTheme.colors.primary][]).map(([role, token]) => {
              const nameSuggestions = generateNameSuggestions(token.baseColor);
              const isEditing = editingRole === role;

              return (
                <div key={role} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Badge className={roleLabels[role].color}>{roleLabels[role].label}</Badge>
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <Input
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            placeholder="Token 名称"
                            className="w-32 h-8 text-sm"
                          />
                          <Input
                            value={editingDisplayName}
                            onChange={(e) => setEditingDisplayName(e.target.value)}
                            placeholder="显示名称"
                            className="w-32 h-8 text-sm"
                          />
                          <Button variant="primary" size="sm" onClick={handleSaveEdit} icon={<Check className="w-4 h-4" />} />
                          <Button variant="ghost" size="sm" onClick={handleCancelEdit} icon={<X className="w-4 h-4" />} />
                        </div>
                      ) : (
                        <div className="group flex items-center gap-2">
                          <code className="text-teal-400 font-mono text-sm">{token.name}</code>
                          <span className="text-slate-500">/</span>
                          <span className="text-slate-300 text-sm">{token.displayName}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleStartEdit(role)}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRegenerateScale(role, token.baseColor.hex)}
                      icon={<RefreshCw className="w-4 h-4" />}
                    >
                      重新生成
                    </Button>
                  </div>

                  {isEditing && (
                    <div className="mb-4 flex flex-wrap gap-2">
                      <span className="text-slate-500 text-sm mr-2">命名建议：</span>
                      {nameSuggestions.map(suggestion => (
                        <Badge
                          key={suggestion}
                          variant="outline"
                          className="cursor-pointer hover:bg-slate-700 transition-colors"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          {suggestion}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-5 lg:grid-cols-10 gap-2">
                    {COLOR_SCALES.map(level => (
                      <div key={level} className="group">
                        <div
                          className="aspect-square rounded-lg cursor-pointer hover:scale-105 transition-transform border-2 border-transparent hover:border-teal-400"
                          style={{ backgroundColor: token.scale[level] }}
                          onClick={() => handleScaleChange(role, level, token.scale[level])}
                          title={`点击复制 ${token.scale[level]}`}
                        />
                        <div className="text-center mt-1">
                          <span className="text-[10px] text-slate-500">{level}</span>
                          {showAdvanced && (
                            <input
                              type="text"
                              value={token.scale[level]}
                              onChange={(e) => updateColorScale(role, level, e.target.value)}
                              className="w-full mt-0.5 text-[9px] bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-center font-mono text-slate-400 focus:outline-none focus:border-teal-500"
                            />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="text-white font-medium mb-4">语义 Token</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(currentTheme.semantic).map(([key, value]) => (
              <div
                key={key}
                className="flex items-center gap-3 bg-slate-800/50 rounded-lg p-3 border border-slate-700/50 hover:border-slate-600 transition-colors cursor-pointer group"
                onClick={() => handleSemanticCopy(value, key)}
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-600/50"
                  style={{ backgroundColor: value }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-slate-300 text-sm font-medium truncate">
                    {semanticLabels[key] || key}
                  </p>
                  <code className="text-slate-500 text-xs font-mono">{value}</code>
                </div>
                {showAdvanced && (
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => updateSemanticToken(key as keyof typeof currentTheme.semantic, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-24 text-xs bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono text-slate-400 focus:outline-none focus:border-teal-500"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
