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
import { generateUniqueId } from './utils/id';
import { PixelOfficeCanvas } from './components/kairo/PixelOfficeCanvas';
import { TopStatusBar } from './components/kairo/TopStatusBar';
import { BottomCommandBar } from './components/kairo/BottomCommandBar';
import { ProjectPlannerModal } from './components/kairo/ProjectPlannerModal';
import { ActiveProjectModal } from './components/kairo/ActiveProjectModal';
import { ReviewResultModal } from './components/kairo/ReviewResultModal';
import { StaffManagerModal } from './components/kairo/StaffManagerModal';
import { ShopAndOfficeModal } from './components/kairo/ShopAndOfficeModal';
import { SalesAndAirlinesModal } from './components/kairo/SalesAndAirlinesModal';
import { AirshowGrandPrixModal } from './components/kairo/AirshowGrandPrixModal';
import { NewsLogModal } from './components/kairo/NewsLogModal';
import { FinanceReportModal } from './components/kairo/FinanceReportModal';

export const App: React.FC = () => {
  // メインゲームステート
  const [gameState, setGameState] = useState<KairoGameState>({
    companyName: '大空エアロスペース',
    year: 1,
    month: 4,
    week: 1,
    funds: 50.0, // $50.0M
    researchPoints: 30,
    fame: 15,
    fans: 200,
    officeLevel: 1,
    maxDesks: 3,
    staff: INITIAL_STAFF,
    currentProject: null,
    completedAircraft: [],
    facilities: INITIAL_FACILITIES,
    airlines: INITIAL_AIRLINES,
    financialHistory: [],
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
    'planner' | 'activeProject' | 'review' | 'staff' | 'shop' | 'sales' | 'airshow' | 'news' | 'finance' | null
  >(null);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundVolume, setSoundVolume] = useState(retroSound.getVolume());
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

      // 施設ボーナスの計算
      const hpFacilityBonus = prev.facilities
        .filter((f) => f.bonusType === 'hp_recovery' && f.count > 0)
        .reduce((sum, f) => sum + f.count * 2, 0);

      const auraFacilityBonus = prev.facilities
        .filter((f) => f.bonusType === 'aura_rate' && f.count > 0)
        .reduce((sum, f) => sum + f.count * 0.015, 0);

      // 社員たちの状態更新
      const updatedStaff = prev.staff.map((member) => {
        let memberHp = member.hp;
        let memberState = member.state;
        let memberAura = member.aura;

        // オーラ発動チャンス (基本4% + 設備ボーナス)
        const auraChance = 0.04 + auraFacilityBonus;
        if (!memberAura && Math.random() < auraChance) {
          memberAura = true;
        } else if (memberAura && Math.random() < 0.45) {
          // オーラ終了判定 (45%で終了し短く激しく燃焼)
          memberAura = false;
        }

        if (updatedProject && updatedProject.phase !== 'completed') {
          // 作業によるポイント蓄積
          if (memberHp > 10) {
            memberHp = Math.max(5, memberHp - (memberAura ? 9 : 4));
            memberState = memberAura ? 'burning' : 'working';

            const mult = memberAura ? 2.2 : 1.0;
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
            }

            // バグ取り (80%以降はデバッグフェーズ)
            if (updatedProject.progress >= 80 && updatedProject.bugs > 0) {
              updatedProject.phase = 'debugging';
              if (Math.random() < 0.45) {
                updatedProject.bugs = Math.max(0, updatedProject.bugs - 1);
                updatedProject.fixedBugs += 1;
              }
            }

            // ひらめき研究P獲得
            if (Math.random() < 0.1) {
              memberState = 'idea';
              newRP += Math.floor(Math.random() * 3) + 1;
            }
          } else {
            // 休憩・回復 (適正化: 基本6 + 施設ボーナス)
            memberState = 'resting';
            const recoveryAmount = 6 + hpFacilityBonus;
            memberHp = Math.min(member.maxHp, memberHp + recoveryAmount);
          }
        } else {
          // プロジェクト待機中は体力回復 (基本8 + 施設ボーナス)
          const recoveryAmount = 8 + hpFacilityBonus;
          memberHp = Math.min(member.maxHp, memberHp + recoveryAmount);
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
        
        // メディア審査スコア計算 (40点満点) - 育成・機体に応じたリアルな成長曲線
        // 各パラメータごとの実力値を計算 (初期の小型機なら40〜70点前後 -> 合計18〜23点)
        const spd = updatedProject.speedPoints;
        const comf = updatedProject.comfortPoints;
        const safe = updatedProject.safetyPoints;
        const des = updatedProject.designPoints;

        // 各レビュアーの個別採点 (1〜10点)
        // 1. 月刊エアライン (速度・空力重視)
        const raw1 = (spd * 0.6 + des * 0.4);
        let s1 = Math.min(10, Math.max(3, Math.floor(raw1 / 18) + 3 + (Math.random() < 0.3 ? 1 : 0)));

        // 2. 週刊つばさ (キャビン・快適性重視)
        const raw2 = (comf * 0.7 + des * 0.3);
        let s2 = Math.min(10, Math.max(3, Math.floor(raw2 / 18) + 3 + (Math.random() < 0.3 ? 1 : 0)));

        // 3. 航空経済新聞 (総合バランス・コスト重視)
        const raw3 = (spd + comf + safe + des) / 4;
        let s3 = Math.min(10, Math.max(3, Math.floor(raw3 / 18) + 3 + (Math.random() < 0.3 ? 1 : 0)));

        // 4. 辛口ベテラン機長 (安全性・テストパイロットの仕上げ重視)
        const raw4 = safe;
        let s4 = Math.min(10, Math.max(2, Math.floor(raw4 / 20) + 3 + (Math.random() < 0.2 ? 1 : 0)));

        // 初期機体（パラメータ計80未満）なら合計スコアは18〜24点前後
        // 中級機体（120〜200）で25〜30点、上級・オーラ・育成済みで32点以上（殿堂入り）
        const total = s1 + s2 + s3 + s4;
        const hallOfFame = total >= 32;

        const getComment = (criticIdx: number, score: number) => {
          if (score >= 9) {
            if (criticIdx === 1) return '圧倒的巡航性能！世界の空を塗り替える傑作！';
            if (criticIdx === 2) return 'ファーストクラス級の極上キャビン！脱帽です。';
            if (criticIdx === 3) return '燃費と運用効率が異次元。エアライン大絶賛！';
            return '操縦性が神がかり的。すべてのパイロットの憧れだ。';
          } else if (score >= 7) {
            if (criticIdx === 1) return '空力特性が良く、非常に素直で優秀な機体。';
            if (criticIdx === 2) return '静粛性が高く、長距離でも快適に過ごせます。';
            if (criticIdx === 3) return '価格と性能のバランスが良く、売れ筋になる。';
            return '計器類の配置と安全設計がしっかりしている。';
          } else if (score >= 5) {
            if (criticIdx === 1) return '無難な仕上がりだが、高速域での伸びが欲しい。';
            if (criticIdx === 2) return '標準的な居住性。短距離路線なら十分です。';
            if (criticIdx === 3) return '新興メーカーの意欲作。今後の販路開拓に期待。';
            return '基本性能は及第点だが、横風時の挙動に癖がある。';
          } else {
            if (criticIdx === 1) return '推力不足が目立つ。エンジン改良が急務。';
            if (criticIdx === 2) return '座席がやや窮屈。長旅は少し厳しいかも。';
            if (criticIdx === 3) return '量産コストが高く、採算性に課題が残る。';
            return 'テスト飛行での煮詰めが甘い。もっと磨き上げよ。';
          }
        };

        updatedProject.reviews = {
          critic1: { name: '月刊エアライン', score: s1, comment: getComment(1, s1) },
          critic2: { name: '週刊つばさ', score: s2, comment: getComment(2, s2) },
          critic3: { name: '航空経済新聞', score: s3, comment: getComment(3, s3) },
          critic4: { name: '辛口ベテラン機長', score: s4, comment: getComment(4, s4) },
          totalScore: total,
          hallOfFame,
        };

        setReviewPendingProject(updatedProject);
        setActiveModal('review');
      }

      // 提携エアラインの更新用ディープコピー
      let updatedAirlines = prev.airlines.map((a) => ({
        ...a,
        ordersByModel: { ...(a.ordersByModel || {}) },
      }));

      // 今月の月次財務集計変数
      let monthlyPlaneSalesCount = 0;
      let monthlyGrossRevenue = 0;
      let monthlyProductionCost = 0;
      let monthlySalesProfit = 0;
      let bestSellingModelName = '';
      let bestSellingModelCount = 0;
      const airlineSalesMap: Record<string, number> = {};

      // 2. 完成した飛行機の自動販売（提携エアラインへの納入）
      const updatedCompleted = prev.completedAircraft.map((plane) => {
        // 月次販売
        if (isNewMonth && !plane.isDiscontinued) {
          const newActiveMonths = plane.activeMonths + 1;
          const score = plane.reviews?.totalScore || 24;
          const baseLifespan = plane.marketLifespanMonths || (
            score >= 35 ? 54 : score >= 30 ? 42 : score >= 24 ? 30 : 22
          );
          
          // 残存需要度 (0〜100%)
          const remainingMonths = Math.max(0, baseLifespan - newActiveMonths);
          const rawPopularity = Math.max(5, Math.min(100, Math.round((remainingMonths / baseLifespan) * 100)));
          const companyBonus = Math.floor(prev.fame * 0.08);
          const effectivePopularity = Math.min(100, rawPopularity + companyBonus);

          // 月間販売数 (人気度に応じた販売ペース)
          let monthlySold = 1;
          if (effectivePopularity >= 80) {
            monthlySold = Math.floor(Math.random() * 3 + 3); // 3〜5機 (大人気)
          } else if (effectivePopularity >= 50) {
            monthlySold = Math.floor(Math.random() * 2 + 2); // 2〜3機 (好調)
          } else if (effectivePopularity >= 20) {
            monthlySold = Math.floor(Math.random() * 2 + 1); // 1〜2機 (安定)
          } else {
            monthlySold = Math.random() < 0.6 ? 1 : 0; // 0〜1機 (旧型化)
          }

          const unitProfit = plane.unitPrice - plane.unitCost;
          const grossRev = monthlySold * plane.unitPrice;
          const prodCost = monthlySold * plane.unitCost;
          const monthNetProfit = monthlySold * unitProfit;

          monthlyPlaneSalesCount += monthlySold;
          monthlyGrossRevenue += grossRev;
          monthlyProductionCost += prodCost;
          monthlySalesProfit += monthNetProfit;

          if (monthlySold > bestSellingModelCount) {
            bestSellingModelCount = monthlySold;
            bestSellingModelName = plane.name;
          }

          newFunds += monthNetProfit;
          newTotalSold += monthlySold;
          newTotalRev += monthNetProfit;
          newFans += monthlySold * 15;

          // 各機体の月間納入数を、提携エアラインへ正確に割り振る
          for (let i = 0; i < monthlySold; i++) {
            // 各エアラインの購入適性重み付け
            const weights = updatedAirlines.map((air) => {
              let w = 10 + air.loyalty * 0.5;
              if (air.preferredCategory === plane.category) {
                w += 40; // 好みのカテゴリなら高確率で発注
              }
              return Math.max(1, w);
            });
            const totalWeight = weights.reduce((s, w) => s + w, 0);
            let rand = Math.random() * totalWeight;
            let chosenIdx = 0;
            for (let j = 0; j < weights.length; j++) {
              if (rand < weights[j]) {
                chosenIdx = j;
                break;
              }
              rand -= weights[j];
            }

            const chosenAirline = updatedAirlines[chosenIdx];
            chosenAirline.totalOrders += 1;
            chosenAirline.ordersByModel = {
              ...chosenAirline.ordersByModel,
              [plane.id]: (chosenAirline.ordersByModel?.[plane.id] || 0) + 1,
            };
            // 納入されたエアラインは信頼度UP (最大100)
            chosenAirline.loyalty = Math.min(100, chosenAirline.loyalty + 1);

            airlineSalesMap[chosenAirline.name] = (airlineSalesMap[chosenAirline.name] || 0) + 1;
          }

          return {
            ...plane,
            marketLifespanMonths: baseLifespan,
            currentPopularity: rawPopularity,
            salesVolume: plane.salesVolume + monthlySold,
            revenue: plane.revenue + monthNetProfit,
            activeMonths: newActiveMonths,
          };
        }
        return plane;
      });

      // 3. 月初の経費引き落とし (給与＋施設維持費) & 月次財務レポート作成
      let newFinancialHistory = [...prev.financialHistory];
      let newLastMonthReport = prev.lastMonthReport;
      let newNewsLog = [...prev.newsLog];

      if (isNewMonth) {
        const totalSalary = prev.staff.reduce((sum, s) => sum + s.salary, 0);
        const totalMaint = prev.facilities.reduce((sum, f) => sum + f.maintenanceCost * f.count, 0);
        const totalFixedCost = totalSalary + totalMaint;
        newFunds = Math.max(0.1, newFunds - totalFixedCost);
        const monthlyNetProfit = Number((monthlySalesProfit - totalFixedCost).toFixed(2));

        // 今月の筆頭得意先エアライン
        let topBuyerAirline = 'なし';
        let topBuyerCount = 0;
        Object.entries(airlineSalesMap).forEach(([airName, cnt]) => {
          if (cnt > topBuyerCount) {
            topBuyerCount = cnt;
            topBuyerAirline = airName;
          }
        });

        // 月次レポート作成
        const monthlyReport = {
          year: prev.year,
          month: prev.month,
          planeSalesCount: monthlyPlaneSalesCount,
          grossRevenue: Number(monthlyGrossRevenue.toFixed(2)),
          planeProductionCost: Number(monthlyProductionCost.toFixed(2)),
          netSalesProfit: Number(monthlySalesProfit.toFixed(2)),
          staffSalaries: Number(totalSalary.toFixed(2)),
          facilityMaintenance: Number(totalMaint.toFixed(2)),
          monthlyNetProfit,
          closingBalance: Number(newFunds.toFixed(2)),
          topSellingModel: bestSellingModelName || (prev.completedAircraft[0]?.name || 'なし'),
          topBuyerAirline,
        };

        newLastMonthReport = monthlyReport;
        newFinancialHistory = [monthlyReport, ...prev.financialHistory].slice(0, 24);

        // 決算通知ニュース
        const newNewsItems: typeof prev.newsLog = [];
        if (monthlyPlaneSalesCount > 0) {
          newNewsItems.push({
            id: generateUniqueId('news_fin'),
            year: nextYear,
            month: nextMonth,
            title: `💰 ${prev.month}月度 決算: ${monthlyNetProfit >= 0 ? `+${monthlyNetProfit}M (黒字)` : `${monthlyNetProfit}M (赤字)`}`,
            description: `機体納入 ${monthlyPlaneSalesCount}機（販売粗利 +$${monthlySalesProfit.toFixed(1)}M）/ 固定経費 -$${totalFixedCost.toFixed(1)}M`,
            type: 'market',
          });
        }

        // ランダムイベントニュース
        if (Math.random() < 0.3) {
          const events = [
            { title: '地方路線への旅行需要が急増！', desc: '観光ブームにより各エアラインの機体発注が活発化しています。', type: 'boom' },
            { title: '次世代エコ航空機フォーラム開催', desc: '低燃費航空機への注目が高まっています。', type: 'market' },
            { title: '航空専門誌で自社が特集されました！', desc: '知名度が上がり、ファン数が増加しました！', type: 'award' },
          ];
          const ev = events[Math.floor(Math.random() * events.length)];
          newNewsItems.push({
            id: generateUniqueId('news_event'),
            year: nextYear,
            month: nextMonth,
            title: ev.title,
            description: ev.desc,
            type: ev.type as any,
          });
          newFame += 5;
        }

        if (newNewsItems.length > 0) {
          newNewsLog = [...newNewsItems, ...newNewsLog].slice(0, 50);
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
        airlines: updatedAirlines,
        financialHistory: newFinancialHistory,
        lastMonthReport: newLastMonthReport,
        totalPlanesSold: newTotalSold,
        totalRevenueEarned: Number(newTotalRev.toFixed(1)),
        newsLog: newNewsLog,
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
      id: generateUniqueId('proj'),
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
          id: generateUniqueId('news_dev'),
          year: prev.year,
          month: prev.month,
          title: `新機種「${name}」の開発プロジェクト始動！`,
          description: `${catData.name}（${conData.name}）の設計・開発を開始しました。`,
          type: 'event',
        },
        ...prev.newsLog,
      ].slice(0, 50),
    }));
  };

  // 開発ブースト（進捗追加）
  const handleBoostProjectProgress = (points: number) => {
    setGameState((prev) => {
      if (!prev.currentProject) return prev;
      const newRP = Math.max(0, prev.researchPoints - 5);
      const newProg = Math.min(100, prev.currentProject.progress + points);
      return {
        ...prev,
        researchPoints: newRP,
        currentProject: {
          ...prev.currentProject,
          progress: newProg,
        },
      };
    });
  };

  // 手動タップ組み立てアシスト
  const handleTapBuild = () => {
    setGameState((prev) => {
      if (!prev.currentProject) return prev;
      const newProg = Math.min(100, prev.currentProject.progress + 2);
      return {
        ...prev,
        currentProject: {
          ...prev.currentProject,
          progress: newProg,
          speedPoints: prev.currentProject.speedPoints + 1,
        },
      };
    });
  };

  // バグ修正
  const handleFixProjectBugs = () => {
    setGameState((prev) => {
      if (!prev.currentProject) return prev;
      return {
        ...prev,
        currentProject: {
          ...prev.currentProject,
          bugs: 0,
          safetyPoints: prev.currentProject.safetyPoints + 5,
        },
      };
    });
  };

  // 全員オーラ発動
  const handleInspireStaff = () => {
    setGameState((prev) => {
      const inspired = prev.staff.map((s) => ({
        ...s,
        aura: true,
        hp: s.maxHp,
        state: 'burning' as const,
      }));
      return {
        ...prev,
        staff: inspired,
      };
    });
  };

  // 研究ポイントで機体アンロック
  const handleUnlockCategory = (catId: AircraftCategory, rpCost: number) => {
    setGameState((prev) => ({
      ...prev,
      researchPoints: Math.max(0, prev.researchPoints - rpCost),
      newsLog: [
        {
          id: generateUniqueId('news_tech'),
          year: prev.year,
          month: prev.month,
          title: `新カテゴリ機体の設計技術を研究獲得！`,
          description: `研究ポイントを投入し、新たな航空機の開発ラインを解放しました。`,
          type: 'event',
        },
        ...prev.newsLog,
      ].slice(0, 50),
    }));
  };

  // 開発補助金
  const handleGrantSubsidy = () => {
    setGameState((prev) => ({
      ...prev,
      funds: prev.funds + 20.0,
      newsLog: [
        {
          id: generateUniqueId('news_sub'),
          year: prev.year,
          month: prev.month,
          title: `航空宇宙振興機構より開発補助金が支給されました！`,
          description: `先端航空機開発への取り組みが評価され、特別補助金 $20.0M を獲得！`,
          type: 'award',
        },
        ...prev.newsLog,
      ].slice(0, 50),
    }));
  };

  // 審査完了・発売開始
  const handleConfirmReview = (confirmedProject?: AircraftProject) => {
    const targetProject = confirmedProject || reviewPendingProject;
    if (!targetProject) {
      setActiveModal(null);
      return;
    }

    setGameState((prev) => {
      const isHallOfFame = targetProject.reviews?.hallOfFame;
      const score = targetProject.reviews?.totalScore || 24;
      const baseLifespan = score >= 35 ? 54 : score >= 30 ? 42 : score >= 24 ? 30 : 22;
      const planeWithLifespan: AircraftProject = {
        ...targetProject,
        marketLifespanMonths: baseLifespan,
        currentPopularity: 100,
        activeMonths: 0,
      };

      const alreadyExists = prev.completedAircraft.some((p) => p.id === planeWithLifespan.id);
      const newCompleted = alreadyExists
        ? prev.completedAircraft
        : [planeWithLifespan, ...prev.completedAircraft];

      return {
        ...prev,
        currentProject: null,
        completedAircraft: newCompleted,
        fame: prev.fame + (isHallOfFame ? 30 : 12),
        fans: prev.fans + (isHallOfFame ? 450 : 150),
        hallOfFameCount: prev.hallOfFameCount + (isHallOfFame ? 1 : 0),
        newsLog: [
          {
            id: generateUniqueId('news_rel'),
            year: prev.year,
            month: prev.month,
            title: `新型機「${targetProject.name}」発売開始！`,
            description: `メディア総合評価 ${targetProject.reviews?.totalScore}点！世界のエアラインへ納入がスタートしました。`,
            type: 'award',
          },
          ...prev.newsLog,
        ].slice(0, 50),
      };
    });

    setReviewPendingProject(null);
    setActiveModal(null);
  };

  // 社員全員に栄養ドリンク差し入れ (疲労即時回復)
  const handleEnergizeStaff = () => {
    if (gameState.funds < 0.5) {
      retroSound.playBug();
      return;
    }
    retroSound.playLevelUp();
    setGameState((prev) => ({
      ...prev,
      funds: Number((prev.funds - 0.5).toFixed(2)),
      staff: prev.staff.map((s) => ({
        ...s,
        hp: s.maxHp,
        state: 'idea' as const,
      })),
      newsLog: [
        {
          id: generateUniqueId('news_drink'),
          year: prev.year,
          month: prev.month,
          title: `特製エナジードリンクをオフィスに差し入れ！`,
          description: `スタッフ全員の体力が全回復し、開発意欲がみなぎっています！`,
          type: 'event',
        },
        ...prev.newsLog,
      ].slice(0, 50),
    }));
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
        id: generateUniqueId('staff'),
        deskIndex: prev.staff.length,
      };
      return {
        ...prev,
        funds: Number((prev.funds - candidate.salary * 2).toFixed(2)),
        staff: [...prev.staff, newStaff],
        newsLog: [
          {
            id: generateUniqueId('news_hire'),
            year: prev.year,
            month: prev.month,
            title: `新メンバー「${candidate.name}」が入社しました！`,
            description: `${candidate.job.toUpperCase()}としての活躍が期待されます。`,
            type: 'event',
          },
          ...prev.newsLog,
        ].slice(0, 50),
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
      const costs = { 2: 25.0, 3: 70.0, 4: 160.0 };

      return {
        ...prev,
        officeLevel: nextLvl,
        maxDesks: deskMap[nextLvl] || 8,
        funds: Number((prev.funds - (costs[nextLvl] || 25.0)).toFixed(2)),
        fame: prev.fame + 25,
        newsLog: [
          {
            id: generateUniqueId('news_office'),
            year: prev.year,
            month: prev.month,
            title: `本社オフィスを増築・移転しました！`,
            description: `デスク枠が拡張され、より大規模な航空機の開発が可能になりました。`,
            type: 'award',
          },
          ...prev.newsLog,
        ].slice(0, 50),
      };
    });
  };

  // エアラインへの営業プロモーション活動
  const handlePromoteAirline = (airlineId: string) => {
    if (gameState.funds < 1.0) return;
    setGameState((prev) => {
      const updatedAirlines = prev.airlines.map((a) => {
        if (a.id === airlineId) {
          return { ...a, loyalty: Math.min(100, a.loyalty + 15) };
        }
        return a;
      });
      const targetAir = prev.airlines.find((a) => a.id === airlineId);
      return {
        ...prev,
        funds: Number((prev.funds - 1.0).toFixed(2)),
        airlines: updatedAirlines,
        newsLog: [
          {
            id: generateUniqueId('news_promo'),
            year: prev.year,
            month: prev.month,
            title: `💼 ${targetAir?.name} への営業プロモーション成功！`,
            description: `自社機の魅力を強力にアピールし、信頼度が+15アップしました！大口受注が期待されます。`,
            type: 'airline',
          },
          ...prev.newsLog,
        ].slice(0, 50),
      };
    });
  };

  // 航空ショードット出展
  const handleEnterGrandPrix = (modelId: string) => {
    const plane = gameState.completedAircraft.find((m) => m.id === modelId);
    if (!plane) return;

    setGameState((prev) => {
      const updatedCompleted = prev.completedAircraft.map((p) => {
        if (p.id === modelId) {
          return {
            ...p,
            currentPopularity: Math.min(100, (p.currentPopularity || 50) + 35),
            marketLifespanMonths: (p.marketLifespanMonths || 36) + 12,
          };
        }
        return p;
      });

      return {
        ...prev,
        completedAircraft: updatedCompleted,
        funds: prev.funds + 20.0,
        fame: prev.fame + 40,
        fans: prev.fans + 800,
        trophies: [
          { year: prev.year, title: '最優秀航空機グランプリ賞', modelName: plane.name },
          ...prev.trophies,
        ],
        newsLog: [
          {
            id: generateUniqueId('news_gp'),
            year: prev.year,
            month: prev.month,
            title: `ワールド・エアログランプリで入賞！`,
            description: `出展した「${plane.name}」が世界中から大絶賛！市場人気が+35%回復し販売寿命が延長！`,
            type: 'award',
          },
          ...prev.newsLog,
        ].slice(0, 50),
      };
    });
  };

  // 季節に応じた背景テーマクラス
  const getSeasonSkyClass = (m: number) => {
    if (m >= 3 && m <= 5) return 'sky-cozy-spring';
    if (m >= 6 && m <= 8) return 'sky-cozy-summer';
    if (m >= 9 && m <= 11) return 'sky-cozy-autumn';
    return 'sky-cozy-winter';
  };

  const getSeasonSkyLabel = (m: number) => {
    if (m >= 3 && m <= 5) return '🌸 春のそよ風フライト日和';
    if (m >= 6 && m <= 8) return '☀️ 澄み渡る夏空・絶好のテスト日和';
    if (m >= 9 && m <= 11) return '🍁 秋の夕焼け空・収穫と開発の秋';
    return '❄️ きらめく冬空・年末年始の大商戦';
  };

  return (
    <div className={`min-h-screen ${getSeasonSkyClass(gameState.month)} pixel-dot-grid flex flex-col justify-between select-none relative overflow-x-hidden transition-colors duration-1000`}>
      {/* 背景を流れるかわいいピクセル雲 & 気球 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* 雲 1 */}
        <div className="absolute top-16 text-3xl opacity-60 animate-cloud-slow">
          ☁️
        </div>
        {/* 雲 2 */}
        <div className="absolute top-44 text-4xl opacity-50 animate-cloud-fast" style={{ animationDelay: '-20s' }}>
          ☁️
        </div>
        {/* 気球 */}
        <div className="absolute top-28 right-12 text-2xl opacity-75 animate-balloon">
          🎈
        </div>
        {/* 小鳥 */}
        <div className="absolute top-80 text-xl opacity-60 animate-cloud-slow" style={{ animationDelay: '-40s' }}>
          🕊️
        </div>
      </div>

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
        lastMonthReport={gameState.lastMonthReport}
        soundEnabled={soundEnabled}
        soundVolume={soundVolume}
        bgmPlaying={bgmPlaying}
        onSetGameSpeed={(speed) => setGameState((p) => ({ ...p, gameSpeed: speed }))}
        onToggleSound={() => {
          const enabled = retroSound.toggleSound();
          setSoundEnabled(enabled);
          setSoundVolume(retroSound.getVolume());
        }}
        onCycleVolume={() => {
          const newVol = retroSound.cycleVolume();
          setSoundVolume(newVol);
          setSoundEnabled(retroSound.isEnabled());
        }}
        onToggleBgm={() => setBgmPlaying(retroSound.toggleBgm())}
        onOpenFinance={() => setActiveModal('finance')}
      />

      {/* 2. メインピクセルオフィス＆ハンガー画面 */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-2.5 sm:p-3 flex flex-col justify-center gap-2.5 z-10">
        {/* 季節のお天気キャッチコピー ＆ ニュース・決算ボード */}
        <div className="flex flex-col gap-1.5">
          {/* かわいい季節バナー */}
          <div className="flex items-center justify-between px-2 text-[11px] font-['DotGothic16',sans-serif] text-slate-800 font-bold drop-shadow-xs">
            <span className="flex items-center gap-1 bg-white/70 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/60 shadow-2xs">
              <span>✈️</span>
              <span>{getSeasonSkyLabel(gameState.month)}</span>
            </span>
            <span className="text-white drop-shadow-sm hidden sm:inline">
              🌟 大空フライト物語 〜ひこうき開発シミュレーション〜
            </span>
          </div>

          {/* 最新ニュース ＆ 月次決算ミニバナー (かわいい掲示板スタイル) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-['M_PLUS_Rounded_1c',sans-serif]">
            {/* ニュースティッカー */}
            <div
              onClick={() => {
                retroSound.playClick();
                setActiveModal('news');
              }}
              className="md:col-span-2 bg-[#fffdfa]/90 backdrop-blur-xs border-2 border-[#8d6e63] px-3 py-1.5 rounded-2xl flex items-center justify-between text-xs text-[#5d4037] cursor-pointer hover:border-amber-500 hover:bg-amber-50/90 shadow-sm transition group"
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.2 rounded-full font-['DotGothic16',sans-serif] shadow-2xs animate-pulse">
                  📢 速報
                </span>
                <span className="font-bold truncate text-[#4e342e]">
                  {gameState.newsLog[0]?.title} - {gameState.newsLog[0]?.description}
                </span>
              </div>
              <span className="text-[10px] text-amber-700 font-bold ml-2 whitespace-nowrap font-['DotGothic16',sans-serif] group-hover:underline">
                通信録 ❯
              </span>
            </div>

            {/* 月次収支クイックバナー */}
            <div
              onClick={() => {
                retroSound.playClick();
                setActiveModal('finance');
              }}
              className="bg-[#f4fce3]/90 backdrop-blur-xs border-2 border-[#82c91e] hover:border-[#5c940d] hover:bg-[#ebfbee]/90 px-3 py-1.5 rounded-2xl flex items-center justify-between text-xs text-[#2b8a3e] cursor-pointer shadow-sm transition group"
            >
              <div className="flex items-center gap-1.5 overflow-hidden">
                <span className="text-base">📝</span>
                <span className="font-['DotGothic16',sans-serif] text-[11px] font-bold truncate text-[#2b8a3e]">
                  {gameState.lastMonthReport
                    ? `${gameState.lastMonthReport.month}月決算: ${
                        gameState.lastMonthReport.monthlyNetProfit >= 0
                          ? `+${gameState.lastMonthReport.monthlyNetProfit.toFixed(1)}M`
                          : `${gameState.lastMonthReport.monthlyNetProfit.toFixed(1)}M`
                      }`
                    : '月次財務ノート'}
                </span>
              </div>
              <span className="text-[10px] text-[#2b8a3e] font-bold font-['DotGothic16',sans-serif] group-hover:underline whitespace-nowrap">
                決算書 ❯
              </span>
            </div>
          </div>
        </div>

        {/* 動くピクセルアートオフィス (トイコンソール風の木製/レトロ枠装飾) */}
        <div className="bg-[#4e342e] p-2 sm:p-2.5 rounded-[28px] border-4 border-[#3e2723] shadow-2xl relative">
          {/* 四隅のレトロビス装飾 */}
          <div className="absolute top-1.5 left-2 text-[8px] text-amber-300 opacity-60">✦</div>
          <div className="absolute top-1.5 right-2 text-[8px] text-amber-300 opacity-60">✦</div>
          <div className="absolute bottom-1.5 left-2 text-[8px] text-amber-300 opacity-60">✦</div>
          <div className="absolute bottom-1.5 right-2 text-[8px] text-amber-300 opacity-60">✦</div>

          <PixelOfficeCanvas
            staff={gameState.staff}
            currentProject={gameState.currentProject}
            facilities={gameState.facilities}
            officeLevel={gameState.officeLevel}
            onStaffClick={() => setActiveModal('staff')}
            onProjectClick={() => {
              if (gameState.currentProject) {
                setActiveModal('activeProject');
              } else {
                setActiveModal('planner');
              }
            }}
            onTapBuild={handleTapBuild}
            onEnergizeStaff={handleEnergizeStaff}
          />
        </div>
      </main>

      {/* 3. 下部メインコマンドバー */}
      <BottomCommandBar
        hasActiveProject={!!gameState.currentProject}
        onOpenProjectModal={() => {
          if (gameState.currentProject) {
            setActiveModal('activeProject');
          } else {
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
          onUnlockCategory={handleUnlockCategory}
          onGrantSubsidy={handleGrantSubsidy}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'activeProject' && gameState.currentProject && (
        <ActiveProjectModal
          project={gameState.currentProject}
          staff={gameState.staff}
          researchPoints={gameState.researchPoints}
          funds={gameState.funds}
          onBoostProgress={handleBoostProjectProgress}
          onFixBugs={handleFixProjectBugs}
          onInspireStaff={handleInspireStaff}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'review' && reviewPendingProject && (
        <ReviewResultModal
          project={reviewPendingProject}
          onConfirm={(p) => handleConfirmReview(p)}
          onClose={() => handleConfirmReview()}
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
          completedAircraftCount={gameState.completedAircraft.length}
          fans={gameState.fans}
          trophiesCount={gameState.trophies.length}
          hallOfFameCount={gameState.hallOfFameCount}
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
          funds={gameState.funds}
          onPromoteAirline={handlePromoteAirline}
          onOpenFinance={() => setActiveModal('finance')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'finance' && (
        <FinanceReportModal
          currentFunds={gameState.funds}
          lastMonthReport={gameState.lastMonthReport}
          financialHistory={gameState.financialHistory}
          staff={gameState.staff}
          facilities={gameState.facilities}
          year={gameState.year}
          month={gameState.month}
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
