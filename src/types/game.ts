export type EngineType =
  | 'turboprop'
  | 'turbofan_low'
  | 'turbofan_high'
  | 'geared_turbofan'
  | 'open_rotor'
  | 'hydrogen_turbofan'
  | 'electric_hybrid'
  | 'supersonic_turbojet';

export type FuselageMaterial =
  | 'aluminum_alloy'
  | 'al_li_alloy'
  | 'carbon_composite'
  | 'advanced_thermoplastic';

export type WingletType = 'none' | 'canted' | 'blended' | 'split_scimitar' | 'raked_tip';
export type TailType = 'conventional' | 't_tail' | 'v_tail' | 'twin_vertical';
export type EnginePosition = 'underwing' | 'rear_fuselage' | 'wing_turboprop';

export interface AircraftDesign {
  id: string;
  name: string;
  category: 'regional' | 'narrowbody' | 'widebody' | 'freighter' | 'supersonic' | 'commuter';
  version: string;
  status: 'concept' | 'testing' | 'certified' | 'in_production' | 'discontinued';
  createdAt: { year: number; month: number };
  
  // Fuselage Parameters
  fuselageLength: number; // in meters (15 to 80)
  fuselageDiameter: number; // in meters (2.2 to 6.8)
  fuselageMaterial: FuselageMaterial;
  passengerCapacity: number; // Max economy seating
  cargoVolume: number; // m^3
  cabinClassLayout: {
    first: number;
    business: number;
    economy: number;
  };

  // Wing Parameters
  wingspan: number; // in meters (12 to 85)
  wingArea: number; // in m^2
  sweepAngle: number; // degrees (0 to 45)
  aspectRatio: number; // 6 to 14
  wingletType: WingletType;
  fuelCapacity: number; // in liters

  // Propulsion
  engineType: EngineType;
  engineCount: number; // 2, 3, 4
  enginePosition: EnginePosition;
  thrustPerEngine: number; // kN (20 to 500)

  // Empennage & Avionics
  tailType: TailType;
  avionicsTier: 1 | 2 | 3 | 4; // 1: Analog/Standard, 2: Glass Cockpit FBW, 3: Advanced Digital Twin FBW, 4: Autonomous AI Co-pilot

  // Visual Customization
  liveryColorPrimary: string;
  liveryColorSecondary: string;

  // Calculated Aerodynamic & Operating Specs
  emptyWeight: number; // tonnes (OEW)
  maxTakeoffWeight: number; // tonnes (MTOW)
  maxPayload: number; // tonnes
  cruiseMach: number; // Mach (0.5 to 2.2)
  cruiseAltitude: number; // feet (20,000 to 55,000)
  maxRange: number; // km (800 to 18,000)
  stallSpeedKnots: number; // knots
  takeoffRunwayReq: number; // meters (900 to 3500)
  landingDistanceReq: number; // meters
  liftToDragRatio: number; // L/D (12 to 24)
  fuelBurnPerPkm: number; // Liters / 100 passenger-km
  noiseLevelDb: number; // EPNdB (75 to 110)
  carbonEmissionPerPkm: number; // g CO2 / pkm
  reliabilityRating: number; // 0 - 100%
  comfortRating: number; // 0 - 100

  // Economic Economics
  unitCost: number; // Millions USD to manufacture
  listPrice: number; // Millions USD retail price
  devCostTotal: number; // Millions USD spent in R&D
  devProgress: number; // 0 - 100%
  testFlightPassed: boolean;
  windTunnelPassed: boolean;
  certificationScore: number; // 0 - 100
  totalBuilt: number;
  totalDelivered: number;
}

export interface ProductionLine {
  id: string;
  name: string;
  assignedModelId: string | null;
  capacityPerMonth: number;
  automationLevel: 1 | 2 | 3 | 4; // 1: Manual Jig, 2: Semi-automated, 3: Robotic Pulsed Line, 4: Gigafactory AI
  workers: number;
  monthlyUpkeepCost: number; // Millions USD
  currentMonthProgress: number; // 0 - 100%
  backlogAircraftCount: number;
}

