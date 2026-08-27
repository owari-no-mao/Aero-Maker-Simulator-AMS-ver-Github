import { AircraftDesign, EngineType, FuselageMaterial, WingletType, TechNode } from '../types/game';

// Engine specs database
export const ENGINE_SPECS: Record<
  EngineType,
  {
    name: string;
    description: string;
    thrustRange: [number, number]; // kN
    defaultThrust: number; // kN
    baseWeight: number; // tonnes per engine
    sfc: number; // Specific Fuel Consumption (kg/kN/h)
    noiseBaseDb: number;
    costPerEngine: number; // Millions USD
    techRequired?: string;
  }
> = {
  turboprop: {
    name: 'ターボプロップ (Turboprop)',
    description: '低速・短距離で圧倒的な燃費効率。短距離離着陸(STOL)特性に優れる。',
    thrustRange: [25, 80],
    defaultThrust: 45,
    baseWeight: 1.2,
    sfc: 0.35,
    noiseBaseDb: 79,
    costPerEngine: 2.8,
  },
  turbofan_low: {
    name: '低バイパスターボファン (Low-Bypass Turbofan)',
    description: '旧世代の基本ジェットエンジン。出力は高いが燃費と騒音に難あり。',
    thrustRange: [50, 160],
    defaultThrust: 90,
    baseWeight: 2.4,
    sfc: 0.68,
    noiseBaseDb: 96,
    costPerEngine: 5.5,
  },
  turbofan_high: {
    name: '高バイパスターボファン (High-Bypass Turbofan)',
    description: '現代の民間旅客機の主力エンジン。燃費と高推力のバランスが優秀。',
    thrustRange: [90, 320],
    defaultThrust: 140,
    baseWeight: 3.8,
    sfc: 0.52,
    noiseBaseDb: 88,
    costPerEngine: 9.2,
  },
  geared_turbofan: {
    name: 'ギヤードターボファン (GTF)',
    description: '遊星歯車によりファンと低圧タービンを最適回転数で駆動。極低燃費＆静粛性。',
    thrustRange: [80, 240],
    defaultThrust: 125,
    baseWeight: 3.5,
    sfc: 0.44,
    noiseBaseDb: 81,
    costPerEngine: 12.0,
    techRequired: 'tech_gtf',
  },
  open_rotor: {
    name: 'オープンローター (Unducted Fan)',
    description: 'ナセルを排除した次世代反転ファン。ターボプロップ並みの超低燃費でマッハ0.75巡航。',
    thrustRange: [90, 220],
    defaultThrust: 130,
    baseWeight: 4.1,
    sfc: 0.38,
    noiseBaseDb: 84,
    costPerEngine: 14.5,
    techRequired: 'tech_open_rotor',
  },
  hydrogen_turbofan: {
    name: '水素燃焼ハイブリッド (Hydrogen Turbofan)',
    description: '液体水素燃料を採用。飛行中のCO2排出ゼロを実現する究極のエコ推進システム。',
    thrustRange: [100, 300],
    defaultThrust: 150,
    baseWeight: 4.6,
    sfc: 0.28,
    noiseBaseDb: 82,
    costPerEngine: 19.0,
    techRequired: 'tech_hydrogen',
  },
  electric_hybrid: {
    name: '電動ハイブリッド (Hybrid-Electric)',
    description: 'ガスタービン発電機とモーターを併用。短距離コミューターで驚異の省エネ。',
    thrustRange: [30, 95],
    defaultThrust: 55,
    baseWeight: 2.1,
    sfc: 0.22,
    noiseBaseDb: 72,
    costPerEngine: 8.5,
    techRequired: 'tech_electric',
  },
  supersonic_turbojet: {
    name: '可変サイクル超音速エンジン (Supersonic Turbojet)',
    description: 'アフターバーナーなしでスーパークルーズ(マッハ1.7+)を可能にする高出力エンジン。',
    thrustRange: [150, 420],
    defaultThrust: 260,
    baseWeight: 5.2,
    sfc: 0.98,
    noiseBaseDb: 104,
    costPerEngine: 24.0,
    techRequired: 'tech_supersonic',
  },
};

