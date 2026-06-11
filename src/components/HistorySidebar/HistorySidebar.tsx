import React, { useState } from 'react';
import { History, Star, Trash2, Upload, Clock, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/Tabs';
import { Badge } from '../ui/Badge';
import { useHistoryStore } from '../../store/useHistoryStore';
import { useImageStore } from '../../store/useImageStore';
import { useTokenStore } from '../../store/useTokenStore';
import { useUIStore } from '../../store/useUIStore';
import type { HistoryItem } from '../../types';

interface HistorySidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

function HistoryCard({ item, onLoad, onRemove, onToggleFavorite }: {
  item: HistoryItem;
  onLoad: () => void;
  onRemove: () => void;
  onToggleFavorite: () => void;
}) {
  const [showActions, setShowActions] = useState(false);
  const primaryColor = item.tokens.colors.primary?.baseColor?.hex || '#64748b';
  const secondaryColor = item.tokens.colors.secondary?.baseColor?.hex || '#64748b';
  const accentColor = item.tokens.colors.accent?.baseColor?.hex || '#64748b';

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      className="group relative p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-teal-500/50 transition-all cursor-pointer"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onClick={onLoad}
    >
      <div className="flex gap-3">
        <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-slate-700">
          {item.image.dataUrl ? (
            <img
              src={item.image.dataUrl}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Upload className="w-6 h-6 text-slate-500" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-sm font-medium text-white truncate">{item.name}</h4>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              className="flex-shrink-0 ml-2"
            >
              <Star
                className={`w-4 h-4 ${item.isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-500'}`}
              />
            </button>
          </div>

          <div className="flex items-center gap-1 mb-2">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: primaryColor }}
            />
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: secondaryColor }}
            />
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Clock className="w-3 h-3" />
            <span>{formatDate(item.createdAt)}</span>
          </div>
        </div>
      </div>

      {showActions && (
        <div className="absolute top-2 right-2 flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="h-7 w-7 p-0 bg-slate-700/90 hover:bg-red-500/90"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}

export function HistorySidebar({ isOpen, onToggle }: HistorySidebarProps) {
  const { history, favorites, removeFromHistory, toggleFavorite, loadFromHistory, clearHistory } = useHistoryStore();
  const { setImage, setClassification } = useImageStore();
  const { generateFromClassification } = useTokenStore();
  const { showNotification, setActiveTab } = useUIStore();
  const [confirmClear, setConfirmClear] = useState(false);

  const favoriteItems = history.filter((item) => favorites.includes(item.id));

  const handleLoad = (item: HistoryItem) => {
    const data = loadFromHistory(item.id);
    if (data) {
      setImage(data.image);
      generateFromClassification(item.tokens.classification, 'light', item.name);
      setClassification(item.tokens.classification);
      setActiveTab('palette');
      showNotification('success', `已加载「${item.name}」`);
    }
  };

  const handleRemove = (id: string, name: string) => {
    removeFromHistory(id);
    showNotification('info', `已删除「${name}」`);
  };

  const handleClearHistory = () => {
    if (confirmClear) {
      clearHistory();
      setConfirmClear(false);
      showNotification('info', '历史记录已清空');
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  return (
    <>
      <div
        className={`fixed left-0 top-0 h-full z-40 transition-all duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <Card className="h-full w-80 rounded-none border-r-0 flex flex-col">
          <CardHeader className="flex-shrink-0">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-teal-400" />
                历史记录
              </div>
              <div className="flex items-center gap-1">
                <Badge variant="info" className="text-xs">
                  {history.length} 项
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onToggle}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col overflow-hidden p-4">
            <Tabs defaultValue="all">
              <TabsList className="flex-shrink-0">
                <TabsTrigger value="all">
                  全部 ({history.length})
                </TabsTrigger>
                <TabsTrigger value="favorites" icon={<Star className="w-3.5 h-3.5" />}>
                  收藏 ({favoriteItems.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="flex-1 overflow-hidden flex flex-col mt-4">
                {history.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                    <Clock className="w-12 h-12 mb-3 opacity-50" />
                    <p className="text-sm">暂无历史记录</p>
                    <p className="text-xs mt-1">上传图片提取色彩后将自动保存</p>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 overflow-auto space-y-2 pr-1">
                      {history.map((item) => (
                        <HistoryCard
                          key={item.id}
                          item={item}
                          onLoad={() => handleLoad(item)}
                          onRemove={() => handleRemove(item.id, item.name)}
                          onToggleFavorite={() => toggleFavorite(item.id)}
                        />
                      ))}
                    </div>
                    <div className="flex-shrink-0 pt-3 mt-3 border-t border-slate-700/50">
                      <Button
                        variant={confirmClear ? 'danger' : 'ghost'}
                        size="sm"
                        className="w-full"
                        onClick={handleClearHistory}
                      >
                        {confirmClear ? (
                          <>
                            <X className="w-4 h-4" />
                            确认清空
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4" />
                            清空历史记录
                          </>
                        )}
                      </Button>
                    </div>
                  </>
                )}
              </TabsContent>

              <TabsContent value="favorites" className="flex-1 overflow-hidden flex flex-col mt-4">
                {favoriteItems.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                    <Star className="w-12 h-12 mb-3 opacity-50" />
                    <p className="text-sm">暂无收藏</p>
                    <p className="text-xs mt-1">点击星标收藏喜欢的配色方案</p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-auto space-y-2 pr-1">
                    {favoriteItems.map((item) => (
                      <HistoryCard
                        key={item.id}
                        item={item}
                        onLoad={() => handleLoad(item)}
                        onRemove={() => handleRemove(item.id, item.name)}
                        onToggleFavorite={() => toggleFavorite(item.id)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed left-0 top-1/2 -translate-y-1/2 z-40 bg-slate-800 hover:bg-slate-700 border border-l-0 border-slate-700 rounded-r-lg p-2 text-slate-400 hover:text-white transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </>
  );
}
