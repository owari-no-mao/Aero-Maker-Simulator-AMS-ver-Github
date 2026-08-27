import React, { useState } from 'react';
import { ProductionLine, AircraftDesign } from '../../types/game';
import { soundFx } from '../../utils/audio';
import {
  Factory,
  Bot,
  Users,
  PlusCircle,
  TrendingUp,
  Settings2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';

interface FactoryManagerProps {
  productionLines: ProductionLine[];
  aircraftModels: AircraftDesign[];
  funds: number;
  onUpdateLines: (lines: ProductionLine[]) => void;
  onDeductFunds: (amount: number) => boolean;
}

export const FactoryManager: React.FC<FactoryManagerProps> = ({
  productionLines,
  aircraftModels,
  funds,
  onUpdateLines,
  onDeductFunds,
}) => {
  const [selectedLineId, setSelectedLineId] = useState<string>(productionLines[0]?.id || '');
  const [showAddLineModal, setShowAddLineModal] = useState<boolean>(false);
  const [newLineName, setNewLineName] = useState<string>('第3組立工場 (メガハンガーC)');

  const selectedLine = productionLines.find((l) => l.id === selectedLineId) || productionLines[0];

  // Helper to retool / assign model
  const handleAssignModel = (lineId: string, modelId: string | null) => {
    soundFx.playClick();
    const updated = productionLines.map((line) => {
      if (line.id === lineId) {
        return {
          ...line,
          assignedModelId: modelId,
          currentMonthProgress: 0,
        };
      }
      return line;
    });
    onUpdateLines(updated);
  };

  // Helper to upgrade automation tier
  const handleUpgradeAutomation = (lineId: string) => {
    const line = productionLines.find((l) => l.id === lineId);
    if (!line || line.automationLevel >= 4) return;

    const upgradeCosts = [0, 45, 95, 180]; // cost in Millions USD for tier 2, 3, 4
    const cost = upgradeCosts[line.automationLevel] || 50;

    if (funds < cost) {
      alert(`資金が不足しています (必要資金: $${cost}M)`);
      return;
    }

    if (onDeductFunds(cost)) {
      soundFx.playSuccess();
      const nextLevel = (line.automationLevel + 1) as 1 | 2 | 3 | 4;
      const updated = productionLines.map((l) => {
        if (l.id === lineId) {
          return {
            ...l,
            automationLevel: nextLevel,
            capacityPerMonth: l.capacityPerMonth + 1,
            monthlyUpkeepCost: Math.round((l.monthlyUpkeepCost * 1.35) * 10) / 10,
          };
        }
        return l;
      });
      onUpdateLines(updated);
    }
  };

  // Adjust workers count
  const handleAdjustWorkers = (lineId: string, delta: number) => {
    soundFx.playClick();
    const updated = productionLines.map((line) => {
      if (line.id === lineId) {
        const nextWorkers = Math.max(50, Math.min(800, line.workers + delta));
        return {
          ...line,
          workers: nextWorkers,
          monthlyUpkeepCost: Math.round((2.0 + (nextWorkers / 100) * 1.2) * 10) / 10,
        };
      }
      return line;
    });
    onUpdateLines(updated);
  };

  // Build new assembly line
  const handleCreateNewLine = () => {
    const cost = 75.0; // $75M
    if (funds < cost) {
      alert('組立工場新設に必要な資金($75M)が不足しています。');
      return;
    }
    if (onDeductFunds(cost)) {
      soundFx.playSuccess();
      const newLine: ProductionLine = {
        id: `line_${Date.now()}`,
        name: newLineName,
        assignedModelId: null,
        capacityPerMonth: 2,
        automationLevel: 2,
        workers: 180,
        monthlyUpkeepCost: 3.5,
        currentMonthProgress: 0,
        backlogAircraftCount: 0,
      };
      onUpdateLines([...productionLines, newLine]);
      setShowAddLineModal(false);
    }
  };

  const automationTitles = [
    '',
    'Lv.1 手動ジグ組立ライン (Jig Assmbly)',
    'Lv.2 半自動化パルスライン (Pulsed Flow)',
    'Lv.3 自動ファイバー積層＆レーザー溶接 (Robotic)',
    'Lv.4 AI統括スマートギガファクトリー (Gigafactory)',
  ];

  return (
    <div id="factory-manager" className="space-y-6">
      {/* Factory Overview & Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <Factory className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              航空機製造・組立工場コンプレックス (Manufacturing Hub)
            </h2>
            <p className="text-xs text-slate-400">
              各ハンガーの組立ライン稼働状況、自動化レベル、月間生産レート、バックログ消化を管理します。
            </p>
          </div>
        </div>

        <button
          id="btn-open-add-line"
          onClick={() => setShowAddLineModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white text-xs font-bold rounded-lg shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          新規組立ハンガー増設 ($75M)
        </button>
      </div>

      {/* Assembly Lines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {productionLines.map((line) => {
          const assignedModel = aircraftModels.find((m) => m.id === line.assignedModelId);
          const isSelected = line.id === selectedLine?.id;

          return (
            <div
              key={line.id}
              id={`card-prod-line-${line.id}`}
              onClick={() => {
                soundFx.playClick();
                setSelectedLineId(line.id);
              }}
              className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                isSelected
                  ? 'bg-slate-900 border-indigo-500 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/50'
                  : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Factory className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-sm font-bold text-white truncate max-w-[180px]">{line.name}</h3>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Lv.{line.automationLevel}
                </span>
              </div>

              {/* Assigned Model */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 mb-3 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">製造割当機種:</span>
                {assignedModel ? (
                  <div className="flex items-center justify-between">
                    <strong className="text-xs text-sky-300 font-bold">{assignedModel.name}</strong>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                      ${assignedModel.unitCost}M/機
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-amber-400/90 italic flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> 機種未割当 (ライン遊休中)
                  </span>
                )}
              </div>

              {/* Monthly Production Rate & Backlog */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono mb-3">
                <div className="bg-slate-950/60 p-2 rounded border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">月間製造能力</span>
                  <strong className="text-indigo-300">{line.capacityPerMonth} 機 / 月</strong>
                </div>
                <div className="bg-slate-950/60 p-2 rounded border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">受注残バックログ</span>
                  <strong className="text-amber-300">{line.backlogAircraftCount} 機 待機中</strong>
                </div>
              </div>

              {/* Progress Bar of Current Month's Batch */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">当月組立進捗:</span>
                  <span className="text-slate-200 font-mono">{line.currentMonthProgress}%</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-sky-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${line.currentMonthProgress}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Line Detailed Management Panel */}
      {selectedLine && (
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-indigo-400" />
                {selectedLine.name} 詳細ライン設定
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                自動化: {automationTitles[selectedLine.automationLevel]} | 月次維持コスト: ${selectedLine.monthlyUpkeepCost}M
              </p>
            </div>

            {selectedLine.automationLevel < 4 && (
              <button
                id="btn-upgrade-automation"
                onClick={() => handleUpgradeAutomation(selectedLine.id)}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white text-xs font-bold rounded-lg shadow-md flex items-center gap-1.5 transition-all"
              >
                <Bot className="w-4 h-4" />
                自動化Lv.{selectedLine.automationLevel + 1}へアップグレード ($
                {selectedLine.automationLevel === 1 ? '45' : selectedLine.automationLevel === 2 ? '95' : '180'}M)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Model Re-tooling / Assignment */}
            <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-sky-400" /> 生産機種のリツール・割当
              </span>
              <p className="text-xs text-slate-400">
                型式証明(TC)を取得した航空機をラインに割り当てて量産を開始します。
              </p>

              <div className="space-y-2">
                {aircraftModels.map((model) => (
                  <div
                    key={model.id}
                    className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
                      selectedLine.assignedModelId === model.id
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold flex items-center gap-2">
                        {model.name}
                        {model.testFlightPassed ? (
                          <span className="text-[9px] px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
                            TC認証済
                          </span>
                        ) : (
                          <span className="text-[9px] px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded border border-amber-500/30">
                            未認証(試作中)
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {model.passengerCapacity}席 | 原価: ${model.unitCost}M | 航続: {model.maxRange}km
                      </div>
                    </div>

                    <button
                      id={`btn-assign-model-${model.id}`}
                      onClick={() => handleAssignModel(selectedLine.id, model.id)}
                      className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${
                        selectedLine.assignedModelId === model.id
                          ? 'bg-sky-600 text-white shadow'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {selectedLine.assignedModelId === model.id ? '割当中' : 'この機種を生産'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Workforce & QC Management */}
            <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" /> 熟練工・製造エンジニア配属
              </span>

              <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-800">
                <div>
                  <span className="text-xs text-slate-400 block">ライン配属作業員数</span>
                  <strong className="text-base text-white font-mono">{selectedLine.workers} 名</strong>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    id="btn-decrease-workers"
                    onClick={() => handleAdjustWorkers(selectedLine.id, -20)}
                    className="w-8 h-8 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 font-bold text-base"
                  >
                    -
                  </button>
                  <button
                    id="btn-increase-workers"
                    onClick={() => handleAdjustWorkers(selectedLine.id, +20)}
                    className="w-8 h-8 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 font-bold text-base"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Supply Chain Parts Pipeline Monitor */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  サプライチェーン調達ステータス:
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">エンジン供給:</span>
                    <span className="text-emerald-400 font-bold">安定 (100%)</span>
                  </div>
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">アビオニクス:</span>
                    <span className="text-emerald-400 font-bold">安定 (100%)</span>
                  </div>
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">複合材主翼パネル:</span>
                    <span className="text-emerald-400 font-bold">安定 (100%)</span>
                  </div>
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">降着装置:</span>
                    <span className="text-emerald-400 font-bold">安定 (100%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal for adding line */}
      {showAddLineModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Factory className="w-5 h-5 text-indigo-400" /> 新規組立工場ハンガーの建設
              </h3>
              <button
                id="btn-close-line-modal"
                onClick={() => setShowAddLineModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">ハンガー名称</label>
                <input
                  id="input-new-line-name"
                  type="text"
                  value={newLineName}
                  onChange={(e) => setNewLineName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="p-3 bg-indigo-950/40 border border-indigo-800/50 rounded-lg text-xs text-indigo-300 space-y-1">
                <p>🏗️ 建設費用: <strong>$75.0M</strong> (即時利用可能)</p>
                <p>🚀 初期月間製造能力: <strong>2機 / 月</strong></p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                id="btn-cancel-add-line"
                onClick={() => setShowAddLineModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg"
              >
                キャンセル
              </button>
              <button
                id="btn-confirm-add-line"
                onClick={handleCreateNewLine}
                className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 text-white text-xs font-bold rounded-lg shadow-lg"
              >
                建設を実行 ($75M)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
