import React, { useEffect } from 'react';
import { AircraftProject } from '../../types/game';
import { retroSound } from '../../utils/audio';
import confetti from 'canvas-confetti';

interface ReviewResultModalProps {
  project: AircraftProject;
  onConfirm: (project: AircraftProject) => void;
  onClose?: () => void;
}

export const ReviewResultModal: React.FC<ReviewResultModalProps> = ({ project, onConfirm, onClose }) => {
  const reviews = project.reviews;

  useEffect(() => {
    retroSound.playFanfare();
    if (reviews?.hallOfFame) {
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
        });
      } catch (e) {}
    }
  }, [reviews]);

  if (!reviews) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div className="bg-[#fef9e7] border-4 border-[#b7950b] rounded-3xl p-6 text-center max-w-md w-full">
          <h3 className="text-lg font-bold text-[#7d6608]">新型機の審査が完了しました！</h3>
          <p className="text-xs text-slate-600 mt-2">✈️ {project.name}</p>
          <button
            onClick={() => (onClose ? onClose() : onConfirm(project))}
            className="mt-4 px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl"
          >
            次へ進む
          </button>
        </div>
      </div>
    );
  }

  const critics = [
    { critic: reviews.critic1, mag: '月刊エアライン ✈️', avatar: '👔' },
    { critic: reviews.critic2, mag: '週刊つばさ 🛩️', avatar: '👩‍💼' },
    { critic: reviews.critic3, mag: '航空経済新聞 📰', avatar: '👓' },
    { critic: reviews.critic4, mag: '辛口ベテラン機長 👨‍✈️', avatar: '🧔' },
  ];

  const handleFinish = () => {
    retroSound.playCoin();
    onConfirm(project);
    if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#fef9e7] border-4 border-[#b7950b] rounded-3xl max-w-xl w-full p-5 sm:p-6 shadow-2xl space-y-4 text-center font-['M_PLUS_Rounded_1c',sans-serif] my-auto relative">
        {/* 右上閉じるボタン */}
        <button
          onClick={handleFinish}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#f9e79f] hover:bg-[#f7dc6f] font-bold text-[#7d6608] flex items-center justify-center border border-[#d4ac0d]"
        >
          ✕
        </button>

        {/* 殿堂入り または 通常合格バッジ */}
        {reviews.hallOfFame ? (
          <div className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-amber-900 px-4 py-1.5 rounded-full inline-flex items-center gap-2 border-2 border-amber-600 font-black text-sm shadow-md animate-bounce font-['DotGothic16',sans-serif]">
            <span>👑 祝！32点以上 殿堂入りゴールド名機 👑</span>
          </div>
        ) : reviews.totalScore >= 26 ? (
          <div className="bg-blue-100 text-blue-900 px-4 py-1 rounded-full inline-block font-bold text-xs border border-blue-300 font-['DotGothic16',sans-serif]">
            ⭐ 好評！注目の実力派ヒット機 ⭐
          </div>
        ) : (
          <div className="bg-emerald-100 text-emerald-800 px-4 py-1 rounded-full inline-block font-bold text-xs border border-emerald-300 font-['DotGothic16',sans-serif]">
            ✨ 型式証明(TC)取得・デビュー合格 ✨
          </div>
        )}

        <div>
          <h2 className="text-lg sm:text-xl font-black text-[#7d6608] font-['DotGothic16',sans-serif]">
            【専門誌4誌 クロスレビュー】
          </h2>
          <h3 className="text-xl sm:text-2xl font-black text-[#1a5276] mt-1">
            ✈️ {project.name}
          </h3>
        </div>

        {/* 4人のレビュアー採点 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
          {critics.map((c, idx) => (
            <div
              key={idx}
              className="bg-white p-2.5 sm:p-3 rounded-2xl border-2 border-[#d4ac0d] shadow-sm space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#7d6608] flex items-center gap-1 font-['DotGothic16',sans-serif]">
                  <span>{c.avatar}</span>
                  <span>{c.mag}</span>
                </span>
                <span className={`text-base sm:text-lg font-black font-mono ${
                  c.critic.score >= 8 ? 'text-red-600' : c.critic.score >= 6 ? 'text-blue-600' : 'text-slate-600'
                }`}>
                  {c.critic.score} <span className="text-[10px] text-slate-400 font-normal">/10</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                「{c.critic.comment}」
              </p>
            </div>
          ))}
        </div>

        {/* 合計スコア */}
        <div className="bg-amber-100/80 p-3.5 rounded-2xl border-2 border-amber-300 flex items-center justify-around">
          <div>
            <span className="text-[11px] font-bold text-amber-900 block font-['DotGothic16',sans-serif]">
              総合レビュースコア
            </span>
            <span className="text-3xl sm:text-4xl font-black text-amber-600 font-mono">
              {reviews.totalScore}
              <span className="text-sm text-slate-500 font-normal"> / 40点</span>
            </span>
          </div>

          <div className="border-l-2 border-amber-300 pl-4 text-left text-[11px] text-amber-900 font-bold space-y-0.5">
            <div>速度・推力: <strong className="text-cyan-700 font-mono">{project.speedPoints}P</strong></div>
            <div>客室快適: <strong className="text-pink-700 font-mono">{project.comfortPoints}P</strong></div>
            <div>安全信頼: <strong className="text-emerald-700 font-mono">{project.safetyPoints}P</strong></div>
            <div>空力デザイン: <strong className="text-amber-700 font-mono">{project.designPoints}P</strong></div>
          </div>
        </div>

        {/* 発売開始ボタン */}
        <button
          onClick={handleFinish}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black text-base rounded-2xl shadow-xl border-2 border-amber-700 transform hover:scale-[1.02] active:scale-95 transition font-['DotGothic16',sans-serif] flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>🎉</span>
          <span>型式証明を取得！世界エアラインへ発売開始！</span>
        </button>
      </div>
    </div>
  );
};
