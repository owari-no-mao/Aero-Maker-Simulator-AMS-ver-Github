import React from 'react';
import { GameSpeed, MonthlyFinancialReport } from '../../types/game';
import { retroSound } from '../../utils/audio';

interface TopStatusBarProps {
  companyName: string;
  year: number;
  month: number;
  week: number;
  funds: number;
  researchPoints: number;
  fame: number;
  fans: number;
  gameSpeed: GameSpeed;
  lastMonthReport?: MonthlyFinancialReport;
  soundEnabled: boolean;
  soundVolume: number;
  bgmPlaying: boolean;
  onSetGameSpeed: (speed: GameSpeed) => void;
  onToggleSound: () => void;
  onCycleVolume: () => void;
  onToggleBgm: () => void;
  onOpenFinance?: () => void;
}

export const TopStatusBar: React.FC<TopStatusBarProps> = ({
  companyName,
  year,
  month,
  week,
  funds,
  researchPoints,
  fame,
  fans,
  gameSpeed,
  lastMonthReport,
  soundEnabled,
  soundVolume,
  bgmPlaying,
  onSetGameSpeed,
  onToggleSound,
  onCycleVolume,
  onToggleBgm,
  onOpenFinance,
}) => {
  const isProfit = (lastMonthReport?.monthlyNetProfit ?? 0) >= 0;

  // 季節のアイコン
  const getSeasonIcon = (m: number) => {
    if (m >= 3 && m <= 5) return '🌸';
    if (m >= 6 && m <= 8) return '☀️';
    if (m >= 9 && m <= 11) return '🍁';
    return '❄️';
  };

  return (
    <header className="w-full bg-[#fdfbf7]/95 backdrop-blur-xs border-b-4 border-[#8d6e63] px-3 py-2 select-none shadow-md font-['M_PLUS_Rounded_1c',sans-serif] z-30">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        {/* 社名 & 日時ステッカー */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* 社名バッジ */}
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-2xl border-2 border-amber-600 flex items-center gap-1.5 shadow-sm transform hover:rotate-1 transition">
            <span className="text-base animate-bounce">✈️</span>
            <span className="text-xs font-black font-['DotGothic16',sans-serif] tracking-wider drop-shadow-xs">
              {companyName}
            </span>
          </div>

          {/* カレンダーバッジ */}
          <div className="bg-[#fff9db] px-2.5 sm:px-3 py-1 rounded-2xl border-2 border-[#f59f00] text-[#78350f] font-mono text-xs font-black flex items-center gap-1.5 shadow-xs">
            <span>{getSeasonIcon(month)}</span>
            <span>{year}年 {month}月 第{week}週</span>
          </div>
        </div>

        {/* 経営ステータスカプセル (資金・研究・名声・ファン) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-mono font-bold">
          {/* 資金 ＆ 月次収支ボタン */}
          <button
            onClick={() => {
              if (onOpenFinance) {
                retroSound.playClick();
                onOpenFinance();
              }
            }}
            title="クリックで【月次財務・決算レポート】を開く"
            className="bg-[#ebfbee] hover:bg-[#d3f9d8] px-2.5 sm:px-3 py-1 rounded-2xl border-2 border-[#40c057] text-[#2b8a3e] flex items-center gap-1.5 shadow-xs cursor-pointer transition active:scale-95 group font-bold"
          >
            <div className="flex items-center gap-1">
              <span className="text-sm">🍯</span>
              <span className="text-xs sm:text-sm font-black">${funds.toFixed(1)}M</span>
            </div>

            {/* 直近月の収支ミニバッジ */}
            {lastMonthReport && (
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded-full font-black font-['DotGothic16',sans-serif] ${
                  isProfit
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-500 text-white'
                }`}
              >
                {isProfit ? `+${lastMonthReport.monthlyNetProfit.toFixed(1)}` : `${lastMonthReport.monthlyNetProfit.toFixed(1)}`}M
              </span>
            )}
            <span className="text-[10px] text-emerald-700 underline hidden md:inline group-hover:text-emerald-900">
              📊決算
            </span>
          </button>

          {/* 研究ポイント */}
          <div className="bg-[#e7f5ff] px-2.5 py-1 rounded-2xl border-2 border-[#339af0] text-[#1864ab] flex items-center gap-1 shadow-xs">
            <span className="text-xs">💡</span>
            <span className="text-xs sm:text-sm font-black">{researchPoints}</span>
            <span className="text-[9px] text-[#228be6] font-['DotGothic16',sans-serif] hidden sm:inline">P</span>
          </div>

          {/* 名声 */}
          <div className="bg-[#fff3bf] px-2.5 py-1 rounded-2xl border-2 border-[#fcc419] text-[#e67700] flex items-center gap-1 shadow-xs">
            <span className="text-xs">⭐</span>
            <span className="text-xs sm:text-sm font-black">{fame}</span>
          </div>

          {/* ファン数 */}
          <div className="bg-[#fff0f6] px-2.5 py-1 rounded-2xl border-2 border-[#f783ac] text-[#c2255c] flex items-center gap-1 shadow-xs">
            <span className="text-xs">💖</span>
            <span className="text-xs sm:text-sm font-black">{fans.toLocaleString()}</span>
            <span className="text-[9px] text-[#e64980] font-['DotGothic16',sans-serif] hidden sm:inline">人</span>
          </div>
        </div>

        {/* コントロール（速度・音響） */}
        <div className="flex items-center gap-1.5">
          {/* スピード切替 (トイボタン風) */}
          <div className="flex bg-[#f1f3f5] p-0.5 rounded-2xl border-2 border-[#ced4da] shadow-inner">
            <button
              onClick={() => {
                retroSound.playClick();
                onSetGameSpeed(0);
              }}
              title="一時停止"
              className={`px-2 py-0.5 text-xs rounded-xl transition cursor-pointer font-bold ${
                gameSpeed === 0 ? 'bg-amber-400 text-amber-950 shadow-xs scale-105' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              ⏸️
            </button>
            <button
              onClick={() => {
                retroSound.playClick();
                onSetGameSpeed(1);
              }}
              title="標準速度"
              className={`px-2 py-0.5 text-xs rounded-xl transition font-mono cursor-pointer font-black ${
                gameSpeed === 1 ? 'bg-amber-400 text-amber-950 shadow-xs scale-105' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              1x
            </button>
            <button
              onClick={() => {
                retroSound.playClick();
                onSetGameSpeed(2);
              }}
              title="倍速"
              className={`px-2 py-0.5 text-xs rounded-xl transition font-mono cursor-pointer font-black ${
                gameSpeed === 2 ? 'bg-amber-400 text-amber-950 shadow-xs scale-105' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              2x
            </button>
            <button
              onClick={() => {
                retroSound.playClick();
                onSetGameSpeed(3);
              }}
              title="超高速"
              className={`px-2 py-0.5 text-xs rounded-xl transition font-mono cursor-pointer font-black ${
                gameSpeed === 3 ? 'bg-orange-500 text-white shadow-xs scale-105' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              3x
            </button>
          </div>

          {/* BGM & SE */}
          <button
            onClick={onToggleBgm}
            title="BGM (環境音楽) ON/OFF"
            className={`px-2.5 py-1 rounded-2xl border-2 text-xs flex items-center gap-1 transition cursor-pointer shadow-xs ${
              bgmPlaying
                ? 'bg-purple-100 border-purple-400 text-purple-800 font-bold'
                : 'bg-slate-100 border-slate-300 text-slate-400'
            }`}
          >
            <span className="text-sm">🎵</span>
            <span className="text-[10px] hidden sm:inline font-['DotGothic16',sans-serif]">{bgmPlaying ? 'BGM ON' : 'BGM OFF'}</span>
          </button>
          <button
            onClick={onCycleVolume}
            title="音量切り替え (控えめ30% → 50% → 100% → 消音)"
            className={`px-2.5 py-1 rounded-2xl border-2 text-xs flex items-center gap-1 transition cursor-pointer shadow-xs ${
              soundEnabled && soundVolume > 0
                ? 'bg-emerald-100 border-emerald-400 text-emerald-800 font-bold'
                : 'bg-slate-100 border-slate-300 text-slate-400'
            }`}
          >
            <span>{soundEnabled && soundVolume > 0 ? '🔊' : '🔇'}</span>
            <span className="text-[10px] font-mono font-bold">
              {soundEnabled && soundVolume > 0 ? `${Math.round(soundVolume * 100)}%` : 'OFF'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