export const MATERIAL_SPECS: Record<
  FuselageMaterial,
  {
    name: string;
    description: string;
    densityFactor: number; // 1.0 = standard aluminum
    strengthFactor: number;
    costMultiplier: number;
    techRequired?: string;
  }
> = {
  aluminum_alloy: {
    name: 'ジュラルミン / アルミニウム合金',
    description: '標準的な航空宇宙用アルミ。加工が容易で低コストだが重量がかさむ。',
    densityFactor: 1.0,
    strengthFactor: 1.0,
    costMultiplier: 1.0,
  },
  al_li_alloy: {
    name: 'アルミニウム・リチウム合金 (Al-Li)',
    description: 'リチウム添加により比重を約10%削減しつつ剛性を向上。',
    densityFactor: 0.91,
    strengthFactor: 1.12,
    costMultiplier: 1.25,
    techRequired: 'tech_alli',
  },
  carbon_composite: {
    name: '炭素繊維強化プラスチック (CFRP)',
    description: '主翼と胴体の大部分を複合材化。超軽量で耐腐食性・キャビン加圧高度に優れる。',
    densityFactor: 0.78,
    strengthFactor: 1.35,
    costMultiplier: 1.55,
    techRequired: 'tech_cfrp',
  },
  advanced_thermoplastic: {
    name: '次世代熱可塑性コンポジット (Advanced Thermoplastic)',
    description: 'リサイクル性と衝撃耐性を極限まで高めた超先進複合材。驚異的な軽さと耐久性。',
    densityFactor: 0.69,
    strengthFactor: 1.5,
    costMultiplier: 1.95,
    techRequired: 'tech_thermoplastic',
  },
};

export const WINGLET_SPECS: Record<
  WingletType,
  {
    name: string;
    inducedDragReduction: number; // percentage
    weightAddTonnes: number;
    costM: number;
    techRequired?: string;
  }
> = {
  none: {
    name: 'なし (Standard Tip)',
    inducedDragReduction: 0,
    weightAddTonnes: 0,
    costM: 0,
  },
  canted: {
    name: 'カンティッド・ウイングレット (Canted)',
    inducedDragReduction: 0.035, // 3.5%
    weightAddTonnes: 0.15,
    costM: 0.4,
    techRequired: 'tech_winglets',
  },
  blended: {
    name: 'ブレンデッド・ウイングレット (Blended)',
    inducedDragReduction: 0.055, // 5.5%
    weightAddTonnes: 0.22,
    costM: 0.8,
    techRequired: 'tech_winglets',
  },
  split_scimitar: {
    name: 'スプリット・シミター (Split Scimitar)',
    inducedDragReduction: 0.075, // 7.5%
    weightAddTonnes: 0.32,
    costM: 1.3,
    techRequired: 'tech_advanced_aero',
  },
  raked_tip: {
    name: 'レイクド・ウイングチップ (Raked Tip)',
    inducedDragReduction: 0.085, // 8.5%
    weightAddTonnes: 0.28,
    costM: 1.6,
    techRequired: 'tech_advanced_aero',
  },
};

/**
 * Calculates complete flight physics, weights, economics, and operating metrics
 */
