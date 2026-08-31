import React, { useState } from 'react';
import { StaffMember } from '../../types/game';
import { TRAINING_MENU, SCOUT_CANDIDATES } from '../../data/gameData';
import { retroSound } from '../../utils/audio';

interface StaffManagerModalProps {
  staff: StaffMember[];
  funds: number;
  researchPoints: number;
  officeLevel: number;
  maxDesks: number;
  onTrainStaff: (staffId: string, trainingId: string) => void;
  onHireStaff: (candidate: any) => void;
  onClose: () => void;
}

export const StaffManagerModal: React.FC<StaffManagerModalProps> = ({
  staff,
  funds,
  researchPoints,
  maxDesks,
  onTrainStaff,
  onHireStaff,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'list' | 'training' | 'scout'>('list');
  const [selectedStaffId, setSelectedStaffId] = useState<string>(staff[0]?.id || '');

  const selectedStaff = staff.find((s) => s.id === selectedStaffId) || staff[0];

  const handleTrain = (trId: string) => {
    const tr = TRAINING_MENU.find((t) => t.id === trId);
    if (!tr || !selectedStaff) return;

    if (funds < tr.cost) {
      alert(`費用 ($${tr.cost}M) が不足しています！`);
      return;
    }
    if (researchPoints < tr.rp) {
      alert(`研究ポイント (💡${tr.rp}) が不足しています！`);
      return;
    }

    retroSound.playLevelUp();
    onTrainStaff(selectedStaff.id, trId);
  };

  const handleHire = (candidate: any) => {
    if (staff.length >= maxDesks) {
      alert(`オフィスの机がいっぱいです！施設メニューからオフィスを増築してください。`);
      return;
    }
    if (funds < candidate.salary * 2) {
      alert(`採用支度金 ($${(candidate.salary * 2).toFixed(1)}M) が不足しています！`);
      return;
    }

    retroSound.playCoin();
    onHireStaff(candidate);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#f5efe6] border-4 border-[#3e2723] rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif]">
        {/* Header & Tabs */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#d7ccc8]">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🧑‍💻 👩‍🔬</span>
            <div>
              <h2 className="text-lg font-black text-[#3e2723] font-['DotGothic16',sans-serif]">
                【社員室】人材マネジメント＆研修
              </h2>
              <p className="text-xs text-[#795548]">
                社員数: {staff.length} / {maxDesks}名 (最大席数)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-[#d7ccc8] p-1 rounded-xl">
              <button
                onClick={() => {
                  retroSound.playClick();
                  setActiveTab('list');
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition font-['DotGothic16',sans-serif] ${
                  activeTab === 'list' ? 'bg-[#3e2723] text-white' : 'text-[#3e2723]'
                }`}
              >
                社員一覧
              </button>
              <button
                onClick={() => {
                  retroSound.playClick();
                  setActiveTab('training');
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition font-['DotGothic16',sans-serif] ${
                  activeTab === 'training' ? 'bg-[#3e2723] text-white' : 'text-[#3e2723]'
                }`}
              >
                研修・育成
              </button>
              <button
                onClick={() => {
                  retroSound.playClick();
                  setActiveTab('scout');
                }}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition font-['DotGothic16',sans-serif] ${
                  activeTab === 'scout' ? 'bg-[#3e2723] text-white' : 'text-[#3e2723]'
                }`}
              >
                人材スカウト
              </button>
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
        </div>

        {/* Tab 1: 社員一覧 */}
        {activeTab === 'list' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto p-1">
            {staff.map((s) => (
              <div
                key={s.id}
                onClick={() => {
                  retroSound.playClick();
                  setSelectedStaffId(s.id);
                  setActiveTab('training');
                }}
                className="bg-white p-3 rounded-2xl border-2 border-[#bcaaa4] hover:border-[#3e2723] shadow-sm space-y-2 cursor-pointer transition hover:scale-[1.02]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🧑‍💻</span>
                    <div>
                      <h4 className="text-xs font-black text-[#3e2723]">{s.name}</h4>
                      <span className="text-[10px] text-[#795548] font-bold">
                        Lv.{s.level} {s.job.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-red-600">
                    給与: ${s.salary}M/月
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1 text-[10px] font-mono text-center bg-[#efebe9] p-1.5 rounded-xl">
                  <div>設計: <strong className="text-cyan-700">{s.design}</strong></div>
                  <div>技術: <strong className="text-emerald-700">{s.tech}</strong></div>
                  <div>センス: <strong className="text-pink-700">{s.sense}</strong></div>
                  <div>営業: <strong className="text-amber-700">{s.sales}</strong></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: 研修・育成 */}
        {activeTab === 'training' && selectedStaff && (
          <div className="space-y-3">
            <div className="bg-white p-3 rounded-2xl border-2 border-[#bcaaa4] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🎓</span>
                <div>
                  <span className="text-xs font-bold text-[#795548] block">受講する社員を選択中:</span>
                  <strong className="text-sm text-[#3e2723]">{selectedStaff.name} (Lv.{selectedStaff.level})</strong>
                </div>
              </div>
              <div className="flex gap-1">
                {staff.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      retroSound.playClick();
                      setSelectedStaffId(s.id);
                    }}
                    className={`px-2 py-1 text-[10px] font-bold rounded-lg border ${
                      selectedStaffId === s.id
                        ? 'bg-[#3e2723] text-white'
                        : 'bg-[#efebe9] text-[#5d4037]'
                    }`}
                  >
                    {s.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[280px] overflow-y-auto p-1">
              {TRAINING_MENU.map((tr) => (
                <div
                  key={tr.id}
                  className="bg-white p-3 rounded-2xl border-2 border-[#d7ccc8] flex flex-col justify-between space-y-2"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#3e2723] flex items-center gap-1 font-['DotGothic16',sans-serif]">
                        <span>{tr.icon}</span>
                        <span>{tr.name}</span>
                      </span>
                      <div className="text-[10px] font-bold font-mono">
                        <span className="text-red-600">${tr.cost}M</span> / <span className="text-cyan-600">💡{tr.rp}</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{tr.desc}</p>
                  </div>

                  <button
                    onClick={() => handleTrain(tr.id)}
                    className="w-full py-1.5 bg-[#4caf50] hover:bg-[#388e3c] text-white text-xs font-black rounded-xl shadow-xs transition font-['DotGothic16',sans-serif]"
                  >
                    受講する (${tr.cost}M & 💡{tr.rp})
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: 人材スカウト */}
        {activeTab === 'scout' && (
          <div className="space-y-3">
            <div className="bg-[#fff3e0] p-2.5 rounded-2xl border border-[#ffe082] text-xs text-[#e65100] font-bold">
              💡 空席: あと {Math.max(0, maxDesks - staff.length)} 名 採用可能！
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-1">
              {SCOUT_CANDIDATES.map((c, idx) => (
                <div
                  key={idx}
                  className="bg-white p-3 rounded-2xl border-2 border-[#bcaaa4] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-black text-[#3e2723]">{c.name}</h4>
                      <span className="text-[10px] text-[#795548] font-bold">
                        Lv.{c.level} {c.job.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold text-red-600">
                      月給: ${c.salary}M
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1 text-[10px] font-mono text-center bg-[#efebe9] p-1 rounded-xl">
                    <div>設:{c.design}</div>
                    <div>技:{c.tech}</div>
                    <div>セ:{c.sense}</div>
                    <div>営:{c.sales}</div>
                  </div>

                  <button
                    onClick={() => handleHire(c)}
                    className="w-full py-1.5 bg-[#ff9800] hover:bg-[#f57c00] text-white text-xs font-black rounded-xl shadow-xs transition font-['DotGothic16',sans-serif]"
                  >
                    スカウト・採用する (${(c.salary * 2).toFixed(1)}M)
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
