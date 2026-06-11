## 1. 架构设计

```mermaid
graph TD
    subgraph "UI 层 (React Components)"
        A1["ImageUploader 图像采集"]
        A2["ColorPalette 调色板"]
        A3["TokenEditor Token 编辑器"]
        A4["ThemePreview 主题预览"]
        A5["ContrastChecker 对比度校验"]
        A6["ExportPanel 导出面板"]
        A7["HistorySidebar 历史侧边栏"]
    end

    subgraph "状态管理层 (Zustand)"
        B1["useImageStore 图像状态"]
        B2["useColorStore 色彩状态"]
        B3["useTokenStore Token 状态"]
        B4["useThemeStore 主题状态"]
        B5["useHistoryStore 历史状态"]
    end

    subgraph "核心算法层 (Utils / Hooks)"
        C1["imageProcessor 图像处理"]
        C2["colorExtractor 色彩提取"]
        C3["tokenGenerator Token 生成"]
        C4["contrastChecker 对比度校验"]
        C5["exportFormatter 导出格式化"]
    end

    subgraph "存储层"
        D1["localStorage 本地存储"]
        D2["Canvas API 图像采样"]
    end

    A1 --> C1
    A2 --> C2
    A3 --> C3
    A4 --> B4
    A5 --> C4
    A6 --> C5
    A7 --> B5

    B1 --> C2
    B2 --> C3
    B3 --> C4
    B3 --> B4
    B2 --> D1
    B3 --> D1
    B5 --> D1

    C1 --> D2
    C2 --> D2
```

## 2. 技术描述

### 2.1 技术栈
- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **样式方案**：Tailwind CSS 3 + CSS Variables
- **状态管理**：Zustand
- **路由**：React Router DOM 6
- **图标库**：Lucide React
- **核心依赖**：
  - `html2canvas`：URL 截图实现
  - `colorjs.io`：色彩空间转换与计算
  - `k-means-elkan`：K-Means 聚类算法优化版

### 2.2 项目初始化
```bash
npm init vite-init@latest -y . "--" --template react-ts --force
```

## 3. 目录结构

```
src/
├── types/              # 类型定义
│   ├── color.ts        # 色彩相关类型
│   ├── token.ts        # Token 相关类型
│   └── theme.ts        # 主题相关类型
├── utils/              # 工具函数（核心算法）
│   ├── imageProcessor.ts    # 图像处理
│   ├── colorExtractor.ts    # K-Means 色彩提取
│   ├── tokenGenerator.ts    # Token 生成与映射
│   ├── contrastChecker.ts   # WCAG 对比度校验
│   ├── exportFormatter.ts   # 多格式导出
│   └── colorUtils.ts        # 通用色彩工具
├── hooks/              # 自定义 Hooks
│   ├── useImageCapture.ts   # 图像采集 Hook
│   ├── useColorExtraction.ts # 色彩提取 Hook
│   ├── useThemeGeneration.ts # 主题生成 Hook
│   └── useClipboardPaste.ts # 剪贴板粘贴 Hook
├── store/              # Zustand Stores
│   ├── useImageStore.ts
│   ├── useColorStore.ts
│   ├── useTokenStore.ts
│   ├── useThemeStore.ts
│   └── useHistoryStore.ts
├── components/         # UI 组件
│   ├── ImageUploader/      # 图像采集模块
│   ├── ColorPalette/       # 调色板模块
│   ├── TokenEditor/        # Token 编辑模块
│   ├── ThemePreview/       # 主题预览模块
│   ├── ContrastChecker/    # 对比度校验模块
│   ├── ExportPanel/        # 导出模块
│   ├── HistorySidebar/     # 历史侧边栏
│   └── ui/                 # 基础 UI 组件
├── pages/
│   └── IndexPage.tsx   # 主工作台页面
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 核心数据结构与映射规则

### 4.1 色彩提取与 Token 映射结构

```typescript
// 1. 原始提取色彩 (color.ts)
interface ExtractedColor {
  hex: string;
  rgb: [number, number, number];
  hsl: [number, number, number];
  lab: [number, number, number];
  weight: number;           // 像素占比 0-1
  luminance: number;        // 亮度 0-1
  saturation: number;       // 饱和度 0-1
  temperature: 'warm' | 'cool' | 'neutral';
}

