import React, { useState } from 'react';
import { AircraftDesign, FuselageMaterial, EngineType, WingletType, TailType, EnginePosition, TechNode } from '../../types/game';
import { AircraftCadViewer } from './AircraftCadViewer';
import { WindTunnelSimulator } from './WindTunnelSimulator';
import { FlightTestSimulator } from './FlightTestSimulator';
import { calculateAircraftPhysics, ENGINE_SPECS, MATERIAL_SPECS, WINGLET_SPECS } from '../../utils/aeroEngine';
import { soundFx } from '../../utils/audio';
import {
  Wrench,
  Wind,
  Plane,
  Fuel,
  Maximize2,
  DollarSign,
  PlusCircle,
  Sparkles,
  Sliders,
  CheckCircle,
  Award,
  Layers,
  ArrowUpRight,
  Zap,
} from 'lucide-react';

interface DesignStudioProps {
  aircraftModels: AircraftDesign[];
  activeDesignId: string | null;
  techTree: TechNode[];
  funds: number;
  onSelectModel: (id: string) => void;
  onUpdateDesign: (design: AircraftDesign) => void;
  onCreateNewProject: (newDesign: AircraftDesign) => void;
}

export const DesignStudio: React.FC<DesignStudioProps> = ({
  aircraftModels,
  activeDesignId,
  techTree,
  funds,
  onSelectModel,
  onUpdateDesign,
  onCreateNewProject,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'cad' | 'windtunnel' | 'flighttest'>('cad');
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [newModelName, setNewModelName] = useState<string>('AeroStar-200');
  const [newModelCategory, setNewModelCategory] = useState<AircraftDesign['category']>('narrowbody');

  const currentDesign = aircraftModels.find((m) => m.id === activeDesignId) || aircraftModels[0];

  // Helper to apply parameter changes and recompute physics immediately
  const handleParameterChange = (paramKey: keyof AircraftDesign, value: unknown) => {
    if (!currentDesign) return;
    soundFx.playClick();
    const updatedRaw = {
      ...currentDesign,
      [paramKey]: value,
    };
    const physics = calculateAircraftPhysics(updatedRaw, techTree);
    const updated: AircraftDesign = {
      ...updatedRaw,
      ...physics,
    };
    onUpdateDesign(updated);
  };

  // Preset Blueprints
  const applyPreset = (presetName: string) => {
    soundFx.playClick();
    let preset: Partial<AircraftDesign> = {};
    if (presetName === 'commuter_turboprop') {
      preset = {
        name: `${currentDesign.name} (Turboprop)`,
        category: 'regional',
        fuselageLength: 28,
        fuselageDiameter: 2.8,
        fuselageMaterial: 'aluminum_alloy',
        wingspan: 29,
        sweepAngle: 8,
        wingletType: 'canted',
        engineType: 'turboprop',
        engineCount: 2,
        enginePosition: 'wing_turboprop',
        thrustPerEngine: 50,
        tailType: 't_tail',
        avionicsTier: 2,
      };
    } else if (presetName === 'narrowbody_jet') {
      preset = {
        name: `${currentDesign.name} (Jet)`,
        category: 'narrowbody',
        fuselageLength: 38,
        fuselageDiameter: 3.9,
        fuselageMaterial: 'aluminum_alloy',
        wingspan: 36,
        sweepAngle: 26,
        wingletType: 'blended',
        engineType: 'turbofan_high',
        engineCount: 2,
        enginePosition: 'underwing',
        thrustPerEngine: 135,
        tailType: 'conventional',
        avionicsTier: 2,
      };
    } else if (presetName === 'widebody_longhaul') {
      preset = {
        name: `${currentDesign.name} (Widebody)`,
        category: 'widebody',
        fuselageLength: 62,
        fuselageDiameter: 5.8,
        fuselageMaterial: 'carbon_composite',
        wingspan: 64,
        sweepAngle: 32,
        wingletType: 'raked_tip',
        engineType: 'geared_turbofan',
        engineCount: 2,
        enginePosition: 'underwing',
        thrustPerEngine: 330,
        tailType: 'conventional',
        avionicsTier: 3,
      };
    } else if (presetName === 'hydrogen_eco') {
      preset = {
        name: `${currentDesign.name} (Zero-H2)`,
        category: 'narrowbody',
        fuselageLength: 42,
        fuselageDiameter: 4.2,
        fuselageMaterial: 'carbon_composite',
        wingspan: 38,
        sweepAngle: 28,
        wingletType: 'raked_tip',
        engineType: 'hydrogen_turbofan',
        engineCount: 2,
        enginePosition: 'underwing',
        thrustPerEngine: 160,
        tailType: 't_tail',
        avionicsTier: 3,
      };
    } else if (presetName === 'supersonic_vip') {
      preset = {
        name: `${currentDesign.name} (Supersonic)`,
        category: 'supersonic',
        fuselageLength: 46,
        fuselageDiameter: 2.5,
        fuselageMaterial: 'advanced_thermoplastic',
        wingspan: 22,
        sweepAngle: 45,
        wingletType: 'none',
        engineType: 'supersonic_turbojet',
        engineCount: 3,
        enginePosition: 'rear_fuselage',
        thrustPerEngine: 220,
        tailType: 'twin_vertical',
        avionicsTier: 4,
      };
    }

    const updatedRaw = {
      ...currentDesign,
      ...preset,
    };
    const physics = calculateAircraftPhysics(updatedRaw, techTree);
    onUpdateDesign({
      ...updatedRaw,
      ...physics,
    } as AircraftDesign);
  };

  const handleCreateProject = () => {
    if (!newModelName.trim()) return;
    soundFx.playSuccess();
    const raw: Partial<AircraftDesign> = {
      id: `model_${Date.now()}`,
      name: newModelName,
      category: newModelCategory,
      version: '1.0',
      status: 'concept',
      createdAt: { year: 2026, month: 3 },
      fuselageLength: newModelCategory === 'regional' ? 26 : newModelCategory === 'widebody' ? 58 : 36,
      fuselageDiameter: newModelCategory === 'regional' ? 2.8 : newModelCategory === 'widebody' ? 5.6 : 3.8,
      fuselageMaterial: 'aluminum_alloy',
      wingspan: newModelCategory === 'regional' ? 28 : newModelCategory === 'widebody' ? 60 : 35,
      sweepAngle: newModelCategory === 'regional' ? 10 : 26,
      aspectRatio: 10,
      wingletType: 'blended',
      engineType: newModelCategory === 'regional' ? 'turboprop' : 'turbofan_high',
      engineCount: 2,
      enginePosition: newModelCategory === 'regional' ? 'wing_turboprop' : 'underwing',
      thrustPerEngine: newModelCategory === 'regional' ? 45 : newModelCategory === 'widebody' ? 280 : 130,
      tailType: 'conventional',
      avionicsTier: 2,
      liveryColorPrimary: '#0284c7',
      liveryColorSecondary: '#ffffff',
      cabinClassLayout: { first: 0, business: 12, economy: 130 },
      devProgress: 0,
      testFlightPassed: false,
      windTunnelPassed: false,
      certificationScore: 0,
      totalBuilt: 0,
      totalDelivered: 0,
    };
    const physics = calculateAircraftPhysics(raw, techTree);
    const newDesign: AircraftDesign = {
      ...raw,
      ...physics,
      fuelCapacity: Math.round(physics.maxTakeoffWeight * 400),
    } as AircraftDesign;

    onCreateNewProject(newDesign);
    setShowNewModal(false);
  };

  if (!currentDesign) return null;

  return (
    <div id="design-studio" className="space-y-6">
      {/* Top Aircraft Model Selector & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center gap-3 overflow-x-auto pb-1 max-w-full">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">開発中・登録機体:</span>
          {aircraftModels.map((model) => (
            <button
              key={model.id}
              id={`btn-select-model-${model.id}`}
              onClick={() => {
                soundFx.playClick();
                onSelectModel(model.id);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-2 border transition-all ${
                model.id === currentDesign.id
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300 shadow-md shadow-sky-500/10'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              <span>{model.name}</span>
              {model.testFlightPassed && (
                <span className="w-2 h-2 rounded-full bg-emerald-400" title="型式証明取得済" />
              )}
            </button>
          ))}
        </div>

        <button
          id="btn-open-new-aircraft-modal"
          onClick={() => setShowNewModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs font-bold rounded-lg shadow-md shadow-indigo-600/20 flex items-center gap-1.5 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          新規航空機プロジェクト立案
        </button>
      </div>

      {/* Sub-Tabs: CAD Design / Wind Tunnel / Flight Test */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          id="tab-cad-design"
          onClick={() => {
            soundFx.playClick();
            setActiveSubTab('cad');
          }}
          className={`px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2 transition-all ${
            activeSubTab === 'cad'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Wrench className="w-4 h-4" /> 1. CADパラメトリック設計
        </button>
        <button
          id="tab-wind-tunnel"
          onClick={() => {
            soundFx.playClick();
            setActiveSubTab('windtunnel');
          }}
          className={`px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2 transition-all ${
            activeSubTab === 'windtunnel'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Wind className="w-4 h-4" /> 2. 先端風洞実験ラボ
          {currentDesign.windTunnelPassed && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
        </button>
        <button
          id="tab-flight-test"
          onClick={() => {
            soundFx.playClick();
            setActiveSubTab('flighttest');
          }}
          className={`px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2 transition-all ${
            activeSubTab === 'flighttest'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Plane className="w-4 h-4" /> 3. 実機飛行試験 & 型式証明(TC)
          {currentDesign.testFlightPassed && <Award className="w-3.5 h-3.5 text-amber-400" />}
        </button>
      </div>

      {/* Main Tab View: CAD Parametric Design */}
      {activeSubTab === 'cad' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: 3D/2D CAD Canvas & Preset Blueprints */}
          <div className="lg:col-span-7 space-y-6">
            <AircraftCadViewer
              design={currentDesign}
              onChangeLivery={(pri, sec) => {
                handleParameterChange('liveryColorPrimary', pri);
                handleParameterChange('liveryColorSecondary', sec);
              }}
            />

            {/* Quick Preset Templates */}
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" /> 設計プリセット・テンプレート適用
                </span>
                <span className="text-[10px] text-slate-500">ワンクリックで機体骨格を再構築</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  id="btn-preset-commuter"
                  onClick={() => applyPreset('commuter_turboprop')}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 flex flex-col text-left transition-colors"
                >
                  <strong className="text-sky-400">70席 ターボプロップ</strong>
                  <span className="text-[10px] text-slate-400">短距離・離島STOL用</span>
                </button>
                <button
                  id="btn-preset-narrowbody"
                  onClick={() => applyPreset('narrowbody_jet')}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 flex flex-col text-left transition-colors"
                >
                  <strong className="text-emerald-400">180席 単通路幹線機</strong>
                  <span className="text-[10px] text-slate-400">世界のベストセラー枠</span>
                </button>
                <button
                  id="btn-preset-widebody"
                  onClick={() => applyPreset('widebody_longhaul')}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 flex flex-col text-left transition-colors"
                >
                  <strong className="text-indigo-400">320席 双通路長距離機</strong>
                  <span className="text-[10px] text-slate-400">大陸間・大洋横断用</span>
                </button>
                <button
                  id="btn-preset-hydrogen"
                  onClick={() => applyPreset('hydrogen_eco')}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 flex flex-col text-left transition-colors"
                >
                  <strong className="text-teal-400">150席 水素エコライナー</strong>
                  <span className="text-[10px] text-slate-400">完全ゼロエミッション</span>
                </button>
                <button
                  id="btn-preset-supersonic"
                  onClick={() => applyPreset('supersonic_vip')}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 flex flex-col text-left transition-colors"
                >
                  <strong className="text-rose-400">超音速 VIPビジネス機</strong>
                  <span className="text-[10px] text-slate-400">マッハ1.85超音速巡航</span>
                </button>
              </div>
            </div>

            {/* Performance Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Maximize2 className="w-3.5 h-3.5 text-sky-400" /> 座席定員 / 貨物
                </span>
                <p className="text-lg font-bold text-white mt-1">
                  {currentDesign.passengerCapacity} <span className="text-xs font-normal text-slate-400">席</span>
                </p>
                <span className="text-[10px] text-slate-500 font-mono">貨物容積: {currentDesign.cargoVolume} m³</span>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" /> 最大航続距離
                </span>
                <p className="text-lg font-bold text-emerald-400 mt-1">
                  {currentDesign.maxRange.toLocaleString()} <span className="text-xs font-normal text-slate-400">km</span>
                </p>
                <span className="text-[10px] text-slate-500 font-mono">巡航: M{currentDesign.cruiseMach}</span>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Fuel className="w-3.5 h-3.5 text-amber-400" /> 燃費効率 (L/100pkm)
                </span>
                <p className="text-lg font-bold text-amber-400 mt-1">
                  {currentDesign.fuelBurnPerPkm} <span className="text-xs font-normal text-slate-400">L</span>
                </p>
                <span className="text-[10px] text-slate-500 font-mono">揚抗比 L/D: {currentDesign.liftToDragRatio}</span>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-indigo-400" /> 単体製造原価 / 定価
                </span>
                <p className="text-lg font-bold text-indigo-300 mt-1">
                  ${currentDesign.unitCost}M
                </p>
                <span className="text-[10px] text-slate-500 font-mono">定価: ${currentDesign.listPrice}M</span>
              </div>
            </div>
          </div>

          {/* Right Column: Parametric CAD Controls */}
          <div className="lg:col-span-5 space-y-5 bg-slate-900/90 border border-slate-800 p-5 rounded-xl shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-sky-400" /> 機体パラメトリック設計コンソール
              </h3>
              <span className="text-xs text-sky-400 font-mono font-semibold">
                MTOW: {currentDesign.maxTakeoffWeight}t
              </span>
            </div>

            {/* Section 1: Fuselage Parameters */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-400" /> 1. 胴体構造 & キャビン寸法
              </span>

              {/* Length */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">胴体全長 (Fuselage Length):</span>
                  <strong className="text-white font-mono">{currentDesign.fuselageLength} m</strong>
                </div>
                <input
                  id="slider-fuselage-length"
                  type="range"
                  min={18}
                  max={75}
                  step={1}
                  value={currentDesign.fuselageLength}
                  onChange={(e) => handleParameterChange('fuselageLength', parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>

              {/* Diameter */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">胴体直径 (Cross Section Diameter):</span>
                  <strong className="text-white font-mono">{currentDesign.fuselageDiameter} m</strong>
                </div>
                <input
                  id="slider-fuselage-diameter"
                  type="range"
                  min={2.4}
                  max={6.5}
                  step={0.1}
                  value={currentDesign.fuselageDiameter}
                  onChange={(e) => handleParameterChange('fuselageDiameter', parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
                <p className="text-[10px] text-slate-500 mt-0.5">
                  ※ 直径に応じて客席配置が自動最適化されます (2-2 / 3-3 / 2-3-2 / 3-4-3)
                </p>
              </div>

              {/* Fuselage Material */}
              <div>
                <span className="text-xs text-slate-400 block mb-1">機体構造材料 (Material):</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.keys(MATERIAL_SPECS) as FuselageMaterial[]).map((matKey) => {
                    const spec = MATERIAL_SPECS[matKey];
                    const isUnlocked = !spec.techRequired || techTree.find((t) => t.id === spec.techRequired)?.unlocked;
                    return (
                      <button
                        key={matKey}
                        id={`btn-mat-${matKey}`}
                        disabled={!isUnlocked}
                        onClick={() => handleParameterChange('fuselageMaterial', matKey)}
                        className={`p-2 rounded-lg text-left border text-xs transition-all ${
                          currentDesign.fuselageMaterial === matKey
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : isUnlocked
                            ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                            : 'bg-slate-900/50 border-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <div className="font-semibold">{spec.name.split('/')[0]}</div>
                        <div className="text-[10px] text-slate-400">{spec.densityFactor * 100}% 重量比</div>
                        {!isUnlocked && <span className="text-[9px] text-amber-500/80">要: 技術研究</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Section 2: Wings & Aerodynamics */}
            <div className="space-y-3 pt-3 border-t border-slate-800">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-emerald-400" /> 2. 主翼幾何学 & 空力デバイス
              </span>

              {/* Wingspan */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">主翼スパン (Wingspan):</span>
                  <strong className="text-emerald-300 font-mono">{currentDesign.wingspan} m</strong>
                </div>
                <input
                  id="slider-wingspan"
                  type="range"
                  min={16}
                  max={75}
                  step={1}
                  value={currentDesign.wingspan}
                  onChange={(e) => handleParameterChange('wingspan', parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              {/* Sweep Angle */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">主翼後退角 (Sweep Angle):</span>
                  <strong className="text-emerald-300 font-mono">{currentDesign.sweepAngle}°</strong>
                </div>
                <input
                  id="slider-sweep-angle"
                  type="range"
                  min={0}
                  max={45}
                  step={1}
                  value={currentDesign.sweepAngle}
                  onChange={(e) => handleParameterChange('sweepAngle', parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              {/* Winglet Type */}
              <div>
                <span className="text-xs text-slate-400 block mb-1">翼端装置 (Winglet):</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {(Object.keys(WINGLET_SPECS) as WingletType[]).map((wKey) => {
                    const spec = WINGLET_SPECS[wKey];
                    const isUnlocked = !spec.techRequired || techTree.find((t) => t.id === spec.techRequired)?.unlocked;
                    return (
                      <button
                        key={wKey}
                        id={`btn-winglet-${wKey}`}
                        disabled={!isUnlocked}
                        onClick={() => handleParameterChange('wingletType', wKey)}
                        className={`p-1.5 rounded-lg text-left border text-[11px] transition-all ${
                          currentDesign.wingletType === wKey
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : isUnlocked
                            ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                            : 'bg-slate-900/50 border-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <div className="font-semibold truncate">{spec.name.split('(')[0]}</div>
                        <div className="text-[10px] text-emerald-400 font-mono">
                          {spec.inducedDragReduction > 0 ? `-${(spec.inducedDragReduction * 100).toFixed(1)}% 誘導抗力` : '標準'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Section 3: Propulsion & Engine Layout */}
            <div className="space-y-3 pt-3 border-t border-slate-800">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" /> 3. 推進システム & パワーユニット
              </span>

              {/* Engine Selection */}
              <div>
                <span className="text-xs text-slate-400 block mb-1">エンジン形式:</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.keys(ENGINE_SPECS) as EngineType[]).map((engKey) => {
                    const spec = ENGINE_SPECS[engKey];
                    const isUnlocked = !spec.techRequired || techTree.find((t) => t.id === spec.techRequired)?.unlocked;
                    return (
                      <button
                        key={engKey}
                        id={`btn-engine-${engKey}`}
                        disabled={!isUnlocked}
                        onClick={() => handleParameterChange('engineType', engKey)}
                        className={`p-2 rounded-lg text-left border text-xs transition-all ${
                          currentDesign.engineType === engKey
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : isUnlocked
                            ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                            : 'bg-slate-900/50 border-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <div className="font-semibold truncate">{spec.name.split('(')[0]}</div>
                        <div className="text-[10px] text-slate-400">SFC: {spec.sfc} kg/kN/h</div>
                        {!isUnlocked && <span className="text-[9px] text-amber-500/80">要: 技術研究</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Engine Count & Position */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-xs text-slate-400 block mb-1">エンジン基数:</span>
                  <div className="flex gap-1.5">
                    {[2, 3, 4].map((count) => (
                      <button
                        key={count}
                        id={`btn-eng-count-${count}`}
                        onClick={() => handleParameterChange('engineCount', count)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                          currentDesign.engineCount === count
                            ? 'bg-amber-500/30 border-amber-400 text-amber-300'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {count}発機
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs text-slate-400 block mb-1">マウント位置:</span>
                  <div className="flex gap-1.5">
                    {[
                      { id: 'underwing', label: '主翼下' },
                      { id: 'rear_fuselage', label: '胴体後部' },
                    ].map((pos) => (
                      <button
                        key={pos.id}
                        id={`btn-eng-pos-${pos.id}`}
                        onClick={() => handleParameterChange('enginePosition', pos.id as EnginePosition)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          currentDesign.enginePosition === pos.id
                            ? 'bg-amber-500/30 border-amber-400 text-amber-300'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Thrust Per Engine Slider */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">1基あたり最大推力:</span>
                  <strong className="text-amber-300 font-mono">{currentDesign.thrustPerEngine} kN</strong>
                </div>
                <input
                  id="slider-thrust"
                  type="range"
                  min={ENGINE_SPECS[currentDesign.engineType]?.thrustRange[0] || 30}
                  max={ENGINE_SPECS[currentDesign.engineType]?.thrustRange[1] || 350}
                  step={5}
                  value={currentDesign.thrustPerEngine}
                  onChange={(e) => handleParameterChange('thrustPerEngine', parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>
            </div>

            {/* Section 4: Livery Paint Customization */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                4. 機体カラーリング (Livery Customization)
              </span>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">メイン色:</span>
                  <input
                    id="input-color-primary"
                    type="color"
                    value={currentDesign.liveryColorPrimary}
                    onChange={(e) => handleParameterChange('liveryColorPrimary', e.target.value)}
                    className="w-7 h-7 rounded border border-slate-700 cursor-pointer bg-transparent"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">サブ色:</span>
                  <input
                    id="input-color-secondary"
                    type="color"
                    value={currentDesign.liveryColorSecondary}
                    onChange={(e) => handleParameterChange('liveryColorSecondary', e.target.value)}
                    className="w-7 h-7 rounded border border-slate-700 cursor-pointer bg-transparent"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Wind Tunnel Simulator */}
      {activeSubTab === 'windtunnel' && (
        <WindTunnelSimulator
          design={currentDesign}
          onPassWindTunnel={() => {
            handleParameterChange('windTunnelPassed', true);
          }}
        />
      )}

      {/* Sub-Tab 3: Flight Test & Certification */}
      {activeSubTab === 'flighttest' && (
        <FlightTestSimulator
          design={currentDesign}
          onGrantCertification={(score) => {
            const updated: AircraftDesign = {
              ...currentDesign,
              testFlightPassed: true,
              windTunnelPassed: true,
              status: 'certified',
              certificationScore: score,
            };
            onUpdateDesign(updated);
          }}
        />
      )}

      {/* Modal: Create New Project */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-sky-400" /> 新規航空機開発プロジェクト
              </h3>
              <button
                id="btn-close-new-modal"
                onClick={() => setShowNewModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">機体コードネーム / 愛称</label>
                <input
                  id="input-new-model-name"
                  type="text"
                  value={newModelName}
                  onChange={(e) => setNewModelName(e.target.value)}
                  placeholder="例: SkyCruiser-220"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">開発カテゴリー</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'regional', label: 'リージョナル (50-90席)', desc: '近距離・島嶼間' },
                    { id: 'narrowbody', label: '単通路ナローボディ (130-220席)', desc: '国内・中距離幹線' },
                    { id: 'widebody', label: '双通路ワイドボディ (250-400席)', desc: '国際長距離' },
                    { id: 'supersonic', label: '超音速ビジネス (10-30席)', desc: '超高速プレミアム' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      id={`btn-cat-${cat.id}`}
                      onClick={() => setNewModelCategory(cat.id as AircraftDesign['category'])}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        newModelCategory === cat.id
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                          : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">{cat.label}</div>
                      <div className="text-[10px] text-slate-400">{cat.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-sky-950/40 border border-sky-800/50 rounded-lg text-xs text-sky-300 space-y-1">
                <p>💡 プロジェクト立ち上げ後、CADコンソールで翼・エンジン・素材を自在にカスタマイズできます。</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                id="btn-cancel-new-model"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg"
              >
                キャンセル
              </button>
              <button
                id="btn-confirm-new-model"
                onClick={handleCreateProject}
                className="px-5 py-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 text-white text-xs font-bold rounded-lg shadow-lg shadow-sky-600/30"
              >
                開発プロジェクト開始
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
