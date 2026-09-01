import React from 'react';
import { AircraftProject, StaffMember } from '../../types/game';
import { retroSound } from '../../utils/audio';

interface ActiveProjectModalProps {
  project: AircraftProject;
  staff: StaffMember[];
  researchPoints: number;
  funds: number;
  onBoostProgress: (points: number) => void;
  onFixBugs: () => void;
  onInspireStaff: () => void;
  onInstantComplete?: () => void;
  onClose: () => void;
}

export const ActiveProjectModal: React.FC<ActiveProjectModalProps> = ({
  project,
  staff,
  researchPoints,
  funds,
  onBoostProgress,
  onFixBugs,
  onInspireStaff,
  onInstantComplete,
  onClose,
}) => {
  const getStageDescription = (progress: number, bugs: number) => {
    if (progress >= 100 && bugs === 0) return '🎉 開発完了！型式証明(TC)取得手続き中...';
    if (progress >= 80) return '🛠️ 最終フライト試験＆デバッグ中（バグを0にすると完成！）';
    if (progress >= 50) return '⚙️ エンジン・アビオニクス電装系 組立中';
    if (progress >= 25) return '✈️ 主翼・胴体・キャビン内装 結合中';
    return '📐 航空力学CAD設計＆チタンフレーム加工中';
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#fef9e7] border-4 border-[#e65100] rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif] animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-amber-200">
          <div className="flex items-center gap-2">
            <span className="text-3xl animate-bounce">✈️ 🛠️</span>
            <div>
              <h2 className="text-lg font-black text-[#e65100] font-['DotGothic16',sans-serif]">
                【開発司令室】{project.name}
              </h2>
              <p className="text-xs text-amber-900 font-bold">
                {getStageDescription(project.progress, project.bugs)}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              retroSound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-amber-200 hover:bg-amber-300 font-bold text-amber-900 flex items-center justify-center border border-amber-400"
          >
            ✕
          </button>
        </div>

        {/* 進行度ゲージ */}
        <div className="bg-white p-4 rounded-2xl border-2 border-amber-300 shadow-inner space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-slate-700">
            <span>開発進捗ステータス</span>
            <span className="text-xl font-black font-mono text-emerald-600">
              {Math.min(100, Math.floor(project.progress))}%
            </span>
          </div>

          <div className="w-full bg-slate-200 h-4 rounded-full overflow-hidden border border-slate-400 p-0.5">
            <div
              className="bg-gradient-to-r from-amber-500 via-emerald-400 to-cyan-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${project.progress}%` }}
            />
          </div>

          {/* バグ警告 */}
          {project.bugs > 0 && (
            <div className="bg-red-50 border-2 border-red-300 p-2 rounded-xl flex items-center justify-between">
              <span className="text-xs font-bold text-red-700 flex items-center gap-1.5">
                <span>🐛</span>
                <span>未修正バグ: <strong className="text-sm font-black text-red-800">{project.bugs}件</strong></span>
              </span>
              <button
                onClick={() => {
                  retroSound.playFixBug();
                  onFixBugs();
                }}
                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-lg shadow-sm font-['DotGothic16',sans-serif]"
              >
                🛠️ 全員でデバッグ！
              </button>
            </div>
          )}
        </div>

        {/* 4大パラメーター */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold">
          <div className="bg-cyan-50 border-2 border-cyan-300 p-2 rounded-xl text-cyan-900">
            <span className="text-[10px] text-cyan-600 block font-['DotGothic16',sans-serif]">速度・航続</span>
            <span className="text-base font-black font-mono">{project.speedPoints}</span>
          </div>
          <div className="bg-pink-50 border-2 border-pink-300 p-2 rounded-xl text-pink-900">
            <span className="text-[10px] text-pink-600 block font-['DotGothic16',sans-serif]">快適性</span>
            <span className="text-base font-black font-mono">{project.comfortPoints}</span>
          </div>
          <div className="bg-emerald-50 border-2 border-emerald-300 p-2 rounded-xl text-emerald-900">
            <span className="text-[10px] text-emerald-600 block font-['DotGothic16',sans-serif]">安全性</span>
            <span className="text-base font-black font-mono">{project.safetyPoints}</span>
          </div>
          <div className="bg-amber-50 border-2 border-amber-300 p-2 rounded-xl text-amber-900">
            <span className="text-[10px] text-amber-600 block font-['DotGothic16',sans-serif]">空力デザイン</span>
            <span className="text-base font-black font-mono">{project.designPoints}</span>
          </div>
        </div>

        {/* 応援・加速アクション */}
        <div className="space-y-2 pt-1">
          <span className="text-xs font-black text-[#5d4037] block font-['DotGothic16',sans-serif]">
            ⚡ 開発支援・ブーストコマンド
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                retroSound.playAura();
                onInspireStaff();
              }}
              className="p-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-2xl border-2 border-orange-700 shadow-md font-bold text-left transition transform hover:scale-[1.02] active:scale-95 flex items-center gap-2 font-['DotGothic16',sans-serif]"
            >
              <span className="text-2xl">🔥</span>
              <div>
                <div className="text-xs font-black">全員に情熱オーラ発動！</div>
                <div className="text-[9px] text-orange-100">作業速度2.5倍＆能力UP</div>
              </div>
            </button>

            <button
              onClick={() => {
                retroSound.playIdea();
                onBoostProgress(15);
              }}
              disabled={researchPoints < 5}
              className={`p-3 rounded-2xl border-2 shadow-md font-bold text-left transition transform hover:scale-[1.02] active:scale-95 flex items-center gap-2 font-['DotGothic16',sans-serif] ${
                researchPoints >= 5
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white border-blue-800'
                  : 'bg-slate-200 border-slate-300 text-slate-500 opacity-60 cursor-not-allowed'
              }`}
            >
              <span className="text-2xl">💡</span>
              <div>
                <div className="text-xs font-black">研究Pで設計加速 (+15%)</div>
                <div className="text-[9px] text-cyan-100">消費: 5 研究ポイント</div>
              </div>
            </button>
          </div>
        </div>

        {/* 手動タップ組み立て応援 */}
        <div className="pt-2">
          <button
            onClick={() => {
              retroSound.playClick();
              onBoostProgress(5);
            }}
            className="w-full py-3 bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-black text-sm rounded-2xl shadow-lg border-2 border-[#1b5e20] transform hover:scale-[1.01] active:scale-95 transition flex items-center justify-center gap-2 font-['DotGothic16',sans-serif]"
          >
            <span>🔨</span>
            <span>ハンマーで組み立てアシスト！ (進捗+5%)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
