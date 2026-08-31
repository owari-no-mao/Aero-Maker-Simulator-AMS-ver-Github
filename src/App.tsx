import React, { useState, useEffect, useRef } from 'react';
import {
  KairoGameState,
  AircraftCategory,
  AircraftConcept,
  StaffMember,
  GameSpeed,
  AircraftProject,
} from './types/game';
import {
  INITIAL_STAFF,
  INITIAL_FACILITIES,
  INITIAL_AIRLINES,
  AIRCRAFT_CATEGORIES,
  AIRCRAFT_CONCEPTS,
  TRAINING_MENU,
} from './data/gameData';
import { retroSound } from './utils/audio';
import { PixelOfficeCanvas } from './components/kairo/PixelOfficeCanvas';
import { TopStatusBar } from './components/kairo/TopStatusBar';
import { BottomCommandBar } from './components/kairo/BottomCommandBar';
import { ProjectPlannerModal } from './components/kairo/ProjectPlannerModal';
import { ReviewResultModal } from './components/kairo/ReviewResultModal';
import { StaffManagerModal } from './components/kairo/StaffManagerModal';
import { ShopAndOfficeModal } from './components/kairo/ShopAndOfficeModal';
import { SalesAndAirlinesModal } from './components/kairo/SalesAndAirlinesModal';
import { AirshowGrandPrixModal } from './components/kairo/AirshowGrandPrixModal';
import { NewsLogModal } from './components/kairo/NewsLogModal';

