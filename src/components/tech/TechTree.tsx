import React, { useState } from 'react';
import { TechNode } from '../../types/game';
import { soundFx } from '../../utils/audio';
import {
  Cpu,
  Wind,
  Layers,
  Zap,
  CheckCircle2,
  Lock,
  Clock,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface TechTreeProps {
  techTree: TechNode[];
  funds: number;
  onStartResearch: (techId: string) => void;
}

export const TechTree: React.FC<TechTreeProps> = ({ techTree, funds, onStartResearch }) => {
  const [selectedCategory, setSelectedCategory] = useState<TechNode['category'] | 'all'>('all');
  const [activeTechId, setActiveTechId] = useState<string | null>(techTree[0]?.id || null);

  const activeTech = techTree.find((t) => t.id === activeTechId) || techTree[0];

  const categories: { id: TechNode['category'] | 'all'; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: '全技術分野 (All Techs)', icon: <Cpu className="w-4 h-4" /> },
    { id: 'aerodynamics', label: '空力・翼型工学', icon: <Wind className="w-4 h-4 text-sky-400" /> },
    { id: 'materials', label: '先進軽量材料', icon: <Layers className="w-4 h-4 text-emerald-400" /> },
    { id: 'propulsion', label: 'エンジン・次世代推進', icon: <Zap className="w-4 h-4 text-amber-400" /> },
    { id: 'avionics', label: 'アビオニクス・自動航行', icon: <Cpu className="w-4 h-4 text-indigo-400" /> },
  ];

  const filteredTechs = selectedCategory === 'all'
    ? techTree
    : techTree.filter((t) => t.category === selectedCategory);

  const handleBeginResearch = (tech: TechNode) => {
    if (tech.unlocked || tech.researching) return;
    if (funds < tech.cost) {
      alert(`研究開発費 ($${tech.cost}M) が不足しています。`);
      return;
    }
    // Check prerequisites
    const missingPrereqs = tech.prerequisites.filter(
      (pid) => !techTree.find((t) => t.id === pid)?.unlocked
    );
    if (missingPrereqs.length > 0) {
      alert('前提となる先行技術の研究が完了していません。');
      return;
    }

    soundFx.playSuccess();
    onStartResearch(tech.id);
  };

  return (
    <div id="tech-tree-view" className="space-y-6">
      {/* Header & Category Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              航空宇宙R&D 技術研究ツリー (Aerospace Tech Tree)
            </h2>
            <p className="text-xs text-slate-400">
              最先端の空力翼型、複合材、次世代エンジン(水素・GTF・オープンローター)、AIアビオニクスを研究開発します。
            </p>
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap bg-slate-800 p-0.5 rounded-lg border border-slate-700">
          {categories.map((cat) => (
            <button
              key={cat.id}
              id={`tab-tech-${cat.id}`}
              onClick={() => {
                soundFx.playClick();
                setSelectedCategory(cat.id);
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1.5 transition-all ${
                selectedCategory === cat.id
                  ? 'bg-sky-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Tech Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredTechs.map((tech) => {
          const isSelected = tech.id === activeTech?.id;
          const prerequisitesMet = tech.prerequisites.every(
            (pid) => techTree.find((t) => t.id === pid)?.unlocked
          );

          return (
            <div
              key={tech.id}
              id={`card-tech-${tech.id}`}
              onClick={() => {
                soundFx.playClick();
                setActiveTechId(tech.id);
              }}
              className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                tech.unlocked
                  ? 'bg-slate-900/80 border-emerald-500/60 shadow-md shadow-emerald-500/10'
                  : tech.researching
                  ? 'bg-slate-900 border-sky-500 shadow-lg shadow-sky-500/20 ring-1 ring-sky-500/50'
                  : prerequisitesMet
                  ? 'bg-slate-900/70 border-slate-700 hover:border-slate-600'
                  : 'bg-slate-950/60 border-slate-800/80 opacity-60'
              } ${isSelected ? 'ring-2 ring-sky-400' : ''}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {tech.category}
                  </span>
                  {tech.unlocked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 習得済
                    </span>
                  ) : tech.researching ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-sky-400 font-bold animate-pulse">
                      <Clock className="w-3.5 h-3.5" /> 研究中 ({tech.progressMonths}/{tech.durationMonths}ヶ月)
                    </span>
                  ) : prerequisitesMet ? (
                    <span className="text-[11px] text-amber-400 font-bold font-mono">
                      ${tech.cost}M
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                      <Lock className="w-3 h-3" /> 未解放
                    </span>
                  )}
                </div>

                <h3 className="text-xs font-bold text-white mb-1.5">{tech.title}</h3>
                <p className="text-[11px] text-slate-400 line-clamp-2 mb-3">{tech.description}</p>
              </div>

              {/* Research Progress Bar if researching */}
              {tech.researching && (
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800 my-2">
                  <div
                    className="bg-sky-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${(tech.progressMonths / tech.durationMonths) * 100}%` }}
                  />
                </div>
              )}

              {/* Action Button */}
              <div className="pt-2 border-t border-slate-800/80 mt-2">
                {tech.unlocked ? (
                  <div className="text-[10px] text-emerald-300/90 font-mono font-semibold">
                    ✔ 機体設計コンソールで使用可能
                  </div>
                ) : tech.researching ? (
                  <div className="text-[10px] text-sky-300 font-mono font-semibold">
                    🔬 R&Dラボ進行中 (残り {tech.durationMonths - tech.progressMonths} ヶ月)
                  </div>
                ) : prerequisitesMet ? (
                  <button
                    id={`btn-start-tech-${tech.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBeginResearch(tech);
                    }}
                    className="w-full py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-lg transition-all"
                  >
                    研究開始 (${tech.cost}M)
                  </button>
                ) : (
                  <div className="text-[10px] text-slate-500">
                    ※ 先行技術の習得が必要です
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
