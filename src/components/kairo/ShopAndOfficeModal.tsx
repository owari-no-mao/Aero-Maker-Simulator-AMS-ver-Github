import React from 'react';
import { FacilityItem } from '../../types/game';
import { retroSound } from '../../utils/audio';

interface ShopAndOfficeModalProps {
  facilities: FacilityItem[];
  officeLevel: 1 | 2 | 3 | 4;
  funds: number;
  onBuyFacility: (facId: string) => void;
  onUpgradeOffice: () => void;
  onClose: () => void;
}

export const ShopAndOfficeModal: React.FC<ShopAndOfficeModalProps> = ({
  facilities,
  officeLevel,
  funds,
  onBuyFacility,
  onUpgradeOffice,
  onClose,
}) => {
  const officeUpgrades = [
    { level: 2, name: 'プレハブ航空研究所', desks: 5, cost: 30.0, desc: '机が5席に増加！中型機やリージョナルジェットが開発可能に。' },
    { level: 3, name: '最新ハイテク開発センター', desks: 6, cost: 80.0, desc: '机が6席に増加！ジャンボジェットや超音速機を開発可能！' },
    { level: 4, name: '超高層メガエアロタワー', desks: 8, cost: 180.0, desc: '机が8席（最大）に！総2階建て巨人機や宇宙旅客機を解禁！' },
  ];

  const nextUpgrade = officeUpgrades.find((u) => u.level === officeLevel + 1);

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
    if (funds < nextUpgrade.cost) {
      alert(`オフィス増築費用 ($${nextUpgrade.cost}M) が不足しています！`);
      return;
    }
    retroSound.playLevelUp();
    onUpgradeOffice();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#f0f4f8] border-4 border-[#1e293b] rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 font-['M_PLUS_Rounded_1c',sans-serif]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-slate-300">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🏬 🏢</span>
            <div>
              <h2 className="text-lg font-black text-slate-800 font-['DotGothic16',sans-serif]">
                【施設ショップ＆オフィス増築】
              </h2>
              <p className="text-xs text-slate-500">
                家具や研究設備を設置して社員をパワーアップ！オフィスを大きくしよう！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              retroSound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 font-bold text-slate-800 flex items-center justify-center border border-slate-400"
          >
            ✕
          </button>
        </div>

        {/* 1. オフィス増築バナー */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 rounded-2xl shadow-md flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-bold uppercase font-['DotGothic16',sans-serif]">
              現在のオフィス: Lv.{officeLevel}
            </span>
            {nextUpgrade ? (
              <>
                <h3 className="text-sm font-black font-['DotGothic16',sans-serif]">
                  🏢 {nextUpgrade.name} への移転増築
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
              className="px-5 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-black text-xs rounded-xl shadow-lg border-2 border-yellow-500 transform hover:scale-105 transition font-['DotGothic16',sans-serif]"
            >
              増築する (${nextUpgrade.cost}M)
            </button>
          )}
        </div>

        {/* 2. 家具・施設アイテム一覧 */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-700 font-['DotGothic16',sans-serif]">
            🛋️ オフィス設置アイテム
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[260px] overflow-y-auto p-1">
            {facilities.map((fac) => (
              <div
                key={fac.id}
                className="bg-white p-3 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col justify-between space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{fac.icon}</span>
                    <div>
                      <h4 className="text-xs font-black text-slate-800">{fac.name}</h4>
                      <span className="text-[10px] text-emerald-600 font-bold">
                        設置数: {fac.count}個
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-red-600">
                    ${fac.cost}M
                  </span>
                </div>

                <p className="text-[11px] text-slate-500">{fac.description}</p>

                <button
                  onClick={() => handleBuy(fac)}
                  className="w-full py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-black rounded-xl shadow-xs transition font-['DotGothic16',sans-serif]"
                >
                  購入・設置 (${fac.cost}M)
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
