import { useMemo } from 'react';
import { Shield, AlertTriangle, CheckCircle2, XCircle, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { useTokenStore } from '../../store/useTokenStore';
import { useUIStore } from '../../store/useUIStore';
import {
  getContrastLevel,
  getSemanticContrastChecks,
  getButtonContrastChecks,
  checkContrast,
} from '../../utils/contrastChecker';
import { copyToClipboard } from '../../utils/exportFormatter';
import type { ContrastResult } from '../../types';

function ContrastBar({ result }: { result: ContrastResult }) {
  const { level, color } = getContrastLevel(result.ratio);
  const percentage = Math.min((result.ratio / 21) * 100, 100);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded border border-slate-600"
            style={{ backgroundColor: result.foreground }}
          />
          <span className="text-xs font-mono text-slate-400">{result.foreground}</span>
          <span className="text-slate-600">→</span>
          <div
            className="w-6 h-6 rounded border border-slate-600"
            style={{ backgroundColor: result.background }}
          />
          <span className="text-xs font-mono text-slate-400">{result.background}</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={result.aaa ? 'success' : result.aa ? 'info' : result.aaLarge ? 'warning' : 'error'} size="sm">
            {level}
          </Badge>
          <span className="text-sm font-mono text-slate-300">{result.ratio.toFixed(2)}:1</span>
        </div>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
      <div className="flex items-center justify-between text-xs">
        <div className="flex gap-4">
          <span className={result.aaa ? 'text-emerald-400' : 'text-slate-600'}>
            AAA (7:1)
          </span>
          <span className={result.aa ? 'text-sky-400' : 'text-slate-600'}>
            AA (4.5:1)
          </span>
          <span className={result.aaLarge ? 'text-amber-400' : 'text-slate-600'}>
            AA Large (3:1)
          </span>
        </div>
      </div>
    </div>
  );
}

