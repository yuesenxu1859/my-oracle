import { useState, useEffect, useRef } from 'react';

export default function HistoryPage({ onBack, onSelectHistory, onDelete }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const topRef = useRef(null);

  useEffect(() => {
    loadPage(page);
  }, [page]);

  useEffect(() => {
    if (!loading && items.length > 0 && topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [loading, page]);

  const loadPage = async (p) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/history?page=${p}`, { credentials: 'include' });
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (e) {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / 10);

  const handleItemClick = (item) => {
    if (onSelectHistory && item.extra) {
      onSelectHistory(item);
      onBack();
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('确定删除这条占卜记录？')) return;
    try {
      const res = await fetch('/api/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
        credentials: 'include'
      });
      if (res.ok) {
        setItems(prev => prev.filter(item => item.id !== id));
        setTotal(prev => prev - 1);
        onDelete?.(id);
      }
    } catch (e) {
      console.error('删除失败', e);
    }
  };

  return (
    <div ref={topRef} className="p-4 sm:p-6 relative">
      <div className="orb top-[-120px] right-[-120px] sm:top-[-150px] sm:right-[-150px]" />
      <div className="orb bottom-[-120px] left-[-120px] sm:bottom-[-150px] sm:left-[-150px]" />

      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <button
            onClick={onBack}
            className="text-sm font-medium bg-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-300 transition btn-float"
          >
            ← 返回
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">📜 占卜手札</h1>
          <span className="text-xs sm:text-sm text-slate-400">共 {total} 条</span>
        </div>

        <div className="glass-card rounded-xl sm:rounded-[2rem] p-4 sm:p-8">
          {loading ? (
            <div className="text-center py-12 sm:py-16 text-slate-400">加载中...</div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 sm:py-16 text-slate-400">
              <p className="text-base sm:text-lg mb-2">暂无占卜记录</p>
              <p className="text-xs sm:text-sm">去首页起卦占卜吧！</p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  onClick={() => handleItemClick(item)}
                  className="history-item p-3 sm:p-4 rounded-xl group relative cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2 flex-wrap">
                        <span className="serif text-xl sm:text-2xl font-bold text-slate-800">
                          {item.extra?.name || '未知卦象'}
                        </span>
                        <span className="text-[10px] sm:text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full whitespace-nowrap">
                          {item.extra?.line || ''}
                        </span>
                        {item.extra?.topic && (
                          <span className="text-[9px] sm:text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full whitespace-nowrap">
                            {item.extra.topic}
                          </span>
                        )}
                      </div>
                      {item.extra?.judgment && (
                        <p className="text-xs sm:text-sm text-slate-600 mb-1 line-clamp-2">
                          <span className="text-[10px] sm:text-xs text-blue-500 font-bold">卦辞：</span>
                          {item.extra.judgment}
                        </p>
                      )}
                      {item.extra?.xiang_big && (
                        <p className="text-[10px] sm:text-xs text-slate-400 italic line-clamp-1">
                          <span className="text-[10px] sm:text-xs text-slate-500 font-bold not-italic">大象传：</span>
                          {item.extra.xiang_big}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className="text-[9px] sm:text-[10px] text-slate-400 whitespace-nowrap">
                        {new Date(item.created_at).toLocaleDateString('zh-CN')}
                      </span>
                      <span className="text-[8px] text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        点击查看 →
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                    className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 w-6 h-6 rounded-full bg-white/80 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 border border-slate-200 flex items-center justify-center text-slate-400 transition-all text-[9px]"
                    title="删除"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 sm:gap-4 mt-6 sm:mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white/60 rounded-full text-xs sm:text-sm text-slate-600 hover:bg-white/80 transition disabled:opacity-30"
              >
                上一页
              </button>
              <span className="text-xs sm:text-sm text-slate-500">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white/60 rounded-full text-xs sm:text-sm text-slate-600 hover:bg-white/80 transition disabled:opacity-30"
              >
                下一页
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
