import React, { useState } from 'react';
import { StaffMember, AircraftProject, FacilityItem } from '../../types/game';
import { JOB_INFO } from '../../data/gameData';
import { retroSound } from '../../utils/audio';
import { generateUniqueId } from '../../utils/id';

interface PixelOfficeCanvasProps {
  staff: StaffMember[];
  currentProject: AircraftProject | null;
  facilities: FacilityItem[];
  officeLevel: 1 | 2 | 3 | 4;
  onStaffClick: (staff: StaffMember) => void;
  onProjectClick: () => void;
  onTapBuild?: () => void;
  onEnergizeStaff?: () => void;
}

// ドット絵風のアバター描画用カラーと表情
const AVATAR_STYLES: Record<string, { hair: string; skin: string; shirt: string; emoji: string; tiredEmoji: string }> = {
  boy1: { hair: '#4a2810', skin: '#ffd1a4', shirt: '#3b82f6', emoji: '🧑‍💻', tiredEmoji: '😵‍💫' },
  girl1: { hair: '#e11d48', skin: '#ffe0bd', shirt: '#ec4899', emoji: '👩‍🔬', tiredEmoji: '😮‍💨' },
  pilot: { hair: '#1e293b', skin: '#ffd1a4', shirt: '#0f172a', emoji: '🛠️', tiredEmoji: '🥴' },
  girl2: { hair: '#f59e0b', skin: '#ffe0bd', shirt: '#10b981', emoji: '👩‍🎨', tiredEmoji: '🥱' },
  old: { hair: '#94a3b8', skin: '#ffd1a4', shirt: '#854d0e', emoji: '👴', tiredEmoji: '👴' },
  sales: { hair: '#1e293b', skin: '#ffd1a4', shirt: '#6366f1', emoji: '💼', tiredEmoji: '😵' },
  glasses: { hair: '#64748b', skin: '#ffe0bd', shirt: '#8b5cf6', emoji: '🧑‍🏫', tiredEmoji: '😫' },
  mecha: { hair: '#0284c7', skin: '#cbd5e1', shirt: '#0284c7', emoji: '🤖', tiredEmoji: '🪫' },
};