export interface AirlineCustomer {
  id: string;
  name: string;
  country: string;
  flagEmoji: string;
  type: 'fsc' | 'lcc' | 'regional' | 'cargo' | 'luxury';
  fleetSize: number;
  satisfaction: number; // 0 - 100
  loyalty: number; // 0 - 100
  preferredCategory: 'regional' | 'narrowbody' | 'widebody' | 'freighter' | 'supersonic' | 'commuter';
  activeOrders: OrderContract[];
}

export interface OrderContract {
  id: string;
  airlineId: string;
  airlineName: string;
  modelId: string;
  modelName: string;
  quantity: number;
  deliveredQuantity: number;
  unitAgreedPrice: number; // Millions USD
  totalValue: number; // Millions USD
  penaltyPerMonthDelay: number;
  orderDate: { year: number; month: number };
  targetDeliveryDate: { year: number; month: number };
  status: 'active' | 'completed' | 'cancelled' | 'delayed';
}

export interface MarketRFP {
  id: string;
  airlineId: string;
  airlineName: string;
  airlineLogo: string;
  airlineType: 'fsc' | 'lcc' | 'regional' | 'cargo' | 'luxury';
  title: string;
  description: string;
  quantity: number;
  targetSeats: number;
  minRangeKm: number;
  maxRunwayReqM: number;
  maxBudgetPerPlane: number; // Millions USD
  maxFuelBurnPerPkm: number;
  preferredDeliveryYear: number;
  expiresInMonths: number;
  status: 'open' | 'bid_submitted' | 'awarded' | 'expired';
}

export interface TechNode {
  id: string;
  title: string;
  category: 'aerodynamics' | 'materials' | 'propulsion' | 'avionics';
  description: string;
  cost: number; // Millions USD
  durationMonths: number;
  progressMonths: number;
  unlocked: boolean;
  researching: boolean;
  prerequisites: string[];
  effects: {
    fuelEfficiencyBonus?: number; // e.g. +8%
    liftToDragBonus?: number;
    weightReductionPercent?: number; // e.g. -12%
    costReductionPercent?: number;
    reliabilityBonus?: number;
    unlocksEngine?: EngineType;
    unlocksMaterial?: FuselageMaterial;
    unlocksWinglet?: WingletType;
    unlocksAvionicsTier?: 2 | 3 | 4;
  };
}

export interface FinancialRecord {
  year: number;
  month: number;
  revenue: number; // Delivery payments
  rfpDeposits: number;
  rdExpenses: number;
  factoryUpkeep: number;
  workerSalaries: number;
  loanInterest: number;
  netProfit: number;
  cashEnding: number;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  category: 'market' | 'technology' | 'airshow' | 'crisis' | 'award';
  date: { year: number; month: number };
  impactType: 'fuel_price' | 'demand_surge' | 'reputation' | 'subsidy' | 'certification';
  impactValue: number;
  read: boolean;
}

export interface CompetitorCompany {
  id: string;
  name: string;
  country: string;
  marketShare: number; // %
  topModel: string;
  reputation: number;
  color: string;
}

export interface GameState {
  companyName: string;
  ceoName: string;
  gameYear: number;
  gameMonth: number;
  gameSpeed: number; // 0, 1, 2, 5
  isPaused: boolean;
  funds: number; // Millions USD
  totalRevenue: number;
  totalPlanesDelivered: number;
  reputation: number; // 0 - 100
  brandPrestige: number; // 0 - 100
  creditRating: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'C' | 'D';
  loans: {
    principal: number;
    interestRate: number; // annual %
    monthlyPayment: number;
    monthsRemaining: number;
  }[];
  
  aircraftModels: AircraftDesign[];
  activeDesignId: string | null;
  productionLines: ProductionLine[];
  airlines: AirlineCustomer[];
  contracts: OrderContract[];
  activeRFPs: MarketRFP[];
  techTree: TechNode[];
  financialHistory: FinancialRecord[];
  newsEvents: GameEvent[];
  competitors: CompetitorCompany[];
  
  // Airshow Special Event
  nextAirshowMonths: number;
  airshowName: string;
}
