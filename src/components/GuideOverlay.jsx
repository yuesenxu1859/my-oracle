import { useState, useEffect, useRef, useCallback } from 'react';

const STEPS = [
  {
    target: '.sidebar-toggle-btn',
    title: '☰ 导航菜单',
    content: '点击左上角按钮打开侧边栏，可查看占卜手札和统计数据',
    position: 'right',
    mobileOnly: true
  },
  {
    target: '.topic-input',
    title: '📝 输入事项',
    content: '在输入框中写下你想占卜的问题，如：事业前景、感情发展等',
    position: 'bottom'
  },
  {
    target: '.divination-btn',
    title: '🔮 起卦占卜',
    content: '点击按钮获取专属卦象，系统将根据易经算法为你演算',
    position: 'bottom'
  },
  {
    target: '.gua-result',
    title: '📜 卦象解读',
    content: '占卜结果包含卦辞、爻辞、大象传、小象传等易经智慧',
    position: 'bottom'
  },
  {
    target: '.chat-input',
    title: '💬 智者对话',
    content: '可向AI追问卦象含义，或提出新问题获得专业解读',
    position: 'top'
  },
  {
    target: '.share-btn',
    title: '📤 分享卦象',
    content: '点击分享按钮，可将卦象保存为图片或分享给好友',
    position: 'left'
  }
];

function getVisibleSteps(isMobile) {
  return STEPS.filter(s => !s.mobileOnly || isMobile);
}

function getInitialStep(isMobile) {
  const steps = getVisibleSteps(isMobile);
  if (steps.length === 0) return 0;
  return STEPS.findIndex(s => s.target === steps[0].target);
}

function getNextStep(currentStep, isMobile) {
  let next = currentStep + 1;
  while (next < STEPS.length && STEPS[next].mobileOnly && !isMobile) {
    next++;
  }
  return next >= STEPS.length ? -1 : next;
}

function getPrevStep(currentStep, isMobile) {
  let prev = currentStep - 1;
  while (prev >= 0 && STEPS[prev].mobileOnly && !isMobile) {
    prev--;
  }
  return prev;
}

