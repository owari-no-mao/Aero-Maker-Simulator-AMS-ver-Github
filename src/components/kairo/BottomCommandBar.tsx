import React from 'react';
import { retroSound } from '../../utils/audio';

interface BottomCommandBarProps {
  hasActiveProject: boolean;
  onOpenProjectModal: () => void;
  onOpenStaffModal: () => void;
  onOpenShopModal: () => void;
  onOpenSalesModal: () => void;
  onOpenAirshowModal: () => void;
  onOpenNewsModal: () => void;
}

export const BottomCommandBar: React.FC<BottomCommandBarProps> = ({
  hasActiveProject,
  onOpenProjectModal,
  onOpenStaffModal,
  onOpenShopModal,
  onOpenSalesModal,
  onOpenAirshowModal,
  onOpenNewsModal,
}) => {
  const menuButtons = [
    {
      id: 'develop',
      label: hasActiveProject ? '開発進行中' : '新規開発',
      icon: '🚀',
      color: 'from-amber-500 to-amber-600 border-amber-700 text-white',
      badge: hasActiveProject ? '進行中' : '企画',
      badgeColor: hasActiveProject ? 'bg-emerald-400 text-slate-900' : 'bg-red-500 text-white',
      onClick: onOpenProjectModal,
    },
    {
      id: 'staff',
      label: '社員管理',
      icon: '🧑‍💻',
      color: 'from-blue-600 to-blue-700 border-blue-800 text-white',
      badge: '育成/採用',
      badgeColor: 'bg-blue-300 text-blue-900',
      onClick: onOpenStaffModal,
    },
    {
      id: 'shop',
      label: '施設・増築',
      icon: '🏬',
      color: 'from-emerald-600 to-emerald-700 border-emerald-800 text-white',
      badge: 'ショップ',
      badgeColor: 'bg-emerald-300 text-emerald-900',
      onClick: onOpenShopModal,
    },
    {
      id: 'sales',
      label: '販売・顧客',
      icon: '✈️',
      color: 'from-indigo-600 to-indigo-700 border-indigo-800 text-white',
      badge: '納入実績',
      badgeColor: 'bg-indigo-300 text-indigo-900',
      onClick: onOpenSalesModal,
    },
    {
      id: 'airshow',
      label: '航空ショー',
      icon: '🏆',
      color: 'from-rose-600 to-rose-700 border-rose-800 text-white',
      badge: 'グランプリ',
      badgeColor: 'bg-rose-300 text-rose-900',
      onClick: onOpenAirshowModal,
    },
    {
      id: 'news',
      label: '業界速報',
      icon: '📰',
      color: 'from-slate-700 to-slate-800 border-slate-900 text-white',
      badge: 'NEWS',
      badgeColor: 'bg-yellow-400 text-slate-900',
      onClick: onOpenNewsModal,
    },
  ];

  return (
    <div className="w-full bg-[#1e293b] border-t-4 border-[#0f172a] p-2 select-none shadow-2xl">
      <div className="max-w-4xl mx-auto grid grid-cols-3 sm:grid-cols-6 gap-2">
        {menuButtons.map((btn) => (
          <button
            key={btn.id}
            onClick={() => {
              retroSound.playClick();
              btn.onClick();
            }}
            className={`relative py-2.5 px-1 rounded-2xl border-2 bg-gradient-to-b ${btn.color} shadow-lg transform hover:-translate-y-0.5 active:translate-y-0.5 transition flex flex-col items-center justify-center gap-1 group font-['M_PLUS_Rounded_1c',sans-serif]`}
          >
            {/* バッジ */}
            <span
              className={`absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] px-1.5 py-0.2 rounded-full font-black font-['DotGothic16',sans-serif] border border-black/20 shadow-xs ${btn.badgeColor}`}
            >
              {btn.badge}
            </span>

            <span className="text-xl group-hover:scale-110 transition">{btn.icon}</span>
            <span className="text-[11px] font-black tracking-tight font-['DotGothic16',sans-serif]">
              {btn.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
