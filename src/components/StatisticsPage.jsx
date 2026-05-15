import { useState, useEffect } from 'react';

const TRIGRAMS = ['坤', '乾', '兑', '离', '震', '巽', '坎', '艮'];
const MOVING_LINES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

const COLORS = [
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#06b6d4',
  '#f97316',
  '#6366f1',
];

export default function StatisticsPage({ onBack }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (stats) {
      const timer = setTimeout(() => setAnimated(true), 100);
      return () => clearTimeout(timer);
    }
  }, [stats]);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats', { credentials: 'include' });
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error('Failed to fetch stats:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4 sm:p-6 min-h-[calc(100vh-2rem)]">
        <div className="text-center">
          <div className="w-10 h-10 border-[3px] border-slate-300 border-t-slate-600 rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-slate-400 text-sm">加载统计数据...</div>
        </div>
      </div>
    );
  }

  if (!stats || stats.totalCount === 0) {
    return (
      <div className="flex items-center justify-center p-4 sm:p-6 min-h-[calc(100vh-2rem)]">
        <div className="max-w-2xl w-full">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-slate-800">占卜统计</h1>
            <button onClick={onBack} className="text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors">
              ← 返回
            </button>
          </div>
          <div className="glass-card-secondary rounded-2xl p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-slate-100 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-slate-700 mb-2">暂无占卜记录</h2>
            <p className="text-slate-400 text-sm mb-6">完成一次占卜后，统计数据将在这里呈现</p>
            <button
              onClick={onBack}
              className="px-6 py-2.5 bg-slate-800 text-white text-sm rounded-xl hover:bg-slate-700 transition shadow-sm"
            >
              开始占卜
            </button>
          </div>
        </div>
      </div>
    );
  }

  const maxTrigramCount = Math.max(...Object.values({ ...stats.upperTrigramCount, ...stats.lowerTrigramCount }), 1);
  const maxLineCount = Math.max(...Object.values(stats.movingLineCount), 1);

  const getPieChartPath = (count, total, startAngle) => {
    const percentage = total > 0 ? count / total : 0;
    const angle = percentage * 360;
    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (startAngle + angle - 90) * (Math.PI / 180);
    const x1 = 50 + 40 * Math.cos(startRad);
    const y1 = 50 + 40 * Math.sin(startRad);
    const x2 = 50 + 40 * Math.cos(endRad);
    const y2 = 50 + 40 * Math.sin(endRad);
    const largeArcFlag = angle > 180 ? 1 : 0;
    return `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  let currentAngle = 0;
  const hexagramData = stats.topHexagrams.slice(0, 5);
  const hexagramTotal = hexagramData.reduce((sum, item) => sum + item.count, 0);

  const averageMovingLine = stats.totalCount > 0
    ? (Object.entries(stats.movingLineCount).reduce((sum, [key, val]) => sum + parseInt(key) * val, 0) / stats.totalCount).toFixed(1)
    : 0;

  return (
    <div className="p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold text-slate-800">占卜统计</h1>
            <p className="text-xs text-slate-400 mt-1">基于 {stats.totalCount} 次占卜记录</p>
          </div>
          <button onClick={onBack} className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
            ← 返回
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          <div className={`bg-white rounded-xl border border-slate-100 p-5 transition-[transform,opacity] duration-500 ${animated ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">总占卜次数</div>
            <div className="text-3xl font-semibold text-slate-800 tabular-nums">{stats.totalCount}</div>
            <div className="mt-3 h-[2px] w-8 bg-blue-500 rounded-full"></div>
          </div>
          <div className={`bg-white rounded-xl border border-slate-100 p-5 transition-[transform,opacity] duration-500 ${animated ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`} style={{ transitionDelay: '0.1s' }}>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">本周占卜</div>
            <div className="text-3xl font-semibold text-slate-800 tabular-nums">{stats.weekCount}</div>
            <div className="mt-3 h-[2px] w-8 bg-purple-500 rounded-full"></div>
          </div>
          <div className={`bg-white rounded-xl border border-slate-100 p-5 transition-[transform,opacity] duration-500 ${animated ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`} style={{ transitionDelay: '0.2s' }}>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">卦象种类</div>
            <div className="text-3xl font-semibold text-slate-800 tabular-nums">{stats.topHexagrams.length}</div>
            <div className="mt-3 h-[2px] w-8 bg-emerald-500 rounded-full"></div>
          </div>
          <div className={`bg-white rounded-xl border border-slate-100 p-5 transition-[transform,opacity] duration-500 ${animated ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`} style={{ transitionDelay: '0.3s' }}>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">平均动爻</div>
            <div className="text-3xl font-semibold text-slate-800 tabular-nums">{averageMovingLine}</div>
            <div className="mt-3 h-[2px] w-8 bg-amber-500 rounded-full"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className={`bg-white rounded-xl border border-slate-100 p-5 transition-[transform,opacity] duration-500 ${animated ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0'}`} style={{ transitionDelay: '0.2s' }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-slate-700">卦象分布 TOP5</h2>
              <span className="text-[10px] text-slate-400">{hexagramTotal} 次</span>
            </div>
            <div className="flex items-start gap-6">
              <svg viewBox="0 0 100 100" className="w-28 h-28 shrink-0">
                {hexagramData.map((item, index) => {
                  const path = getPieChartPath(item.count, hexagramTotal, currentAngle, index);
                  currentAngle += (item.count / hexagramTotal) * 360;
                  return (
                    <path
                      key={item.name}
                      d={path}
                      fill={COLORS[index % COLORS.length]}
                      className="transition-opacity duration-500 hover:opacity-80 cursor-pointer"
                      style={{ opacity: animated ? 1 : 0 }}
                    />
                  );
                })}
                <circle cx="50" cy="50" r="22" className="fill-white" />
                <text x="50" y="47" textAnchor="middle" className="fill-slate-700" fontSize="9" fontWeight="600">
                  {stats.totalCount}
                </text>
                <text x="50" y="57" textAnchor="middle" className="fill-slate-400" fontSize="5">
                  总计
                </text>
              </svg>
              <div className="flex-1 min-w-0 space-y-2.5">
                {hexagramData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className={`text-sm flex-1 truncate ${index < 4 ? 'text-slate-600' : 'text-blue-400'}`}>{item.name}</span>
                    <span className="text-sm tabular-nums text-slate-800 font-medium">{item.count}</span>
                    <span className="text-xs text-slate-400 w-8 text-right tabular-nums">
                      {hexagramTotal > 0 ? Math.round((item.count / hexagramTotal) * 100) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={`bg-white rounded-xl border border-slate-100 p-5 transition-[transform,opacity] duration-500 ${animated ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0'}`} style={{ transitionDelay: '0.3s' }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-slate-700">动爻频率</h2>
              <span className="text-[10px] text-slate-400">各爻位出现次数</span>
            </div>
            <div className="space-y-3">
              {MOVING_LINES.map((line, index) => {
                const count = stats.movingLineCount[(index === 0 ? 1 : index === 5 ? 0 : index)] || 0;
                const percentage = maxLineCount > 0 ? (count / maxLineCount) * 100 : 0;
                return (
                  <div key={line} className="flex items-center gap-3">
                    <span className="w-10 text-xs text-slate-500">{line}</span>
                    <div className="flex-1 bg-slate-50 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-700 ease-out"
                        style={{
                          width: animated ? `${Math.max(percentage, 2)}%` : '0%',
                          backgroundColor: COLORS[(index * 2) % COLORS.length],
                        }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-slate-500 w-8 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-3 border-t border-slate-50">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>最高频</span>
                <span className="text-slate-600 font-medium">
                  {MOVING_LINES[Object.entries(stats.movingLineCount).reduce((max, [key, val]) =>
                    val > (stats.movingLineCount[max] || 0) ? key : max, 1)] || '平均分布'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={`bg-white rounded-xl border border-slate-100 p-5 mt-4 transition-[transform,opacity] duration-500 ${animated ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`} style={{ transitionDelay: '0.4s' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold text-slate-700">上下卦分布</h2>
            <span className="text-[10px] text-slate-400">八卦出现频次对比</span>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h3 className="text-[11px] font-medium text-slate-500 mb-3">下卦</h3>
              <div className="space-y-2">
                {TRIGRAMS.map((t, index) => {
                  const count = stats.lowerTrigramCount[t] || 0;
                  const percentage = maxTrigramCount > 0 ? (count / maxTrigramCount) * 100 : 0;
                  return (
                    <div key={t} className="flex items-center gap-2.5">
                      <span className="w-5 text-center text-xs text-slate-600 font-medium">{t}</span>
                      <div className="flex-1 bg-slate-50 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-[width] duration-700"
                          style={{
                            width: animated ? `${Math.max(percentage, 2)}%` : '0%',
                            backgroundColor: '#60a5fa',
                          }}
                        />
                      </div>
                      <span className="text-xs tabular-nums text-slate-400 w-6 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <h3 className="text-[11px] font-medium text-slate-500 mb-3">上卦</h3>
              <div className="space-y-2">
                {TRIGRAMS.map((t, index) => {
                  const count = stats.upperTrigramCount[t] || 0;
                  const percentage = maxTrigramCount > 0 ? (count / maxTrigramCount) * 100 : 0;
                  return (
                    <div key={t} className="flex items-center gap-2.5">
                      <span className="w-5 text-center text-xs text-slate-600 font-medium">{t}</span>
                      <div className="flex-1 bg-slate-50 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-[width] duration-700"
                          style={{
                            width: animated ? `${Math.max(percentage, 2)}%` : '0%',
                            backgroundColor: '#a78bfa',
                          }}
                        />
                      </div>
                      <span className="text-xs tabular-nums text-slate-400 w-6 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {stats.topHexagrams.length > 0 && (
          <div className={`bg-white rounded-xl border border-slate-100 p-5 mt-4 transition-[transform,opacity] duration-500 ${animated ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`} style={{ transitionDelay: '0.5s' }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-slate-700">卦象排行榜</h2>
              <span className="text-[10px] text-slate-400">TOP {Math.min(10, stats.topHexagrams.length)}</span>
            </div>
            <div className="space-y-1.5">
              {stats.topHexagrams.slice(0, 10).map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <span className={`w-6 h-6 rounded flex items-center justify-center text-[11px] font-bold ${
                    index === 0 ? 'bg-blue-500 text-white' :
                    index === 1 ? 'bg-sky-400 text-white' :
                    index === 2 ? 'bg-cyan-400 text-white' :
                    'bg-slate-100 text-slate-400'
                  }`}>
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-700 truncate">{item.name}</span>
                      {index === 0 && (
                        <span className="text-[10px] text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded">最多</span>
                      )}
                    </div>
                    <div className="w-full bg-slate-50 rounded-full h-1.5 mt-1.5">
                      <div
                        className={`h-full rounded-full transition-[width] duration-700 ranking-bar ${index === 0 ? 'bg-blue-500' : index < 3 ? 'bg-sky-400' : 'bg-slate-200'}`}
                        style={{
                          width: animated ? `${(item.count / stats.topHexagrams[0].count) * 100}%` : '0%',
                        }}
                      />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-semibold text-slate-800 tabular-nums">{item.count}</div>
                    <div className="text-[10px] text-slate-400">次</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 text-center text-xs text-slate-400">
          <p>基于最近 {stats.totalCount} 次占卜记录分析</p>
          <p className="mt-0.5">数据更新于 {new Date().toLocaleString('zh-CN')}</p>
        </div>
      </div>
    </div>
  );
}