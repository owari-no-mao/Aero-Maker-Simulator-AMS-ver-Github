import React, { useState } from 'react';
import { AircraftProject, AirlineClient } from '../../types/game';
import { retroSound } from '../../utils/audio';

interface SalesAndAirlinesModalProps {
  completedAircraft: AircraftProject[];
  airlines: AirlineClient[];
  totalPlanesSold: number;
  totalRevenueEarned: number;
  funds: number;
  onPromoteAirline?: (airlineId: string) => void;
  onOpenFinance?: () => void;
  onClose: () => void;
}

export const SalesAndAirlinesModal: React.FC<SalesAndAirlinesModalProps> = ({
  completedAircraft,
  airlines,
  totalPlanesSold,
  totalRevenueEarned,
  funds,
  onPromoteAirline,
  onOpenFinance,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'aircraft' | 'airlines'>('aircraft');

  // 全エアラインの累計発注総数（機体累計販売数と完全一致）
  const totalAirlineOrders = airlines.reduce((sum, a) => sum + a.totalOrders, 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#fcf8e3] border-4 border-[#8a6d3b] rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif] my-auto">
        {/* Header & Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b-2 border-[#faebcc] gap-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl">✈️ 🤝</span>
            <div>
              <h2 className="text-lg font-black text-[#8a6d3b] font-['DotGothic16',sans-serif]">
                【営業＆販売・エアライン提携】
              </h2>
              <p className="text-xs text-[#8a6d3b]/80">
                累計納入数: <strong className="font-mono text-emerald-700 text-sm">{totalPlanesSold} 機</strong> (エアライン発注計: <strong className="font-mono text-emerald-700">{totalAirlineOrders} 機</strong>) / 累計売上: <strong className="font-mono text-emerald-700">${totalRevenueEarned.toFixed(1)}M</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {onOpenFinance && (
              <button
                onClick={() => {
                  retroSound.playClick();
                  onOpenFinance();
                }}
                className="px-2.5 py-1 text-xs font-bold rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white transition font-['DotGothic16',sans-serif] flex items-center gap-1 shadow-sm"
              >
                <span>📊</span>
                <span>月次収支</span>
              </button>
            )}

            <div className="flex bg-[#faebcc] p-1 rounded-xl">
              <button
                onClick={() => {
                  retroSound.playClick();
                  setActiveTab('aircraft');
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition font-['DotGothic16',sans-serif] ${
                  activeTab === 'aircraft' ? 'bg-[#8a6d3b] text-white shadow' : 'text-[#8a6d3b]'
                }`}
              >
                開発機種 ({completedAircraft.length})
              </button>
              <button
                onClick={() => {
                  retroSound.playClick();
                  setActiveTab('airlines');
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition font-['DotGothic16',sans-serif] ${
                  activeTab === 'airlines' ? 'bg-[#8a6d3b] text-white shadow' : 'text-[#8a6d3b]'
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
              className="w-8 h-8 rounded-full bg-[#faebcc] hover:bg-[#ebccd1] font-bold text-[#8a6d3b] flex items-center justify-center border border-[#d6e9c6] cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab 1: 開発済み機体一覧 */}
        {activeTab === 'aircraft' && (
          <div className="space-y-2.5 max-h-[350px] overflow-y-auto p-1">
            {completedAircraft.length === 0 ? (
              <div className="p-8 text-center text-[#8a6d3b]/70 font-bold bg-white/60 rounded-2xl border-2 border-dashed border-[#faebcc]">
                <div className="text-3xl mb-2">✈️ 📋</div>
                まだ完成した飛行機はありません。まずは開発プロジェクトを開始して第1号機をロールアウトさせましょう！
              </div>
            ) : (
              completedAircraft.map((plane) => {
                // この機体を発注してくれたエアライン一覧
                const buyerAirlines = airlines.filter(
                  (a) => (a.ordersByModel?.[plane.id] || 0) > 0
                );

                const score = plane.reviews?.totalScore || 24;
                const baseLifespan = plane.marketLifespanMonths || (
                  score >= 35 ? 54 : score >= 30 ? 42 : score >= 24 ? 30 : 22
                );
                const activeMonths = plane.activeMonths || 0;
                const remainingLifespan = Math.max(0, baseLifespan - activeMonths);
                const pop = plane.currentPopularity !== undefined
                  ? plane.currentPopularity
                  : Math.max(5, Math.min(100, Math.round((remainingLifespan / baseLifespan) * 100)));

                // トレンド判定
                let trendBadge = { label: '🔥 ブーム中！', color: 'bg-red-500 text-white', tip: 'エアラインから大口発注が殺到しています！' };
                if (pop < 20) {
                  trendBadge = { label: '📉 需要低下・旧型化', color: 'bg-slate-600 text-amber-200', tip: '市場の関心が低下しています。後継機の開発を推奨！' };
                } else if (pop < 50) {
                  trendBadge = { label: '📊 定番需要', color: 'bg-amber-600 text-white', tip: '安定して一定数の受注があります。' };
                } else if (pop < 80) {
                  trendBadge = { label: '📈 好調販売中', color: 'bg-emerald-600 text-white', tip: '好調なペースで世界中に納入されています。' };
                }

                return (
                  <div
                    key={plane.id}
                    className="bg-white p-3.5 rounded-2xl border-2 border-[#faebcc] shadow-sm space-y-2.5"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="text-sm font-black text-slate-800 font-['DotGothic16',sans-serif]">
                            ✈️ {plane.name}
                          </h4>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono font-bold">
                            {plane.category.toUpperCase()}
                          </span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-black font-['DotGothic16',sans-serif] ${trendBadge.color}`}>
                            {trendBadge.label}
                          </span>
                          {plane.reviews?.hallOfFame && (
                            <span className="text-[9px] bg-yellow-400 text-yellow-900 px-1.5 py-0.2 rounded font-black font-['DotGothic16',sans-serif]">
                              👑 殿堂入り名機
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          定価: ${plane.unitPrice}M (1機粗利: +${(plane.unitPrice - plane.unitCost).toFixed(1)}M) | レビュー: {plane.reviews?.totalScore}/40点
                        </div>
                      </div>

                      <div className="text-right whitespace-nowrap ml-2">
                        <span className="text-[10px] text-slate-400 block font-['DotGothic16',sans-serif]">
                          累計出荷実績
                        </span>
                        <strong className="text-base text-emerald-700 font-mono font-black">
                          {plane.salesVolume} 機
                        </strong>
                        <span className="text-[10px] text-slate-500 block font-mono">
                          累計粗利: ${plane.revenue.toFixed(1)}M
                        </span>
                      </div>
                    </div>

                    {/* 市場寿命・人気度ゲージ */}
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <div className="flex items-center gap-1">
                          <span className="text-slate-600 font-bold font-['DotGothic16',sans-serif]">
                            ⏳ 市場需要・販売寿命:
                          </span>
                          <strong className="text-slate-800">
                            発売 {activeMonths}ヶ月目
                          </strong>
                          <span className="text-slate-500">
                            / 推定あと <strong className="text-amber-700">{remainingLifespan}ヶ月</strong> 好調
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] font-bold text-slate-700">
                            需要度: <strong className="text-emerald-700">{pop}%</strong>
                          </span>
                        </div>
                      </div>

                      {/* 進行バー */}
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            pop > 60
                              ? 'bg-emerald-500'
                              : pop > 30
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${pop}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span>💡 {trendBadge.tip}</span>
                        {pop < 40 && (
                          <span className="text-red-600 font-bold font-['DotGothic16',sans-serif]">
                            ⚠️ 次世代機の企画を検討しよう
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 発注エアライン内訳 */}
                    <div className="bg-[#fcf8e3]/60 p-2 rounded-xl border border-[#faebcc] text-[11px] flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#8a6d3b] font-['DotGothic16',sans-serif]">
                        🤝 主な納入先:
                      </span>
                      {buyerAirlines.length === 0 ? (
                        <span className="text-slate-400 italic">提携エアラインからの発注を受付中…</span>
                      ) : (
                        buyerAirlines.map((air) => (
                          <span
                            key={air.id}
                            className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-amber-200 text-slate-700 font-mono"
                          >
                            <span>{air.logo}</span>
                            <span className="font-bold">{air.name.split(' ')[0]}</span>
                            <strong className="text-emerald-700 font-bold">
                              {air.ordersByModel?.[plane.id]}機
                            </strong>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: 提携エアライン一覧 */}
        {activeTab === 'airlines' && (
          <div className="space-y-3 max-h-[350px] overflow-y-auto p-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {airlines.map((air) => {
                // 機種別の発注内訳
                const orderEntries = Object.entries(air.ordersByModel || {}).filter(([_, count]) => Number(count) > 0) as [string, number][];

                return (
                  <div
                    key={air.id}
                    className="bg-white p-3.5 rounded-2xl border-2 border-[#faebcc] shadow-sm flex flex-col justify-between space-y-2.5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{air.logo}</span>
                          <div>
                            <h4 className="text-xs font-black text-slate-800 font-['DotGothic16',sans-serif]">
                              {air.name}
                            </h4>
                            <span className="text-[10px] text-slate-500">{air.country}</span>
                          </div>
                        </div>
                        <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                          {air.type}
                        </span>
                      </div>

                      {/* ステータス */}
                      <div className="bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs font-mono space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-500">好みの機種:</span>
                          <span className="font-bold text-slate-700">{air.preferredCategory.toUpperCase()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">信頼度:</span>
                          <span className="text-amber-600 font-black">{air.loyalty} / 100</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">累計発注数:</span>
                          <strong className="text-emerald-700 font-black text-sm">{air.totalOrders} 機</strong>
                        </div>
                      </div>

                      {/* 発注内訳 */}
                      {orderEntries.length > 0 && (
                        <div className="text-[10px] text-slate-600 bg-amber-50/50 p-1.5 rounded-lg border border-amber-100">
                          <span className="font-bold text-[#8a6d3b] block mb-0.5 font-['DotGothic16',sans-serif]">
                            納入済み機種:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {orderEntries.map(([modelId, cnt]) => {
                              const model = completedAircraft.find((m) => m.id === modelId);
                              return (
                                <span key={modelId} className="bg-white px-1.5 py-0.5 rounded border border-amber-200 font-mono">
                                  {model ? model.name : '旧型機'}: <strong>{cnt}機</strong>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 営業プロモーションボタン */}
                    {onPromoteAirline && (
                      <button
                        onClick={() => {
                          if (funds < 1.0) {
                            retroSound.playBug();
                            return;
                          }
                          retroSound.playCoin();
                          onPromoteAirline(air.id);
                        }}
                        className={`w-full py-1.5 px-2 text-xs font-bold rounded-xl border transition flex items-center justify-center gap-1 font-['DotGothic16',sans-serif] ${
                          funds >= 1.0
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-amber-600 shadow-sm cursor-pointer'
                            : 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed'
                        }`}
                      >
                        <span>💼</span>
                        <span>営業キャンペーン派遣 ($1.0M で信頼度+15)</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
