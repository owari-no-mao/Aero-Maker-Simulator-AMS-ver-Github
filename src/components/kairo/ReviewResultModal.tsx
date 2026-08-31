import React, { useEffect } from 'react';
import { AircraftProject } from '../../types/game';
import { retroSound } from '../../utils/audio';
import confetti from 'canvas-confetti';

interface ReviewResultModalProps {
  project: AircraftProject;
  onConfirm: () => void;
}

export const ReviewResultModal: React.FC<ReviewResultModalProps> = ({ project, onConfirm }) => {
  const reviews = project.reviews;
  if (!reviews) return null;

  useEffect(() => {
    retroSound.playFanfare();
    if (reviews.hallOfFame) {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.5 },
      });
    }
  }, [reviews]);

  const critics = [
    { critic: reviews.critic1, mag: '月刊エアライン ✈️', avatar: '👔' },
    { critic: reviews.critic2, mag: '週刊つばさ 🛩️', avatar: '👩‍💼' },
    { critic: reviews.critic3, mag: '航空経済新聞 📰', avatar: '👓' },
    { critic: reviews.critic4, mag: '辛口ベテラン機長 👨‍✈️', avatar: '🧔' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#fef9e7] border-4 border-[#b7950b] rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 text-center font-['M_PLUS_Rounded_1c',sans-serif] animate-scale-up">
        {/* Hall of fame badge */}
        {reviews.hallOfFame ? (
          <div className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-amber-900 px-4 py-1.5 rounded-full inline-flex items-center gap-2 border-2 border-amber-600 font-black text-sm shadow-md animate-bounce font-['DotGothic16',sans-serif]">
            <span>👑 祝！殿堂入りゴールド名機 👑</span>
          </div>
        ) : (
          <div className="bg-emerald-100 text-emerald-800 px-4 py-1 rounded-full inline-block font-bold text-xs border border-emerald-300 font-['DotGothic16',sans-serif]">
            ✨ 型式証明(TC)合格＆発売審査 ✨
          </div>
        )}

        <div>
          <h2 className="text-xl font-black text-[#7d6608] font-['DotGothic16',sans-serif]">
            【メディアクロスレビュー】
          </h2>
          <h3 className="text-2xl font-black text-[#1a5276] mt-1">
            ✈️ {project.name}
          </h3>
        </div>

        {/* 4人のレビュアー採点 */}
        <div className="grid grid-cols-2 gap-3 text-left">
          {critics.map((c, idx) => (
            <div
              key={idx}
              className="bg-white p-3 rounded-2xl border-2 border-[#d4ac0d] shadow-sm space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#7d6608] flex items-center gap-1 font-['DotGothic16',sans-serif]">
                  <span>{c.avatar}</span>
                  <span>{c.mag}</span>
                </span>
                <span className="text-lg font-black text-red-600 font-mono">
                  {c.critic.score} <span className="text-xs text-slate-400 font-normal">/10</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-600 italic">
                「{c.critic.comment}」
              </p>
            </div>
          ))}
        </div>

        {/* 合計スコア */}
        <div className="bg-amber-100/70 p-4 rounded-2xl border-2 border-amber-300 flex items-center justify-around">
          <div>
            <span className="text-xs font-bold text-amber-900 block font-['DotGothic16',sans-serif]">
              総合レビュースコア
            </span>
            <span className="text-4xl font-black text-amber-600 font-mono">
              {reviews.totalScore}
              <span className="text-base text-slate-500 font-normal"> / 40点</span>
            </span>
          </div>

          <div className="border-l-2 border-amber-300 pl-4 text-left text-xs text-amber-900 font-bold space-y-1">
            <div>速度・航続: <strong className="text-cyan-700 font-mono">{project.speedPoints}</strong></div>
            <div>快適キャビン: <strong className="text-pink-700 font-mono">{project.comfortPoints}</strong></div>
            <div>安全性・信頼: <strong className="text-emerald-700 font-mono">{project.safetyPoints}</strong></div>
            <div>空力デザイン: <strong className="text-amber-700 font-mono">{project.designPoints}</strong></div>
          </div>
        </div>

        {/* 発売開始ボタン */}
        <button
          onClick={() => {
            retroSound.playCoin();
            onConfirm();
          }}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-base rounded-2xl shadow-xl border-2 border-amber-700 transform hover:scale-[1.02] active:scale-95 transition font-['DotGothic16',sans-serif] flex items-center justify-center gap-2"
        >
          <span>🎉</span>
          <span>世界エアラインへ発売・納入開始！</span>
        </button>
      </div>
    </div>
  );
};
