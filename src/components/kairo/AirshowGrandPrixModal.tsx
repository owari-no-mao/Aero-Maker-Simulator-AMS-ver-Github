import React, { useState } from 'react';
import { AircraftProject } from '../../types/game';
import { retroSound } from '../../utils/audio';
import confetti from 'canvas-confetti';

interface AirshowGrandPrixModalProps {
  completedAircraft: AircraftProject[];
  year: number;
  lastGrandPrixYear?: number;
  fame: number;
  trophies: { year: number; title: string; modelName: string }[];
  onEnterGrandPrix: (modelId: string, awardTitle: string, prizeMoney: number, fameGain: number) => void;
  onClose: () => void;
}

export const AirshowGrandPrixModal: React.FC<AirshowGrandPrixModalProps> = ({
  completedAircraft,
  year,
  lastGrandPrixYear,
  fame,
  trophies,
  onEnterGrandPrix,
  onClose,
}) => {
  // 未出展の機体を優先選択
  const eligiblePlanes = completedAircraft.filter((p) => !p.hasEnteredGrandPrix);
  const [selectedModelId, setSelectedModelId] = useState<string>(
    eligiblePlanes[0]?.id || completedAircraft[0]?.id || ''
  );
  const [contestResult, setContestResult] = useState<{
    rank: number;
    award: string;
    prize: number;
    fameGain: number;
  } | null>(null);

  const alreadyHeldThisYear = lastGrandPrixYear === year;
  const selectedModel = completedAircraft.find((m) => m.id === selectedModelId);

  const handleCompete = () => {
    if (alreadyHeldThisYear) {
      alert(`${year}年のエアログランプリは既に開催済みです！来年までお待ちください。`);
      return;
    }
    if (!selectedModel) {
      alert('出展する航空機を選択してください！');
      return;
    }
    if (selectedModel.hasEnteredGrandPrix) {
      alert('この機体は既に過去のエアログランプリに出展済みです！新しく開発した機体を出展してください。');
      return;
    }

    retroSound.playFanfare();

    // スコア計算 (レビュー点数 + 性能ポイント + ランダム補正)
    const reviewBase = (selectedModel.reviews?.totalScore || 20) * 2;
    const statBonus = Math.floor(
      (selectedModel.speedPoints +
        selectedModel.comfortPoints +
        selectedModel.safetyPoints +
        selectedModel.designPoints) /
        15
    );
    const score = reviewBase + statBonus + Math.floor(Math.random() * 15);

    let rank = 4;
    let award = '参加特別賞';
    let prize = 3.0;
    let fameGain = 15;

    if (score >= 85) {
      rank = 1;
      award = '🏆 グランプリ最優秀航空機大賞';
      prize = 25.0;
      fameGain = 60;
    } else if (score >= 68) {
      rank = 2;
      award = '🥈 ベストテクノロジー＆エコ金賞';
      prize = 14.0;
      fameGain = 35;
    } else if (score >= 52) {
      rank = 3;
      award = '🥉 グッドデザイン＆快適賞';
      prize = 8.0;
      fameGain = 20;
    }

    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.5 },
    });

    setContestResult({ rank, award, prize, fameGain });
    onEnterGrandPrix(selectedModel.id, award, prize, fameGain);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#fcf8e3] border-4 border-[#c0392b] rounded-3xl max-w-xl w-full p-4 sm:p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif] max-h-[92vh] flex flex-col my-auto overflow-hidden">
        {/* Header - 固定 */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-red-200 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl">🏆 🎪</span>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#c0392b] font-['DotGothic16',sans-serif]">
                【{year}年 ワールド・エアロ・グランプリ】
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600">
                世界最大の航空見本市！年1回限定・未出展の自慢の新型機を出展しよう！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              retroSound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-red-100 hover:bg-red-200 font-bold text-red-800 flex items-center justify-center border border-red-300 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* スクロール可能メインコンテンツ */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {alreadyHeldThisYear && !contestResult && (
            <div className="bg-amber-100 border-2 border-amber-400 p-4 rounded-2xl text-center space-y-2">
              <span className="text-2xl">⏳</span>
              <h3 className="text-sm font-black text-amber-900 font-['DotGothic16',sans-serif]">
                {year}年のグランプリは閉幕しました
              </h3>
              <p className="text-xs text-slate-600">
                次回は来年（{year + 1}年）開催されます。それまでに素晴らしい新型機を開発しておきましょう！
              </p>
            </div>
          )}

          {/* 審査結果発表 */}
          {contestResult ? (
            <div className="bg-white p-5 rounded-2xl border-2 border-amber-400 text-center space-y-3 shadow-md">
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
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow transition font-['DotGothic16',sans-serif] cursor-pointer"
              >
                歓声を受けながら表彰台を降りる
              </button>
            </div>
          ) : (
            !alreadyHeldThisYear && (
              <div className="space-y-4">
                {completedAircraft.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 font-bold bg-white rounded-2xl border">
                    出展できる完成機がありません。先に飛行機を開発しましょう！
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 block font-['DotGothic16',sans-serif]">
                        🛫 出展する新型機を選択（※1機体につき1回限り出展可能）:
                      </label>
                      <span className="text-[10px] text-slate-500 font-bold font-mono">
                        未出展: {eligiblePlanes.length}機
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto p-1">
                      {completedAircraft.map((plane) => {
                        const isEntered = plane.hasEnteredGrandPrix;
                        const isSelected = selectedModelId === plane.id;

                        return (
                          <div
                            key={plane.id}
                            onClick={() => {
                              if (!isEntered) {
                                setSelectedModelId(plane.id);
                              }
                            }}
                            className={`p-3 rounded-xl border-2 flex items-center justify-between transition ${
                              isEntered
                                ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
                                : isSelected
                                ? 'bg-amber-100 border-amber-500 shadow-sm font-bold cursor-pointer ring-2 ring-amber-400'
                                : 'bg-white border-slate-300 hover:border-slate-400 cursor-pointer'
                            }`}
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-900 font-['DotGothic16',sans-serif]">
                                  {plane.name}
                                </span>
                                {isEntered && (
                                  <span className="text-[9px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                                    出展済 ({plane.grandPrixAward || '過去GP'})
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono">
                                レビュー: {plane.reviews?.totalScore || '-'}/40点 ｜ 性能合計:{' '}
                                {plane.speedPoints +
                                  plane.comfortPoints +
                                  plane.safetyPoints +
                                  plane.designPoints}
                                pt
                              </span>
                            </div>
                            <span className="text-xs font-mono font-bold text-emerald-600">
                              {plane.salesVolume} 機納入済
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      onClick={handleCompete}
                      disabled={!selectedModel || selectedModel.hasEnteredGrandPrix}
                      className={`w-full py-3 text-white font-black text-sm rounded-2xl shadow-lg border-2 transition font-['DotGothic16',sans-serif] flex items-center justify-center gap-2 ${
                        selectedModel && !selectedModel.hasEnteredGrandPrix
                          ? 'bg-red-600 hover:bg-red-700 border-red-800 cursor-pointer hover:scale-102 active:scale-95'
                          : 'bg-slate-400 border-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <span>✈️ 🎪</span>
                      <span>
                        {selectedModel && !selectedModel.hasEnteredGrandPrix
                          ? `「${selectedModel.name}」をグランプリに出展審査！`
                          : '出展可能な未審査機を選択してください'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )
          )}

          {/* 過去の受賞トロフィー */}
          {trophies.length > 0 && (
            <div className="pt-3 border-t border-red-200 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 block font-['DotGothic16',sans-serif]">
                🏆 歴代の受賞トロフィー一覧:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {trophies.map((t, idx) => (
                  <div
                    key={idx}
                    className="text-[11px] bg-white px-2.5 py-1 rounded-lg border border-amber-300 text-amber-950 font-bold shadow-xs flex items-center justify-between"
                  >
                    <span>🏆 {t.year}年: {t.title}</span>
                    <span className="text-[10px] text-slate-500 font-mono">({t.modelName})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