export function calculateAircraftPhysics(
  design: Partial<AircraftDesign>,
  unlockedTechs: TechNode[] = []
): {
  passengerCapacity: number;
  cargoVolume: number;
  emptyWeight: number;
  maxTakeoffWeight: number;
  maxPayload: number;
  liftToDragRatio: number;
  cruiseMach: number;
  cruiseAltitude: number;
  maxRange: number;
  stallSpeedKnots: number;
  takeoffRunwayReq: number;
  landingDistanceReq: number;
  fuelBurnPerPkm: number;
  noiseLevelDb: number;
  carbonEmissionPerPkm: number;
  reliabilityRating: number;
  comfortRating: number;
  unitCost: number;
  listPrice: number;
  devCostTotal: number;
} {
  const length = design.fuselageLength || 35;
  const diameter = design.fuselageDiameter || 3.8;
  const materialKey = design.fuselageMaterial || 'aluminum_alloy';
  const matSpec = MATERIAL_SPECS[materialKey] || MATERIAL_SPECS.aluminum_alloy;

  const wingspan = design.wingspan || 34;
  const sweep = design.sweepAngle || 25;
  const winglet = design.wingletType || 'none';
  const wingletSpec = WINGLET_SPECS[winglet] || WINGLET_SPECS.none;

  const engineType = design.engineType || 'turbofan_high';
  const engineSpec = ENGINE_SPECS[engineType] || ENGINE_SPECS.turbofan_high;
  const engineCount = design.engineCount || 2;
  const thrustPerEngine = design.thrustPerEngine || engineSpec.defaultThrust;
  const totalThrustKn = thrustPerEngine * engineCount;

  const avionicsTier = design.avionicsTier || 2;

  // Tech tree bonuses
  let techFuelBonus = 0;
  let techLdBonus = 0;
  let techWeightRed = 0;
  let techReliabilityBonus = 0;
  let techCostRed = 0;

  unlockedTechs.forEach((t) => {
    if (t.unlocked && t.effects) {
      if (t.effects.fuelEfficiencyBonus) techFuelBonus += t.effects.fuelEfficiencyBonus;
      if (t.effects.liftToDragBonus) techLdBonus += t.effects.liftToDragBonus;
      if (t.effects.weightReductionPercent) techWeightRed += t.effects.weightReductionPercent;
      if (t.effects.reliabilityBonus) techReliabilityBonus += t.effects.reliabilityBonus;
      if (t.effects.costReductionPercent) techCostRed += t.effects.costReductionPercent;
    }
  });

  // 1. Cabin & Capacity Calculation
  // Usable cabin length (subtract cockpit ~4m and tail taper ~5m)
  const usableLength = Math.max(8, length - 9);
  
  // Cross section seating width:
  // diameter < 3.0m => 3-abreast (1-2)
  // 3.0m - 4.2m => 6-abreast (3-3)
  // 4.2m - 5.5m => 7-abreast (2-3-2)
  // > 5.5m => 9 or 10-abreast (3-3-3 or 3-4-3)
  let seatsPerRow = 6;
  let aisleWidth = 0.5;
  if (diameter < 2.8) seatsPerRow = 3;
  else if (diameter < 3.4) seatsPerRow = 4;
  else if (diameter < 4.4) seatsPerRow = 6;
  else if (diameter < 5.6) seatsPerRow = 8;
  else seatsPerRow = 10;

  const seatPitchMeters = 0.81; // standard ~32 inch pitch
  const rowCount = Math.floor(usableLength / seatPitchMeters);
  const passengerCapacity = Math.max(12, rowCount * seatsPerRow);

  // Cargo volume (lower deck + bulk hold)
  const crossSectionArea = Math.PI * Math.pow(diameter / 2, 2);
  const cargoVolume = Math.round(usableLength * crossSectionArea * 0.35);

  // 2. Weights Calculation
  // Fuselage structural weight
  const fuselageSurfaceArea = Math.PI * diameter * length;
  const baseFuselageWeight = fuselageSurfaceArea * 0.052 * matSpec.densityFactor; // tonnes

  // Wing Area & Weight
  // Mean aerodynamic chord ~ wingspan / Aspect Ratio
  const aspectRatio = design.aspectRatio || Math.max(6.5, Math.min(13.5, (wingspan * wingspan) / (wingspan * 3.2)));
  const wingArea = Math.max(25, (wingspan * wingspan) / aspectRatio);
  const baseWingWeight = wingArea * 0.082 * matSpec.densityFactor + wingletSpec.weightAddTonnes * 2;

  // Engines total weight
  const totalEngineWeight = engineCount * engineSpec.baseWeight * (thrustPerEngine / engineSpec.defaultThrust);

  // Systems & Avionics
  const systemsWeight = (length * 0.28 + passengerCapacity * 0.04) * (1.1 - avionicsTier * 0.03);

  // Operating Empty Weight (OEW)
  let emptyWeight = (baseFuselageWeight + baseWingWeight + totalEngineWeight + systemsWeight) * (1 - techWeightRed / 100);
  emptyWeight = Math.round(emptyWeight * 10) / 10;

  // Payload: Passengers (100kg each inc luggage) + cargo
  const maxPayload = Math.round((passengerCapacity * 0.105 + cargoVolume * 0.12) * 10) / 10;

  // Fuel Capacity (wings hold fuel)
  const maxFuelWeightTonnes = Math.min(
    wingArea * 0.45 * (engineType === 'hydrogen_turbofan' ? 0.35 : 1.0),
    emptyWeight * 0.95
  );
  const fuelCapacityLiters = Math.round(maxFuelWeightTonnes * 1250); // 1 tonne Jet A-1 ~ 1250 Liters

  // Maximum Takeoff Weight (MTOW)
  const maxTakeoffWeight = Math.round((emptyWeight + maxPayload + maxFuelWeightTonnes) * 10) / 10;

  // 3. Aerodynamics (L/D, Cruise Speed, Runway)
  // Zero-lift drag C_D0
  const wettedArea = fuselageSurfaceArea + wingArea * 2.1 + engineCount * 12;
  const Cd0 = 0.016 + (wettedArea / (wingArea * 100)) * 0.008;

  // Oswald efficiency e
  const e = 0.78 + (wingletSpec.inducedDragReduction * 1.5) + (avionicsTier * 0.02);
  const maxLdBase = Math.sqrt((Math.PI * aspectRatio * e) / (4 * Cd0));
  const liftToDragRatio = Math.round((maxLdBase * (1 + techLdBonus / 100)) * 10) / 10;

  // Cruising Mach & Altitude
  let cruiseMach = 0.78;
  let cruiseAltitude = 36000;
  if (engineType === 'turboprop') {
    cruiseMach = 0.52;
    cruiseAltitude = 24000;
  } else if (engineType === 'electric_hybrid') {
    cruiseMach = 0.58;
    cruiseAltitude = 26000;
  } else if (engineType === 'open_rotor') {
    cruiseMach = 0.74;
    cruiseAltitude = 34000;
  } else if (engineType === 'geared_turbofan') {
    cruiseMach = 0.80;
    cruiseAltitude = 39000;
  } else if (engineType === 'supersonic_turbojet') {
    cruiseMach = 1.85;
    cruiseAltitude = 52000;
  } else {
    // High bypass turbofan: sweep angle helps high mach
    cruiseMach = 0.74 + (sweep / 45) * 0.12;
    cruiseAltitude = 37000;
  }
  cruiseMach = Math.round(cruiseMach * 100) / 100;

  // Stall Speed (Knots)
  const wingLoading = (maxTakeoffWeight * 1000) / wingArea; // kg/m^2
  const CLmax = 2.4; // flaps down
  const stallSpeedKnots = Math.round(Math.sqrt((2 * wingLoading * 9.81) / (1.225 * CLmax)) * 1.94384);

  // Takeoff Runway Requirement
  const thrustToWeight = totalThrustKn / (maxTakeoffWeight * 9.81);
  const takeoffRunwayReq = Math.round(Math.max(850, Math.min(3800, (wingLoading * 2.8) / (thrustToWeight * 1.1))));
  const landingDistanceReq = Math.round(stallSpeedKnots * 11.5);

  // 4. Range Calculation (Breguet Range Formula)
  // Range (km) = (V / g*SFC) * (L/D) * ln(W_initial / W_final)
  const speedKmh = cruiseMach * 1062; // speed at cruise altitude
  const sfcEff = engineSpec.sfc * (1 - techFuelBonus / 100);
  const weightRatio = (emptyWeight + maxPayload * 0.7 + maxFuelWeightTonnes) / (emptyWeight + maxPayload * 0.7);
  const rawRange = (speedKmh / (sfcEff * 0.098)) * liftToDragRatio * Math.log(weightRatio);
  const maxRange = Math.round(Math.max(700, Math.min(18500, rawRange)));

  // 5. Fuel Burn & Emissions
  // Liters per 100 passenger-km
  const tripFuelLiters = (maxFuelWeightTonnes * 1250 * 0.85);
  const totalPkmCapacity = passengerCapacity * (maxRange / 100);
  let fuelBurnPerPkm = (tripFuelLiters / totalPkmCapacity) * (1 - techFuelBonus / 100);
  fuelBurnPerPkm = Math.round(Math.max(1.2, Math.min(7.5, fuelBurnPerPkm)) * 100) / 100;

  // Carbon Emission (g CO2 / pkm) - Jet fuel is ~2.5kg CO2 / liter. Hydrogen is 0.
  let carbonEmissionPerPkm = Math.round(fuelBurnPerPkm * 25.2);
  if (engineType === 'hydrogen_turbofan') carbonEmissionPerPkm = 0;
  if (engineType === 'electric_hybrid') carbonEmissionPerPkm = Math.round(carbonEmissionPerPkm * 0.45);

  // Noise (EPNdB)
  let noiseLevelDb = Math.round(engineSpec.noiseBaseDb + (totalThrustKn / 400) * 4 - (avionicsTier * 1.5));

  // 6. Reliability & Passenger Comfort
  let reliabilityRating = Math.min(99, Math.max(55, Math.round(75 + (avionicsTier * 5) + techReliabilityBonus - (engineType === 'supersonic_turbojet' ? 12 : 0))));
  
  // Comfort: seat width, cabin altitude, noise
  const seatWidthCm = Math.round((diameter / seatsPerRow) * 80);
  let comfortRating = Math.min(100, Math.max(30, Math.round(seatWidthCm * 1.2 + (100 - noiseLevelDb) * 0.5 + (materialKey === 'carbon_composite' || materialKey === 'advanced_thermoplastic' ? 12 : 0))));

  // 7. Costs & Economics
  const airframeBaseCost = (emptyWeight * 0.65) * matSpec.costMultiplier;
  const enginesTotalCost = engineCount * engineSpec.costPerEngine;
  const avionicsCost = avionicsTier * 4.5;
  let unitCost = Math.round((airframeBaseCost + enginesTotalCost + avionicsCost) * (1 - techCostRed / 100) * 10) / 10;
  
  // List price is typically 2.0x to 2.4x unit manufacturing cost
  const listPrice = Math.round(unitCost * 2.15 * 10) / 10;

  // R&D Development Budget
  const devComplexityFactor = (passengerCapacity > 250 ? 2.2 : passengerCapacity > 120 ? 1.5 : 1.0) * matSpec.costMultiplier * (engineType === 'supersonic_turbojet' || engineType === 'hydrogen_turbofan' ? 2.5 : 1.2);
  const devCostTotal = Math.round(unitCost * 45 * devComplexityFactor);

  return {
    passengerCapacity,
    cargoVolume,
    emptyWeight,
    maxTakeoffWeight,
    maxPayload,
    liftToDragRatio,
    cruiseMach,
    cruiseAltitude,
    maxRange,
    stallSpeedKnots,
    takeoffRunwayReq,
    landingDistanceReq,
    fuelBurnPerPkm,
    noiseLevelDb,
    carbonEmissionPerPkm,
    reliabilityRating,
    comfortRating,
    unitCost,
    listPrice,
    devCostTotal,
  };
}
