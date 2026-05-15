import React, { useState, useEffect } from 'react';

const NAV_ITEMS = [
  {
    key: 'home',
    label: '主页',
    icon: 'home'
  },
  {
    key: 'statistics',
    label: '统计',
    icon: 'statistics'
  },
  {
    key: 'history',
    label: '占卜手札',
    icon: 'history'
  },
  {
    key: 'logout',
    label: '退出登录',
    icon: 'logout'
  }
];

export default function Sidebar({
  user,
  history,
  onSelectHistory,
  onShowAvatarPicker,
  onLogout,
  currentGuaId,
  activeView,
  onNavigate,
  onDeleteHistory,
  theme,
  onToggleTheme
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setCollapsed(false);
      } else {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = (key) => {
    if (key === 'logout') {
      onLogout();
      return;
    }
    onNavigate(key);
    if (isMobile) setMobileOpen(false);
  };

  const handleViewAllHistory = () => {
    onNavigate('history');
    if (isMobile) setMobileOpen(false);
  };

  const handleSelectHistoryItem = (item) => {
    onSelectHistory(item);
    onNavigate('home');
    if (isMobile) setMobileOpen(false);
  };

  const renderIcon = (icon) => {
    switch (icon) {
      case 'home':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        );
      case 'statistics':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
          </svg>
        );
      case 'history':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        );
      case 'logout':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        );
    }
  };

  const sidebarContent = (
    <div className="h-full glass-card rounded-none border-r border-slate-200/40 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500" />
          <span className="text-[9px] font-semibold text-slate-400 tracking-widest uppercase">导航</span>
        </div>
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="w-7 h-7 rounded-lg bg-white/30 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white/50 transition-all"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        )}
      </div>

      <div className="px-4 mb-4">
        <button
          onClick={onShowAvatarPicker}
          className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white/30 hover:bg-white/50 transition-all group"
        >
          <div className="relative flex-shrink-0">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-300 to-indigo-400 flex items-center justify-center text-2xl shadow-sm transition-transform group-hover:scale-105">
              {user.avatar || '🔮'}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full p-0.5 shadow text-[8px] opacity-0 group-hover:opacity-100 transition-opacity">
              ✎
            </div>
          </div>
          <div className="flex-1 min-w-0 text-left">
            <h2 className="text-sm font-bold text-slate-700 truncate">{user.username}</h2>
            <p className="text-[9px] text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
              量子行者
            </p>
          </div>
        </button>
      </div>

      <div className="px-4 space-y-1.5 mb-5">
        {NAV_ITEMS.map((item) => {
          const isActive = item.key !== 'logout' && activeView === item.key;
          return (
            <button
              key={item.key}
              onClick={() => handleNavClick(item.key)}
              className={`relative group w-full overflow-hidden rounded-xl transition-all duration-200 ${
                isActive ? 'bg-white/60 shadow-sm' : 'hover:bg-white/40'
              }`}
            >
              <div className="relative z-10 flex items-center gap-3 px-3.5 py-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-br from-blue-400 to-indigo-500 text-white shadow-sm'
                    : 'bg-white/60 text-slate-500 group-hover:bg-white/80'
                }`}>
                  {renderIcon(item.icon)}
                </div>
                <span className={`text-sm font-medium transition-colors duration-200 ${
                  isActive ? 'text-slate-800' : 'text-slate-500 group-hover:text-slate-700'
                }`}>
                  {item.label}
                </span>
                {item.key !== 'logout' && (
                  <svg className={`ml-auto w-3.5 h-3.5 transition-colors duration-200 ${
                    isActive ? 'text-slate-400' : 'text-slate-300 group-hover:text-slate-400'
                  }`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="px-4 mb-4">
        <button
          onClick={onToggleTheme}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white/20 hover:bg-white/40 transition-all group"
        >
          <div className="w-8 h-8 rounded-lg bg-white/60 flex items-center justify-center text-slate-500 group-hover:bg-white/80 transition-all">
            {theme === 'dark' ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </div>
          <span className="text-sm font-medium text-slate-500 group-hover:text-slate-700">
            {theme === 'dark' ? '浅色模式' : '深色模式'}
          </span>
        </button>
      </div>

      <div className="px-4 mb-3 flex-1 overflow-y-auto min-h-0">
        <div className="flex items-center justify-between px-1 mb-3">
          <span className="text-sm font-bold text-slate-500 tracking-wide flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
            最近手札
          </span>
          <span className="text-[9px] text-slate-300">{history.length} 条</span>
        </div>
        <div className="space-y-1">
          {history.length === 0 ? (
            <div className="text-center py-6 text-slate-400">
              <p className="text-[10px]">暂无占卜记录</p>
              <p className="text-[8px] mt-0.5">起卦后记录将出现在这里</p>
            </div>
          ) : (
            <>
              {history.slice(0, 3).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="group relative"
                >
                  <button
                    onClick={() => handleSelectHistoryItem(item)}
                    className={`w-full text-left p-2.5 rounded-xl transition-all duration-200 ${
                      currentGuaId === item.id
                        ? 'bg-white/70 shadow-sm'
                        : 'bg-white/20 hover:bg-white/40'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        currentGuaId === item.id ? 'bg-blue-400' : 'bg-slate-300'
                      }`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="serif text-[11px] font-bold text-slate-600 truncate">{item.name}</span>
                          {item.topic && (
                            <span className="text-[7px] bg-blue-50 text-blue-500 px-1 py-0.5 rounded truncate max-w-[60px]">{item.topic}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[8px] text-slate-400">{item.line}</span>
                          <span className="text-[7px] text-slate-300">·</span>
                          <span className="text-[7px] text-slate-300">{item.date}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDeleteHistory?.(item.id); }}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/60 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 flex items-center justify-center text-slate-400 transition-all text-[10px]"
                    title="删除"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {history.length > 3 && (
                <button
                  onClick={handleViewAllHistory}
                  className="w-full text-center py-2 text-[10px] text-blue-500 hover:text-blue-600 hover:bg-blue-50/50 rounded-xl transition-all"
                >
                  查看全部 {history.length} 条 →
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="px-4 pb-4">
        <div className="pt-3 border-t border-slate-200/30">
          <p className="text-[7px] text-slate-300 text-center tracking-widest">
            Quantum Oracle
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* 移动端：汉堡菜单按钮 */}
      {isMobile && (
        <button
          onClick={() => setMobileOpen(true)}
          className="sidebar-toggle-btn fixed top-4 left-4 z-40 w-10 h-10 rounded-xl bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-white transition-all hover:shadow-xl"
          aria-label="打开菜单"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      )}

      {/* 移动端：抽屉遮罩 */}
      {isMobile && mobileOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* 移动端：抽屉式侧边栏 */}
      {isMobile ? (
        <aside
          className={`fixed top-0 left-0 h-full z-40 transition-all duration-300 ease-in-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="w-[260px] h-full overflow-hidden relative">
            <div className="orb top-[-200px] left-[-200px]" />
            <div className="orb bottom-[-200px] right-[-200px]" />
            {sidebarContent}
          </div>
        </aside>
      ) : (
        <>
          {/* 桌面端：折叠/展开按钮 */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`fixed top-4 z-40 w-10 h-10 rounded-xl bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-white transition-all hover:shadow-xl ${
              collapsed ? 'left-4' : 'left-[260px]'
            }`}
            title={collapsed ? '展开侧边栏' : '折叠侧边栏'}
            aria-label={collapsed ? '展开侧边栏' : '折叠侧边栏'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {collapsed ? (
                <React.Fragment><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></React.Fragment>
              ) : (
                <React.Fragment><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></React.Fragment>
              )}
            </svg>
          </button>

          {/* 桌面端：侧边栏 */}
          <aside
            className={`flex-shrink-0 transition-[width] duration-300 ease-in-out relative overflow-hidden ${
              collapsed ? 'w-0' : 'w-[260px]'
            }`}
          >
            <div className="absolute inset-0 overflow-hidden">
              <div className="orb top-[-200px] left-[-200px]" />
              <div className="orb bottom-[-200px] right-[-200px]" />
            </div>
            <div className="relative z-10 h-full w-[260px]">
              {sidebarContent}
            </div>
          </aside>
        </>
      )}
    </>
  );
}