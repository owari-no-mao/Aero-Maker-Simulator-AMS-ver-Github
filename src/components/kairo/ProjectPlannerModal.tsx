import React, { useState } from 'react';
import { StaffMember, AircraftCategory, AircraftConcept } from '../../types/game';
import { AIRCRAFT_CATEGORIES, AIRCRAFT_CONCEPTS } from '../../data/gameData';
import { retroSound } from '../../utils/audio';

interface ProjectPlannerModalProps {
  staff: StaffMember[];
  funds: number;
  researchPoints: number;
  officeLevel: number;
  onStartDevelopment: (
    name: string,
    category: AircraftCategory,
    concept: AircraftConcept,
    leaderStaffId: string,
    budget: number
  ) => void;
  onClose: () => void;
}

const DEFAULT_NAMES = [
  'スカイライナー 1号',
  'はやぶさ ジェット',
  'つばさ グランド',
  'オーロラ クルーザー',
  'フェニックス 200',
  'マリン シーウィング',
  'スターダスト エクスプレス',
  'コンドル マックス',
  'エアロ クイーン',
  'ソラシド ドリーム',
];

export const ProjectPlannerModal: React.FC<ProjectPlannerModalProps> = ({
  staff,
  funds,
  officeLevel,
  onStartDevelopment,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<AircraftCategory>('propeller');
  const [selectedConcept, setSelectedConcept] = useState<AircraftConcept>('eco_fuel');
  const [selectedLeaderId, setSelectedLeaderId] = useState<string>(staff[0]?.id || '');
  const [planeName, setPlaneName] = useState<string>(DEFAULT_NAMES[0]);

  const catData = AIRCRAFT_CATEGORIES.find((c) => c.id === selectedCategory) || AIRCRAFT_CATEGORIES[0];
  const conData = AIRCRAFT_CONCEPTS.find((c) => c.id === selectedConcept) || AIRCRAFT_CONCEPTS[0];
  const leaderData = staff.find((s) => s.id === selectedLeaderId) || staff[0];

  const handleRandomName = () => {
    retroSound.playClick();
    const random = DEFAULT_NAMES[Math.floor(Math.random() * DEFAULT_NAMES.length)];
    const num = Math.floor(Math.random() * 900) + 100;
    setPlaneName(`${random.split(' ')[0]} ${num}`);
  };

  const handleStart = () => {
    if (funds < catData.baseCost) {
      alert(`開発資金が不足しています！ ($${catData.baseCost}M 必要です)`);
      return;
    }

    retroSound.playIdea();
    onStartDevelopment(planeName, selectedCategory, selectedConcept, selectedLeaderId, catData.baseCost);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#fdf6e2] border-4 border-[#3e2723] rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 font-['M_PLUS_Rounded_1c',sans-serif]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#d7ccc8]">
          <div className="flex items-center gap-2">
            <span className="text-3xl">📋 ✈️</span>
            <div>
              <h2 className="text-lg font-black text-[#3e2723] font-['DotGothic16',sans-serif]">
                【企画会議】新規航空機 開発プロジェクト
              </h2>
              <p className="text-xs text-[#795548]">
                カテゴリとコンセプトを選び、最高の機体を開発しましょう！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              retroSound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-[#d7ccc8] hover:bg-[#bcaaa4] font-bold text-[#3e2723] flex items-center justify-center border border-[#8d6e63]"
          >
            ✕
          </button>
        </div>

        {/* 1. 機体名入力 */}
        <div className="bg-white p-3.5 rounded-2xl border-2 border-[#8d6e63] shadow-inner space-y-1">
          <label className="text-xs font-bold text-[#5d4037] block font-['DotGothic16',sans-serif]">
            🛫 開発コードネーム・機体名
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={planeName}
              onChange={(e) => setPlaneName(e.target.value)}
              className="flex-1 px-3 py-2 bg-[#f5f5f5] border-2 border-[#bcaaa4] rounded-xl text-sm font-bold text-[#3e2723] focus:outline-none focus:border-amber-600"
            />
            <button
              onClick={handleRandomName}
              className="px-3 py-2 bg-[#ffecb3] hover:bg-[#ffe082] text-[#ff6f00] text-xs font-black rounded-xl border-2 border-[#ffb300]"
            >
              🎲 おまかせ命名
            </button>
          </div>
        </div>

        {/* 2. 機体カテゴリ選択 */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#5d4037] block font-['DotGothic16',sans-serif]">
            1️⃣ 航空機タイプを選定 (全{AIRCRAFT_CATEGORIES.length}種)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 max-h-40 overflow-y-auto p-1">
            {AIRCRAFT_CATEGORIES.map((cat) => {
              const isLocked = officeLevel < cat.minOfficeLevel;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  disabled={isLocked}
                  onClick={() => {
                    retroSound.playClick();
                    setSelectedCategory(cat.id);
                  }}
                  className={`p-2 rounded-2xl border-2 text-left transition flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#ffe082] border-[#ff8f00] shadow-md scale-105'
                      : isLocked
                      ? 'bg-slate-200 border-slate-300 opacity-50 cursor-not-allowed'
                      : 'bg-white border-[#d7ccc8] hover:border-[#8d6e63]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{cat.icon}</span>
                    <span className="text-[10px] font-bold text-red-600 font-mono">${cat.baseCost}M</span>
                  </div>
                  <span className="text-[11px] font-black text-[#3e2723] line-clamp-1 mt-1 font-['DotGothic16',sans-serif]">
                    {cat.name}
                  </span>
                  {isLocked && (
                    <span className="text-[9px] text-slate-500">※要Lv.{cat.minOfficeLevel}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. コンセプト選定 */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#5d4037] block font-['DotGothic16',sans-serif]">
            2️⃣ 開発コンセプト方針
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {AIRCRAFT_CONCEPTS.map((con) => {
              const isSelected = selectedConcept === con.id;
              return (
                <button
                  key={con.id}
                  onClick={() => {
                    retroSound.playClick();
                    setSelectedConcept(con.id);
                  }}
                  className={`p-2.5 rounded-2xl border-2 text-left transition ${
                    isSelected
                      ? 'bg-[#c8e6c9] border-[#2e7d32] shadow-md font-bold'
                      : 'bg-white border-[#d7ccc8] hover:border-[#8d6e63]'
                  }`}
                >
                  <span className="text-xs font-black text-[#1b5e20] block font-['DotGothic16',sans-serif]">
                    {con.name}
                  </span>
                  <span className="text-[9px] text-[#4caf50] block mt-0.5 line-clamp-1">
                    {con.bonus}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. 開発リーダー指名 */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#5d4037] block font-['DotGothic16',sans-serif]">
            3️⃣ プロジェクト主任（リーダー）
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {staff.map((s) => {
              const isSelected = selectedLeaderId === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    retroSound.playClick();
                    setSelectedLeaderId(s.id);
                  }}
                  className={`p-2 rounded-xl border-2 text-left flex items-center gap-2 transition ${
                    isSelected
                      ? 'bg-[#bbdefb] border-[#1565c0] shadow-md font-bold'
                      : 'bg-white border-[#d7ccc8] hover:border-[#8d6e63]'
                  }`}
                >
                  <span className="text-lg">🧑‍💻</span>
                  <div>
                    <span className="text-xs font-bold text-[#0d47a1] block">{s.name.split(' ')[0]}</span>
                    <span className="text-[9px] text-slate-500">設計:{s.design} 技:{s.tech}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 開発開始ボタン */}
        <div className="pt-2 border-t-2 border-[#d7ccc8] flex items-center justify-between">
          <div className="text-xs text-[#5d4037] font-bold">
            所要予算: <span className="text-base text-red-600 font-mono font-black">${catData.baseCost}M</span>
            （手元資金: ${funds.toFixed(1)}M）
          </div>

          <button
            onClick={handleStart}
            className="px-8 py-3 bg-[#e65100] hover:bg-[#ef6c00] text-white font-black text-sm rounded-2xl shadow-lg border-2 border-[#bf360c] transform hover:scale-105 active:scale-95 transition flex items-center gap-2 font-['DotGothic16',sans-serif]"
          >
            <span>🚀</span>
            <span>開発スタート！</span>
          </button>
        </div>
      </div>
    </div>
  );
};
