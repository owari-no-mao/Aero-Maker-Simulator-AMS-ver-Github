import React, { useState } from 'react';
import { GameState } from '../../types/game';
import { soundFx } from '../../utils/audio';
import {
  TrendingUp,
  DollarSign,
  PieChart,
  Building,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Award,
} from 'lucide-react';

interface FinanceManagerProps {
  gameState: GameState;
  onTakeLoan: (amount: number, interestRate: number) => void;
  onRepayLoan: (index: number) => void;
}

export const FinanceManager: React.FC<FinanceManagerProps> = ({
  gameState,
  onTakeLoan,
  onRepayLoan,
}) => {
  const [loanAmountChoice, setLoanAmountChoice] = useState<number>(100);

  const lastRecord = gameState.financialHistory[gameState.financialHistory.length - 1] || {
    revenue: 0,
    rfpDeposits: 0,
    rdExpenses: 0,
    factoryUpkeep: 0,
    workerSalaries: 0,
    loanInterest: 0,
    netProfit: 0,
    cashEnding: gameState.funds,
  };

  const totalMonthlyExpenses =
    lastRecord.rdExpenses +
    lastRecord.factoryUpkeep +
    lastRecord.workerSalaries +
    lastRecord.loanInterest;

  // Interest rate determined by credit rating
  const getInterestRate = () => {
    switch (gameState.creditRating) {
      case 'AAA': return 3.2;
      case 'AA': return 4.0;
      case 'A': return 5.2;
      case 'BBB': return 6.8;
      case 'BB': return 9.0;
      default: return 12.5;
    }
  };

  const currentInterestRate = getInterestRate();

  const handleBorrow = () => {
    soundFx.playContract();
    onTakeLoan(loanAmountChoice, currentInterestRate);
  };

  return (
    <div id="finance-manager" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              企業財務・市場シェア・融資戦略 (Corporate Finance & Strategy)
            </h2>
            <p className="text-xs text-slate-400">
              月次損益計算書(P/L)、研究費・工場維持費の収支、金融機関からの融資調達を管理します。
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-950 px-4 py-2 rounded-lg border border-slate-800 font-mono text-xs">
          <div>
            <span className="text-slate-400 text-[10px] block">信用格付け (Rating):</span>
            <strong className="text-emerald-400 text-sm font-bold">{gameState.creditRating}</strong>
          </div>
          <div className="border-l border-slate-800 pl-3">
            <span className="text-slate-400 text-[10px] block">ブランド価値:</span>
            <strong className="text-sky-300 text-sm font-bold">{gameState.brandPrestige} pt</strong>
          </div>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-emerald-400" /> 手元現金残高 (Cash)
          </span>
          <p className="text-2xl font-bold text-white mt-1 font-mono">${gameState.funds.toFixed(1)}M</p>
          <span className="text-[10px] text-slate-500 font-mono">累計売上高: ${gameState.totalRevenue.toFixed(1)}M</span>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-sky-400" /> 前月純利益 (Net Profit)
          </span>
          <p className={`text-2xl font-bold mt-1 font-mono flex items-center gap-1 ${
            lastRecord.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
          }`}>
            {lastRecord.netProfit >= 0 ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
            ${Math.abs(lastRecord.netProfit).toFixed(1)}M
          </p>
          <span className="text-[10px] text-slate-500 font-mono">月間総費用: ${totalMonthlyExpenses.toFixed(1)}M</span>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-400" /> 累計商用機納入数
          </span>
          <p className="text-2xl font-bold text-amber-300 mt-1 font-mono">
            {gameState.totalPlanesDelivered} <span className="text-sm font-normal text-slate-400">機</span>
          </p>
          <span className="text-[10px] text-slate-500 font-mono">稼働航空機満足度: {gameState.reputation}%</span>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-rose-400" /> 借入金総額 (Debt)
          </span>
          <p className="text-2xl font-bold text-rose-400 mt-1 font-mono">
            ${gameState.loans.reduce((acc, l) => acc + l.principal, 0).toFixed(1)}M
          </p>
          <span className="text-[10px] text-slate-500 font-mono">借入件数: {gameState.loans.length}件</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Income Statement Breakdown */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 p-5 rounded-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
            <TrendingUp className="w-4 h-4 text-sky-400" /> 月次損益計算書 (Income Statement)
          </h3>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between p-2 bg-emerald-950/30 rounded border border-emerald-900/40 text-emerald-300">
              <span>機体納入売上高 (Aircraft Deliveries):</span>
              <strong className="font-bold">+${lastRecord.revenue.toFixed(1)}M</strong>
            </div>
            <div className="flex justify-between p-2 bg-emerald-950/20 rounded border border-emerald-900/30 text-emerald-400">
              <span>公募契約前受金 (RFP Deposits):</span>
              <strong>+${lastRecord.rfpDeposits.toFixed(1)}M</strong>
            </div>

            <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800 text-rose-300">
              <span>R&D研究開発費 (R&D Expenses):</span>
              <strong>-${lastRecord.rdExpenses.toFixed(1)}M</strong>
            </div>
            <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800 text-rose-300">
              <span>工場ハンガー維持費 (Factory OpEx):</span>
              <strong>-${lastRecord.factoryUpkeep.toFixed(1)}M</strong>
            </div>
            <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800 text-rose-300">
              <span>製造作業員人件費 (Labor Salaries):</span>
              <strong>-${lastRecord.workerSalaries.toFixed(1)}M</strong>
            </div>
            <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800 text-rose-300">
              <span>借入金利息支払 (Loan Interest):</span>
              <strong>-${lastRecord.loanInterest.toFixed(1)}M</strong>
            </div>

            <div className="flex justify-between p-3 bg-slate-950 rounded-lg border border-slate-700 text-sm font-bold pt-3">
              <span className="text-white">当月純利益 (Net Income):</span>
              <span className={lastRecord.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                {lastRecord.netProfit >= 0 ? '+' : ''}${lastRecord.netProfit.toFixed(1)}M
              </span>
            </div>
          </div>
        </div>

        {/* Bank Loans & Capital Raising */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 p-5 rounded-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
            <Building className="w-4 h-4 text-amber-400" /> 国際投資銀行 開発資金調達 (Bank Loans)
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">調達希望金額:</label>
              <div className="grid grid-cols-3 gap-2">
                {[50, 100, 200].map((amt) => (
                  <button
                    key={amt}
                    id={`btn-loan-amt-${amt}`}
                    onClick={() => setLoanAmountChoice(amt)}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                      loanAmountChoice === amt
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    ${amt}M 調達
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs font-mono space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>適用年利 (Annual Rate):</span>
                <strong className="text-amber-400">{currentInterestRate}%</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>返済期間 (Term):</span>
                <span>24 ヶ月 (毎月元利均等返済)</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>月間返済額:</span>
                <strong className="text-white">
                  ${((loanAmountChoice / 24) * (1 + currentInterestRate / 100)).toFixed(2)}M / 月
                </strong>
              </div>
            </div>

            <button
              id="btn-execute-loan"
              onClick={handleBorrow}
              className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 text-white font-bold text-xs rounded-lg shadow-lg shadow-amber-600/20 transition-all"
            >
              融資契約を締結 (${loanAmountChoice}M を調達)
            </button>
          </div>

          {/* Active Loans */}
          {gameState.loans.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-slate-800">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">返済中の融資一覧:</span>
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                {gameState.loans.map((loan, idx) => (
                  <div key={idx} className="p-2 bg-slate-950 rounded border border-slate-800 flex justify-between items-center text-xs font-mono">
                    <div>
                      <strong className="text-white">${loan.principal.toFixed(1)}M</strong>
                      <span className="text-[10px] text-slate-500 ml-2">残り {loan.monthsRemaining} ヶ月</span>
                    </div>
                    <button
                      onClick={() => onRepayLoan(idx)}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded text-[10px]"
                    >
                      一括繰上返済
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Global Aircraft Competitors & Market Share */}
      <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-xl space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
          <PieChart className="w-4 h-4 text-indigo-400" /> 世界航空機市場シェア (Global Market Share)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-sky-500/40 space-y-1">
            <span className="text-xs text-sky-400 font-bold">自社 ({gameState.companyName.split('(')[0]})</span>
            <p className="text-2xl font-bold text-white font-mono">
              {(Math.min(35, (gameState.totalPlanesDelivered / 80) * 100 + 4)).toFixed(1)}%
            </p>
            <span className="text-[10px] text-slate-500">主力機: {gameState.aircraftModels[0]?.name}</span>
          </div>

          {gameState.competitors.map((comp) => (
            <div key={comp.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-300 font-bold">{comp.name.split('(')[0]}</span>
              <p className="text-2xl font-bold text-slate-200 font-mono">{comp.marketShare}%</p>
              <span className="text-[10px] text-slate-500">主力機: {comp.topModel}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