export const App: React.FC = () => {
  // メインゲームステート
  const [gameState, setGameState] = useState<KairoGameState>({
    companyName: '大空エアロスペース',
    year: 1,
    month: 4,
    week: 1,
    funds: 30.0, // $30.0M
    researchPoints: 20,
    fame: 10,
    fans: 150,
    officeLevel: 1,
    maxDesks: 3,
    staff: INITIAL_STAFF,
    currentProject: null,
    completedAircraft: [],
    facilities: INITIAL_FACILITIES,
    airlines: INITIAL_AIRLINES,
    newsLog: [
      {
        id: 'news_1',
        year: 1,
        month: 4,
        title: '大空エアロスペース 創業！',
        description: '下町の小さなガレージから、世界の大空を目指す航空機メーカーが誕生しました。',
        type: 'event',
      },
    ],
    trophies: [],
    gameSpeed: 1,
    totalPlanesSold: 0,
    totalRevenueEarned: 0,
    hallOfFameCount: 0,
  });

  // モーダル管理
  const [activeModal, setActiveModal] = useState<
    'planner' | 'review' | 'staff' | 'shop' | 'sales' | 'airshow' | 'news' | null
  >(null);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bgmPlaying, setBgmPlaying] = useState(false);

  // 開発完了時のレビュー待ちプロジェクト
  const [reviewPendingProject, setReviewPendingProject] = useState<AircraftProject | null>(null);

  // ゲームループタイマー
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  useEffect(() => {
    if (gameState.gameSpeed === 0) return;

    const intervalMs = gameState.gameSpeed === 1 ? 1200 : gameState.gameSpeed === 2 ? 600 : 300;

    const timer = setInterval(() => {
      tickGameWeek();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [gameState.gameSpeed]);

  // 1週間進行ごとのゲームロジック
  const tickGameWeek = () => {
    setGameState((prev) => {
      let nextWeek = (prev.week + 1) as 1 | 2 | 3 | 4;
      let nextMonth = prev.month;
      let nextYear = prev.year;
      let isNewMonth = false;

      if (nextWeek > 4) {
        nextWeek = 1;
        nextMonth += 1;
        isNewMonth = true;
        if (nextMonth > 12) {
          nextMonth = 1;
          nextYear += 1;
        }
      }

      let newFunds = prev.funds;
      let newRP = prev.researchPoints;
      let newFans = prev.fans;
      let newFame = prev.fame;
      let newTotalSold = prev.totalPlanesSold;
      let newTotalRev = prev.totalRevenueEarned;

      // 1. 開発中プロジェクトの進捗計算
      let updatedProject = prev.currentProject ? { ...prev.currentProject } : null;

      // 社員たちの状態更新
      const updatedStaff = prev.staff.map((member) => {
        let memberHp = member.hp;
        let memberState = member.state;
        let memberAura = member.aura;

        // オーラ発動チャンス (10%)
        if (!memberAura && Math.random() < 0.08) {
          memberAura = true;
          retroSound.playAura();
        } else if (memberAura && Math.random() < 0.25) {
          memberAura = false;
        }

        if (updatedProject && updatedProject.phase !== 'completed') {
          // 作業によるポイント蓄積
          if (memberHp > 10) {
            memberHp = Math.max(5, memberHp - (memberAura ? 6 : 4));
            memberState = memberAura ? 'burning' : 'working';

            const mult = memberAura ? 2.5 : 1.0;
            const spdGain = Math.floor((member.design * 0.25 + 1) * mult);
            const comfGain = Math.floor((member.sense * 0.25 + 1) * mult);
            const safeGain = Math.floor((member.tech * 0.25 + 1) * mult);
            const desGain = Math.floor(((member.design + member.sense) * 0.15 + 1) * mult);

            updatedProject.speedPoints += spdGain;
            updatedProject.comfortPoints += comfGain;
            updatedProject.safetyPoints += safeGain;
            updatedProject.designPoints += desGain;

            // 進行度UP
            const progressGain = (1.5 + member.tech * 0.05) * (memberAura ? 1.8 : 1.0);
            updatedProject.progress = Math.min(100, updatedProject.progress + progressGain);

            // バグ発生判定 (進行度80%未満)
            if (updatedProject.progress < 80 && Math.random() < 0.12) {
              updatedProject.bugs += 1;
              retroSound.playBug();
            }

            // バグ取り (80%以降はデバッグフェーズ)
            if (updatedProject.progress >= 80 && updatedProject.bugs > 0) {
              updatedProject.phase = 'debugging';
              if (Math.random() < 0.45) {
                updatedProject.bugs = Math.max(0, updatedProject.bugs - 1);
                updatedProject.fixedBugs += 1;
                retroSound.playFixBug();
              }
            }

            // ひらめき研究P獲得
            if (Math.random() < 0.1) {
              memberState = 'idea';
              newRP += Math.floor(Math.random() * 3) + 1;
            }
          } else {
            // 休憩・回復
            memberState = 'resting';
            memberHp = Math.min(member.maxHp, memberHp + 20);
          }
        } else {
          // プロジェクト待機中は体力回復
          memberHp = Math.min(member.maxHp, memberHp + 15);
          memberState = 'resting';
        }

        return {
          ...member,
          hp: memberHp,
          state: memberState,
          aura: memberAura,
        };
      });

      // 開発完了判定 (進行度100% かつ バグ0)
      if (updatedProject && updatedProject.progress >= 100 && updatedProject.bugs === 0 && updatedProject.phase !== 'completed') {
        updatedProject.phase = 'completed';
        
        // メディア審査スコア計算 (40点満点)
        const totalRaw = updatedProject.speedPoints + updatedProject.comfortPoints + updatedProject.safetyPoints + updatedProject.designPoints;
        const baseScore = Math.min(38, Math.max(18, Math.floor(totalRaw / 12) + 16));
        
        const s1 = Math.min(10, Math.max(4, Math.floor(baseScore / 4 + (Math.random() * 3 - 1))));
        const s2 = Math.min(10, Math.max(4, Math.floor(baseScore / 4 + (Math.random() * 3 - 1))));
        const s3 = Math.min(10, Math.max(4, Math.floor(baseScore / 4 + (Math.random() * 3 - 1))));
        const s4 = Math.min(10, Math.max(4, Math.floor(baseScore / 4 + (Math.random() * 3 - 1))));
        const total = s1 + s2 + s3 + s4;
        const hallOfFame = total >= 32;

        updatedProject.reviews = {
          critic1: { name: '月刊エアライン', score: s1, comment: s1 >= 8 ? '空力と航続距離のバランスが圧巻！' : '堅実な仕上がりだが驚きは少ない。' },
          critic2: { name: '週刊つばさ', score: s2, comment: s2 >= 8 ? 'キャビンの静粛性と座り心地が最高！' : '標準的な快適性です。' },
          critic3: { name: '航空経済新聞', score: s3, comment: s3 >= 8 ? '運航コストが低く、エアライン殺到必至！' : '価格競争力にやや課題あり。' },
          critic4: { name: '辛口ベテラン機長', score: s4, comment: s4 >= 8 ? '操縦応答性が極めてリニアで素晴らしい機体だ。' : '悪天候時の安定性をもう少し見たい。' },
          totalScore: total,
          hallOfFame,
        };

        setReviewPendingProject(updatedProject);
        setActiveModal('review');
      }

      // 2. 完成した飛行機の自動販売（エアライン納入）
      const updatedCompleted = prev.completedAircraft.map((plane) => {
        // 月次販売
        if (isNewMonth && !plane.isDiscontinued) {
          const popularity = (plane.reviews?.totalScore || 24) * 0.2 + (prev.fame * 0.05);
          const monthlySold = Math.max(1, Math.floor(Math.random() * 3 + popularity * 0.5));
          const monthRev = monthlySold * (plane.unitPrice - plane.unitCost);
          
          newFunds += monthRev;
          newTotalSold += monthlySold;
          newTotalRev += monthRev;
          newFans += monthlySold * 12;

          return {
            ...plane,
            salesVolume: plane.salesVolume + monthlySold,
            revenue: plane.revenue + monthRev,
            activeMonths: plane.activeMonths + 1,
          };
        }
        return plane;
      });

      // 3. 月初の経費引き落とし (給与＋施設維持費)
      if (isNewMonth) {
        const totalSalary = prev.staff.reduce((sum, s) => sum + s.salary, 0);
        const totalMaint = prev.facilities.reduce((sum, f) => sum + f.maintenanceCost * f.count, 0);
        newFunds = Math.max(0.1, newFunds - (totalSalary + totalMaint));

        // ランダムイベントニュース
        if (Math.random() < 0.3) {
          const events = [
            { title: '地方路線への旅行需要が急増！', desc: '観光ブームにより各エアラインの機体発注が活発化しています。', type: 'boom' },
            { title: '次世代エコ航空機フォーラム開催', desc: '低燃費航空機への注目が高まっています。', type: 'market' },
            { title: '航空専門誌で自社が特集されました！', desc: '知名度が上がり、ファン数が増加しました！', type: 'award' },
          ];
          const ev = events[Math.floor(Math.random() * events.length)];
          prev.newsLog.unshift({
            id: `news_${Date.now()}`,
            year: nextYear,
            month: nextMonth,
            title: ev.title,
            description: ev.desc,
            type: ev.type as any,
          });
          newFame += 5;
        }
      }

      return {
        ...prev,
        year: nextYear,
        month: nextMonth,
        week: nextWeek,
        funds: Number(newFunds.toFixed(2)),
        researchPoints: newRP,
        fame: newFame,
        fans: newFans,
        staff: updatedStaff,
        currentProject: updatedProject,
        completedAircraft: updatedCompleted,
        totalPlanesSold: newTotalSold,
        totalRevenueEarned: Number(newTotalRev.toFixed(1)),
      };
    });
  };

  // 新規開発スタート
  const handleStartDevelopment = (
    name: string,
    category: AircraftCategory,
    concept: AircraftConcept,
    leaderStaffId: string,
    budget: number
  ) => {
    const catData = AIRCRAFT_CATEGORIES.find((c) => c.id === category)!;
    const conData = AIRCRAFT_CONCEPTS.find((c) => c.id === concept)!;
    const leader = gameState.staff.find((s) => s.id === leaderStaffId);

    const newProj: AircraftProject = {
      id: `proj_${Date.now()}`,
      name,
      category,
      concept,
      leaderStaffId,
      progress: 0,
      phase: 'developing',
      speedPoints: Math.floor(leader ? leader.design * 0.4 : 5),
      comfortPoints: Math.floor(leader ? leader.sense * 0.4 : 5),
      safetyPoints: Math.floor(leader ? leader.tech * 0.4 : 5),
      designPoints: Math.floor(leader ? (leader.design + leader.sense) * 0.2 : 5),
      bugs: 0,
      fixedBugs: 0,
      budget,
      spentFunds: budget,
      unitPrice: catData.basePrice,
      unitCost: Number((catData.basePrice * 0.55).toFixed(1)),
      salesVolume: 0,
      revenue: 0,
      activeMonths: 0,
      isDiscontinued: false,
    };

    setGameState((prev) => ({
      ...prev,
      funds: Number((prev.funds - budget).toFixed(2)),
      currentProject: newProj,
      newsLog: [
        {
          id: `news_${Date.now()}`,
          year: prev.year,
          month: prev.month,
          title: `新機種「${name}」の開発プロジェクト始動！`,
          description: `${catData.name}（${conData.name}）の設計・開発を開始しました。`,
          type: 'event',
        },
        ...prev.newsLog,
      ],
    }));
  };

  // 審査完了・発売開始
  const handleConfirmReview = () => {
    if (!reviewPendingProject) return;

    setGameState((prev) => {
      const isHallOfFame = reviewPendingProject.reviews?.hallOfFame;
      return {
        ...prev,
        currentProject: null,
        completedAircraft: [reviewPendingProject, ...prev.completedAircraft],
        fame: prev.fame + (isHallOfFame ? 30 : 15),
        fans: prev.fans + (isHallOfFame ? 500 : 200),
        hallOfFameCount: prev.hallOfFameCount + (isHallOfFame ? 1 : 0),
        newsLog: [
          {
            id: `news_${Date.now()}`,
            year: prev.year,
            month: prev.month,
            title: `新型機「${reviewPendingProject.name}」発売開始！`,
            description: `メディア総合評価 ${reviewPendingProject.reviews?.totalScore}点！世界のエアラインへ納入がスタートしました。`,
            type: 'award',
          },
          ...prev.newsLog,
        ],
      };
    });

    setReviewPendingProject(null);
    setActiveModal(null);
  };

  // 社員トレーニング
  const handleTrainStaff = (staffId: string, trainingId: string) => {
    const tr = TRAINING_MENU.find((t) => t.id === trainingId)!;
    setGameState((prev) => {
      const updatedStaff = prev.staff.map((s) => {
        if (s.id === staffId) {
          return {
            ...s,
            level: s.level + 1,
            maxHp: s.maxHp + (tr.statGains.maxHp || 0),
            hp: s.maxHp,
            design: s.design + (tr.statGains.design || 0),
            tech: s.tech + (tr.statGains.tech || 0),
            sense: s.sense + (tr.statGains.sense || 0),
            sales: s.sales + (tr.statGains.sales || 0),
          };
        }
        return s;
      });

      return {
        ...prev,
        funds: Number((prev.funds - tr.cost).toFixed(2)),
        researchPoints: prev.researchPoints - tr.rp,
        staff: updatedStaff,
      };
    });
  };

  // 人材採用
  const handleHireStaff = (candidate: any) => {
    setGameState((prev) => {
      const newStaff: StaffMember = {
        ...candidate,
        id: `staff_${Date.now()}`,
        deskIndex: prev.staff.length,
      };
      return {
        ...prev,
        funds: Number((prev.funds - candidate.salary * 2).toFixed(2)),
        staff: [...prev.staff, newStaff],
        newsLog: [
          {
            id: `news_${Date.now()}`,
            year: prev.year,
            month: prev.month,
            title: `新メンバー「${candidate.name}」が入社しました！`,
            description: `${candidate.job.toUpperCase()}としての活躍が期待されます。`,
            type: 'event',
          },
          ...prev.newsLog,
        ],
      };
    });
  };

  // 施設購入
  const handleBuyFacility = (facId: string) => {
    setGameState((prev) => {
      const fac = prev.facilities.find((f) => f.id === facId)!;
      const updatedFacs = prev.facilities.map((f) =>
        f.id === facId ? { ...f, count: f.count + 1 } : f
      );
      return {
        ...prev,
        funds: Number((prev.funds - fac.cost).toFixed(2)),
        facilities: updatedFacs,
      };
    });
  };

  // オフィス増築
  const handleUpgradeOffice = () => {
    setGameState((prev) => {
      const nextLvl = (prev.officeLevel + 1) as 1 | 2 | 3 | 4;
      const deskMap = { 2: 5, 3: 6, 4: 8 };
      const costs = { 2: 30.0, 3: 80.0, 4: 180.0 };

      return {
        ...prev,
        officeLevel: nextLvl,
        maxDesks: deskMap[nextLvl] || 8,
        funds: Number((prev.funds - (costs[nextLvl] || 50)).toFixed(2)),
        fame: prev.fame + 25,
        newsLog: [
          {
            id: `news_${Date.now()}`,
            year: prev.year,
            month: prev.month,
            title: `本社オフィスを増築・移転しました！`,
            description: `デスク枠が拡張され、より大規模な航空機の開発が可能になりました。`,
            type: 'award',
          },
          ...prev.newsLog,
        ],
      };
    });
  };

  // 航空ショードット出展
  const handleEnterGrandPrix = (modelId: string) => {
    const plane = gameState.completedAircraft.find((m) => m.id === modelId);
    if (!plane) return;

    setGameState((prev) => ({
      ...prev,
      funds: prev.funds + 20.0,
      fame: prev.fame + 40,
      fans: prev.fans + 800,
      trophies: [
        { year: prev.year, title: '最優秀航空機グランプリ賞', modelName: plane.name },
        ...prev.trophies,
      ],
      newsLog: [
        {
          id: `news_${Date.now()}`,
          year: prev.year,
          month: prev.month,
          title: `ワールド・エアログランプリで入賞！`,
          description: `出展した「${plane.name}」が世界中から大絶賛を浴びました！`,
          type: 'award',
        },
        ...prev.newsLog,
      ],
    }));
  };

  return (
    <div className="min-h-screen bg-[#2c3e50] flex flex-col justify-between select-none">
      {/* 1. 上部ステータスバー */}
      <TopStatusBar
        companyName={gameState.companyName}
        year={gameState.year}
        month={gameState.month}
        week={gameState.week}
        funds={gameState.funds}
        researchPoints={gameState.researchPoints}
        fame={gameState.fame}
        fans={gameState.fans}
        gameSpeed={gameState.gameSpeed}
        soundEnabled={soundEnabled}
        bgmPlaying={bgmPlaying}
        onSetGameSpeed={(speed) => setGameState((p) => ({ ...p, gameSpeed: speed }))}
        onToggleSound={() => setSoundEnabled(retroSound.toggleSound())}
        onToggleBgm={() => setBgmPlaying(retroSound.toggleBgm())}
      />

      {/* 2. メインピクセルオフィス＆ハンガー画面 */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-3 flex flex-col justify-center gap-3">
        {/* 最新ニュースティッカー */}
        <div
          onClick={() => {
            retroSound.playClick();
            setActiveModal('news');
          }}
          className="bg-[#1e293b] border-2 border-slate-700 px-3 py-1.5 rounded-2xl flex items-center justify-between text-xs text-slate-300 cursor-pointer hover:border-amber-400 transition"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="bg-red-600 text-white text-[10px] font-black px-1.5 py-0.2 rounded font-['DotGothic16',sans-serif]">
              NEWS
            </span>
            <span className="font-bold truncate text-amber-200">
              {gameState.newsLog[0]?.title} - {gameState.newsLog[0]?.description}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 ml-2 whitespace-nowrap font-mono">
            一覧 ❯
          </span>
        </div>

        {/* 動くピクセルアートオフィス */}
        <PixelOfficeCanvas
          staff={gameState.staff}
          currentProject={gameState.currentProject}
          facilities={gameState.facilities}
          officeLevel={gameState.officeLevel}
          onStaffClick={() => setActiveModal('staff')}
          onProjectClick={() => {
            if (!gameState.currentProject) {
              setActiveModal('planner');
            }
          }}
        />
      </main>

      {/* 3. 下部メインコマンドバー */}
      <BottomCommandBar
        hasActiveProject={!!gameState.currentProject}
        onOpenProjectModal={() => {
          if (!gameState.currentProject) {
            setActiveModal('planner');
          }
        }}
        onOpenStaffModal={() => setActiveModal('staff')}
        onOpenShopModal={() => setActiveModal('shop')}
        onOpenSalesModal={() => setActiveModal('sales')}
        onOpenAirshowModal={() => setActiveModal('airshow')}
        onOpenNewsModal={() => setActiveModal('news')}
      />

      {/* モーダル群 */}
      {activeModal === 'planner' && (
        <ProjectPlannerModal
          staff={gameState.staff}
          funds={gameState.funds}
          researchPoints={gameState.researchPoints}
          officeLevel={gameState.officeLevel}
          onStartDevelopment={handleStartDevelopment}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'review' && reviewPendingProject && (
        <ReviewResultModal
          project={reviewPendingProject}
          onConfirm={handleConfirmReview}
        />
      )}

      {activeModal === 'staff' && (
        <StaffManagerModal
          staff={gameState.staff}
          funds={gameState.funds}
          researchPoints={gameState.researchPoints}
          officeLevel={gameState.officeLevel}
          maxDesks={gameState.maxDesks}
          onTrainStaff={handleTrainStaff}
          onHireStaff={handleHireStaff}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'shop' && (
        <ShopAndOfficeModal
          facilities={gameState.facilities}
          officeLevel={gameState.officeLevel}
          funds={gameState.funds}
          onBuyFacility={handleBuyFacility}
          onUpgradeOffice={handleUpgradeOffice}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'sales' && (
        <SalesAndAirlinesModal
          completedAircraft={gameState.completedAircraft}
          airlines={gameState.airlines}
          totalPlanesSold={gameState.totalPlanesSold}
          totalRevenueEarned={gameState.totalRevenueEarned}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'airshow' && (
        <AirshowGrandPrixModal
          completedAircraft={gameState.completedAircraft}
          year={gameState.year}
          fame={gameState.fame}
          trophies={gameState.trophies}
          onEnterGrandPrix={handleEnterGrandPrix}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'news' && (
        <NewsLogModal
          newsLog={gameState.newsLog}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
};
export default App;
