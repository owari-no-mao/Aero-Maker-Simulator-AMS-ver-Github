import React from 'react';
import { FacilityItem } from '../../types/game';
import { retroSound } from '../../utils/audio';

interface ShopAndOfficeModalProps {
  facilities: FacilityItem[];
  officeLevel: 1 | 2 | 3 | 4;
  funds: number;
  completedAircraftCount: number;
  fans: number;
  trophiesCount: number;
  hallOfFameCount: number;
  onBuyFacility: (facId: string) => void;
  onUpgradeOffice: () => void;
  onClose: () => void;
}

export const ShopAndOfficeModal: React.FC<ShopAndOfficeModalProps> = ({
  facilities,
  officeLevel,
  funds,
  completedAircraftCount,
  fans,
  trophiesCount,
  hallOfFameCount,
  onBuyFacility,
  onUpgradeOffice,
  onClose,
}) => {
  const officeUpgrades = [
    {
      level: 2,
      name: 'プレハブ航空研究所',
      desks: 5,
      cost: 25.0,
      minPlanes: 2,
      minFans: 300,
      minTrophies: 0,
      minHallOfFame: 0,
      desc: '机が5席に増加！中型機やリージョナルジェットが開発可能に。',
    },
    {
      level: 3,
      name: '最新ハイテク開発センター',
      desks: 6,
      cost: 70.0,
      minPlanes: 4,
      minFans: 1200,
      minTrophies: 1,
      minHallOfFame: 0,
      desc: '机が6席に増加！大型ジャンボジェットや超音速機を開発可能！',
    },
    {
      level: 4,
      name: '超高層メガエアロタワー',
      desks: 8,
      cost: 160.0,
      minPlanes: 7,
      minFans: 3000,
      minTrophies: 1,
      minHallOfFame: 2,
      desc: '机が8席（最大）に！総2階建て巨人機や宇宙旅客機を解禁！',
    },
  ];

  const nextUpgrade = officeUpgrades.find((u) => u.level === officeLevel + 1);

  // 増築条件チェック
  const meetsFunds = nextUpgrade ? funds >= nextUpgrade.cost : false;
  const meetsPlanes = nextUpgrade ? completedAircraftCount >= nextUpgrade.minPlanes : true;
  const meetsFans = nextUpgrade ? fans >= nextUpgrade.minFans : true;
  const meetsTrophies = nextUpgrade ? trophiesCount >= nextUpgrade.minTrophies : true;
  const meetsHallOfFame = nextUpgrade ? hallOfFameCount >= nextUpgrade.minHallOfFame : true;

  const canUpgrade =
    nextUpgrade &&
    meetsFunds &&
    meetsPlanes &&
    meetsFans &&
    meetsTrophies &&
    meetsHallOfFame;

  const handleBuy = (fac: FacilityItem) => {
    if (funds < fac.cost) {
      alert(`資金 ($${fac.cost}M) が不足しています！`);
      return;
    }
    retroSound.playCoin();
    onBuyFacility(fac.id);
  };

  const handleUpgrade = () => {
    if (!nextUpgrade) return;
    if (!canUpgrade) {
      alert('増築条件（資金・完成機体数・ファン数・受賞実績）を満たしていません！');
      return;
    }
    retroSound.playLevelUp();
    onUpgradeOffice();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#f0f4f8] border-4 border-[#1e293b] rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif] max-h-[92vh] flex flex-col my-auto overflow-hidden">
        {/* Header - 固定 */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-slate-300 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl">🏬 🏢</span>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 font-['DotGothic16',sans-serif]">
                【施設ショップ＆オフィス増築】
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500">
                家具や研究設備を設置して社員をパワーアップ！オフィスを大きくしよう！
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {/* 手元資金ステータス */}
            <div className="bg-emerald-100 border-2 border-emerald-400 px-2.5 py-1 rounded-xl text-right">
              <span className="text-[10px] text-emerald-800 font-bold block font-['DotGothic16',sans-serif]">
                手元資金
              </span>
              <strong className="text-xs sm:text-sm font-mono font-black text-emerald-900">
                ${funds.toFixed(1)}M
              </strong>
            </div>

            <button
              onClick={() => {
                retroSound.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 font-bold text-slate-800 flex items-center justify-center border border-slate-400 cursor-pointer shrink-0"
            >
              ✕
            </button>
          </div>
        </div>

        {/* スクロール可能メインエリア */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* 1. オフィス増築バナー */}
          <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-4 rounded-2xl shadow-md space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-bold uppercase font-['DotGothic16',sans-serif]">
                  現在のオフィス: Lv.{officeLevel}
                </span>
                {nextUpgrade ? (
                  <>
                    <h3 className="text-sm sm:text-base font-black font-['DotGothic16',sans-serif]">
                      🏢 {nextUpgrade.name} への移転増築 (机 {nextUpgrade.desks}席)
                    </h3>
                    <p className="text-xs text-blue-100">{nextUpgrade.desc}</p>
                  </>
                ) : (
                  <h3 className="text-sm font-black font-['DotGothic16',sans-serif]">
                    🌟 最高峰のメガエアロタワーに到達しました！
                  </h3>
                )}
              </div>

              {nextUpgrade && (
                <button
                  onClick={handleUpgrade}
                  disabled={!canUpgrade}
                  className={`px-4 py-2 font-black text-xs rounded-xl shadow-lg border-2 transform transition font-['DotGothic16',sans-serif] shrink-0 ${
                    canUpgrade
                      ? 'bg-yellow-400 hover:bg-yellow-300 text-slate-900 border-yellow-500 cursor-pointer hover:scale-105'
                      : 'bg-slate-700 text-slate-400 border-slate-600 cursor-not-allowed opacity-75'
                  }`}
                >
                  {canUpgrade ? `増築する ($${nextUpgrade.cost}M)` : `増築条件未達成`}
                </button>
              )}
            </div>

            {/* 増築条件リスト */}
            {nextUpgrade && (
              <div className="bg-black/25 p-2.5 rounded-xl border border-white/15 text-[11px] space-y-1.5 font-['DotGothic16',sans-serif]">
                <div className="font-bold text-amber-300">📋 次期オフィス増築の認可条件:</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className={`p-1.5 rounded border ${meetsFunds ? 'bg-emerald-950/60 border-emerald-400 text-emerald-300' : 'bg-red-950/60 border-red-400 text-red-300'}`}>
                    <span>資金 ${nextUpgrade.cost}M</span>
                    <strong className="block font-mono text-[10px]">{meetsFunds ? '✓ 達成' : `不足 ($${funds.toFixed(1)}M)`}</strong>
                  </div>
                  <div className={`p-1.5 rounded border ${meetsPlanes ? 'bg-emerald-950/60 border-emerald-400 text-emerald-300' : 'bg-red-950/60 border-red-400 text-red-300'}`}>
                    <span>開発数 {nextUpgrade.minPlanes}機以上</span>
                    <strong className="block font-mono text-[10px]">{meetsPlanes ? '✓ 達成' : `現在: ${completedAircraftCount}機`}</strong>
                  </div>
                  <div className={`p-1.5 rounded border ${meetsFans ? 'bg-emerald-950/60 border-emerald-400 text-emerald-300' : 'bg-red-950/60 border-red-400 text-red-300'}`}>
                    <span>ファン {nextUpgrade.minFans}人以上</span>
                    <strong className="block font-mono text-[10px]">{meetsFans ? '✓ 達成' : `現在: ${fans}人`}</strong>
                  </div>
                  {nextUpgrade.minTrophies > 0 ? (
                    <div className={`p-1.5 rounded border ${meetsTrophies ? 'bg-emerald-950/60 border-emerald-400 text-emerald-300' : 'bg-red-950/60 border-red-400 text-red-300'}`}>
                      <span>GP入賞 {nextUpgrade.minTrophies}回以上</span>
                      <strong className="block font-mono text-[10px]">{meetsTrophies ? '✓ 達成' : `現在: ${trophiesCount}回`}</strong>
                    </div>
                  ) : nextUpgrade.minHallOfFame > 0 ? (
                    <div className={`p-1.5 rounded border ${meetsHallOfFame ? 'bg-emerald-950/60 border-emerald-400 text-emerald-300' : 'bg-red-950/60 border-red-400 text-red-300'}`}>
                      <span>殿堂入り {nextUpgrade.minHallOfFame}機以上</span>
                      <strong className="block font-mono text-[10px]">{meetsHallOfFame ? '✓ 達成' : `現在: ${hallOfFameCount}機`}</strong>
                    </div>
                  ) : (
                    <div className="p-1.5 rounded border bg-emerald-950/60 border-emerald-400 text-emerald-300">
                      <span>知名度</span>
                      <strong className="block font-mono text-[10px]">✓ 良好</strong>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 2. 家具・施設アイテム一覧 */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-700 font-['DotGothic16',sans-serif]">
              🛋️ オフィス設置アイテム（メイン画面に配置・効果発動）
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {facilities.map((fac) => {
                const remaining = funds - fac.cost;
                const canAfford = remaining >= 0;

                return (
                  <div
                    key={fac.id}
                    className="bg-white p-3 rounded-2xl border-2 border-slate-300 shadow-xs flex flex-col justify-between space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{fac.icon}</span>
                        <div>
                          <h4 className="text-xs font-black text-slate-800">{fac.name}</h4>
                          <span className="text-[10px] text-emerald-600 font-bold font-mono">
                            設置数: {fac.count}個 (維持費: -${fac.maintenanceCost}M/月)
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-red-600">
                        ${fac.cost}M
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 leading-snug">{fac.description}</p>

                    <div className="space-y-1 pt-1 border-t border-slate-100">
                      <div className="flex items-center justify-between text-[10px] font-mono px-1">
                        <span className="text-slate-500">購入後残金:</span>
                        <strong className={canAfford ? 'text-emerald-700 font-bold' : 'text-red-600 font-black'}>
                          {canAfford ? `$${remaining.toFixed(1)}M` : `不足 (-$${Math.abs(remaining).toFixed(1)}M)`}
                        </strong>
                      </div>

                      <button
                        onClick={() => handleBuy(fac)}
                        disabled={!canAfford}
                        className={`w-full py-1.5 text-xs font-black rounded-xl shadow-xs transition font-['DotGothic16',sans-serif] ${
                          canAfford
                            ? 'bg-blue-500 hover:bg-blue-600 text-white cursor-pointer'
                            : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? `購入・追加設置 ($${fac.cost}M)` : `資金不足`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
