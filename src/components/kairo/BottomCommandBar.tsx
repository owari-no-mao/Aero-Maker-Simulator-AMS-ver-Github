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
      label: hasActiveProject ? '開発中' : '新規開発',
      sublabel: hasActiveProject ? '進行中' : '企画',
      icon: '🚀',
      bgClass: 'bg-gradient-to-b from-amber-400 to-amber-500 border-amber-600 text-amber-950 toy-btn-amber',
      badgeClass: hasActiveProject ? 'bg-emerald-400 text-emerald-950 ring-2 ring-white' : 'bg-rose-500 text-white',
      badgeText: hasActiveProject ? '⚡作業中' : '✨企画',
      onClick: onOpenProjectModal,
    },
    {
      id: 'staff',
      label: '社員管理',
      sublabel: '育成/採用',
      icon: '🧑‍💻',
      bgClass: 'bg-gradient-to-b from-sky-400 to-blue-500 border-blue-600 text-white toy-btn-blue',
      badgeClass: 'bg-white text-blue-800',
      badgeText: '育成/採用',
      onClick: onOpenStaffModal,
    },
    {
      id: 'shop',
      label: '施設・増築',
      sublabel: 'ショップ',
      icon: '🏬',
      bgClass: 'bg-gradient-to-b from-emerald-400 to-teal-500 border-teal-600 text-white toy-btn-emerald',
      badgeClass: 'bg-white text-teal-800',
      badgeText: '家具/増築',
      onClick: onOpenShopModal,
    },
    {
      id: 'sales',
      label: '販売・顧客',
      sublabel: '納入実績',
      icon: '✈️',
      bgClass: 'bg-gradient-to-b from-indigo-400 to-violet-500 border-violet-600 text-white toy-btn-purple',
      badgeClass: 'bg-white text-violet-800',
      badgeText: 'エアライン',
      onClick: onOpenSalesModal,
    },
    {
      id: 'airshow',
      label: '航空ショー',
      sublabel: 'グランプリ',
      icon: '🏆',
      bgClass: 'bg-gradient-to-b from-pink-400 to-rose-500 border-rose-600 text-white toy-btn-pink',
      badgeClass: 'bg-amber-300 text-amber-900',
      badgeText: 'GP出展',
      onClick: onOpenAirshowModal,
    },
    {
      id: 'news',
      label: 'ひこうき通信',
      sublabel: 'NEWS',
      icon: '📰',
      bgClass: 'bg-gradient-to-b from-[#8d6e63] to-[#5d4037] border-[#3e2723] text-amber-100 toy-btn-wood',
      badgeClass: 'bg-amber-400 text-amber-950',
      badgeText: 'NEWS',
      onClick: onOpenNewsModal,
    },
  ];

  return (
    <footer className="w-full bg-[#fdfbf7]/95 backdrop-blur-xs border-t-4 border-[#8d6e63] p-2 select-none shadow-2xl z-30 font-['M_PLUS_Rounded_1c',sans-serif]">
      <div className="max-w-4xl mx-auto grid grid-cols-3 sm:grid-cols-6 gap-2">
        {menuButtons.map((btn) => (
          <button
            key={btn.id}
            onClick={() => {
              retroSound.playClick();
              btn.onClick();
            }}
            className={`relative py-2 px-1 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-0.5 group cursor-pointer ${btn.bgClass}`}
          >
            {/* 上部かわいいステッカーバッジ */}
            <span
              className={`absolute -top-2.5 left-1/2 -translate-x-1/2 text-[9px] px-2 py-0.2 rounded-full font-black font-['DotGothic16',sans-serif] shadow-xs whitespace-nowrap ${btn.badgeClass}`}
            >
              {btn.badgeText}
            </span>

            <span className="text-xl sm:text-2xl group-hover:scale-115 transition-transform duration-200 mt-1">
              {btn.icon}
            </span>
            <span className="text-[11px] font-black tracking-tight font-['DotGothic16',sans-serif] drop-shadow-xs leading-tight">
              {btn.label}
            </span>
          </button>
        ))}
      </div>
    </footer>
  );
};

