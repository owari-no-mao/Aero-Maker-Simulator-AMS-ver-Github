import React from 'react';
import { MonthlyFinancialReport, StaffMember, FacilityItem } from '../../types/game';
import { retroSound } from '../../utils/audio';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';

interface FinanceReportModalProps {
  currentFunds: number;
  lastMonthReport?: MonthlyFinancialReport;
  financialHistory: MonthlyFinancialReport[];
  staff: StaffMember[];
  facilities: FacilityItem[];
  year: number;
  month: number;
  onClose: () => void;
}

export const FinanceReportModal: React.FC<FinanceReportModalProps> = ({
  currentFunds,
  lastMonthReport,
  financialHistory,
  staff,
  facilities,
  year,
  month,
  onClose,
}) => {
  const totalSalary = staff.reduce((sum, s) => sum + s.salary, 0);
  const totalMaint = facilities.reduce((sum, f) => sum + f.maintenanceCost * f.count, 0);
  const estimatedMonthlyFixedCost = totalSalary + totalMaint;

  const report = lastMonthReport || {
    year,
    month: month === 1 ? 12 : month - 1,
    planeSalesCount: 0,
    grossRevenue: 0,
    planeProductionCost: 0,
    netSalesProfit: 0,
    staffSalaries: totalSalary,
    facilityMaintenance: totalMaint,
    monthlyNetProfit: -estimatedMonthlyFixedCost,
    closingBalance: currentFunds,
    topSellingModel: 'なし',
    topBuyerAirline: 'なし',
  };

  const isProfit = report.monthlyNetProfit >= 0;

  // グラフ用データ作成 (過去最大8ヶ月分、時系列順)
  const chartData = [...financialHistory]
    .slice(0, 8)
    .reverse()
    .map((h) => ({
      name: `${h.month}月`,
      fullYearMonth: `${h.year}年${h.month}月`,
      売上粗利: Number(h.netSalesProfit.toFixed(1)),
      固定経費: Number((h.staffSalaries + h.facilityMaintenance).toFixed(1)),
      当月純利益: Number(h.monthlyNetProfit.toFixed(1)),
      納入機数: h.planeSalesCount,
    }));

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#fcf8e3] border-4 border-[#8a6d3b] rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl space-y-4 font-['M_PLUS_Rounded_1c',sans-serif] max-h-[92vh] flex flex-col my-auto overflow-hidden">
        {/* ヘッダー - 固定 */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#faebcc] shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl">📊 💰</span>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#8a6d3b] font-['DotGothic16',sans-serif]">
                【月次財務・決算レポート】
              </h2>
              <p className="text-xs text-[#8a6d3b]/80">
                会社残高: <strong className="font-mono text-sm sm:text-base text-emerald-700">${currentFunds.toFixed(2)}M</strong>
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              retroSound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-[#faebcc] hover:bg-[#ebccd1] font-bold text-[#8a6d3b] flex items-center justify-center border border-[#d6e9c6] cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* スクロール可能メインコンテンツ */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* 最新月の決算サマリーカード */}
          <div className="bg-white p-4 rounded-2xl border-2 border-[#faebcc] shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-xs sm:text-sm font-bold text-slate-700 font-['DotGothic16',sans-serif]">
                📅 {report.year}年 {report.month}月度 決算内訳
              </span>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-black font-['DotGothic16',sans-serif] ${
                  isProfit ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-red-100 text-red-800 border border-red-300'
                }`}
              >
                {isProfit ? `✨ 黒字決算 (+${report.monthlyNetProfit.toFixed(2)}M)` : `⚠️ 赤字 (${report.monthlyNetProfit.toFixed(2)}M)`}
              </span>
            </div>

            {/* 収支項目グリッド */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* 収入の部 */}
              <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 space-y-1.5">
                <h4 className="font-bold text-emerald-900 flex items-center gap-1 font-['DotGothic16',sans-serif]">
                  <span>📈</span> 収入（売上）の部
                </h4>
                <div className="flex justify-between text-slate-600">
                  <span>納入機数:</span>
                  <span className="font-mono font-bold text-emerald-700">{report.planeSalesCount} 機</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>総売上高:</span>
                  <span className="font-mono font-bold text-emerald-700">+${report.grossRevenue.toFixed(2)}M</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>機体製造原価:</span>
                  <span className="font-mono font-bold text-slate-500">-${report.planeProductionCost.toFixed(2)}M</span>
                </div>
                <div className="border-t border-emerald-200 pt-1 flex justify-between font-bold text-emerald-900">
                  <span>販売粗利益:</span>
                  <span className="font-mono text-sm">+${report.netSalesProfit.toFixed(2)}M</span>
                </div>
              </div>

              {/* 支出の部 */}
              <div className="bg-red-50/70 p-3 rounded-xl border border-red-200 space-y-1.5">
                <h4 className="font-bold text-red-900 flex items-center gap-1 font-['DotGothic16',sans-serif]">
                  <span>📉</span> 支出（固定経費）の部
                </h4>
                <div className="flex justify-between text-slate-600">
                  <span>社員人件費 ({staff.length}名):</span>
                  <span className="font-mono font-bold text-red-600">-${report.staffSalaries.toFixed(2)}M</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>施設維持費:</span>
                  <span className="font-mono font-bold text-red-600">-${report.facilityMaintenance.toFixed(2)}M</span>
                </div>
                <div className="border-t border-red-200 pt-1 flex justify-between font-bold text-red-900">
                  <span>月間固定費合計:</span>
                  <span className="font-mono text-sm">-${(report.staffSalaries + report.facilityMaintenance).toFixed(2)}M</span>
                </div>
              </div>
            </div>

            {/* 月次純利益 */}
            <div
              className={`p-3 rounded-xl flex items-center justify-between ${
                isProfit ? 'bg-emerald-500 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              <div>
                <span className="text-[11px] block opacity-90 font-['DotGothic16',sans-serif]">
                  【当月 差引純損益】 (販売粗利 − 固定費)
                </span>
                <strong className="text-xl sm:text-2xl font-mono font-black">
                  {report.monthlyNetProfit >= 0 ? `+${report.monthlyNetProfit.toFixed(2)}` : report.monthlyNetProfit.toFixed(2)} M
                </strong>
              </div>

              <div className="text-right text-xs opacity-95">
                <div>月末資金残高: <strong className="font-mono">${report.closingBalance.toFixed(2)}M</strong></div>
                {report.topSellingModel && report.topSellingModel !== 'なし' && (
                  <div>今月の名機: <strong>✈️ {report.topSellingModel}</strong></div>
                )}
              </div>
            </div>
          </div>

          {/* 棒グラフ (月次収支トレンド) */}
          <div className="bg-white p-3 sm:p-4 rounded-2xl border-2 border-[#faebcc] shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#8a6d3b] font-['DotGothic16',sans-serif] flex items-center gap-1.5">
                <span>📊</span> 財務推移棒グラフ (粗利・固定費・純利益)
              </h4>
              <span className="text-[10px] text-slate-500 font-mono">単位: $M</span>
            </div>

            {chartData.length > 0 ? (
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip
                      formatter={(value: any) => [`$${value}M`]}
                      labelFormatter={(label, payload) => payload?.[0]?.payload?.fullYearMonth || label}
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '2px solid #cbd5e1', fontSize: '11px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }} />
                    <ReferenceLine y={0} stroke="#94a3b8" strokeWidth={1.5} />
                    <Bar dataKey="売上粗利" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="固定経費" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="当月純利益" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-28 flex items-center justify-center text-xs text-slate-400 font-mono">
                1ヶ月以上経過すると財務推移グラフが表示されます
              </div>
            )}
          </div>

          {/* 過去の月次推移テーブル (直近最大6ヶ月) */}
          {financialHistory.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-[#8a6d3b] font-['DotGothic16',sans-serif]">
                📜 直近の決算履歴テーブル
              </h4>
              <div className="bg-white rounded-xl border border-[#faebcc] overflow-x-auto max-h-[130px] overflow-y-auto">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-[#faebcc]/60 text-[#8a6d3b] font-['DotGothic16',sans-serif] sticky top-0">
                    <tr>
                      <th className="p-2">年月</th>
                      <th className="p-2 text-right">納入機数</th>
                      <th className="p-2 text-right">販売粗利</th>
                      <th className="p-2 text-right">固定経費</th>
                      <th className="p-2 text-right">当月純利益</th>
                      <th className="p-2 text-right">月末残高</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {financialHistory.slice(0, 6).map((h, i) => {
                      const hProfit = h.monthlyNetProfit >= 0;
                      return (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="p-2 font-bold text-slate-700">{h.year}年{h.month}月</td>
                          <td className="p-2 text-right">{h.planeSalesCount}機</td>
                          <td className="p-2 text-right text-emerald-600">+${h.netSalesProfit.toFixed(1)}M</td>
                          <td className="p-2 text-right text-red-500">-${(h.staffSalaries + h.facilityMaintenance).toFixed(1)}M</td>
                          <td className={`p-2 text-right font-black ${hProfit ? 'text-emerald-700' : 'text-red-600'}`}>
                            {h.monthlyNetProfit >= 0 ? `+${h.monthlyNetProfit.toFixed(1)}` : h.monthlyNetProfit.toFixed(1)}M
                          </td>
                          <td className="p-2 text-right font-bold text-slate-800">${h.closingBalance.toFixed(1)}M</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 経営アドバイス */}
          <div className="bg-amber-100/70 p-2.5 rounded-xl border border-amber-300 text-xs text-amber-900 flex items-center gap-2 font-['DotGothic16',sans-serif]">
            <span className="text-xl shrink-0">💡</span>
            <p className="leading-snug">
              {currentFunds < 10
                ? '【財務警告】資金残高が少なくなっています！開発機体を急ぎ完成させてエアラインへ納入しましょう。'
                : report.planeSalesCount === 0
                ? '【経営指南】現在販売中の機体がありません。新機種を開発・ロールアウトして月次売上を作りましょう！'
                : isProfit
                ? '【順調経営】安定した黒字を維持しています！より上位の大型機や超音速機の研究を進めましょう。'
                : '【改善提案】固定費が粗利を上回っています。高単価な中型ジェットや提携エアラインへの営業が有効です。'}
            </p>
          </div>
        </div>

        {/* 閉じるボタン - 固定 */}
        <button
          onClick={() => {
            retroSound.playClick();
            onClose();
          }}
          className="w-full py-2.5 bg-[#8a6d3b] hover:bg-[#6e562e] text-white font-bold rounded-xl transition text-xs font-['DotGothic16',sans-serif] cursor-pointer shrink-0"
        >
          決算レポートを閉じる
        </button>
      </div>
    </div>
  );
};
