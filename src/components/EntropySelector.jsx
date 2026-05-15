import { ENTROPY_MODES } from '../utils/entropy';

export default function EntropySelector({ mode, onChange }) {
  return (
    <div className="flex justify-center mb-6">
      <div className="inline-flex items-center gap-1 bg-white/40 rounded-full p-1 border border-slate-200/60 shadow-sm">
        {ENTROPY_MODES.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`relative px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider transition-all duration-300 ${
              mode === opt.value
                ? 'text-white shadow-md'
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'
            }`}
          >
            {mode === opt.value && (
              <span className="absolute inset-0 rounded-full bg-gradient-to-r from-slate-800 to-slate-700 shadow-inner" />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {opt.label === '本地熵' && '🖥️'}
              {opt.label === '交互熵' && '🖱️'}
              {opt.label === '量子熵' && '⚛️'}
              {opt.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
