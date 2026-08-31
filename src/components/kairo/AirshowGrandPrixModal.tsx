import React, { useState } from 'react';
import { AircraftProject, AirshowEvent } from '../../types/game';
import { retroSound } from '../../utils/audio';
import confetti from 'canvas-confetti';

interface AirshowGrandPrixModalProps {
  completedAircraft: AircraftProject[];
  year: number;
  fame: number;
  trophies: { year: number; title: string; modelName: string }[];
  onEnterGrandPrix: (modelId: string) => void;
  onClose: () => void;
}

export const AirshowGrandPrixModal: React.FC<AirshowGrandPrixModalProps> = ({
  completedAircraft,
  year,
  fame,
  trophies,
  onEnterGrandPrix,
  onClose,
}) => {
  const [selectedModelId, setSelectedModelId] = useState<string>(completedAircraft[0]?.id || '');
  const [contestResult, setContestResult] = useState<{
    rank: number;
    award: string;
    prize: number;
    fameGain: number;
  } | null>(null);

  const selectedModel = completedAircraft.find((m) => m.id === selectedModelId);

  const handleCompete = () => {
    if (!selectedModel) {
      alert('出展する航空機を選択してください！');
      return;
    }

    retroSound.playFanfare();

    // スコア計算
    const score = (selectedModel.reviews?.totalScore || 25) * 2 + Math.floor(Math.random() * 20);
    let rank = 4;
    let award = '参加特別賞';
    let prize = 5.0;
    let fameGain = 15;

    if (score >= 80) {
      rank = 1;
      award = '🏆 グランプリ最優秀航空機大賞';
      prize = 30.0;
      fameGain = 60;
    } else if (score >= 65) {
      rank = 2;
      award = '🥈 ベストテクノロジー＆エコ金賞';
      prize = 18.0;
      fameGain = 40;
    } else if (score >= 50) {
      rank = 3;
      award = '🥉 グッドデザイン＆快適賞';
      prize = 10.0;
      fameGain = 25;
    }

    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.5 },
    });

    setContestResult({ rank, award, prize, fameGain });
    onEnterGrandPrix(selectedModel.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#fcf8e3] border-4 border-[#c0392b] rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-red-200">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🏆 🎪</span>
            <div>
              <h2 className="text-lg font-black text-[#c0392b] font-['DotGothic16',sans-serif]">
                【{year}年 ワールド・エアロ・グランプリ】
              </h2>
              <p className="text-xs text-slate-600">
                世界最大の航空見本市！自慢のフラッグシップ機を出展してグランプリを狙おう！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              retroSound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-red-100 hover:bg-red-200 font-bold text-red-800 flex items-center justify-center border border-red-300"
          >
            ✕
          </button>
        </div>

        {/* 審査結果発表 */}
        {contestResult ? (
          <div className="bg-white p-5 rounded-2xl border-2 border-amber-400 text-center space-y-3 shadow-md animate-scale-up">
            <span className="text-4xl">🎉 🏆 🎉</span>
            <h3 className="text-base font-black text-amber-900 font-['DotGothic16',sans-serif]">
              {contestResult.award}
            </h3>
            <p className="text-xs text-slate-600">
              出展機 <strong className="text-slate-900">「{selectedModel?.name}」</strong> が世界各国の航空ファンから大絶賛されました！
            </p>

            <div className="flex justify-around bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs font-bold font-mono">
              <div>獲得賞金: <strong className="text-emerald-600 font-black">+${contestResult.prize}M</strong></div>
              <div>名声アップ: <strong className="text-amber-600 font-black">+{contestResult.fameGain} pt</strong></div>
            </div>

            <button
              onClick={() => {
                retroSound.playClick();
                onClose();
              }}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow transition font-['DotGothic16',sans-serif]"
            >
              歓声を受けながら表彰台を降りる
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {completedAircraft.length === 0 ? (
              <div className="p-6 text-center text-slate-500 font-bold">
                出展できる完成機がありません。先に飛行機を開発しましょう！
              </div>
            ) : (
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 block font-['DotGothic16',sans-serif]">
                  🛫 出展するフラッグシップ機を選択:
                </label>
                <div className="space-y-2 max-h-[180px] overflow-y-auto p-1">
                  {completedAircraft.map((plane) => (
                    <div
                      key={plane.id}
                      onClick={() => setSelectedModelId(plane.id)}
                      className={`p-3 rounded-xl border-2 cursor-pointer flex items-center justify-between transition ${
                        selectedModelId === plane.id
                          ? 'bg-amber-100 border-amber-500 shadow-sm font-bold'
                          : 'bg-white border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      <div>
                        <span className="text-xs text-slate-900 block font-['DotGothic16',sans-serif]">{plane.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          レビュー: {plane.reviews?.totalScore}/40点
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-600">
                        {plane.salesVolume} 機納入済
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleCompete}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-2xl shadow-lg border-2 border-red-800 transition font-['DotGothic16',sans-serif] flex items-center justify-center gap-2 transform hover:scale-102 active:scale-95"
                >
                  <span>✈️ 🎪</span>
                  <span>エアログランプリに出展・審査を受ける！</span>
                </button>
              </div>
            )}

            {/* 過去の受賞トロフィー */}
            {trophies.length > 0 && (
              <div className="pt-2 border-t border-slate-200 space-y-1">
                <span className="text-[11px] font-bold text-slate-600 block font-['DotGothic16',sans-serif]">
                  歴代の受賞トロフィー:
                </span>
                <div className="flex flex-wrap gap-1">
                  {trophies.map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-white px-2 py-0.5 rounded border border-amber-300 text-amber-900 font-bold"
                    >
                      🏆 {t.year}年: {t.title} ({t.modelName})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