export const PixelOfficeCanvas: React.FC<PixelOfficeCanvasProps> = ({
  staff,
  currentProject,
  facilities,
  officeLevel,
  onStaffClick,
  onProjectClick,
  onTapBuild,
  onEnergizeStaff,
}) => {
  const [selectedStaffMsg, setSelectedStaffMsg] = useState<{ id: string; text: string } | null>(null);
  const [floatingParticles, setFloatingParticles] = useState<
    { id: number; x: number; y: number; text: string; color: string }[]
  >([]);

  // オフィスの外観テーマ (あたたかみのあるドット絵パステル調)
  const officeThemes = {
    1: {
      name: '下町の町工場ガレージ',
      bg: 'bg-[#f4ebd0]',
      wall: 'bg-[#b08968]',
      floorPattern: 'radial-gradient(#d5bdaf 1.5px, transparent 1.5px)',
    },
    2: {
      name: 'プレハブ航空研究所',
      bg: 'bg-[#e8f0fe]',
      wall: 'bg-[#7ba4b8]',
      floorPattern: 'radial-gradient(#b8d8d8 1.5px, transparent 1.5px)',
    },
    3: {
      name: '最新ハイテク開発センター',
      bg: 'bg-[#f0f9ff]',
      wall: 'bg-[#38bdf8]',
      floorPattern: 'radial-gradient(#bae6fd 1.5px, transparent 1.5px)',
    },
    4: {
      name: '超高層メガエアロタワー',
      bg: 'bg-[#faf5ff]',
      wall: 'bg-[#c084fc]',
      floorPattern: 'radial-gradient(#e9d5ff 1.5px, transparent 1.5px)',
    },
  };

  const theme = officeThemes[officeLevel];
  const purchasedFacilities = facilities.filter((f) => f.count > 0);

  // 社員クリック時のセリフ
  const handleStaffClick = (member: StaffMember, e: React.MouseEvent) => {
    e.stopPropagation();
    retroSound.playClick();

    const isTired = member.hp <= 30;
    const isVeryTired = member.hp <= 15;

    let text = '';
    if (isVeryTired) {
      if (member.job === 'prod_tech') {
        text = '「製造ラインのトラブルシューティングで限界です…休ませて…🛠️」';
      } else if (member.job === 'tech_researcher') {
        text = '「研究データの分析で頭がパンクしそう…少し目を閉じます…🔬」';
      } else {
        text = '「もう目が回りそう…HPが底をつきました…🥤エナドリを…」';
      }
    } else if (isTired) {
      if (member.job === 'prod_tech') {
        text = '「図面チェックが続いて肩がバキバキ！お茶飲んできます🍵」';
      } else {
        text = '「ふぅ〜ちょっと集中力が切れてきました。マッサージチェア行こうかな😴」';
      }
    } else if (member.aura) {
      text = '「航空工学の神が降りてきたぞぉぉ！最高の設計が完成する！🔥」';
    } else {
      if (member.job === 'prod_tech') {
        text = '「公差と安全率よし！この構造なら歩留まり100%で量産できます！」';
      } else if (member.job === 'tech_researcher') {
        text = '「最新複合材の風洞試験データ、想定以上の揚抗比をマークしました！」';
      } else if (member.job === 'designer') {
        text = '「主翼のアスペクト比と翼端渦を最小化するCADモデルが完成！」';
      } else {
        const quotes = [
          '「このキャビンの静粛性、世界一を狙えますよ！」',
          '「いいアイデアがピコーンと閃きました！」',
          '「海外エアラインへの納入提案書を準備完了です！」',
        ];
        text = quotes[Math.floor(Math.random() * quotes.length)];
      }
    }

    setSelectedStaffMsg({ id: member.id, text });
    
    // パーティクル発生
    const newP = {
      id: generateUniqueId('ptcl'),
      x: e.clientX - 20,
      y: e.clientY - 40,
      text: isTired ? '💭 疲労中…' : '❤️ やる気UP!',
      color: isTired ? 'text-amber-400 font-bold' : 'text-red-500 font-bold',
    };
    setFloatingParticles((prev) => [...prev, newP]);
    setTimeout(() => {
      setFloatingParticles((prev) => prev.filter((p) => p.id !== newP.id));
    }, 1200);

    setTimeout(() => {
      setSelectedStaffMsg(null);
    }, 3500);

    onStaffClick(member);
  };

  // 開発中の飛行機組み立て段階 (0〜4)
  const getPlaneBuildStage = (prog: number) => {
    if (prog < 25) return 1; // 骨組みフレーム
    if (prog < 50) return 2; // 主翼・胴体
    if (prog < 75) return 3; // エンジン・尾翼
    if (prog < 95) return 4; // 塗装＆デバッグ
    return 5; // 完成！
  };

  return (
    <div
      id="pixel-office-container"
      className="relative w-full h-[430px] md:h-[480px] rounded-3xl overflow-hidden border-4 border-[#3e2723] shadow-2xl bg-[#34495e] select-none flex flex-col justify-between"
      style={{
        imageRendering: 'pixelated',
      }}
    >
      {/* 1. 上空の窓 (流れるドット雲＆青空) */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#4aa3df] to-[#87ceeb] border-b-4 border-[#2c3e50] overflow-hidden">
        {/* 窓枠 */}
        <div className="absolute inset-0 flex justify-around pointer-events-none">
          <div className="w-1 bg-[#2c3e50]/40 h-full"></div>
          <div className="w-1 bg-[#2c3e50]/40 h-full"></div>
          <div className="w-1 bg-[#2c3e50]/40 h-full"></div>
          <div className="w-1 bg-[#2c3e50]/40 h-full"></div>
        </div>

        {/* ドットの雲 */}
        <div className="absolute top-3 left-10 text-white text-2xl animate-pulse opacity-90">☁️</div>
        <div className="absolute top-8 left-1/3 text-white text-3xl opacity-80">☁️</div>
        <div className="absolute top-4 right-16 text-white text-2xl opacity-90">☁️</div>

        {/* 遠くを飛ぶミニ飛行機 */}
        <div className="absolute top-6 -left-20 animate-[marquee_18s_linear_infinite] text-xl opacity-80">
          ✈️💨
        </div>

        {/* 購入施設・設置アイテムバッジ一覧 (メイン画面で見える化) */}
        <div className="absolute bottom-1 left-2 right-48 flex items-center gap-1.5 overflow-x-auto no-scrollbar z-10 py-0.5">
          {purchasedFacilities.length > 0 ? (
            purchasedFacilities.map((f) => (
              <div
                key={f.id}
                title={`${f.name} (設置数: ${f.count}個)`}
                className="bg-black/50 backdrop-blur-xs text-white text-[10px] px-1.5 py-0.5 rounded-md border border-white/20 flex items-center gap-1 shrink-0 font-['DotGothic16',sans-serif]"
              >
                <span>{f.icon}</span>
                <span className="font-mono font-bold text-amber-300">×{f.count}</span>
              </div>
            ))
          ) : (
            <span className="text-[10px] text-white/70 bg-black/30 px-2 py-0.5 rounded font-['DotGothic16',sans-serif]">
              🛋️ ショップで家具・設備を設置可能
            </span>
          )}
        </div>

        {/* 右上のエナドリ差し入れボタン */}
        {onEnergizeStaff && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEnergizeStaff();
            }}
            title="スタッフ全員のHPを全回復 ($0.5M)"
            className="absolute top-2 right-2 z-20 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-xl shadow-md border border-amber-300 flex items-center gap-1 active:scale-95 transition font-['DotGothic16',sans-serif] cursor-pointer"
          >
            <span>🥤</span>
            <span>エナドリ差し入れ ($0.5M)</span>
          </button>
        )}
      </div>

      {/* 2. オフィスフロア本体 */}
      <div
        className={`relative mt-24 flex-1 p-3 flex flex-col justify-between ${theme.bg}`}
        style={{
          backgroundImage: theme.floorPattern,
          backgroundSize: '16px 16px',
        }}
      >
        {/* 開発機体ハンガー・組み立てステージ (中央上部) */}
        <div
          onClick={onProjectClick}
          className="relative bg-black/40 border-2 border-[#f39c12] rounded-2xl p-2.5 cursor-pointer transition hover:bg-black/50 shadow-inner group"
        >
          {currentProject ? (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-white text-xs font-bold font-['DotGothic16',sans-serif]">
                <div className="flex items-center gap-2">
                  <span className="text-amber-400 animate-pulse">🛠️ 開発中:</span>
                  <span className="text-sm font-black text-amber-300 underline">
                    {currentProject.name}
                  </span>
                  <span className="text-[10px] bg-cyan-700/80 px-1.5 py-0.5 rounded text-cyan-100">
                    {currentProject.category.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-emerald-300">
                    進捗: {Math.floor(currentProject.progress)}%
                  </span>
                  {currentProject.bugs > 0 ? (
                    <span className="text-[10px] bg-red-600 px-1.5 py-0.5 rounded text-white font-mono animate-bounce">
                      ⚠️ バグ:{currentProject.bugs}件
                    </span>
                  ) : (
                    <span className="text-[10px] bg-emerald-700 px-1.5 py-0.5 rounded text-emerald-100 font-mono">
                      ✓ バグ0
                    </span>
                  )}
                </div>
              </div>

              {/* 進捗ゲージバー */}
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-600">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${currentProject.progress}%` }}
                />
              </div>

              {/* 機体組み立てビジュアル (5段階) */}
              <div className="flex items-center justify-between text-center py-1">
                <div className="text-2xl animate-pulse">
                  {getPlaneBuildStage(currentProject.progress) === 1 && '🦴 骨組みフレーム'}
                  {getPlaneBuildStage(currentProject.progress) === 2 && '✈️ 主翼・胴体接合'}
                  {getPlaneBuildStage(currentProject.progress) === 3 && '⚙️ 高出力エンジン搭載'}
                  {getPlaneBuildStage(currentProject.progress) === 4 && '🎨 キャビン・TC検査'}
                  {getPlaneBuildStage(currentProject.progress) === 5 && '👑 TC合格・ロールアウト!'}
                </div>

                <div className="flex gap-2 text-[10px] font-mono text-slate-200">
                  <span className="text-cyan-300">速:{currentProject.speedPoints}</span>
                  <span className="text-pink-300">快:{currentProject.comfortPoints}</span>
                  <span className="text-emerald-300">安:{currentProject.safetyPoints}</span>
                  <span className="text-amber-300">美:{currentProject.designPoints}</span>
                </div>
              </div>

              {/* 応援タップガイド */}
              <div className="flex justify-between items-center text-[10px] text-amber-200 bg-black/30 px-2 py-0.5 rounded-lg">
                <span>🔨 クリックで手動組み立て加速 (+2%)</span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    onProjectClick();
                  }}
                  className="underline hover:text-white cursor-pointer font-bold"
                >
                  🛠️ 司令室・詳細 ❯
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-3 space-y-1.5">
              <div className="text-3xl animate-bounce">📋 ✈️</div>
              <h4 className="text-sm font-bold text-[#f1c40f] font-['DotGothic16',sans-serif]">
                【ハンガー待機中】新しい飛行機を企画開発しましょう！
              </h4>
              <p className="text-[11px] text-slate-300">ここをクリックして企画会議をはじめます</p>
            </div>
          )}
        </div>

        {/* 4. 社員たちのデスク＆作業・疲労アニメーション (下部) */}
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2 pt-2">
          {staff.map((member) => {
            const style = AVATAR_STYLES[member.avatar] || AVATAR_STYLES.boy1;
            const isMsgShowing = selectedStaffMsg?.id === member.id;
            const isTired = member.hp <= 35;
            const isVeryTired = member.hp <= 15;
            const isResting = member.state === 'resting' || member.hp <= 10;

            return (
              <div
                key={member.id}
                onClick={(e) => handleStaffClick(member, e)}
                className={`relative bg-white/95 p-1.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col items-center justify-between shadow-md hover:scale-105 ${
                  member.aura
                    ? 'border-red-500 ring-4 ring-red-400 bg-amber-50 animate-pulse'
                    : isVeryTired
                    ? 'border-red-600 bg-red-50 animate-bounce'
                    : isTired
                    ? 'border-amber-500 bg-amber-50/80'
                    : 'border-slate-700 hover:border-amber-500'
                }`}
              >
                {/* 状態バッジ（頭上） */}
                {member.aura ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs bg-red-600 text-white px-1.5 py-0.2 rounded-full font-bold animate-bounce shadow">
                    🔥激熱
                  </span>
                ) : isVeryTired ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] bg-red-600 text-white px-1.5 py-0.2 rounded-full font-bold animate-pulse shadow font-['DotGothic16',sans-serif]">
                    😵限界!
                  </span>
                ) : isTired ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] bg-amber-500 text-white px-1 rounded-full font-bold shadow font-['DotGothic16',sans-serif]">
                    💦疲労
                  </span>
                ) : isResting ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] bg-blue-500 text-white px-1 rounded-full font-bold shadow font-['DotGothic16',sans-serif]">
                    💤休息中
                  </span>
                ) : null}

                {/* セリフ・フキダシ */}
                {isMsgShowing && (
                  <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-[#fffdf5] text-[#4e342e] text-[9px] px-3 py-1.5 rounded-2xl border-2 border-amber-400 whitespace-nowrap z-40 shadow-xl font-['DotGothic16',sans-serif] animate-bounce">
                    {selectedStaffMsg.text}
                  </div>
                )}

                {/* 状態フキダシ (💡ひらめき / 💤居眠り / 🥤休憩) */}
                {member.state === 'idea' && (
                  <span className="absolute -top-2 right-0 text-sm animate-bounce">💡</span>
                )}

                {/* ドット絵風ちびキャラ (疲労時は表情変化＆フラフラ) */}
                <div className={`text-2xl my-0.5 ${isVeryTired ? 'animate-pulse opacity-80' : ''}`}>
                  {isVeryTired ? style.tiredEmoji : style.emoji}
                </div>

                {/* デスク＆PC (かわいいウッド調) */}
                <div className="w-full bg-[#a1887f] border border-[#6d4c41] rounded-lg p-0.5 text-center text-[8px] font-bold text-white shadow-xs font-['DotGothic16',sans-serif]">
                  <div className="truncate flex items-center justify-center gap-0.5">
                    {member.job === 'prod_tech' ? '🛠️' : member.job === 'tech_researcher' ? '🔬' : '💻'}
                    <span>{member.name.split(' ')[0]}</span>
                  </div>
                  <div className="text-[7px] text-amber-100 truncate opacity-90">
                    {JOB_INFO[member.job]?.title || member.job}
                  </div>
                </div>

                {/* 体力バー ＆ 残量表示 */}
                <div className="w-full mt-1">
                  <div className="flex justify-between items-center text-[7px] font-mono text-slate-600 font-bold px-0.5">
                    <span>HP</span>
                    <span className={isVeryTired ? 'text-red-600 font-black animate-pulse' : isTired ? 'text-amber-600' : 'text-emerald-700'}>
                      {member.hp}/{member.maxHp}
                    </span>
                  </div>
                  <div className="w-full bg-amber-100/80 h-1.5 rounded-full overflow-hidden border border-amber-300">
                    <div
                      className={`h-full transition-all duration-300 ${
                        member.hp > 35 ? 'bg-emerald-500' : member.hp > 15 ? 'bg-amber-500' : 'bg-red-500 animate-pulse'
                      }`}
                      style={{ width: `${Math.max(5, (member.hp / member.maxHp) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {/* 空席の机 */}
          {Array.from({ length: Math.max(0, (officeLevel === 1 ? 3 : officeLevel === 2 ? 5 : officeLevel === 3 ? 6 : 8) - staff.length) }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="bg-white/40 border-2 border-dashed border-amber-400/60 rounded-xl p-2 flex flex-col items-center justify-center opacity-75 text-amber-900 shadow-2xs"
            >
              <span className="text-xl">🪑</span>
              <span className="text-[9px] font-bold font-['DotGothic16',sans-serif] text-amber-800">空きデスク</span>
            </div>
          ))}
        </div>
      </div>

      {/* フローティングパーティクル */}
      {floatingParticles.map((p) => (
        <div
          key={p.id}
          className={`fixed pointer-events-none z-50 text-xs animate-bounce font-['DotGothic16',sans-serif] ${p.color}`}
          style={{ left: p.x, top: p.y }}
        >
          {p.text}
        </div>
      ))}
    </div>
  );
};
