import { useState } from 'react';

const AVATARS = [
  { icon: '🧙‍♂️', label: '男巫' },
  { icon: '🧙‍♀️', label: '女巫' },
  { icon: '🧝‍♂️', label: '精灵' },
  { icon: '🧝‍♀️', label: '女精灵' },
  { icon: '🧛‍♂️', label: '吸血鬼' },
  { icon: '🧛‍♀️', label: '女吸血鬼' },
  { icon: '🧜‍♂️', label: '人鱼' },
  { icon: '🧜‍♀️', label: '美人鱼' },
  { icon: '🧚‍♂️', label: '小仙子' },
  { icon: '🧚‍♀️', label: '女仙子' },
  { icon: '🦸‍♂️', label: '英雄' },
  { icon: '🦸‍♀️', label: '女英雄' },
  { icon: '🦹‍♂️', label: '反派' },
  { icon: '🦹‍♀️', label: '女反派' },
  { icon: '👨‍🎤', label: '摇滚歌手' },
  { icon: '👩‍🎤', label: '女歌手' },
  { icon: '👨‍🎨', label: '画家' },
  { icon: '👩‍🎨', label: '女画家' },
  { icon: '👨‍🚀', label: '宇航员' },
  { icon: '👩‍🚀', label: '女宇航员' },
  { icon: '👨‍🏫', label: '导师' },
  { icon: '👩‍🏫', label: '女导师' },
  { icon: '👨‍⚖️', label: '法官' },
  { icon: '👩‍⚖️', label: '女法官' },
  { icon: '👑', label: '国王' },
  { icon: '👸', label: '女王' },
  { icon: '🤴', label: '王子' },
  { icon: '🦊', label: '灵狐' },
  { icon: '🐉', label: '龙' },
  { icon: '🦋', label: '蝴蝶精灵' },
];

export default function AvatarPicker({ currentAvatar, onSelect, onClose }) {
  const [saving, setSaving] = useState(false);

  const handleSelect = async (icon) => {
    setSaving(true);
    try {
      const res = await fetch('/api/avatar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar: icon }),
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        onSelect(icon);
        onClose();
      }
    } catch (e) {
      // 静默失败
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="glass-card p-6 w-full max-w-lg rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800">选择头像</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
        </div>
        <div className="grid grid-cols-5 gap-3">
          {AVATARS.map(({ icon, label }) => (
            <button
              key={icon}
              onClick={() => handleSelect(icon)}
              disabled={saving}
              className={`p-3 rounded-xl text-center transition-all hover:bg-white/80 ${
                currentAvatar === icon ? 'ring-2 ring-blue-400 bg-white/90' : 'bg-white/40'
              }`}
            >
              <div className="text-3xl">{icon}</div>
              <div className="text-[8px] text-slate-500 mt-1">{label}</div>
            </button>
          ))}
        </div>
        {saving && (
          <div className="text-center text-sm text-slate-400 mt-4">保存中...</div>
        )}
      </div>
    </div>
  );
}
