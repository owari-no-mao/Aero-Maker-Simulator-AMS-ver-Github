import React, { useState } from 'react';
import { AircraftProject, AirlineClient } from '../../types/game';
import { retroSound } from '../../utils/audio';

interface SalesAndAirlinesModalProps {
  completedAircraft: AircraftProject[];
  airlines: AirlineClient[];
  totalPlanesSold: number;
  totalRevenueEarned: number;
  onClose: () => void;
}

export const SalesAndAirlinesModal: React.FC<SalesAndAirlinesModalProps> = ({
  completedAircraft,
  airlines,
  totalPlanesSold,
  totalRevenueEarned,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'aircraft' | 'airlines'>('aircraft');

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#fcf8e3] border-4 border-[#8a6d3b] rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif]">
        {/* Header & Tabs */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#faebcc]">
          <div className="flex items-center gap-2">
            <span className="text-3xl">✈️ 💰</span>
            <div>
              <h2 className="text-lg font-black text-[#8a6d3b] font-['DotGothic16',sans-serif]">
                【営業＆販売・エアライン提携】
              </h2>
              <p className="text-xs text-[#8a6d3b]/80">
                累計出荷: <strong className="font-mono text-base">{totalPlanesSold}</strong> 機 / 累計売上: <strong className="font-mono text-base">${totalRevenueEarned.toFixed(1)}M</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-[#faebcc] p-1 rounded-xl">
              <button
                onClick={() => {
                  retroSound.playClick();
                  setActiveTab('aircraft');
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition font-['DotGothic16',sans-serif] ${
                  activeTab === 'aircraft' ? 'bg-[#8a6d3b] text-white' : 'text-[#8a6d3b]'
                }`}
              >
                開発機種一覧 ({completedAircraft.length})
              </button>
              <button
                onClick={() => {
                  retroSound.playClick();
                  setActiveTab('airlines');
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition font-['DotGothic16',sans-serif] ${
                  activeTab === 'airlines' ? 'bg-[#8a6d3b] text-white' : 'text-[#8a6d3b]'
                }`}
              >
                提携エアライン ({airlines.length})
              </button>
            </div>
            <button
              onClick={() => {
                retroSound.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-[#faebcc] hover:bg-[#ebccd1] font-bold text-[#8a6d3b] flex items-center justify-center border border-[#d6e9c6]"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab 1: 開発済み機体一覧 */}
        {activeTab === 'aircraft' && (
          <div className="space-y-2 max-h-[340px] overflow-y-auto p-1">
            {completedAircraft.length === 0 ? (
              <div className="p-8 text-center text-[#8a6d3b]/70 font-bold">
                まだ完成した飛行機はありません。まずは1機目を開発しましょう！
              </div>
            ) : (
              completedAircraft.map((plane) => (
                <div
                  key={plane.id}
                  className="bg-white p-3.5 rounded-2xl border-2 border-[#faebcc] shadow-sm flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-black text-slate-800">{plane.name}</h4>
                      {plane.reviews?.hallOfFame && (
                        <span className="text-[9px] bg-yellow-400 text-yellow-900 px-1.5 py-0.2 rounded font-black font-['DotGothic16',sans-serif]">
                          👑殿堂入り
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 font-mono">
                      定価: ${plane.unitPrice}M | レビュースコア: {plane.reviews?.totalScore}/40点
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-500 block">累計納入数</span>
                    <strong className="text-base text-emerald-600 font-mono font-black">
                      {plane.salesVolume} 機
                    </strong>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      売上: ${plane.revenue.toFixed(1)}M
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: 提携エアライン一覧 */}
        {activeTab === 'airlines' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto p-1">
            {airlines.map((air) => (
              <div
                key={air.id}
                className="bg-white p-3 rounded-2xl border-2 border-[#faebcc] shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{air.logo}</span>
                    <div>
                      <h4 className="text-xs font-black text-slate-800">{air.name}</h4>
                      <span className="text-[10px] text-slate-500">{air.country}</span>
                    </div>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                    {air.type}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-mono bg-slate-50 p-2 rounded-xl border border-slate-200">
                  <div>信頼度: <strong className="text-amber-600 font-bold">{air.loyalty}/100</strong></div>
                  <div>累計発注: <strong className="text-emerald-600 font-bold">{air.totalOrders}機</strong></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
