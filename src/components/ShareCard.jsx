import { useRef, useState, useEffect } from 'react';
import { toPng } from 'html-to-image';

export default function ShareCard({ gua, username, onClose }) {
  const cardContentRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [cardScale, setCardScale] = useState(1);

  const shareUrl = `${window.location.origin}?gua=${encodeURIComponent(JSON.stringify({
    name: gua.name,
    judgment: gua.judgment,
    line: gua.line,
    lineText: gua.lineText,
    xiangBig: gua.xiangBig,
    xiangSmall: gua.xiangSmall,
    n1: gua.n1,
    n2: gua.n2,
    n3: gua.n3
  }))}`;

  useEffect(() => {
    const updateScale = () => {
      const pad = window.innerWidth < 640 ? 16 : 48;
      const s = Math.min(1, (window.innerWidth - pad) / 800);
      setCardScale(s);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const handleDownload = async () => {
    if (!cardContentRef.current || capturing) return;
    setCapturing(true);

    try {
      const dataUrl = await toPng(cardContentRef.current, {
        quality: 1.0,
        pixelRatio: 4,
        cacheBust: true,
      });

      const link = document.createElement('a');
      link.download = `卦象-${gua.name}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error('截图失败:', e);
    } finally {
      setCapturing(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="flex flex-col"
        style={{ width: 800 * cardScale, maxWidth: 'calc(100vw - 16px)' }}
      >
        <div className="bg-white rounded-t-2xl shadow-2xl overflow-hidden" style={{ height: 600 * cardScale }}>
          <div
            ref={cardContentRef}
            style={{
              width: '800px',
              height: '600px',
              background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
              fontFamily: '"Noto Serif SC", "STSong", "SimSun", serif',
              position: 'relative',
              overflow: 'hidden',
              transform: `scale(${cardScale})`,
              transformOrigin: 'top left',
            }}
          >
          <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '350px', height: '350px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, rgba(37,99,235,0) 70%)', filter: 'blur(40px)' }}></div>
          <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, rgba(59,130,246,0) 70%)', filter: 'blur(35px)' }}></div>

          <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', padding: '36px 44px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', letterSpacing: '0.2em' }}>
                梅花易数 · 数字卦
              </span>
            </div>

            {gua.topic && (
              <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 12px', background: '#eff6ff', borderRadius: '999px', fontSize: '11px', color: '#1d4ed8', fontWeight: 500 }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  占卜事项：{gua.topic}
                </span>
              </div>
            )}

            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '48px', fontWeight: 700, background: 'linear-gradient(135deg, #1e293b, #475569)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1.1, marginBottom: '6px' }}>
                {gua.name}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', background: '#f1f5f9', borderRadius: '999px', fontSize: '11px', color: '#64748b', fontFamily: '"SF Mono", monospace' }}>
                变爻：{gua.line}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
              <div style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: '10px', padding: '8px 16px', textAlign: 'center', flex: 1, boxShadow: '0 3px 12px rgba(0,0,0,0.03)' }}>
                <div style={{ fontSize: '9px', color: '#94a3b8', marginBottom: '2px' }}>内卦数理</div>
                <div style={{ fontSize: '22px', color: '#1e293b', fontWeight: 300 }}>{gua.n1}</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: '10px', padding: '8px 16px', textAlign: 'center', flex: 1, boxShadow: '0 3px 12px rgba(0,0,0,0.03)' }}>
                <div style={{ fontSize: '9px', color: '#94a3b8', marginBottom: '2px' }}>外卦数理</div>
                <div style={{ fontSize: '22px', color: '#1e293b', fontWeight: 300 }}>{gua.n2}</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: '10px', padding: '8px 16px', textAlign: 'center', flex: 1, boxShadow: '0 3px 12px rgba(0,0,0,0.03)' }}>
                <div style={{ fontSize: '9px', color: '#94a3b8', marginBottom: '2px' }}>动爻数理</div>
                <div style={{ fontSize: '22px', color: '#1e293b', fontWeight: 300 }}>{gua.n3}</div>
              </div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px', overflow: 'hidden' }}>
              {gua.judgment && (
                <div style={{ borderLeft: '2px solid #3b82f6', paddingLeft: '14px' }}>
                  <div style={{ fontSize: '11px', color: '#3b82f6', fontWeight: 600, marginBottom: '4px' }}>卦辞</div>
                  <div style={{ fontSize: '16px', color: '#475569', lineHeight: 1.6, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{gua.judgment}</div>
                </div>
              )}
              {gua.lineText && (
                <div style={{ borderLeft: '2px solid #cbd5e1', paddingLeft: '14px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, marginBottom: '4px' }}>爻辞</div>
                  <div style={{ fontSize: '16px', color: '#64748b', lineHeight: 1.6, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{gua.lineText}</div>
                </div>
              )}
              {gua.xiangBig && (
                <div style={{ borderLeft: '2px solid #cbd5e1', paddingLeft: '14px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, marginBottom: '4px' }}>大象传</div>
                  <div style={{ fontSize: '15px', color: '#64748b', fontStyle: 'italic', lineHeight: 1.6, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{gua.xiangBig}</div>
                </div>
              )}
              {gua.xiangSmall && (
                <div style={{ borderLeft: '2px solid #cbd5e1', paddingLeft: '14px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, marginBottom: '4px' }}>小象传</div>
                  <div style={{ fontSize: '15px', color: '#64748b', fontStyle: 'italic', lineHeight: 1.6, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{gua.xiangSmall}</div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid rgba(148,163,184,0.2)' }}>
              <span style={{ fontSize: '10px', color: '#94a3b8' }}>{username} · Quantum Oracle</span>
              <span style={{ fontSize: '10px', color: '#cbd5e1' }}>my-oracle.pages.dev</span>
            </div>
          </div>
        </div>
        </div>

        <div className="flex gap-2 sm:gap-3 p-3 sm:p-4 bg-slate-50 rounded-b-2xl shadow-2xl">
          <button
            onClick={handleDownload}
            disabled={capturing}
            className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-xl text-xs font-medium hover:from-blue-600 hover:to-sky-600 transition disabled:opacity-50 whitespace-nowrap"
          >
            {capturing ? '生成中...' : '下载图片'}
          </button>
          <button
            onClick={handleCopyLink}
            className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 hover:bg-slate-100 transition whitespace-nowrap"
          >
            {copied ? '已复制 ✓' : '复制链接'}
          </button>
          <button
            onClick={onClose}
            className="px-3 sm:px-4 py-2 sm:py-2.5 text-slate-400 hover:text-slate-600 text-xs transition whitespace-nowrap"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
