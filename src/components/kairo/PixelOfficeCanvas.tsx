import React, { useEffect, useState } from 'react';
import { StaffMember, AircraftProject, FacilityItem } from '../../types/game';
import { retroSound } from '../../utils/audio';

interface PixelOfficeCanvasProps {
  staff: StaffMember[];
  currentProject: AircraftProject | null;
  facilities: FacilityItem[];
  officeLevel: 1 | 2 | 3 | 4;
  onStaffClick: (staff: StaffMember) => void;
  onProjectClick: () => void;
}

// ドット絵風のアバター描画用カラーと表情
const AVATAR_STYLES: Record<string, { hair: string; skin: string; shirt: string; emoji: string }> = {
  boy1: { hair: '#4a2810', skin: '#ffd1a4', shirt: '#3b82f6', emoji: '🧑‍💻' },
  girl1: { hair: '#e11d48', skin: '#ffe0bd', shirt: '#ec4899', emoji: '👩‍🔬' },
  pilot: { hair: '#1e293b', skin: '#ffd1a4', shirt: '#0f172a', emoji: '👨‍✈️' },
  girl2: { hair: '#f59e0b', skin: '#ffe0bd', shirt: '#10b981', emoji: '👩‍🎨' },
  old: { hair: '#94a3b8', skin: '#ffd1a4', shirt: '#854d0e', emoji: '👴' },
  sales: { hair: '#1e293b', skin: '#ffd1a4', shirt: '#6366f1', emoji: '🤵' },
  glasses: { hair: '#64748b', skin: '#ffe0bd', shirt: '#8b5cf6', emoji: '🧑‍🏫' },
  mecha: { hair: '#0284c7', skin: '#cbd5e1', shirt: '#0284c7', emoji: '🤖' },
};

