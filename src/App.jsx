import { useState, useEffect, useRef } from 'react';
import { marked } from 'marked';
import AuthModal from './components/AuthModal';
import HistoryPage from './components/HistoryPage';
import AvatarPicker from './components/AvatarPicker';
import EntropySelector from './components/EntropySelector';
import ShareCard from './components/ShareCard';
import StatisticsPage from './components/StatisticsPage';
import Sidebar from './components/Sidebar';
import GuideOverlay, { useGuide } from './components/GuideOverlay';
import { generateEntropy, getGuaInfo, setupInteractionTracking } from './utils/entropy';

marked.setOptions({ breaks: true });

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState(['> 系统初始化完成，待机中...']);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const [entropyMode, setEntropyMode] = useState('local');
  const [currentGua, setCurrentGua] = useState(null);
  const [history, setHistory] = useState([]);
  const [topic, setTopic] = useState('');
  const [activeView, setActiveView] = useState('home');
  const { showGuide, completeGuide } = useGuide();
  const resultRef = useRef(null);
  const chatRef = useRef(null);

  const getInitialTheme = () => {
    const stored = localStorage.getItem('theme');
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.id) {
          setUser(data);
          loadHistory();
        }
      })
      .finally(() => setLoading(false));

    const cleanup = setupInteractionTracking();
    return cleanup;
  }, []);

  const loadHistory = async () => {
    try {
      const res = await fetch('/api/history', { credentials: 'include' });
      const data = await res.json();
      if (data.items) {
        setHistory(data.items.map(item => ({
          id: item.id,
          name: item.extra?.name || '未知卦象',
          line: item.extra?.line || '',
          topic: item.extra?.topic || '',
          date: new Date(item.created_at).toLocaleDateString('zh-CN'),
          extra: item.extra,
          created_at: item.created_at
        })));
      }
    } catch (e) {
      // 静默失败
    }
  };

  const addLog = (msg, isSuccess = false) => {
    setConsoleLogs(prev => [...prev, `${isSuccess ? '> ' : '> '}${msg}`]);
  };

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    const userMessage = input.trim();
    setInput('');
    setSending(true);

    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    addLog(`用户提问: ${userMessage.substring(0, 20)}${userMessage.length > 20 ? '...' : ''}`);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, currentGua: currentGua, messages: messages.slice(-6) }),
        credentials: 'include'
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply, extra: data.extra }]);
      if (data.extra) {
        setCurrentGua({
          id: Date.now(),
          n1: data.extra.n1,
          n2: data.extra.n2,
          n3: data.extra.n3,
          name: data.extra.name,
          line: data.extra.line,
          judgment: data.extra.judgment,
          lineText: data.extra.line,
          xiangBig: data.extra.xiang_big,
          xiangSmall: data.extra.xiang_small,
          topic: data.extra.topic || ''
        });
        addLog(`经文同步完成: 【${data.extra.name}】`, true);
        loadHistory();
      } else {
        addLog('AI 回复完成', true);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: '抱歉，请求失败，请重试。' }]);
      addLog('请求失败');
    } finally {
      setSending(false);
    }
  };

  const handleDivination = async () => {
    if (sending) return;
    if (!topic.trim()) {
      addLog('请先输入占卜事项');
      return;
    }
    setSending(true);

    const { n1, n2, n3 } = await generateEntropy(entropyMode, addLog);
    const guaInfo = getGuaInfo(n1, n2, n3);
    addLog(`演算确定: N1=${n1}, N2=${n2}, N3=${n3}`, true);

    setCurrentGua({
      id: Date.now(),
      n1, n2, n3,
      name: guaInfo.previewName,
      line: guaInfo.mLine,
      topic,
      judgment: '',
      lineText: '',
      xiangBig: '',
      xiangSmall: ''
    });

    setMessages(prev => [...prev, { role: 'user', content: `占卜事项：${topic}` }]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: `占卜事项：${topic}`, randomNumbers: [n1, n2, n3], topic }),
        credentials: 'include'
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply, extra: data.extra }]);
      if (data.extra) {
        setCurrentGua({
          id: Date.now(),
          n1: data.extra.n1,
          n2: data.extra.n2,
          n3: data.extra.n3,
          name: data.extra.name,
          line: data.extra.line,
          judgment: data.extra.judgment,
          lineText: data.extra.line,
          xiangBig: data.extra.xiang_big,
          xiangSmall: data.extra.xiang_small,
          topic: data.extra.topic || topic
        });
        addLog(`经文同步完成: 【${data.extra.name}】`, true);
        loadHistory();
        setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: '抱歉，占卜请求失败，请重试。' }]);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteHistory = async (id) => {
    if (!confirm('确定删除这条占卜记录？')) return;
    try {
      const res = await fetch('/api/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
        credentials: 'include'
      });
      if (res.ok) {
        setHistory(prev => prev.filter(item => item.id !== id));
        if (currentGua?.id === id) {
          setCurrentGua(null);
        }
        loadHistory();
      }
    } catch (e) {
      console.error('删除失败', e);
    }
  };

  const handleSelectHistory = (item) => {
    if (item.extra) {
      const clean = (text) => (text || '').trim().replace(/。+$/, '').replace(/。+/g, '。');
      setCurrentGua({
        id: item.id,
        n1: item.extra.n1,
        n2: item.extra.n2,
        n3: item.extra.n3,
        name: item.extra.name,
        line: item.extra.line,
        judgment: clean(item.extra.judgment),
        lineText: clean(item.extra.line),
        xiangBig: clean(item.extra.xiang_big),
        xiangSmall: clean(item.extra.xiang_small),
        topic: item.extra.topic || ''
      });
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `📜 查看历史占卜记录\n\n您占得《${item.extra.name}》卦。卦辞：${clean(item.extra.judgment)}。${clean(item.extra.line)}。大象传：${clean(item.extra.xiang_big)}。小象传：${clean(item.extra.xiang_small)}。`,
        extra: item.extra
      }]);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
    setMessages([]);
    setCurrentGua(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-500">加载中...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthModal onLoginSuccess={(userData) => { setUser(userData); loadHistory(); }} />;
  }

  const handleAvatarSelect = (avatar) => {
    setUser(prev => ({ ...prev, avatar }));
  };

  const handleBackToHome = () => {
    setActiveView('home');
  };

  return (
    <>
      {showGuide && <GuideOverlay onComplete={completeGuide} />}
      <div className="min-h-screen h-screen flex relative overflow-hidden">
        <div className="orb top-[-120px] right-[-120px] sm:top-[-150px] sm:right-[-150px]" />
        <div className="orb bottom-[-120px] left-[-120px] sm:bottom-[-150px] sm:left-[-150px]" />

        <Sidebar
          user={user}
          history={history}
          onSelectHistory={handleSelectHistory}
          onShowAvatarPicker={() => setShowAvatarPicker(true)}
          onLogout={handleLogout}
          currentGuaId={currentGua?.id}
          activeView={activeView}
          onNavigate={setActiveView}
          onDeleteHistory={handleDeleteHistory}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        {activeView === 'history' ? (
          <main className="flex-1 overflow-y-auto page-enter">
            <HistoryPage onBack={handleBackToHome} onSelectHistory={handleSelectHistory} onDelete={handleDeleteHistory} />
          </main>
        ) : activeView === 'statistics' ? (
          <main className="flex-1 overflow-y-auto page-enter">
            <StatisticsPage onBack={handleBackToHome} />
          </main>
        ) : (
        <main className="flex-1 flex flex-col p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col gap-4 sm:gap-6">
            <div className="glass-card rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-8">
              <div className="entropy-selector">
                <EntropySelector mode={entropyMode} onChange={setEntropyMode} />
              </div>

              <div className="mb-4">
                <div className="relative">
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleDivination()}
                    placeholder="输入占卜事项，如：事业前景、感情发展、投资方向..."
                    className="topic-input w-full bg-white/60 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all placeholder:text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={sending}
                  />
                  {sending && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <svg className="animate-spin w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <button
                  onClick={handleDivination}
                  disabled={sending || !topic.trim()}
                  className="divination-btn relative overflow-hidden group w-full py-3 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-2xl text-sm font-bold tracking-wider hover:from-blue-600 hover:to-sky-600 transition-all disabled:opacity-40 shadow-lg shadow-blue-500/20"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                    </svg>
                    {sending ? '演算中...' : '起卦占卜'}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </button>
              </div>

              <div ref={resultRef} className={currentGua ? 'gua-result' : ''}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                    </svg>
                    当前卦象
                  </span>
                  <div className="flex items-center gap-2">
                    {currentGua && (
                      <button
                        onClick={() => setShowShareCard(true)}
                        className="share-btn flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-full text-[10px] font-medium hover:from-blue-600 hover:to-sky-600 hover:shadow-md hover:shadow-blue-500/20 transition-all"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                        </svg>
                        分享
                      </button>
                    )}
                  </div>
                </div>

                {currentGua ? (
                  <>
                    {currentGua.topic && (
                      <div className="text-center mb-4">
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-blue-50 rounded-full text-[11px] text-blue-700 font-medium">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                          </svg>
                          占卜事项：{currentGua.topic}
                        </span>
                      </div>
                    )}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="glass-card-small p-3 rounded-xl text-center">
                        <div className="text-[10px] text-slate-400">内卦数理 (N1)</div>
                        <div className="text-2xl font-light">{currentGua.n1}</div>
                      </div>
                      <div className="glass-card-small p-3 rounded-xl text-center">
                        <div className="text-[10px] text-slate-400">外卦数理 (N2)</div>
                        <div className="text-2xl font-light">{currentGua.n2}</div>
                      </div>
                      <div className="glass-card-small p-3 rounded-xl text-center">
                        <div className="text-[10px] text-slate-400">动爻数理 (N3)</div>
                        <div className="text-2xl font-light">{currentGua.n3}</div>
                      </div>
                    </div>
                    <div className="text-center mb-5">
                      <div className="serif text-5xl font-bold bg-gradient-to-br from-slate-800 to-slate-500 bg-clip-text text-transparent gua-name">
                        {currentGua.name}
                      </div>
                      <div className="mt-2 inline-block px-4 py-1.5 rounded-full bg-slate-100 text-slate-500 text-[11px] tracking-wider font-mono">
                        变爻：{currentGua.line}
                      </div>
                    </div>
                    <div className="space-y-3 text-left text-sm">
                      {currentGua.judgment && (
                        <div className="border-l-2 border-blue-300 pl-4">
                          <p className="text-[10px] text-blue-600 font-bold">卦辞</p>
                          <p className="text-slate-700">{currentGua.judgment}</p>
                        </div>
                      )}
                      {currentGua.lineText && (
                        <div className="border-l-2 border-slate-300 pl-4">
                          <p className="text-[10px] text-slate-500 font-bold">爻辞</p>
                          <p className="text-slate-700">{currentGua.lineText}</p>
                        </div>
                      )}
                      {currentGua.xiangBig && (
                        <div className="border-l-2 border-slate-300 pl-4">
                          <p className="text-[10px] text-slate-500 font-bold">大象传</p>
                          <p className="text-slate-600 italic">{currentGua.xiangBig}</p>
                        </div>
                      )}
                      {currentGua.xiangSmall && (
                        <div className="border-l-2 border-slate-300 pl-4">
                          <p className="text-[10px] text-slate-500 font-bold">小象传</p>
                          <p className="text-slate-600 italic">{currentGua.xiangSmall}</p>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-slate-400 text-sm">
                    输入占卜事项，点击上方按钮起卦
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] text-slate-400 font-mono flex items-center gap-1.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                    数据处理流
                  </span>
                </div>
                <div className="h-28 overflow-y-auto font-mono text-[9px] text-slate-500 space-y-1.5">
                  {consoleLogs.slice(-6).map((log, idx) => (
                    <div key={idx} className={log.includes('确定') || log.includes('完成') ? 'text-blue-600' : 'text-slate-400'}>
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="glass-card rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-8 flex flex-col flex-1">
              <div className="flex items-center gap-3 mb-5 pb-2 border-b border-slate-100 flex-wrap">
                <span className="text-base font-semibold flex items-center gap-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                  智者对话
                </span>
              </div>

              <div ref={chatRef} className="flex-1 space-y-4 sm:space-y-5 mb-4 sm:mb-5 max-h-[300px] sm:max-h-[400px] overflow-y-auto pr-1 scrollbar-thin">
                {messages.length === 0 ? (
                  <div className="text-center py-16 text-slate-400">
                    <p className="text-sm">输入问题，"起卦占卜"开始</p>
                    <p className="text-[10px] mt-2">所有对话将保存到云端</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const renderContent = (text) => {
                      if (msg.role === 'user') return <>{text}</>;
                      const lines = text.split('\n');
                      const result = [];
                      let buf = '';
                      const flush = (key) => {
                        if (buf.trim()) {
                          result.push(<span key={key} dangerouslySetInnerHTML={{ __html: marked.parse(buf.trim()) }} />);
                          buf = '';
                        }
                      };
                      for (let i = 0; i < lines.length; i++) {
                        const line = lines[i].trim();
                        if (!line) { flush(`e${i}`); continue; }
                        const titleMatch = line.match(/^(一、.*?|二、.*?)[：:](.*)/);
                        if (titleMatch) {
                          flush(`t${i}`);
                          result.push(<div key={`tt${i}`} className="section-title">{titleMatch[1]}</div>);
                          buf = titleMatch[2];
                        } else if (/^(一、|二、)/.test(line)) {
                          flush(`t${i}`);
                          result.push(<div key={`tt${i}`} className="section-title">{line}</div>);
                        } else {
                          buf += (buf ? '\n' : '') + line;
                        }
                      }
                      flush('last');
                      return result;
                    };
                    return (
                    <div key={idx} className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                      <div className={msg.role === 'user' ? 'chat-message-user max-w-[90%] sm:max-w-[80%]' : 'chat-message-ai max-w-[95%] sm:max-w-[85%]'}>
                        <div className="text-sm ai-content">{renderContent(msg.content)}</div>
                        {msg.extra && msg.extra.name && (
                          <div className="gua-card mt-2">
                            <div className="flex items-center gap-2">
                              <span className="serif font-bold text-lg">🔥 {msg.extra.name}</span>
                              {msg.extra.judgment && (
                                <span className="text-[10px] text-slate-400 truncate">{msg.extra.judgment}</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    );
                  })
                )}
              </div>

              <div className="mt-3 flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="追问卦象含义，或输入新问题..."
                  className="chat-input flex-1 min-w-0 bg-white/60 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent placeholder:text-slate-300 disabled:opacity-50"
                  disabled={sending}
                />
                <button
                  onClick={handleSend}
                  disabled={sending || !input.trim()}
                  className="flex-shrink-0 px-5 py-2 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-full text-xs hover:from-blue-600 hover:to-sky-600 transition disabled:opacity-50 flex items-center gap-1.5 shadow-lg shadow-blue-500/20"
                >
                  {sending ? (
                    <>
                      <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      发送中
                    </>
                  ) : (
                    <>
                      发送
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                      </svg>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[9px] text-slate-400 text-center mt-4 tracking-wider flex items-center justify-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                </svg>
                接入 DeepSeek AI · 真实占卜引擎
              </p>
              <p className="text-[8px] text-slate-300 text-center mt-1">Powered by React + Cloudflare Pages</p>
            </div>
          </div>
        </main>
        )}

        {showAvatarPicker && (
          <AvatarPicker
            currentAvatar={user.avatar || '🔮'}
            onSelect={handleAvatarSelect}
            onClose={() => setShowAvatarPicker(false)}
          />
        )}

        {showShareCard && currentGua && (
          <ShareCard
            gua={currentGua}
            username={user.username}
            onClose={() => setShowShareCard(false)}
          />
        )}
      </div>
    </>
  );
}

export default App;