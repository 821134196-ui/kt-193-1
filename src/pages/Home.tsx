import { useEffect } from 'react';
import {
  Upload,
  Palette,
  Layers,
  Eye,
  Contrast,
  Download,
  History,
  Sun,
  Moon,
  Star,
  Save,
  CheckCircle,
  AlertCircle,
  Info,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ImageUploader } from '../components/ImageUploader/ImageUploader';
import { ColorPalette } from '../components/ColorPalette/ColorPalette';
import { TokenEditor } from '../components/TokenEditor/TokenEditor';
import { ThemePreview } from '../components/ThemePreview/ThemePreview';
import { ContrastChecker } from '../components/ContrastChecker/ContrastChecker';
import { ExportPanel } from '../components/ExportPanel/ExportPanel';
import { HistorySidebar } from '../components/HistorySidebar/HistorySidebar';
import { useImageStore } from '../store/useImageStore';
import { useTokenStore } from '../store/useTokenStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { useUIStore } from '../store/useUIStore';

type TabType = 'upload' | 'palette' | 'tokens' | 'preview' | 'contrast' | 'export';

const tabConfig: Array<{
  value: TabType;
  label: string;
  icon: React.ReactNode;
  requiresTokens: boolean;
}> = [
  { value: 'upload', label: '图像采集', icon: <Upload className="w-4 h-4" />, requiresTokens: false },
  { value: 'palette', label: '调色板', icon: <Palette className="w-4 h-4" />, requiresTokens: true },
  { value: 'tokens', label: 'Token 编辑', icon: <Layers className="w-4 h-4" />, requiresTokens: true },
  { value: 'preview', label: '主题预览', icon: <Eye className="w-4 h-4" />, requiresTokens: true },
  { value: 'contrast', label: '对比度', icon: <Contrast className="w-4 h-4" />, requiresTokens: true },
  { value: 'export', label: '导出', icon: <Download className="w-4 h-4" />, requiresTokens: true },
];

function NotificationToast() {
  const { notification, hideNotification } = useUIStore();

  if (!notification || !notification.show) return null;

  const variants = {
    success: { icon: <CheckCircle className="w-5 h-5" />, bg: 'bg-emerald-500/90', border: 'border-emerald-400' },
    error: { icon: <AlertCircle className="w-5 h-5" />, bg: 'bg-red-500/90', border: 'border-red-400' },
    info: { icon: <Info className="w-5 h-5" />, bg: 'bg-blue-500/90', border: 'border-blue-400' },
  };

  const variant = variants[notification.type];

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right duration-300">
      <div className={`${variant.bg} ${variant.border} border backdrop-blur-sm text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 min-w-64`}>
        {variant.icon}
        <span className="flex-1 text-sm font-medium">{notification.message}</span>
        <button
          onClick={hideNotification}
          className="text-white/70 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function Header() {
  const { showHistory, toggleHistory, activeTab, setActiveTab } = useUIStore();
  const { currentTheme, activeMode, toggleMode } = useTokenStore();
  const { addToHistory } = useHistoryStore();
  const { currentImage, classification } = useImageStore();
  const { showNotification } = useUIStore();

  const handleSaveToHistory = () => {
    if (!currentImage || !currentTheme) return;
    addToHistory(currentImage, currentTheme, currentTheme.name);
    showNotification('success', '已保存到历史记录');
  };

  return (
    <header className="bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/50 sticky top-0 z-30">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleHistory}
              className={showHistory ? 'bg-slate-700/50' : ''}
            >
              <History className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
                <Palette className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">色彩提取与主题生成器</h1>
                <p className="text-xs text-slate-400">从图片提取主色，生成专业设计 Token</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentTheme && (
              <>
                <Badge variant="info" className="text-xs">
                  {activeMode === 'light' ? '亮色模式' : '暗色模式'}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMode}
                  className="gap-2"
                >
                  {activeMode === 'light' ? (
                    <><Moon className="w-4 h-4" /> 切换暗色</>
                  ) : (
                    <><Sun className="w-4 h-4" /> 切换亮色</>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleSaveToHistory}
                  className="gap-2"
                >
                  <Save className="w-4 h-4" />
                  保存方案
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setActiveTab('export')}
                  className="gap-2"
                >
                  <Star className="w-4 h-4" />
                  导出 Token
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="mt-4">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabType)}>
            <TabsList>
              {tabConfig.map((tab) => {
                const disabled = tab.requiresTokens && !currentTheme;
                return (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    icon={tab.icon}
                    disabled={disabled}
                    className={disabled ? 'opacity-50 cursor-not-allowed' : ''}
                  >
                    {tab.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>
      </div>
    </header>
  );
}

function Workspace() {
  const { activeTab, showHistory } = useUIStore();
  const { currentTheme } = useTokenStore();

  return (
    <main className={`flex-1 transition-all duration-300 ${showHistory ? 'ml-80' : 'ml-0'}`}>
      <div className="p-6 h-full">
        <Tabs value={activeTab} onValueChange={() => {}} className="h-full">
          <TabsContent value="upload" className="h-full mt-0">
            <ImageUploader />
          </TabsContent>

          <TabsContent value="palette" className="h-full mt-0">
            {currentTheme ? <ColorPalette /> : <EmptyState message="请先上传图片提取色彩" />}
          </TabsContent>

          <TabsContent value="tokens" className="h-full mt-0">
            {currentTheme ? <TokenEditor /> : <EmptyState message="请先上传图片提取色彩" />}
          </TabsContent>

          <TabsContent value="preview" className="h-full mt-0">
            {currentTheme ? <ThemePreview /> : <EmptyState message="请先上传图片提取色彩" />}
          </TabsContent>

          <TabsContent value="contrast" className="h-full mt-0">
            {currentTheme ? <ContrastChecker /> : <EmptyState message="请先上传图片提取色彩" />}
          </TabsContent>

          <TabsContent value="export" className="h-full mt-0">
            {currentTheme ? <ExportPanel /> : <EmptyState message="请先上传图片提取色彩" />}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <Card className="h-full flex items-center justify-center">
      <CardContent className="text-center py-16">
        <Palette className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400">{message}</p>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const { showHistory, toggleHistory } = useUIStore();
  const { currentTheme } = useTokenStore();

  useEffect(() => {
    if (currentTheme) {
      const root = document.documentElement;
      const { semantic } = currentTheme;

      root.style.setProperty('--bg-background', semantic.background);
      root.style.setProperty('--bg-surface', semantic.surface);
      root.style.setProperty('--text-primary', semantic.text);
      root.style.setProperty('--text-secondary', semantic.textSecondary);
      root.style.setProperty('--border-color', semantic.border);
    }
  }, [currentTheme]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <NotificationToast />
      <HistorySidebar isOpen={showHistory} onToggle={toggleHistory} />
      <Header />
      <Workspace />
    </div>
  );
}
