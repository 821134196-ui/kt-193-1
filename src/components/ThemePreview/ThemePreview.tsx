import { Eye, Sun, Moon, Menu, Search, Bell, User, Heart, ShoppingCart, ChevronRight, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { useTokenStore } from '../../store/useTokenStore';
import { useUIStore } from '../../store/useUIStore';
import type { ThemeTokens } from '../../types';

function PreviewButton({ theme, variant }: { theme: ThemeTokens; variant: 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline' }) {
  const { colors, semantic } = theme;

  const styles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: colors.primary.scale['600'],
      color: '#ffffff',
    },
    secondary: {
      backgroundColor: colors.secondary.scale['600'],
      color: '#ffffff',
    },
    accent: {
      backgroundColor: colors.accent.scale['500'],
      color: '#ffffff',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: colors.primary.scale['600'],
    },
    outline: {
      backgroundColor: 'transparent',
      border: `2px solid ${colors.primary.scale['600']}`,
      color: colors.primary.scale['600'],
    },
  };

  return (
    <button
      className="px-4 py-2 rounded-lg font-medium text-sm transition-all hover:opacity-90 active:scale-95"
      style={styles[variant]}
    >
      {variant === 'primary' ? '主要按钮' : variant === 'secondary' ? '次要按钮' : variant === 'accent' ? '强调按钮' : variant === 'ghost' ? '幽灵按钮' : '边框按钮'}
    </button>
  );
}

function PreviewCard({ theme }: { theme: ThemeTokens }) {
  const { colors, semantic } = theme;

  return (
    <div
      className="rounded-xl p-6 border transition-all hover:shadow-lg"
      style={{
        backgroundColor: semantic.surface,
        borderColor: semantic.border,
      }}
    >
      <div className="flex items-start gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: colors.primary.scale['100'] }}
        >
          <Star className="w-6 h-6" style={{ color: colors.primary.scale['600'] }} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold mb-1" style={{ color: semantic.text }}>
            精美产品卡片
          </h4>
          <p className="text-sm mb-3" style={{ color: semantic.textSecondary }}>
            这是一个使用生成的设计 Token 渲染的预览卡片，展示了主题在实际场景中的应用效果。
          </p>
          <div className="flex items-center gap-3">
            <Badge variant="outline" style={{ borderColor: colors.primary.scale['300'], color: colors.primary.scale['600'] }}>
              设计
            </Badge>
            <Badge variant="outline" style={{ borderColor: colors.secondary.scale['300'], color: colors.secondary.scale['600'] }}>
              工具
            </Badge>
            <span className="text-sm" style={{ color: semantic.textMuted }}>⭐ 4.9</span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: `1px solid ${semantic.border}` }}>
        <div>
          <span className="text-sm" style={{ color: semantic.textMuted }}>价格</span>
          <p className="text-xl font-bold" style={{ color: colors.accent.scale['600'] }}>
            ¥199
          </p>
        </div>
        <button
          className="px-4 py-2 rounded-lg font-medium text-sm transition-all hover:opacity-90"
          style={{
            backgroundColor: colors.primary.scale['600'],
            color: '#ffffff',
          }}
        >
          立即购买
        </button>
      </div>
    </div>
  );
}