// 2. 色彩分类结果 (color.ts)
interface ColorClassification {
  primary: ExtractedColor;      // 最高权重主色
  secondary: ExtractedColor;    // 次高权重辅色
  accent: ExtractedColor;       // 高饱和强调色
  neutrals: ExtractedColor[];   // 中性色集合（3-5个）
  palette: ExtractedColor[];    // 完整调色板（5或10色）
}

// 3. 色阶定义 (token.ts)
type ColorScale = '50' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
type ColorRole = 'primary' | 'secondary' | 'accent' | 'neutral';

interface ColorToken {
  role: ColorRole;
  name: string;              // 语义化名称，如 'brand'、'success'
  scale: Record<ColorScale, string>;  // 50-900 色阶
  baseColor: ExtractedColor;
}

// 4. 主题 Token 集合 (token.ts)
interface ThemeTokens {
  id: string;
  name: string;
  colors: Record<ColorRole, ColorToken>;
  semantic: {
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    error: string;
  };
  mode: 'light' | 'dark';
}

// 5. 对比度校验结果 (color.ts)
interface ContrastResult {
  foreground: string;
  background: string;
  ratio: number;
  level: 'pass' | 'fail' | 'large';
  aa: boolean;
  aaa: boolean;
  suggestion?: string;
}
```

### 4.2 色彩提取 → Token 映射算法

```
色彩聚类输出 → 分类识别 → 色阶生成 → 语义映射 → 对比度校验 → Token 输出

步骤：
1. K-Means 聚类提取 N 个主色（默认 10 色）
2. 按权重排序，识别 primary（最高）、secondary（次高）
3. 识别 accent：饱和度最高且与主色有足够色相差异的颜色
4. 识别 neutrals：饱和度 < 0.15 的颜色集合
5. 为每个角色生成 50-900 色阶（使用 LAB 空间线性插值）
6. 映射语义色（success=偏绿、warning=偏黄橙、error=偏红）
7. 校验所有文本/背景色对的 WCAG 对比度
8. 自动调整不达标色阶（微调明度）
```

### 4.3 色阶生成算法（LAB 空间）

```
输入：基准色 HEX，目标色阶数（10）
输出：50-900 色阶 HEX 数组

算法：
1. HEX → RGB → LAB
2. 计算基准色明度 L_base
3. 为每个色阶计算目标明度 L_target：
   - 50:  97
   - 100: 92
   - 200: 85
   - 300: 76
   - 400: 65
   - 500: 55 (基准色)
   - 600: 45
   - 700: 35
   - 800: 24
   - 900: 13
4. 保持 a、b 通道不变，调整 L 通道
5. LAB → RGB → HEX
6. 处理边界情况（超出色域的颜色做裁剪）
```

## 5. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | IndexPage | 主工作台页面 |
| `/theme/:id` | IndexPage | 加载指定历史主题 |

## 6. 外部依赖说明

| 依赖 | 用途 | 替代方案 |
|------|------|----------|
| html2canvas | URL 网页截图 | 如 CORS 限制则降级为图片占位 |
| colorjs.io | 色彩空间转换 | 可替换为 chroma-js |
| k-means-elkan | K-Means 聚类优化 | 可使用自定义实现 |
| lucide-react | 图标库 | - |

## 7. 性能优化策略

1. **图像采样**：大图自动缩放至最大边 400px 后再进行像素分析
2. **像素采样**：步长采样（每 4 个像素取 1 个），降低计算量
3. **Worker 化**：K-Means 聚类在 Web Worker 中执行，避免阻塞 UI
4. **防抖节流**：色彩调整时使用 100ms 防抖
5. **缓存策略**：同一图像的提取结果缓存至 sessionStorage
