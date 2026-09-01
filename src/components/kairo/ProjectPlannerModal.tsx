import React, { useState } from 'react';
import { StaffMember, AircraftCategory, AircraftConcept } from '../../types/game';
import { AIRCRAFT_CATEGORIES, AIRCRAFT_CONCEPTS, JOB_INFO } from '../../data/gameData';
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
  onUnlockCategory?: (categoryId: AircraftCategory, rpCost: number) => void;
  onGrantSubsidy?: () => void;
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
  researchPoints,
  officeLevel,
  onStartDevelopment,
  onUnlockCategory,
  onGrantSubsidy,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<AircraftCategory>('propeller');
  const [selectedConcept, setSelectedConcept] = useState<AircraftConcept>('eco_fuel');
  const [selectedLeaderId, setSelectedLeaderId] = useState<string>(staff[0]?.id || '');
  const [planeName, setPlaneName] = useState<string>(DEFAULT_NAMES[0]);
  const [unlockedCategories, setUnlockedCategories] = useState<AircraftCategory[]>([
    'propeller',
    'commuter',
    'regional_jet',
    'seaplane',
    'luxury_biz',
  ]);

  const catData = AIRCRAFT_CATEGORIES.find((c) => c.id === selectedCategory) || AIRCRAFT_CATEGORIES[0];
  const conData = AIRCRAFT_CONCEPTS.find((c) => c.id === selectedConcept) || AIRCRAFT_CONCEPTS[0];
  const leaderData = staff.find((s) => s.id === selectedLeaderId) || staff[0];

  const isCategoryUnlocked = (catId: AircraftCategory, minLvl: number) => {
    return officeLevel >= minLvl || unlockedCategories.includes(catId);
  };

  const handleRandomName = () => {
    retroSound.playClick();
    const random = DEFAULT_NAMES[Math.floor(Math.random() * DEFAULT_NAMES.length)];
    const num = Math.floor(Math.random() * 900) + 100;
    setPlaneName(`${random.split(' ')[0]} ${num}`);
  };

  const handleSelectCategory = (cat: (typeof AIRCRAFT_CATEGORIES)[0]) => {
    const isUnlocked = isCategoryUnlocked(cat.id, cat.minOfficeLevel);
    if (!isUnlocked) {
      // アンロックの確認
      if (researchPoints >= cat.unlockRp) {
        retroSound.playIdea();
        if (confirm(`【${cat.name}】を研究ポイント ${cat.unlockRp}P で早期アンロックして開発しますか？`)) {
          setUnlockedCategories((prev) => [...prev, cat.id]);
          setSelectedCategory(cat.id);
          if (onUnlockCategory) onUnlockCategory(cat.id, cat.unlockRp);
        }
      } else {
        alert(
          `【${cat.name}】は通常オフィスLv.${cat.minOfficeLevel}で解放されます。\n※研究ポイントが ${cat.unlockRp}P あれは早期アンロック可能です。（現在: ${researchPoints}P）`
        );
      }
      return;
    }

    retroSound.playClick();
    setSelectedCategory(cat.id);
  };

  const handleStart = () => {
    if (funds < catData.baseCost) {
      retroSound.playBug();
      alert(`開発資金が不足しています！ ($${catData.baseCost}M 必要です。手元: $${funds.toFixed(1)}M)`);
      return;
    }

    retroSound.playIdea();
    onStartDevelopment(planeName, selectedCategory, selectedConcept, selectedLeaderId, catData.baseCost);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#fdf6e2] border-4 border-[#3e2723] rounded-3xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif] my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#d7ccc8]">
          <div className="flex items-center gap-2">
            <span className="text-3xl">📋 ✈️</span>
            <div>
              <h2 className="text-lg font-black text-[#3e2723] font-['DotGothic16',sans-serif]">
                【企画会議】新規航空機 開発プロジェクト
              </h2>
              <p className="text-xs text-[#795548]">
                飛行機タイプとコンセプトを選び、世界の大空へ送り出しましょう！
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* 資金 & 研究P ステータス */}
            <div className="hidden sm:flex items-center gap-2 bg-[#efebe9] border-2 border-[#bcaaa4] px-3 py-1 rounded-xl text-xs font-mono">
              <div>
                <span className="text-[10px] text-[#795548] font-bold block">手元資金</span>
                <strong className="text-emerald-800 font-black">${funds.toFixed(1)}M</strong>
              </div>
              <div className="border-l border-[#bcaaa4] pl-2">
                <span className="text-[10px] text-[#795548] font-bold block">研究P</span>
                <strong className="text-cyan-800 font-black">💡{researchPoints}P</strong>
              </div>
            </div>

            <button
              onClick={() => {
                retroSound.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-[#d7ccc8] hover:bg-[#bcaaa4] font-bold text-[#3e2723] flex items-center justify-center border border-[#8d6e63] cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 1. 機体名入力 */}
        <div className="bg-white p-3 rounded-2xl border-2 border-[#8d6e63] shadow-inner space-y-1">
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
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#5d4037] font-['DotGothic16',sans-serif]">
              1️⃣ 航空機タイプを選定（クリックして選択）
            </label>
            <span className="text-[11px] font-bold text-[#e65100]">
              現在選択: <strong>{catData.name}</strong> (${catData.baseCost}M)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-52 overflow-y-auto p-1 bg-amber-50/50 rounded-2xl border-2 border-[#d7ccc8]">
            {AIRCRAFT_CATEGORIES.map((cat) => {
              const isUnlocked = isCategoryUnlocked(cat.id, cat.minOfficeLevel);
              const isSelected = selectedCategory === cat.id;
              const remainingFundsAfter = funds - cat.baseCost;
              const remainingRpAfter = researchPoints - cat.unlockRp;

              return (
                <div
                  key={cat.id}
                  onClick={() => handleSelectCategory(cat)}
                  className={`p-2.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between relative ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#ffe082] to-[#ffca28] border-[#e65100] shadow-lg ring-2 ring-[#e65100] scale-[1.02]'
                      : isUnlocked
                      ? 'bg-white border-[#d7ccc8] hover:border-[#8d6e63] hover:shadow-md'
                      : 'bg-slate-100 border-slate-300 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="text-[11px] font-black text-red-600 font-mono">
                      ${cat.baseCost}M
                    </span>
                  </div>

                  <div className="mt-1">
                    <span className="text-xs font-black text-[#3e2723] block leading-tight font-['DotGothic16',sans-serif]">
                      {cat.name}
                    </span>
                    <span className="text-[9px] text-[#795548] line-clamp-1 mt-0.5">
                      定価:${cat.basePrice}M
                    </span>
                  </div>

                  {/* 選択時・未解放時の残高プレビュー */}
                  {isSelected && (
                    <div className="mt-1.5 bg-[#e65100] text-white text-[9px] font-black py-0.5 px-1 rounded-md text-center font-['DotGothic16',sans-serif] flex flex-col">
                      <span>✓ 選択中</span>
                      <span className="text-[8px] font-mono text-amber-100">
                        開発後: {remainingFundsAfter >= 0 ? `$${remainingFundsAfter.toFixed(1)}M` : `不足`}
                      </span>
                    </div>
                  )}

                  {!isSelected && isUnlocked && (
                    <div className="mt-1 text-[9px] font-mono text-slate-500 text-center">
                      残金: <span className={remainingFundsAfter >= 0 ? 'text-emerald-700 font-bold' : 'text-red-600 font-bold'}>
                        {remainingFundsAfter >= 0 ? `$${remainingFundsAfter.toFixed(1)}M` : `-$${Math.abs(remainingFundsAfter).toFixed(1)}M`}
                      </span>
                    </div>
                  )}

                  {!isUnlocked && (
                    <div className="mt-1.5 bg-slate-700 text-amber-300 text-[9px] font-black py-0.5 px-1 rounded-md text-center font-['DotGothic16',sans-serif]">
                      <div>🔒 {cat.unlockRp}Pで解放</div>
                      <div className="text-[8px] font-mono text-slate-300">
                        {remainingRpAfter >= 0 ? `解放後残: 💡${remainingRpAfter}P` : `💡${Math.abs(remainingRpAfter)}P不足`}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. コンセプト選定 */}
        <div className="space-y-1.5">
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
                      ? 'bg-[#c8e6c9] border-[#2e7d32] shadow-md ring-2 ring-[#2e7d32] font-bold'
                      : 'bg-white border-[#d7ccc8] hover:border-[#8d6e63]'
                  }`}
                >
                  <span className="text-xs font-black text-[#1b5e20] block font-['DotGothic16',sans-serif]">
                    {con.name}
                  </span>
                  <span className="text-[9px] text-[#2e7d32] block mt-0.5 line-clamp-1">
                    {con.bonus}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. 開発リーダー指名 */}
        <div className="space-y-1.5">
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
                      ? 'bg-[#bbdefb] border-[#1565c0] shadow-md ring-2 ring-[#1565c0] font-bold'
                      : 'bg-white border-[#d7ccc8] hover:border-[#8d6e63]'
                  }`}
                >
                  <span className="text-xl">{JOB_INFO[s.job]?.icon || '🧑‍💻'}</span>
                  <div className="overflow-hidden">
                    <span className="text-xs font-bold text-[#0d47a1] block truncate">
                      {s.name.split(' ')[0]}
                    </span>
                    <span className="text-[9px] text-[#5d4037] block font-bold truncate">
                      {JOB_INFO[s.job]?.title || s.job}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      設:{s.design} 技:{s.tech}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 開発開始 確定バー */}
        <div className="pt-3 border-t-2 border-[#d7ccc8] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#fff9c4] p-3 rounded-2xl border-2 border-amber-300">
          <div className="text-xs text-[#5d4037] space-y-0.5 text-center sm:text-left">
            <div>
              開発対象: <strong className="text-sm font-black text-[#1a237e]">{catData.name}</strong>（{conData.name}）
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span>所要予算: <strong className="text-sm text-red-600 font-mono font-black">${catData.baseCost}M</strong></span>
              <span className="text-slate-400">|</span>
              <span>開発後手元残金: <strong className={`text-sm font-mono font-black ${funds >= catData.baseCost ? 'text-emerald-700' : 'text-red-600'}`}>
                {funds >= catData.baseCost ? `$${(funds - catData.baseCost).toFixed(1)}M` : `不足 (-$${Math.abs(funds - catData.baseCost).toFixed(1)}M)`}
              </strong></span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {funds < catData.baseCost && onGrantSubsidy && (
              <button
                onClick={() => {
                  retroSound.playCoin();
                  onGrantSubsidy();
                }}
                className="px-3 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md border border-blue-800"
              >
                🏦 開発補助金受取 (+$20M)
              </button>
            )}

            <button
              onClick={handleStart}
              className="flex-1 sm:flex-initial px-8 py-3.5 bg-gradient-to-r from-[#e65100] to-[#f57c00] hover:from-[#f57c00] hover:to-[#ff9800] text-white font-black text-base rounded-2xl shadow-xl border-2 border-[#bf360c] transform hover:scale-105 active:scale-95 transition flex items-center justify-center gap-2 font-['DotGothic16',sans-serif]"
            >
              <span className="text-xl">🚀</span>
              <span>この飛行機で開発スタート！</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