function PreviewNavbar({ theme }: { theme: ThemeTokens }) {
  const { colors, semantic } = theme;

  return (
    <div
      className="rounded-xl overflow-hidden border"
      style={{
        backgroundColor: semantic.surface,
        borderColor: semantic.border,
      }}
    >
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${semantic.border}` }}>
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: colors.primary.scale['600'] }}
          >
            <span className="text-white font-bold text-sm">C</span>
          </div>
          <span className="font-semibold" style={{ color: semantic.text }}>Color Studio</span>
        </div>
        <div className="flex items-center gap-6">
          {['首页', '调色板', '主题', '导出'].map((item, i) => (
            <button
              key={item}
              className="text-sm font-medium transition-colors"
              style={{ color: i === 0 ? colors.primary.scale['600'] : semantic.textSecondary }}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 rounded-lg transition-colors hover:bg-slate-100">
            <Search className="w-4 h-4" style={{ color: semantic.textSecondary }} />
          </button>
          <button className="p-2 rounded-lg transition-colors hover:bg-slate-100 relative">
            <Bell className="w-4 h-4" style={{ color: semantic.textSecondary }} />
            <div
              className="absolute top-1 right-1 w-2 h-2 rounded-full"
              style={{ backgroundColor: colors.accent.scale['500'] }}
            />
          </button>
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: colors.secondary.scale['200'] }}
          >
            <User className="w-4 h-4" style={{ color: colors.secondary.scale['700'] }} />
          </div>
        </div>
      </div>
      <div className="p-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: semantic.textMuted }} />
          <input
            type="text"
            placeholder="搜索主题、颜色、设计..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none transition-all focus:ring-2"
            style={{
              backgroundColor: semantic.background,
              color: semantic.text,
              border: `1px solid ${semantic.border}`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function PreviewForm({ theme }: { theme: ThemeTokens }) {
  const { colors, semantic } = theme;

  return (
    <div
      className="rounded-xl p-6 border"
      style={{
        backgroundColor: semantic.surface,
        borderColor: semantic.border,
      }}
    >
      <h4 className="font-semibold mb-4" style={{ color: semantic.text }}>
        联系表单
      </h4>
      <form className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: semantic.textSecondary }}>
              姓名
            </label>
            <input
              type="text"
              placeholder="请输入姓名"
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all focus:ring-2"
              style={{
                backgroundColor: semantic.background,
                color: semantic.text,
                border: `1px solid ${semantic.border}`,
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: semantic.textSecondary }}>
              邮箱
            </label>
            <input
              type="email"
              placeholder="请输入邮箱"
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all focus:ring-2"
              style={{
                backgroundColor: semantic.background,
                color: semantic.text,
                border: `1px solid ${semantic.border}`,
              }}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: semantic.textSecondary }}>
            主题类型
          </label>
          <select
            className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all focus:ring-2"
            style={{
              backgroundColor: semantic.background,
              color: semantic.text,
              border: `1px solid ${semantic.border}`,
            }}
          >
            <option>品牌设计</option>
            <option>UI 设计</option>
            <option>网页设计</option>
            <option>其他</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: semantic.textSecondary }}>
            留言
          </label>
          <textarea
            rows={3}
            placeholder="请描述您的需求..."
            className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all focus:ring-2 resize-none"
            style={{
              backgroundColor: semantic.background,
              color: semantic.text,
              border: `1px solid ${semantic.border}`,
            }}
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded" />
            <span className="text-sm" style={{ color: semantic.textSecondary }}>
              我同意接收相关资讯
            </span>
          </label>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all hover:opacity-90"
            style={{
              backgroundColor: colors.primary.scale['600'],
              color: '#ffffff',
            }}
          >
            提交
          </button>
          <button
            type="button"
            className="px-4 py-2.5 rounded-lg font-medium text-sm transition-all hover:opacity-90"
            style={{
              border: `1px solid ${semantic.border}`,
              color: semantic.textSecondary,
            }}
          >
            重置
          </button>
        </div>
      </form>
    </div>
  );
}

export function ThemePreview() {
  const { currentTheme, activeMode, toggleMode } = useTokenStore();
  const { setActiveTab } = useUIStore();

  if (!currentTheme) {
    return (
      <Card glass>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-teal-400" />
            主题预览
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Eye className="w-16 h-16 text-slate-700 mb-4" />
          <p className="text-slate-400 mb-2">尚未生成主题</p>
          <p className="text-slate-600 text-sm mb-4">请先生成设计 Token 以预览主题效果</p>
          <Button onClick={() => setActiveTab('tokens')}>前往 Token 编辑器</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card glass>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-teal-400" />
          主题预览
        </CardTitle>
        <Button
          variant="outline"
          size="sm"
          onClick={toggleMode}
          icon={activeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        >
          {activeMode === 'light' ? '切换暗色' : '切换亮色'}
        </Button>
      </CardHeader>
      <CardContent
        className="space-y-6 transition-colors duration-500"
        style={{ backgroundColor: currentTheme.semantic.background }}
      >
        <div>
          <h4 className="text-white font-medium mb-3">按钮样式</h4>
          <div className="flex flex-wrap gap-3">
            <PreviewButton theme={currentTheme} variant="primary" />
            <PreviewButton theme={currentTheme} variant="secondary" />
            <PreviewButton theme={currentTheme} variant="accent" />
            <PreviewButton theme={currentTheme} variant="outline" />
            <PreviewButton theme={currentTheme} variant="ghost" />
          </div>
        </div>

        <div>
          <h4 className="text-white font-medium mb-3">导航栏</h4>
          <PreviewNavbar theme={currentTheme} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="text-white font-medium mb-3">卡片组件</h4>
            <PreviewCard theme={currentTheme} />
          </div>
          <div>
            <h4 className="text-white font-medium mb-3">表单组件</h4>
            <PreviewForm theme={currentTheme} />
          </div>
        </div>

        <div>
          <h4 className="text-white font-medium mb-3">文本层次</h4>
          <div
            className="rounded-xl p-6 border"
            style={{
              backgroundColor: currentTheme.semantic.surface,
              borderColor: currentTheme.semantic.border,
            }}
          >
            <h1
              className="text-3xl font-bold mb-2"
              style={{ color: currentTheme.semantic.text }}
            >
              标题一 Heading 1
            </h1>
            <h2
              className="text-2xl font-semibold mb-2"
              style={{ color: currentTheme.semantic.text }}
            >
              标题二 Heading 2
            </h2>
            <h3
              className="text-xl font-medium mb-3"
              style={{ color: currentTheme.semantic.text }}
            >
              标题三 Heading 3
            </h3>
            <p
              className="text-base mb-2"
              style={{ color: currentTheme.semantic.text }}
            >
              正文文本 - 这是一段用于展示主题正文样式的示例文本。良好的排版可以大幅提升用户的阅读体验。
            </p>
            <p
              className="text-sm mb-2"
              style={{ color: currentTheme.semantic.textSecondary }}
            >
              次要文本 - 用于辅助说明、描述性内容等，视觉权重略低于正文。
            </p>
            <p className="text-sm" style={{ color: currentTheme.semantic.textMuted }}>
              弱化文本 - 用于提示信息、版权声明等最不重要的内容。
            </p>
            <div className="flex gap-3 mt-4 pt-4" style={{ borderTop: `1px solid ${currentTheme.semantic.border}` }}>
              <Badge
                variant="success"
              >
                成功状态
              </Badge>
              <Badge
                variant="warning"
              >
                警告状态
              </Badge>
              <Badge
                variant="error"
              >
                错误状态
              </Badge>
              <Badge
                variant="info"
              >
                信息状态
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
