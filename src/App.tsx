import React, { useState, useEffect, useRef } from 'react';
import { GameState, AircraftDesign, ProductionLine, MarketRFP, OrderContract, TechNode, FinancialRecord, GameEvent } from './types/game';
import { INITIAL_GAME_STATE, INITIAL_RFPS } from './data/initialData';
import { DesignStudio } from './components/design/DesignStudio';
import { FactoryManager } from './components/factory/FactoryManager';
import { SalesManager } from './components/sales/SalesManager';
import { TechTree } from './components/tech/TechTree';
import { FinanceManager } from './components/finance/FinanceManager';
import { NewsAndEvents } from './components/news/NewsAndEvents';
import { soundFx } from './utils/audio';
import confetti from 'canvas-confetti';
import {
  Plane,
  Factory,
  Briefcase,
  Cpu,
  DollarSign,
  Newspaper,
  Play,
  Pause,
  FastForward,
  RotateCcw,
  Volume2,
  VolumeX,
  Calendar,
  Building2,
  Award,
  ChevronRight,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => {
    try {
      const saved = localStorage.getItem('aeromaker_save_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_GAME_STATE;
  });

  const [activeMainTab, setActiveMainTab] = useState<'design' | 'factory' | 'sales' | 'tech' | 'finance' | 'news'>('design');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showTutorialModal, setShowTutorialModal] = useState<boolean>(false);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('aeromaker_save_v1', JSON.stringify(gameState));
    } catch {}
  }, [gameState]);

  // Audio mute toggle sync
  useEffect(() => {
    soundFx.soundEnabled = soundEnabled;
  }, [soundEnabled]);

  // Simulation Clock Tick Engine
  useEffect(() => {
    if (gameState.isPaused || gameState.gameSpeed === 0) return;

    const intervalMs = 4000 / gameState.gameSpeed; // 1x = 4s per month, 2x = 2s, 5x = 0.8s
    const timer = setInterval(() => {
      advanceOneMonth();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [gameState.isPaused, gameState.gameSpeed, gameState]);

  // Monthly Simulation Advance Function
  const advanceOneMonth = () => {
    setGameState((prevState) => {
      let nextYear = prevState.gameYear;
      let nextMonth = prevState.gameMonth + 1;
      if (nextMonth > 12) {
        nextMonth = 1;
        nextYear += 1;
      }

      let monthlyRevenue = 0;
      let rfpDeposits = 0;
      let monthlyFactoryUpkeep = 0;
      let monthlyWorkerSalaries = 0;
      let monthlyRdExpenses = 0;
      let monthlyLoanPayment = 0;
      let monthlyLoanInterest = 0;

      // 1. Process Factory Lines & Deliveries
      let updatedContracts = [...prevState.contracts];
      let updatedModels = [...prevState.aircraftModels];
      let updatedAirlines = [...prevState.airlines];
      let newlyDeliveredCount = 0;

      const updatedLines = prevState.productionLines.map((line) => {
        monthlyFactoryUpkeep += line.monthlyUpkeepCost;
        monthlyWorkerSalaries += (line.workers * 0.007); // ~$7,000 per worker/month

        if (!line.assignedModelId) {
          return { ...line, currentMonthProgress: 0 };
        }

        const model = updatedModels.find((m) => m.id === line.assignedModelId);
        if (!model) return line;

        // Progress line & build planes up to monthly capacity
        const monthlyCapacity = line.capacityPerMonth;
        let deliveredFromThisLine = 0;

        // Check active contracts for this model
        updatedContracts = updatedContracts.map((contract) => {
          if (contract.modelId === line.assignedModelId && contract.status === 'active') {
            const remainingToDeliver = contract.quantity - contract.deliveredQuantity;
            const canDeliverNow = Math.min(remainingToDeliver, monthlyCapacity - deliveredFromThisLine);
            if (canDeliverNow > 0) {
              deliveredFromThisLine += canDeliverNow;
              const deliveryIncome = canDeliverNow * contract.unitAgreedPrice;
              monthlyRevenue += deliveryIncome;
              newlyDeliveredCount += canDeliverNow;

              const nextDelivered = contract.deliveredQuantity + canDeliverNow;
              const isCompleted = nextDelivered >= contract.quantity;

              return {
                ...contract,
                deliveredQuantity: nextDelivered,
                status: isCompleted ? 'completed' : 'active',
              };
            }
          }
          return contract;
        });

        // Update model stats
        if (deliveredFromThisLine > 0) {
          updatedModels = updatedModels.map((m) => {
            if (m.id === line.assignedModelId) {
              return {
                ...m,
                totalBuilt: m.totalBuilt + deliveredFromThisLine,
                totalDelivered: m.totalDelivered + deliveredFromThisLine,
              };
            }
            return m;
          });
        }

        return {
          ...line,
          currentMonthProgress: 100,
          backlogAircraftCount: Math.max(0, line.backlogAircraftCount - deliveredFromThisLine),
        };
      });

      // 2. Process R&D Tech Nodes
      let techUnlockedNews: GameEvent[] = [];
      const updatedTechTree = prevState.techTree.map((tech) => {
        if (tech.researching) {
          monthlyRdExpenses += (tech.cost / tech.durationMonths);
          const nextProgress = tech.progressMonths + 1;
          if (nextProgress >= tech.durationMonths) {
            techUnlockedNews.push({
              id: `news_tech_${tech.id}_${nextYear}_${nextMonth}`,
              title: `新技術「${tech.title}」の研究開発が完了！`,
              description: `${tech.description} 機体CAD設計コンソールで使用可能になりました。`,
              category: 'technology',
              date: { year: nextYear, month: nextMonth },
              impactType: 'reputation',
              impactValue: 5,
              read: false,
            });
            return {
              ...tech,
              progressMonths: tech.durationMonths,
              researching: false,
              unlocked: true,
            };
          }
          return {
            ...tech,
            progressMonths: nextProgress,
          };
        }
        return tech;
      });

      // 3. Process Loans
      const updatedLoans = prevState.loans
        .map((loan) => {
          const interest = (loan.principal * (loan.interestRate / 100)) / 12;
          monthlyLoanInterest += interest;
          monthlyLoanPayment += loan.monthlyPayment;
          const nextPrincipal = Math.max(0, loan.principal - (loan.monthlyPayment - interest));
          return {
            ...loan,
            principal: nextPrincipal,
            monthsRemaining: loan.monthsRemaining - 1,
          };
        })
        .filter((l) => l.monthsRemaining > 0 && l.principal > 0.1);

      // 4. Financial Net Profit & Cash
      const totalExpenses = monthlyFactoryUpkeep + monthlyWorkerSalaries + monthlyRdExpenses + monthlyLoanInterest;
      const netProfit = monthlyRevenue + rfpDeposits - totalExpenses;
      const endingFunds = Math.round((prevState.funds + netProfit - (monthlyLoanPayment - monthlyLoanInterest)) * 10) / 10;

      const newFinancialRecord: FinancialRecord = {
        year: nextYear,
        month: nextMonth,
        revenue: Math.round(monthlyRevenue * 10) / 10,
        rfpDeposits: Math.round(rfpDeposits * 10) / 10,
        rdExpenses: Math.round(monthlyRdExpenses * 10) / 10,
        factoryUpkeep: Math.round(monthlyFactoryUpkeep * 10) / 10,
        workerSalaries: Math.round(monthlyWorkerSalaries * 10) / 10,
        loanInterest: Math.round(monthlyLoanInterest * 10) / 10,
        netProfit: Math.round(netProfit * 10) / 10,
        cashEnding: endingFunds,
      };

      // 5. RFPs Aging & New RFPs spawning
      let updatedRFPs = prevState.activeRFPs
        .map((rfp) => ({ ...rfp, expiresInMonths: rfp.expiresInMonths - 1 }))
        .filter((rfp) => rfp.expiresInMonths > 0 && rfp.status !== 'awarded');

      // Randomly spawn new RFP every few months if active count < 4
      if (updatedRFPs.length < 3 && Math.random() > 0.4) {
        const randomAirline = prevState.airlines[Math.floor(Math.random() * prevState.airlines.length)];
        const rfpTypes = [
          { seats: 75, range: 2200, budget: 42.0, qty: 12, title: `${randomAirline.name} リージョナル線拡大機材公募` },
          { seats: 180, range: 4800, budget: 105.0, qty: 25, title: `${randomAirline.name} 次世代単通路ジェット大量発注` },
          { seats: 330, range: 12000, budget: 260.0, qty: 15, title: `${randomAirline.name} 大陸間フラッグシップ更新コンペ` },
        ];
        const template = rfpTypes[Math.floor(Math.random() * rfpTypes.length)];
        updatedRFPs.push({
          id: `rfp_${Date.now()}`,
          airlineId: randomAirline.id,
          airlineName: randomAirline.name,
          airlineLogo: randomAirline.flagEmoji,
          airlineType: randomAirline.type,
          title: template.title,
          description: `${randomAirline.country}の路線拡大計画に基づく航空機選定コンペです。`,
          quantity: template.qty,
          targetSeats: template.seats,
          minRangeKm: template.range,
          maxRunwayReqM: template.seats > 200 ? 2800 : 2000,
          maxBudgetPerPlane: template.budget,
          maxFuelBurnPerPkm: 3.0,
          preferredDeliveryYear: nextYear + 2,
          expiresInMonths: 8,
          status: 'open',
        });
      }

      // Airshow countdown
      let nextAirshow = prevState.nextAirshowMonths - 1;
      if (nextAirshow < 0) {
        nextAirshow = 12; // resets every 12 months
      }

      return {
        ...prevState,
        gameYear: nextYear,
        gameMonth: nextMonth,
        funds: endingFunds,
        totalRevenue: Math.round((prevState.totalRevenue + monthlyRevenue) * 10) / 10,
        totalPlanesDelivered: prevState.totalPlanesDelivered + newlyDeliveredCount,
        aircraftModels: updatedModels,
        productionLines: updatedLines,
        contracts: updatedContracts,
        techTree: updatedTechTree,
        activeRFPs: updatedRFPs,
        loans: updatedLoans,
        financialHistory: [...prevState.financialHistory.slice(-12), newFinancialRecord],
        newsEvents: [...techUnlockedNews, ...prevState.newsEvents].slice(0, 15),
        nextAirshowMonths: nextAirshow,
      };
    });
  };

  // Handlers
  const handleUpdateDesign = (design: AircraftDesign) => {
    setGameState((prev) => ({
      ...prev,
      aircraftModels: prev.aircraftModels.map((m) => (m.id === design.id ? design : m)),
    }));
  };

  const handleCreateNewProject = (newDesign: AircraftDesign) => {
    setGameState((prev) => ({
      ...prev,
      aircraftModels: [...prev.aircraftModels, newDesign],
      activeDesignId: newDesign.id,
    }));
  };

  const handleUpdateLines = (lines: ProductionLine[]) => {
    setGameState((prev) => ({
      ...prev,
      productionLines: lines,
    }));
  };

  const handleDeductFunds = (amount: number): boolean => {
    if (gameState.funds < amount) return false;
    setGameState((prev) => ({
      ...prev,
      funds: Math.round((prev.funds - amount) * 10) / 10,
    }));
    return true;
  };

  const handleAcceptRFP = (rfpId: string, modelId: string, unitPrice: number) => {
    const rfp = gameState.activeRFPs.find((r) => r.id === rfpId);
    const model = gameState.aircraftModels.find((m) => m.id === modelId);
    if (!rfp || !model) return;

    const totalValue = Math.round(unitPrice * rfp.quantity * 10) / 10;
    const advanceDeposit = Math.round(totalValue * 0.15 * 10) / 10; // 15% upfront cash deposit!

    const newContract: OrderContract = {
      id: `contract_${Date.now()}`,
      airlineId: rfp.airlineId,
      airlineName: rfp.airlineName,
      modelId: model.id,
      modelName: model.name,
      quantity: rfp.quantity,
      deliveredQuantity: 0,
      unitAgreedPrice: unitPrice,
      totalValue,
      penaltyPerMonthDelay: 0.5,
      orderDate: { year: gameState.gameYear, month: gameState.gameMonth },
      targetDeliveryDate: { year: gameState.gameYear + 2, month: gameState.gameMonth },
      status: 'active',
    };

    setGameState((prev) => ({
      ...prev,
      funds: Math.round((prev.funds + advanceDeposit) * 10) / 10,
      reputation: Math.min(100, prev.reputation + 4),
      brandPrestige: Math.min(100, prev.brandPrestige + 3),
      contracts: [newContract, ...prev.contracts],
      activeRFPs: prev.activeRFPs.filter((r) => r.id !== rfpId),
      newsEvents: [
        {
          id: `news_order_${Date.now()}`,
          title: `大型受注獲得！${rfp.airlineName}から「${model.name}」${rfp.quantity}機受注`,
          description: `契約総額 $${totalValue}M。手付金として $${advanceDeposit}M を受領しました。`,
          category: 'award',
          date: { year: prev.gameYear, month: prev.gameMonth },
          impactType: 'subsidy',
          impactValue: advanceDeposit,
          read: false,
        },
        ...prev.newsEvents,
      ],
    }));
  };

  const handleStartResearch = (techId: string) => {
    const tech = gameState.techTree.find((t) => t.id === techId);
    if (!tech || gameState.funds < tech.cost) return;

    setGameState((prev) => ({
      ...prev,
      funds: Math.round((prev.funds - tech.cost) * 10) / 10,
      techTree: prev.techTree.map((t) => (t.id === techId ? { ...t, researching: true, progressMonths: 0 } : t)),
    }));
  };

  const handleTakeLoan = (amount: number, interestRate: number) => {
    const monthlyPayment = (amount / 24) * (1 + interestRate / 100);
    setGameState((prev) => ({
      ...prev,
      funds: Math.round((prev.funds + amount) * 10) / 10,
      loans: [
        ...prev.loans,
        {
          principal: amount,
          interestRate,
          monthlyPayment,
          monthsRemaining: 24,
        },
      ],
    }));
  };

  const handleRepayLoan = (index: number) => {
    const loan = gameState.loans[index];
    if (!loan) return;
    if (gameState.funds < loan.principal) {
      alert('一括繰上返済に必要な資金が不足しています。');
      return;
    }
    soundFx.playSuccess();
    setGameState((prev) => ({
      ...prev,
      funds: Math.round((prev.funds - loan.principal) * 10) / 10,
      loans: prev.loans.filter((_, i) => i !== index),
    }));
  };

  const handleShowcaseAtAirshow = (modelId: string) => {
    const model = gameState.aircraftModels.find((m) => m.id === modelId);
    if (!model) return;

    // Award bonus prestige and generate instant airline interest
    const bonusPrestige = 15;
    const bonusFunds = 45.0; // Airshow display sponsorship & bonus deposits

    setGameState((prev) => ({
      ...prev,
      brandPrestige: Math.min(100, prev.brandPrestige + bonusPrestige),
      funds: Math.round((prev.funds + bonusFunds) * 10) / 10,
      newsEvents: [
        {
          id: `news_airshow_${Date.now()}`,
          title: `パリ国際航空ショーで「${model.name}」が大絶賛を博す！`,
          description: `華麗な展示デモ飛行により、各国の航空会社首脳陣から絶大な評価を獲得。ブランド価値が大幅上昇しました。`,
          category: 'airshow',
          date: { year: prev.gameYear, month: prev.gameMonth },
          impactType: 'reputation',
          impactValue: bonusPrestige,
          read: false,
        },
        ...prev.newsEvents,
      ],
      nextAirshowMonths: 12,
    }));
  };

  const handleResetGame = () => {
    if (confirm('ゲームデータを初期状態にリセットしますか？')) {
      localStorage.removeItem('aeromaker_save_v1');
      setGameState(INITIAL_GAME_STATE);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Company Name */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-white tracking-tight flex items-center gap-1.5">
                AeroMaker <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400 font-mono">航空機メーカー経営＆設計</span>
              </h1>
              <p className="text-[11px] text-slate-400 font-mono">
                {gameState.companyName}
              </p>
            </div>
          </div>

          {/* Core Telemetry & Date Bar */}
          <div className="flex items-center gap-3 sm:gap-4 font-mono text-xs">
            {/* Game Date */}
            <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <Calendar className="w-3.5 h-3.5 text-sky-400" />
              <strong className="text-white text-xs">{gameState.gameYear}年 {gameState.gameMonth}月</strong>
            </div>

            {/* Funds */}
            <div className="flex items-center gap-1 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <strong className="text-emerald-400 text-sm">${gameState.funds.toFixed(1)}M</strong>
            </div>

            {/* Prestige */}
            <div className="hidden md:flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-slate-400">名声:</span>
              <strong className="text-amber-300">{gameState.brandPrestige}</strong>
            </div>
          </div>

          {/* Time Controls & Audio */}
          <div className="flex items-center gap-1.5">
            {/* Pause / Play */}
            <button
              id="btn-time-pause-play"
              onClick={() => {
                soundFx.playClick();
                setGameState((p) => ({ ...p, isPaused: !p.isPaused }));
              }}
              title={gameState.isPaused ? '再開' : '一時停止'}
              className={`p-2 rounded-lg border text-xs transition-colors ${
                gameState.isPaused
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {gameState.isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            {/* Speed buttons */}
            <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700 text-xs">
              {[1, 2, 5].map((speed) => (
                <button
                  key={speed}
                  id={`btn-speed-${speed}x`}
                  onClick={() => {
                    soundFx.playClick();
                    setGameState((p) => ({ ...p, gameSpeed: speed, isPaused: false }));
                  }}
                  className={`px-2 py-1 rounded font-mono font-bold transition-all ${
                    !gameState.isPaused && gameState.gameSpeed === speed
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>

            {/* Step 1 Month manually */}
            <button
              id="btn-step-month"
              onClick={() => {
                soundFx.playClick();
                advanceOneMonth();
              }}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 border border-slate-700 rounded-lg text-xs font-bold flex items-center gap-1"
              title="1ヶ月進める"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">次月</span>
            </button>

            {/* Audio Toggle */}
            <button
              id="btn-audio-toggle"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 rounded-lg text-xs"
              title="サウンド切替"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            {/* Tutorial Help */}
            <button
              id="btn-help-tutorial"
              onClick={() => setShowTutorialModal(true)}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 rounded-lg text-xs"
              title="遊び方・ヘルプ"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex overflow-x-auto gap-1 py-1.5 border-t border-slate-800/80">
          {[
            { id: 'design', label: '航空機設計・開発', icon: <Plane className="w-4 h-4 text-sky-400" /> },
            { id: 'factory', label: '工場・生産ライン', icon: <Factory className="w-4 h-4 text-indigo-400" /> },
            { id: 'sales', label: '営業・契約・RFP', icon: <Briefcase className="w-4 h-4 text-emerald-400" /> },
            { id: 'tech', label: '研究開発ツリー', icon: <Cpu className="w-4 h-4 text-sky-400" /> },
            { id: 'finance', label: '財務・経営・市場', icon: <DollarSign className="w-4 h-4 text-amber-400" /> },
            { id: 'news', label: '航空ニュース・ショー', icon: <Newspaper className="w-4 h-4 text-rose-400" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => {
                soundFx.playClick();
                setActiveMainTab(tab.id as typeof activeMainTab);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
                activeMainTab === tab.id
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {activeMainTab === 'design' && (
          <DesignStudio
            aircraftModels={gameState.aircraftModels}
            activeDesignId={gameState.activeDesignId}
            techTree={gameState.techTree}
            funds={gameState.funds}
            onSelectModel={(id) => setGameState((p) => ({ ...p, activeDesignId: id }))}
            onUpdateDesign={handleUpdateDesign}
            onCreateNewProject={handleCreateNewProject}
          />
        )}

        {activeMainTab === 'factory' && (
          <FactoryManager
            productionLines={gameState.productionLines}
            aircraftModels={gameState.aircraftModels}
            funds={gameState.funds}
            onUpdateLines={handleUpdateLines}
            onDeductFunds={handleDeductFunds}
          />
        )}

        {activeMainTab === 'sales' && (
          <SalesManager
            airlines={gameState.airlines}
            activeRFPs={gameState.activeRFPs}
            contracts={gameState.contracts}
            aircraftModels={gameState.aircraftModels}
            gameState={gameState}
            onAcceptRFP={handleAcceptRFP}
            onDirectOrder={() => {}}
          />
        )}

        {activeMainTab === 'tech' && (
          <TechTree
            techTree={gameState.techTree}
            funds={gameState.funds}
            onStartResearch={handleStartResearch}
          />
        )}

        {activeMainTab === 'finance' && (
          <FinanceManager
            gameState={gameState}
            onTakeLoan={handleTakeLoan}
            onRepayLoan={handleRepayLoan}
          />
        )}

        {activeMainTab === 'news' && (
          <NewsAndEvents
            gameState={gameState}
            onShowcaseAtAirshow={handleShowcaseAtAirshow}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 px-6 py-4 text-xs text-slate-500 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <span>AeroMaker - 航空機メーカー経営＆設計シミュレーション</span>
          <span className="text-slate-600">|</span>
          <span>データ自動セーブ機能有効</span>
        </div>
        <button
          onClick={handleResetGame}
          className="text-slate-500 hover:text-red-400 transition-colors text-xs flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" /> データをリセット
        </button>
      </footer>

      {/* Help / Guide Modal */}
      {showTutorialModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-sky-400" /> AeroMaker ゲームの進め方・手引き
              </h3>
              <button
                onClick={() => setShowTutorialModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <strong className="text-sky-400 block mb-1">1. 航空機のパラメトリックCAD設計</strong>
                胴体長、直径、翼幅、後退角、ウイングレット、エンジン形式（GTF、オープンローター、水素等）を自由に調整し、航続距離と燃費を最適化します。
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <strong className="text-emerald-400 block mb-1">2. 風洞実験 & 実機テスト飛行（型式証明TC取得）</strong>
                風洞で剥離渦・揚抗比を解析し、実機飛行試験（離陸・高高度・着陸）を合格することで、航空当局から「型式証明(TC)」が交付され、量産が可能になります。
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <strong className="text-indigo-400 block mb-1">3. 工場ラインへの割当 & 量産体制</strong>
                組立工場に型式証明取得済みの機体を割り当て、自動化レベルや作業員数を強化して月間製造能力を引き上げます。
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <strong className="text-amber-400 block mb-1">4. 世界の航空会社への入札(RFP) & 納入収益</strong>
                各国のエアラインが公示する公募案件(RFP)へ提案書を提出。毎月のライン稼働で機体が納入されるたびに巨額の売上金が口座に振り込まれます。
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <strong className="text-rose-400 block mb-1">5. R&D研究開発ツリー & 国際航空ショー</strong>
                炭素繊維複合材、層流制御、液体水素燃料、AI自動航行を研究し、定期開催されるパリ航空ショーで展示デモ飛行を披露して世界の頂点を目指しましょう！
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowTutorialModal(false)}
                className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-lg shadow"
              >
                理解しました
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
