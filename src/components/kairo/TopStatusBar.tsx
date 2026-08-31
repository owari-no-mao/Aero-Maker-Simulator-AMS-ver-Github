import React from 'react';
import { GameSpeed } from '../../types/game';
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
  soundEnabled: boolean;
  bgmPlaying: boolean;
  onSetGameSpeed: (speed: GameSpeed) => void;
  onToggleSound: () => void;
  onToggleBgm: () => void;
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
  soundEnabled,
  bgmPlaying,
  onSetGameSpeed,
  onToggleSound,
  onToggleBgm,
}) => {
  return (
    <div className="w-full bg-[#1e293b] border-b-4 border-[#0f172a] text-white px-3 py-2 select-none shadow-lg font-['M_PLUS_Rounded_1c',sans-serif]">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* 社名 & 日時 */}
        <div className="flex items-center gap-3">
          <div className="bg-[#e65100] px-2.5 py-1 rounded-xl border border-amber-400 flex items-center gap-1.5 shadow-xs">
            <span className="text-base">✈️</span>
            <span className="text-xs font-black font-['DotGothic16',sans-serif] tracking-wide">
              {companyName}
            </span>
          </div>

          <div className="bg-[#334155] px-3 py-1 rounded-xl border border-slate-600 font-mono text-xs font-bold text-amber-300 flex items-center gap-1.5">
            <span>📅</span>
            <span>{year}年 {month}月 第{week}週</span>
          </div>
        </div>

        {/* 経営ステータス (資金、研究P、名声、ファン) */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold">
          {/* 資金 */}
          <div className="bg-[#0f172a] px-3 py-1 rounded-xl border border-emerald-500/50 text-emerald-400 flex items-center gap-1.5 shadow-inner">
            <span>💰 資金:</span>
            <span className="text-sm font-black">${funds.toFixed(1)}M</span>
          </div>

          {/* 研究ポイント */}
          <div className="bg-[#0f172a] px-2.5 py-1 rounded-xl border border-cyan-500/50 text-cyan-300 flex items-center gap-1.5 shadow-inner">
            <span>💡 研究:</span>
            <span className="text-sm font-black">{researchPoints}</span>
          </div>

          {/* 名声 */}
          <div className="bg-[#0f172a] px-2.5 py-1 rounded-xl border border-amber-500/50 text-amber-300 flex items-center gap-1.5 shadow-inner">
            <span>⭐ 名声:</span>
            <span>{fame}</span>
          </div>

          {/* ファン数 */}
          <div className="hidden sm:flex bg-[#0f172a] px-2.5 py-1 rounded-xl border border-pink-500/50 text-pink-300 items-center gap-1.5 shadow-inner">
            <span>👥 ファン:</span>
            <span>{fans.toLocaleString()}人</span>
          </div>
        </div>

        {/* コントロール（速度・音響） */}
        <div className="flex items-center gap-1.5">
          {/* スピード切替 */}
          <div className="flex bg-[#0f172a] p-0.5 rounded-xl border border-slate-700">
            <button
              onClick={() => {
                retroSound.playClick();
                onSetGameSpeed(0);
              }}
              title="一時停止"
              className={`px-2 py-0.5 text-xs rounded-lg transition ${
                gameSpeed === 0 ? 'bg-amber-500 text-slate-900 font-bold' : 'text-slate-400 hover:text-white'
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
              className={`px-2 py-0.5 text-xs rounded-lg transition font-mono ${
                gameSpeed === 1 ? 'bg-amber-500 text-slate-900 font-black' : 'text-slate-400 hover:text-white'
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
              className={`px-2 py-0.5 text-xs rounded-lg transition font-mono ${
                gameSpeed === 2 ? 'bg-amber-500 text-slate-900 font-black' : 'text-slate-400 hover:text-white'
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
              className={`px-2 py-0.5 text-xs rounded-lg transition font-mono ${
                gameSpeed === 3 ? 'bg-amber-500 text-slate-900 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              3x
            </button>
          </div>

          {/* BGM & SE */}
          <button
            onClick={onToggleBgm}
            title="BGM ON/OFF"
            className={`p-1.5 rounded-xl border text-xs transition ${
              bgmPlaying
                ? 'bg-purple-600 border-purple-400 text-white'
                : 'bg-[#334155] border-slate-600 text-slate-400'
            }`}
          >
            🎵
          </button>
          <button
            onClick={onToggleSound}
            title="効果音 ON/OFF"
            className={`p-1.5 rounded-xl border text-xs transition ${
              soundEnabled
                ? 'bg-emerald-600 border-emerald-400 text-white'
                : 'bg-[#334155] border-slate-600 text-slate-400'
            }`}
          >
            🔊
          </button>
        </div>
      </div>
    </div>
  );
};
