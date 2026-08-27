import React from 'react';
import { GameEvent, GameState, AircraftDesign } from '../../types/game';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import {
  Newspaper,
  Calendar,
  Sparkles,
  Plane,
  TrendingUp,
  AlertTriangle,
  Award,
  Globe,
} from 'lucide-react';

interface NewsAndEventsProps {
  gameState: GameState;
  onShowcaseAtAirshow: (modelId: string) => void;
}

export const NewsAndEvents: React.FC<NewsAndEventsProps> = ({ gameState, onShowcaseAtAirshow }) => {
  const handleParticipateAirshow = () => {
    const certifiedModel = gameState.aircraftModels.find((m) => m.testFlightPassed);
    if (!certifiedModel) {
      alert('航空ショーに出展するには、型式証明(TC)を取得した航空機が必要です。');
      return;
    }
    soundFx.playSuccess();
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.5 },
    });
    onShowcaseAtAirshow(certifiedModel.id);
  };

  return (
    <div id="news-and-events" className="space-y-6">
      {/* Airshow Banner Card */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-sky-950 via-indigo-950 to-slate-900 border border-sky-500/40 p-6 shadow-2xl">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 font-mono text-xs font-bold border border-sky-500/30">
              <Sparkles className="w-3.5 h-3.5" /> 国際メガ航空イベント
            </span>
            <h2 className="text-xl font-extrabold text-white">
              {gameState.airshowName} (Air Show Exhibition)
            </h2>
            <p className="text-xs text-slate-300">
              世界中から航空会社CEO、メディア、バイヤーが集結！最新の自社開発機を出展・デモフライトを披露することで、大量の受注コミットメントと名声(Prestige)を獲得できます。
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 bg-slate-900/80 backdrop-blur-md p-4 rounded-xl border border-slate-700/60 font-mono">
            <div className="text-center">
              <span className="text-[10px] text-slate-400 block uppercase">開催予定</span>
              <strong className="text-xl text-amber-300 font-bold">
                {gameState.nextAirshowMonths <= 0 ? '現在開催中！' : `あと ${gameState.nextAirshowMonths} ヶ月`}
              </strong>
            </div>

            <button
              id="btn-participate-airshow"
              onClick={handleParticipateAirshow}
              className="px-5 py-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 text-white font-bold text-xs rounded-lg shadow-lg shadow-sky-500/30 transition-all flex items-center gap-2"
            >
              <Plane className="w-4 h-4" />
              フラッグシップ機を出展・デモフライト
            </button>
          </div>
        </div>
      </div>

      {/* World Aviation News Feed */}
      <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-sky-400" /> 世界航空宇宙ニュース & 産業トピックス
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            {gameState.gameYear}年{gameState.gameMonth}月 配信
          </span>
        </div>

        <div className="space-y-3">
          {gameState.newsEvents.map((news) => (
            <div
              key={news.id}
              className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5 transition-all hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {news.date.year}年{news.date.month}月
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
                  {news.category.toUpperCase()}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white">{news.title}</h4>
              <p className="text-xs text-slate-300">{news.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