export default function GuideOverlay({ onComplete }) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);
  const [currentStep, setCurrentStep] = useState(() => getInitialStep(window.innerWidth < 640));
  const [visible, setVisible] = useState(true);
  const [position, setPosition] = useState({ left: 50, top: 50 });
  const tooltipRef = useRef(null);
  const isMobileRef = useRef(isMobile);

  useEffect(() => {
    isMobileRef.current = isMobile;
  }, [isMobile]);

  const updatePosition = useCallback(() => {
    const step = STEPS[currentStep];
    const target = document.querySelector(step.target);
    
    if (!target || !tooltipRef.current) {
      const centerX = Math.max(16, (window.innerWidth - 320) / 2);
      const centerY = Math.max(16, (window.innerHeight - 160) / 2);
      setPosition({ left: centerX, top: centerY });
      return;
    }

    const targetRect = target.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const tooltipWidth = tooltipRect.width || 280;
    const tooltipHeight = tooltipRect.height || 140;
    const gap = 20;
    
    let left, top;
    
    switch (step.position) {
      case 'top':
        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
        top = targetRect.top - tooltipHeight - gap;
        if (top < 16) top = targetRect.bottom + gap;
        break;
      case 'bottom':
        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
        top = targetRect.bottom + gap;
        if (top + tooltipHeight > window.innerHeight - 16) top = targetRect.top - tooltipHeight - gap;
        break;
      case 'left':
        top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
        left = targetRect.left - tooltipWidth - gap;
        if (left < 16) left = targetRect.right + gap;
        break;
      case 'right':
        top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
        left = targetRect.right + gap;
        if (left + tooltipWidth > window.innerWidth - 16) left = targetRect.left - tooltipWidth - gap;
        break;
      default:
        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
        top = targetRect.bottom + gap;
    }
    
    left = Math.max(16, Math.min(left, window.innerWidth - tooltipWidth - 16));
    top = Math.max(16, Math.min(top, window.innerHeight - tooltipHeight - 16));
    
    setPosition({ left, top });
  }, [currentStep]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 640;
      if (mobile !== isMobileRef.current) {
        setIsMobile(mobile);
        const initialStep = getInitialStep(mobile);
        if (initialStep !== currentStep && initialStep !== -1) {
          setCurrentStep(initialStep);
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [currentStep]);

  useEffect(() => {
    const timer = requestAnimationFrame(() => updatePosition());
    return () => cancelAnimationFrame(timer);
  }, [updatePosition, isMobile]);

  useEffect(() => {
    const handleClick = (e) => {
      if (e.target.closest('.guide-tooltip')) return;
      goNext();
    };

    if (visible) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [currentStep, visible]);

  const complete = () => {
    setVisible(false);
    localStorage.setItem('hasSeenGuide_v2', 'true');
    onComplete?.();
  };

  const goNext = () => {
    const next = getNextStep(currentStep, isMobile);
    if (next === -1) {
      complete();
    } else {
      setCurrentStep(next);
    }
  };

  const goPrev = () => {
    const prev = getPrevStep(currentStep, isMobile);
    if (prev >= 0) {
      setCurrentStep(prev);
    }
  };

  if (!visible) return null;

  const step = STEPS[currentStep];
  const visibleSteps = getVisibleSteps(isMobile);
  const currentVisibleIndex = visibleSteps.findIndex(s => s.target === step.target);
  const isLast = currentVisibleIndex === visibleSteps.length - 1;
  const isFirst = currentVisibleIndex === 0;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none select-none">
      <div 
        className="absolute inset-0 bg-slate-900/20"
        onClick={goNext}
      />

      <div
        ref={tooltipRef}
        className="guide-tooltip pointer-events-auto absolute z-[100]"
        style={{
          left: `${position.left}px`,
          top: `${position.top}px`,
          maxWidth: isMobile ? '280px' : '320px',
          width: isMobile ? 'calc(100vw - 32px)' : 'auto',
          animation: 'fadeInUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)'
        }}
      >
        <div className="bg-white rounded-2xl shadow-2xl p-4 sm:p-5 border border-slate-100 relative">
          {step.position === 'top' && (
            <div className="absolute bottom-[-8px] left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r border-b border-slate-100 rotate-45 shadow-sm" />
          )}
          {step.position === 'bottom' && (
            <div className="absolute top-[-8px] left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-l border-t border-slate-100 rotate-45 shadow-sm" />
          )}
          {step.position === 'left' && (
            <div className="absolute top-1/2 -right-[8px] -translate-y-1/2 w-4 h-4 bg-white border-t border-r border-slate-100 -rotate-45 shadow-sm" />
          )}
          {step.position === 'right' && (
            <div className="absolute top-1/2 -left-[8px] -translate-y-1/2 w-4 h-4 bg-white border-b border-l border-slate-100 rotate-45 shadow-sm" />
          )}
          
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center text-white text-base font-bold flex-shrink-0 shadow-lg shadow-blue-500/20">
              {currentVisibleIndex + 1}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-slate-800 mb-1.5 text-sm sm:text-base">{step.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{step.content}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
            <div className="flex gap-1.5">
              {visibleSteps.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === currentVisibleIndex 
                      ? 'bg-blue-500 w-5' 
                      : 'bg-slate-200 w-2'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              {!isFirst && (
                <button
                  onClick={goPrev}
                  className="text-xs text-slate-500 hover:text-slate-700 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition"
                >
                  上一步
                </button>
              )}
              <button
                onClick={complete}
                className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1.5"
              >
                跳过
              </button>
              <button
                onClick={goNext}
                className="text-xs bg-gradient-to-r from-blue-500 to-sky-500 text-white px-4 py-1.5 rounded-lg hover:from-blue-600 hover:to-sky-600 transition shadow-md shadow-blue-500/20"
              >
                {isLast ? '开始探索' : '下一步'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function useGuide() {
  const GUIDE_KEY = 'hasSeenGuide_v2';
  const hasSeen = localStorage.getItem(GUIDE_KEY) === 'true';
  const [showGuide, setShowGuide] = useState(!hasSeen);
  
  const completeGuide = () => {
    setShowGuide(false);
  };
  
  return { showGuide, completeGuide };
}
