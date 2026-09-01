import React from 'react';
import { GameNews } from '../../types/game';
import { retroSound } from '../../utils/audio';

interface NewsLogModalProps {
  newsLog: GameNews[];
  onClose: () => void;
}

export const NewsLogModal: React.FC<NewsLogModalProps> = ({ newsLog, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#f8fafc] border-4 border-[#334155] rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif]">
        <div className="flex items-center justify-between pb-3 border-b-2 border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-3xl">📰 📡</span>
            <div>
              <h2 className="text-lg font-black text-slate-800 font-['DotGothic16',sans-serif]">
                【世界航空ニュース速報】
              </h2>
              <p className="text-xs text-slate-500">
                航空業界の最新トレンドや自社の出来事ログ
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              retroSound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 font-bold text-slate-700 flex items-center justify-center border border-slate-400"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2.5 max-h-[360px] overflow-y-auto p-1">
          {newsLog.length === 0 ? (
            <div className="p-8 text-center text-slate-400 font-bold">
              まだニュースはありません。
            </div>
          ) : (
            newsLog.map((news, idx) => (
              <div
                key={`${news.id}-${idx}`}
                className="bg-white p-3 rounded-2xl border-2 border-slate-200 shadow-xs flex items-start gap-3"
              >
                <span className="text-2xl">
                  {news.type === 'award' && '🏆'}
                  {news.type === 'boom' && '📈'}
                  {news.type === 'airline' && '✈️'}
                  {news.type === 'event' && '🎉'}
                  {news.type === 'market' && '💹'}
                </span>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 font-mono">
                      {news.year}年 {news.month}月
                    </span>
                    <h4 className="text-xs font-black text-slate-800 font-['DotGothic16',sans-serif]">
                      {news.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-600">{news.description}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