export const PixelOfficeCanvas: React.FC<PixelOfficeCanvasProps> = ({
  staff,
  currentProject,
  facilities,
  officeLevel,
  onStaffClick,
  onProjectClick,
}) => {
  const [selectedStaffMsg, setSelectedStaffMsg] = useState<{ id: string; text: string } | null>(null);
  const [floatingParticles, setFloatingParticles] = useState<
    { id: number; x: number; y: number; text: string; color: string }[]
  >([]);

  // オフィスの外観テーマ
  const officeThemes = {
    1: { name: '下町の町工場ガレージ', bg: 'bg-[#d2b48c]', wall: 'bg-[#b8860b]', floorPattern: 'radial-gradient(#a0522d 1px, transparent 1px)' },
    2: { name: 'プレハブ航空研究所', bg: 'bg-[#e2e8f0]', wall: 'bg-[#64748b]', floorPattern: 'radial-gradient(#94a3b8 1px, transparent 1px)' },
    3: { name: '最新ハイテク開発センター', bg: 'bg-[#f1f5f9]', wall: 'bg-[#3b82f6]', floorPattern: 'radial-gradient(#60a5fa 1px, transparent 1px)' },
    4: { name: '超高層メガエアロタワー', bg: 'bg-[#ede9fe]', wall: 'bg-[#7c3aed]', floorPattern: 'radial-gradient(#a78bfa 1px, transparent 1px)' },
  };

  const theme = officeThemes[officeLevel];

  // 社員クリック時のセリフ
  const handleStaffClick = (member: StaffMember, e: React.MouseEvent) => {
    e.stopPropagation();
    retroSound.playClick();
    
    const quotes = [
      '「この主翼の気流設計、完ペキです！」',
      '「いいアイデアがピコーンと閃きました！」',
      '「世界一安全な飛行機にしてみせます！」',
      '「ファーストクラスの座席、最高の座り心地です！」',
      '「ちょっとコーヒー飲んできますね ☕」',
      '「情熱が燃えてきました！🔥」',
    ];
    const text = quotes[Math.floor(Math.random() * quotes.length)];
    setSelectedStaffMsg({ id: member.id, text });
    
    // パーティクル発生
    const newP = {
      id: Date.now() + Math.random(),
      x: e.clientX - 20,
      y: e.clientY - 40,
      text: '❤️ やる気UP!',
      color: 'text-red-500 font-bold',
    };
    setFloatingParticles((prev) => [...prev, newP]);
    setTimeout(() => {
      setFloatingParticles((prev) => prev.filter((p) => p.id !== newP.id));
    }, 1200);

    setTimeout(() => {
      setSelectedStaffMsg(null);
    }, 3000);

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
      className="relative w-full h-[400px] md:h-[460px] rounded-3xl overflow-hidden border-4 border-[#3e2723] shadow-2xl bg-[#34495e] select-none"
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
        <div className="absolute top-6 left-[-60px] text-xl animate-[marquee_18s_linear_infinite]">
          🛫 <span className="text-[10px] text-white/90 bg-black/40 px-1 py-0.5 rounded font-mono">THI-100</span>
        </div>

        {/* オフィス名板 */}
        <div className="absolute top-2 left-3 bg-[#2c3e50] text-[#f1c40f] px-3 py-1 rounded-lg border-2 border-[#f39c12] text-xs font-bold font-['DotGothic16',sans-serif] shadow-md flex items-center gap-1.5">
          <span>🏢</span>
          <span>{theme.name} (Lv.{officeLevel})</span>
        </div>
      </div>

      {/* 2. オフィスフロア (床) */}
      <div
        className="absolute top-24 bottom-0 left-0 right-0 bg-[#e8d8b8] p-4 flex flex-col justify-between"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, #dfcfaf 0, #dfcfaf 10px, #e8d8b8 10px, #e8d8b8 20px)',
        }}
      >
        {/* 施設・家具 (部屋の隅) */}
        <div className="absolute top-2 right-4 flex items-center gap-3">
          {facilities.filter((f) => f.count > 0).map((fac) => (
            <div
              key={fac.id}
              className="bg-white/80 p-2 rounded-xl border-2 border-slate-700 shadow-md text-center hover:scale-110 transition cursor-pointer"
              title={`${fac.name} (${fac.description})`}
            >
              <div className="text-2xl">{fac.icon}</div>
              <span className="text-[9px] font-bold text-slate-800 font-['DotGothic16',sans-serif] block">
                {fac.name.slice(0, 4)}
              </span>
            </div>
          ))}
        </div>

        {/* 3. 中央：開発ステージ (飛行機組み立てハンガー) */}
        <div
          onClick={() => {
            retroSound.playClick();
            onProjectClick();
          }}
          className="mx-auto my-auto w-[90%] max-w-[480px] bg-[#2c3e50]/85 border-4 border-[#f39c12] rounded-2xl p-4 text-white shadow-2xl cursor-pointer hover:border-yellow-300 transition-all group"
        >
          {currentProject ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl animate-bounce">✈️</span>
                  <div>
                    <h3 className="text-sm font-bold text-[#f1c40f] font-['DotGothic16',sans-serif] tracking-wider">
                      【開発中】{currentProject.name}
                    </h3>
                    <span className="text-[10px] text-slate-300">
                      Phase: {currentProject.phase === 'debugging' ? '🛠️ バグ取り＆耐空審査' : '⚙️ 機体設計＆組立'}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold font-mono text-emerald-400">
                    {Math.min(100, Math.floor(currentProject.progress))}%
                  </span>
                </div>
              </div>

              {/* 飛行機の段階別グラフィック */}
              <div className="h-16 bg-[#1a252f] rounded-xl border-2 border-slate-600 flex items-center justify-center relative overflow-hidden">
                {/* 組み立てエフェクト */}
                <div className="text-4xl transition-all duration-500 scale-125">
                  {getPlaneBuildStage(currentProject.progress) === 1 && '📐 🦴 (フレーム設計中)'}
                  {getPlaneBuildStage(currentProject.progress) === 2 && '✈️ 🔧 (主翼・胴体接合)'}
                  {getPlaneBuildStage(currentProject.progress) === 3 && '🚀 ⚡ (エンジン・計器搭載)'}
                  {getPlaneBuildStage(currentProject.progress) === 4 && '🎨 ✨ (塗装＆フライト試験)'}
                  {getPlaneBuildStage(currentProject.progress) === 5 && '🌟 ✈️ (完成・型式認証！)'}
                </div>

                {/* バグ発生中の警告 */}
                {currentProject.bugs > 0 && (
                  <div className="absolute top-1 right-2 bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse flex items-center gap-1 border border-white">
                    <span>🐛 バグ {currentProject.bugs}件</span>
                  </div>
                )}
              </div>

              {/* 開発ゲージバー */}
              <div className="w-full bg-slate-700 h-3 rounded-full overflow-hidden border border-slate-500 p-0.5">
                <div
                  className="bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${currentProject.progress}%` }}
                />
              </div>

              {/* 4大パラメーターのドット表示 */}
              <div className="grid grid-cols-4 gap-1 text-[10px] font-mono font-bold text-center">
                <div className="bg-[#34495e] p-1 rounded border border-slate-600 text-cyan-300">
                  速度: {currentProject.speedPoints}
                </div>
                <div className="bg-[#34495e] p-1 rounded border border-slate-600 text-pink-300">
                  快適: {currentProject.comfortPoints}
                </div>
                <div className="bg-[#34495e] p-1 rounded border border-slate-600 text-emerald-300">
                  安全: {currentProject.safetyPoints}
                </div>
                <div className="bg-[#34495e] p-1 rounded border border-slate-600 text-amber-300">
                  空力: {currentProject.designPoints}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 space-y-2">
              <div className="text-3xl animate-bounce">📋 ✈️</div>
              <h4 className="text-sm font-bold text-[#f1c40f] font-['DotGothic16',sans-serif]">
                【ハンガー待機中】新しい飛行機を企画開発しましょう！
              </h4>
              <p className="text-[11px] text-slate-300">ここをクリックして企画会議をはじめます</p>
            </div>
          )}
        </div>

        {/* 4. 社員たちのデスク＆作業アニメーション (下部) */}
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2 pt-2">
          {staff.map((member, idx) => {
            const style = AVATAR_STYLES[member.avatar] || AVATAR_STYLES.boy1;
            const isMsgShowing = selectedStaffMsg?.id === member.id;

            return (
              <div
                key={member.id}
                onClick={(e) => handleStaffClick(member, e)}
                className={`relative bg-white/90 p-2 rounded-xl border-2 transition-all cursor-pointer flex flex-col items-center justify-between shadow-md hover:scale-105 ${
                  member.aura
                    ? 'border-red-500 ring-4 ring-red-400 bg-amber-50 animate-pulse'
                    : 'border-slate-700 hover:border-amber-500'
                }`}
              >
                {/* 情熱オーラ演出 */}
                {member.aura && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-sm animate-bounce">
                    🔥
                  </span>
                )}

                {/* セリフ・フキダシ */}
                {isMsgShowing && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-[#2c3e50] text-white text-[9px] px-2 py-1 rounded-lg border border-yellow-400 whitespace-nowrap z-30 shadow-lg font-['DotGothic16',sans-serif]">
                    {selectedStaffMsg.text}
                  </div>
                )}

                {/* 状態フキダシ (💡ひらめき / 💤居眠り / 🥤休憩) */}
                {member.state === 'idea' && (
                  <span className="absolute -top-2 right-0 text-sm animate-bounce">💡</span>
                )}
                {member.state === 'sleeping' && (
                  <span className="absolute -top-2 right-0 text-xs text-slate-500 font-bold">💤</span>
                )}

                {/* ドット絵風ちびキャラ */}
                <div className="text-2xl my-0.5">{style.emoji}</div>

                {/* デスク＆PC */}
                <div className="w-full bg-[#8d6e63] border border-[#5d4037] rounded p-0.5 text-center text-[8px] font-bold text-white shadow-inner font-['DotGothic16',sans-serif]">
                  💻 {member.name.split(' ')[0]}
                </div>

                {/* 体力バー */}
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1 border border-slate-400">
                  <div
                    className={`h-full ${
                      member.hp > 40 ? 'bg-emerald-500' : member.hp > 15 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${(member.hp / member.maxHp) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}

          {/* 空席の机 */}
          {Array.from({ length: Math.max(0, (officeLevel === 1 ? 3 : officeLevel === 2 ? 5 : officeLevel === 3 ? 6 : 8) - staff.length) }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="bg-black/10 border-2 border-dashed border-slate-500 rounded-xl p-2 flex flex-col items-center justify-center opacity-60 text-slate-700"
            >
              <span className="text-xl">🪑</span>
              <span className="text-[9px] font-bold font-['DotGothic16',sans-serif]">空席</span>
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
