import React, { useState } from 'react';
import { AirlineCustomer, MarketRFP, OrderContract, AircraftDesign, GameState } from '../../types/game';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import {
  Briefcase,
  Plane,
  DollarSign,
  TrendingUp,
  Award,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Calendar,
  Send,
  Zap,
  ShieldAlert,
} from 'lucide-react';

interface SalesManagerProps {
  airlines: AirlineCustomer[];
  activeRFPs: MarketRFP[];
  contracts: OrderContract[];
  aircraftModels: AircraftDesign[];
  gameState: GameState;
  onAcceptRFP: (rfpId: string, modelId: string, unitPrice: number) => void;
  onDirectOrder: (airlineId: string, modelId: string, quantity: number, unitPrice: number) => void;
}

export const SalesManager: React.FC<SalesManagerProps> = ({
  airlines,
  activeRFPs,
  contracts,
  aircraftModels,
  gameState,
  onAcceptRFP,
  onDirectOrder,
}) => {
  const [activeTab, setActiveTab] = useState<'rfps' | 'contracts' | 'airlines'>('rfps');
  const [selectedRfpId, setSelectedRfpId] = useState<string | null>(activeRFPs[0]?.id || null);
  const [bidModelId, setBidModelId] = useState<string>(aircraftModels[0]?.id || '');
  const [bidDiscountPercent, setBidDiscountPercent] = useState<number>(5);

  const selectedRFP = activeRFPs.find((r) => r.id === selectedRfpId);
  const selectedModel = aircraftModels.find((m) => m.id === bidModelId);

  // Bid evaluation simulation
  const handleCalculateBid = () => {
    if (!selectedRFP || !selectedModel) return;

    if (!selectedModel.testFlightPassed) {
      alert('この機種はまだ型式証明(TC)を取得していません。飛行試験に合格してから入札してください。');
      return;
    }

    const discountedPrice = Math.round(selectedModel.listPrice * (1 - bidDiscountPercent / 100) * 10) / 10;
    
    // Check requirements
    let matchScore = 100;
    const seatDiff = Math.abs(selectedModel.passengerCapacity - selectedRFP.targetSeats);
    if (seatDiff > 40) matchScore -= 30;
    else if (seatDiff > 20) matchScore -= 15;

    if (selectedModel.maxRange < selectedRFP.minRangeKm) {
      matchScore -= 40;
    }
    if (selectedModel.takeoffRunwayReq > selectedRFP.maxRunwayReqM) {
      matchScore -= 35;
    }
    if (discountedPrice > selectedRFP.maxBudgetPerPlane) {
      matchScore -= 30;
    }
    if (selectedModel.fuelBurnPerPkm > selectedRFP.maxFuelBurnPerPkm) {
      matchScore -= 20;
    }

    // Win check
    if (matchScore >= 50) {
      soundFx.playContract();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
      onAcceptRFP(selectedRFP.id, selectedModel.id, discountedPrice);
    } else {
      soundFx.playClick();
      alert(`入札は不採用となりました (適合スコア: ${matchScore}/100)。座席数、航続距離、または価格設定を見直してください。`);
    }
  };

  return (
    <div id="sales-manager" className="space-y-6">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              営業・エアライン契約管理 (Airline Contracts & Sales)
            </h2>
            <p className="text-xs text-slate-400">
              世界各国の航空会社からの公募案件(RFP)への入札と、受注残バックログの納期管理を行います。
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700">
          <button
            id="tab-sales-rfps"
            onClick={() => {
              soundFx.playClick();
              setActiveTab('rfps');
            }}
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
              activeTab === 'rfps' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            公募案件 RFP ({activeRFPs.length})
          </button>
          <button
            id="tab-sales-contracts"
            onClick={() => {
              soundFx.playClick();
              setActiveTab('contracts');
            }}
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
              activeTab === 'contracts' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            受注契約・バックログ ({contracts.length})
          </button>
          <button
            id="tab-sales-airlines"
            onClick={() => {
              soundFx.playClick();
              setActiveTab('airlines');
            }}
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
              activeTab === 'airlines' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            顧客エアライン一覧 ({airlines.length})
          </button>
        </div>
      </div>

      {/* Tab 1: RFPs */}
      {activeTab === 'rfps' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* RFP List */}
          <div className="lg:col-span-6 space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              現在進行中の国際航空会社 公募案件 (RFP)
            </span>

            {activeRFPs.length === 0 ? (
              <div className="p-8 bg-slate-900 border border-slate-800 rounded-xl text-center text-slate-500">
                現在公募中の案件はありません。月が進むと新たな案件が公示されます。
              </div>
            ) : (
              activeRFPs.map((rfp) => (
                <div
                  key={rfp.id}
                  id={`card-rfp-${rfp.id}`}
                  onClick={() => {
                    soundFx.playClick();
                    setSelectedRfpId(rfp.id);
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedRfpId === rfp.id
                      ? 'bg-slate-900 border-emerald-500 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/40'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{rfp.airlineLogo}</span>
                      <strong className="text-xs text-white">{rfp.airlineName}</strong>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {rfp.quantity} 機発注
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-200 mb-1">{rfp.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mb-3">{rfp.description}</p>

                  <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-slate-300 bg-slate-950 p-2 rounded-lg border border-slate-800">
                    <div>希望定員: <strong className="text-white">{rfp.targetSeats}席</strong></div>
                    <div>要求航続: <strong className="text-white">{rfp.minRangeKm}km+</strong></div>
                    <div>予算上限: <strong className="text-emerald-300">${rfp.maxBudgetPerPlane}M</strong></div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* RFP Bid Proposal Composer */}
          {selectedRFP && (
            <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 p-5 rounded-xl space-y-5 shadow-xl">
              <div className="pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                  提案書作成 & 入札コンペ
                </span>
                <h3 className="text-sm font-bold text-white mt-1">{selectedRFP.title}</h3>
              </div>

              {/* Propose Aircraft Model */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 block">提案する自社開発機種:</label>
                <select
                  id="select-bid-model"
                  value={bidModelId}
                  onChange={(e) => setBidModelId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white text-xs font-medium focus:outline-none focus:border-emerald-500"
                >
                  {aircraftModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.passengerCapacity}席 / 航続 {m.maxRange}km / 定価 ${m.listPrice}M) - {m.testFlightPassed ? 'TC認証済' : '未認証'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Discount Slider */}
              {selectedModel && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">大口発注割引率:</span>
                    <strong className="text-emerald-400 font-mono">{bidDiscountPercent}% オフ</strong>
                  </div>
                  <input
                    id="slider-bid-discount"
                    type="range"
                    min={0}
                    max={25}
                    step={1}
                    value={bidDiscountPercent}
                    onChange={(e) => setBidDiscountPercent(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-xs font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <div>
                      <span className="text-slate-400 text-[10px] block">提案単価 (Unit Bid):</span>
                      <strong className="text-emerald-300 text-sm">
                        ${(selectedModel.listPrice * (1 - bidDiscountPercent / 100)).toFixed(1)}M
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">契約総額 (Total Deal):</span>
                      <strong className="text-white text-sm">
                        ${((selectedModel.listPrice * (1 - bidDiscountPercent / 100)) * selectedRFP.quantity).toFixed(1)}M
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">1機あたり利益:</span>
                      <strong className="text-sky-300 text-sm">
                        +${((selectedModel.listPrice * (1 - bidDiscountPercent / 100)) - selectedModel.unitCost).toFixed(1)}M
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Requirement Check Matrix */}
              {selectedModel && (
                <div className="space-y-1.5 text-xs font-mono bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-400">客席数適合:</span>
                    <span className={Math.abs(selectedModel.passengerCapacity - selectedRFP.targetSeats) <= 30 ? 'text-emerald-400' : 'text-amber-400'}>
                      {selectedModel.passengerCapacity}席 / 希望 {selectedRFP.targetSeats}席
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">航続距離適合:</span>
                    <span className={selectedModel.maxRange >= selectedRFP.minRangeKm ? 'text-emerald-400' : 'text-red-400'}>
                      {selectedModel.maxRange}km / 要求 {selectedRFP.minRangeKm}km
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">滑走路長適合:</span>
                    <span className={selectedModel.takeoffRunwayReq <= selectedRFP.maxRunwayReqM ? 'text-emerald-400' : 'text-red-400'}>
                      {selectedModel.takeoffRunwayReq}m / 上限 {selectedRFP.maxRunwayReqM}m
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">燃費効率:</span>
                    <span className={selectedModel.fuelBurnPerPkm <= selectedRFP.maxFuelBurnPerPkm ? 'text-emerald-400' : 'text-amber-400'}>
                      {selectedModel.fuelBurnPerPkm}L / 上限 {selectedRFP.maxFuelBurnPerPkm}L
                    </span>
                  </div>
                </div>
              )}

              <button
                id="btn-submit-rfp-bid"
                onClick={handleCalculateBid}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-98"
              >
                <Send className="w-4 h-4" />
                入札提案書を正式提出 (Bid Submission)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Signed Contracts Backlog */}
      {activeTab === 'contracts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              正式調印済 納入契約 & バックログ
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {contracts.map((c) => (
              <div key={c.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-white">{c.airlineName}</strong>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    総額: ${c.totalValue}M
                  </span>
                </div>

                <div className="text-xs text-slate-300">
                  発注機種: <strong className="text-sky-300">{c.modelName}</strong> ({c.quantity}機発注 / 単価 ${c.unitAgreedPrice}M)
                </div>

                {/* Delivery Progress */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">納入進捗:</span>
                    <strong className="text-white font-mono">{c.deliveredQuantity} / {c.quantity} 機 納入済</strong>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${(c.deliveredQuantity / c.quantity) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800">
                  <span>契約期日: {c.targetDeliveryDate.year}年{c.targetDeliveryDate.month}月</span>
                  <span className={c.status === 'completed' ? 'text-emerald-400 font-bold' : 'text-sky-400'}>
                    ステータス: {c.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Airline Customer Relationships */}
      {activeTab === 'airlines' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {airlines.map((airline) => (
            <div key={airline.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{airline.flagEmoji}</span>
                  <div>
                    <h4 className="text-xs font-bold text-white truncate max-w-[160px]">{airline.name}</h4>
                    <span className="text-[10px] text-slate-400">{airline.country}</span>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase font-mono">
                  {airline.type}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 block">保有保有機数</span>
                  <strong className="text-white">{airline.fleetSize} 機</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">顧客満足度</span>
                  <strong className="text-emerald-400">{airline.satisfaction} / 100</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
