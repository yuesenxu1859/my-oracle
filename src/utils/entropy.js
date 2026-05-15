const TRIGRAMS = { 0: '坤', 1: '乾', 2: '兑', 3: '离', 4: '震', 5: '巽', 6: '坎', 7: '艮' };
const MOVING_LINES = { 1: '初爻', 2: '二爻', 3: '三爻', 4: '四爻', 5: '五爻', 0: '上爻' };

export const ENTROPY_MODES = [
  { value: 'local', label: '本地硬件熵流', desc: 'CPU 热噪声 (CSPRNG)' },
  { value: 'interactive', label: '交互时间叠加', desc: '硬件熵 + 操作时间戳' },
  { value: 'anu', label: '远程量子实验室', desc: 'ANU 真空涨落' },
];

function getValidNumFromPool(pool) {
  while (pool.length > 0) {
    let val = pool.shift();
    if (val < 64800) return (val % 900) + 100;
  }
  return Math.floor(Math.random() * 900) + 100;
}

function getLastInteractionTime() {
  const t = window.__lastInteractionTime;
  return t || performance.now();
}

export function setupInteractionTracking() {
  const handler = () => { window.__lastInteractionTime = performance.now(); };
  window.addEventListener('keydown', handler);
  window.addEventListener('click', handler);
  window.addEventListener('mousemove', handler);
  return () => {
    window.removeEventListener('keydown', handler);
    window.removeEventListener('click', handler);
    window.removeEventListener('mousemove', handler);
  };
}

export async function generateEntropy(mode, addLog) {
  let pool = [];

  if (mode === 'anu') {
    addLog('正在跨洋接入堪培拉 ANU 量子实验室...');
    try {
      const res = await fetch('https://qrng.anu.edu.au/API/jsonI.php?length=10&type=hex16&size=1');
      const d = await res.json();
      if (d.success) {
        pool = d.data.map(h => parseInt(h, 16));
        addLog('ANU 量子随机数接收成功', true);
      } else {
        addLog('ANU 返回异常，自动降级至硬件源');
      }
    } catch (e) {
      addLog('远程链路不稳，自动降级至硬件源');
    }
  }

  if (pool.length === 0) {
    if (mode === 'interactive') {
      addLog('采集 CPU 热噪声 + 交互时间叠加...');
      const basePool = new Uint16Array(10);
      window.crypto.getRandomValues(basePool);
      pool = Array.from(basePool);

      const t = getLastInteractionTime();
      const mix = Math.floor(t % 100000);
      pool = pool.map((v, i) => (v + mix * (i + 1)) % 65536);
      addLog(`叠加用户交互时间戳: ${Math.floor(t)}ms`, true);
    } else {
      addLog('采集 CPU 热噪声物理熵...');
      const basePool = new Uint16Array(10);
      window.crypto.getRandomValues(basePool);
      pool = Array.from(basePool);
    }
  }

  const n1 = getValidNumFromPool(pool);
  const n2 = getValidNumFromPool(pool);
  const n3 = getValidNumFromPool(pool);

  return { n1, n2, n3 };
}

export function getGuaInfo(n1, n2, n3) {
  const upGua = TRIGRAMS[n2 % 8];
  const downGua = TRIGRAMS[n1 % 8];
  const mLine = MOVING_LINES[n3 % 6];
  return { upGua, downGua, mLine, previewName: `${upGua}${downGua}` };
}