export function ContrastChecker() {
  const { currentTheme, contrastReport } = useTokenStore();
  const { showNotification, setActiveTab } = useUIStore();

  const semanticChecks = useMemo(() => {
    if (!currentTheme) return [];
    return getSemanticContrastChecks(currentTheme.semantic).map(check => ({
      ...check,
      result: checkContrast(check.foreground, check.background),
    }));
  }, [currentTheme]);

  const buttonChecks = useMemo(() => {
    if (!currentTheme) return [];
    return getButtonContrastChecks(currentTheme).map(check => ({
      ...check,
      result: checkContrast(check.foreground, check.background),
    }));
  }, [currentTheme]);

  const overallStats = useMemo(() => {
    const allChecks = [...semanticChecks, ...buttonChecks];
    const total = allChecks.length;
    const aaaCount = allChecks.filter(c => c.result.aaa).length;
    const aaCount = allChecks.filter(c => c.result.aa && !c.result.aaa).length;
    const failCount = allChecks.filter(c => !c.result.aa).length;

    return { total, aaaCount, aaCount, failCount };
  }, [semanticChecks, buttonChecks]);

  const handleExportReport = async () => {
    if (!contrastReport) return;

    const report = `# WCAG 对比度检测报告

## 整体评分: ${contrastReport.overallScore}/100

### 通过情况
- AAA 级: ${overallStats.aaaCount}/${overallStats.total}
- AA 级: ${overallStats.aaCount}/${overallStats.total}
- 未通过: ${overallStats.failCount}/${overallStats.total}

### 语义色彩对比度
${semanticChecks.map(c => `- ${c.name}: ${c.result.ratio.toFixed(2)}:1 [${c.result.aaa ? 'AAA' : c.result.aa ? 'AA' : 'FAIL'}]`).join('\n')}

### 按钮对比度
${buttonChecks.map(c => `- ${c.name}: ${c.result.ratio.toFixed(2)}:1 [${c.result.aaa ? 'AAA' : c.result.aa ? 'AA' : 'FAIL'}]`).join('\n')}

${contrastReport.issues.length > 0 ? `### 问题列表\n${contrastReport.issues.map(i => `- ${i}`).join('\n')}` : ''}
`;

    await copyToClipboard(report);
    showNotification('success', '检测报告已复制到剪贴板');
  };

  if (!currentTheme || !contrastReport) {
    return (
      <Card glass>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-teal-400" />
            对比度校验
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Shield className="w-16 h-16 text-slate-700 mb-4" />
          <p className="text-slate-400 mb-2">暂无对比度数据</p>
          <p className="text-slate-600 text-sm mb-4">请先生成设计 Token 以进行对比度校验</p>
          <Button onClick={() => setActiveTab('tokens')}>前往 Token 编辑器</Button>
        </CardContent>
      </Card>
    );
  }

  const scoreColor = contrastReport.overallScore >= 80 ? 'text-emerald-400' : contrastReport.overallScore >= 60 ? 'text-amber-400' : 'text-red-400';
  const scoreBg = contrastReport.overallScore >= 80 ? 'from-emerald-500/20 to-emerald-600/20 border-emerald-500/30' : contrastReport.overallScore >= 60 ? 'from-amber-500/20 to-amber-600/20 border-amber-500/30' : 'from-red-500/20 to-red-600/20 border-red-500/30';

  return (
    <Card glass>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-teal-400" />
          对比度校验
          <Badge variant="outline" size="sm">WCAG 2.1</Badge>
        </CardTitle>
        <Button variant="outline" size="sm" onClick={handleExportReport}>
          导出报告
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className={`bg-gradient-to-r ${scoreBg} rounded-xl p-6 border`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-1">整体可访问性评分</p>
              <p className={`text-5xl font-bold ${scoreColor}`}>
                {contrastReport.overallScore}
                <span className="text-2xl text-slate-500">/100</span>
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-emerald-400">{overallStats.aaaCount}</p>
                  <p className="text-xs text-slate-500">AAA 级</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-sky-400">{overallStats.aaCount}</p>
                  <p className="text-xs text-slate-500">AA 级</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-red-400">{overallStats.failCount}</p>
                  <p className="text-xs text-slate-500">未通过</p>
                </div>
              </div>
            </div>
          </div>
          {contrastReport.issues.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-700/50">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-amber-400 font-medium mb-1">发现以下问题：</p>
                  <ul className="text-slate-400 text-sm space-y-1">
                    {contrastReport.issues.slice(0, 3).map((issue, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-amber-500">•</span>
                        {issue}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <h4 className="text-white font-medium mb-4 flex items-center gap-2">
            <Info className="w-4 h-4 text-slate-400" />
            语义色彩对比度
          </h4>
          <div className="space-y-4">
            {semanticChecks.map((check) => (
              <div
                key={check.name}
                className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-slate-300 font-medium">{check.name}</span>
                  {check.result.aaa ? (
                    <Badge variant="success" className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      AAA 级通过
                    </Badge>
                  ) : check.result.aa ? (
                    <Badge variant="info" className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      AA 级通过
                    </Badge>
                  ) : check.result.aaLarge ? (
                    <Badge variant="warning" className="flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      仅大号文本通过
                    </Badge>
                  ) : (
                    <Badge variant="error" className="flex items-center gap-1">
                      <XCircle className="w-3 h-3" />
                      未通过
                    </Badge>
                  )}
                </div>
                <ContrastBar result={check.result} />
                {check.result.suggestion && (
                  <p className="mt-3 text-sm text-amber-400 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    {check.result.suggestion}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-white font-medium mb-4 flex items-center gap-2">
            <Info className="w-4 h-4 text-slate-400" />
            按钮对比度
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {buttonChecks.map((check) => (
              <div
                key={check.name}
                className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-slate-300 font-medium">{check.name}</span>
                  <Badge variant={check.result.aaa ? 'success' : check.result.aa ? 'info' : 'error'} size="sm">
                    {check.result.ratio.toFixed(2)}:1
                  </Badge>
                </div>
                <div className="flex items-center gap-2 h-12">
                  <div
                    className="flex-1 h-full rounded-lg flex items-center justify-center text-sm font-medium"
                    style={{
                      backgroundColor: check.background,
                      color: check.foreground,
                    }}
                  >
                    {check.name}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <h5 className="text-white font-medium mb-3">WCAG 标准说明</h5>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-emerald-400 font-bold text-xs">AAA</span>
              </div>
              <div>
                <p className="text-slate-300 font-medium text-sm">AAA 级</p>
                <p className="text-slate-500 text-xs">对比度 ≥ 7:1</p>
                <p className="text-slate-600 text-xs">最高可访问性标准</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-sky-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-sky-400 font-bold text-xs">AA</span>
              </div>
              <div>
                <p className="text-slate-300 font-medium text-sm">AA 级</p>
                <p className="text-slate-500 text-xs">对比度 ≥ 4.5:1</p>
                <p className="text-slate-600 text-xs">基本可访问性要求</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-amber-400 font-bold text-xs">AA+</span>
              </div>
              <div>
                <p className="text-slate-300 font-medium text-sm">AA (大号)</p>
                <p className="text-slate-500 text-xs">对比度 ≥ 3:1</p>
                <p className="text-slate-600 text-xs">18pt/bold 14pt 文本</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
