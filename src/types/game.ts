// カイロソフト風 航空機メーカー開発シミュレーション「大空フライト物語」型定義

export type GameSpeed = 0 | 1 | 2 | 3;

// 社員の職業
export type StaffJob = 
  | 'designer'         // 機体設計士 (設計力↑・スピード・航続距離)
  | 'tech_researcher'  // 技術研究員 (研究力↑・先端技術・RP獲得)
  | 'interior'         // キャビンデザイナー (センス↑・居住性・快適度)
  | 'prod_tech'        // 生産技術者 (安全性・デバッグ・原価低減・安定量産)
  | 'sales'            // 営業マネージャー (販売力・エアライン契約・ファン獲得)
  | 'craftsman'        // 航空マイスター (匠の技・最高品質・総合力)
  | 'director';        // 総合ディレクター (ひらめき・全ステータス・統括)

export interface StaffMember {
  id: string;
  name: string;
  avatar: string; // ドット絵アバター識別子 (boy1, girl1, mecha, pilot, old, glasses...)
  job: StaffJob;
  level: number;
  salary: number; // 月給 ($K)
  
  // パラメータ
  hp: number; // 現在の体力
  maxHp: number; // 最大体力
  design: number; // 設計力 (スピード・航続距離)
  tech: number; // 技術力 (安全性・デバッグ速度)
  sense: number; // センス (快適性・デザイン)
  sales: number; // 営業力 (売上・ファン獲得)
  
  // 状態
  state: 'working' | 'resting' | 'idea' | 'burning' | 'sleeping';
  aura: boolean; // オーラ(情熱モード)中か
  deskIndex: number; // 座席番号 (0〜7)
}

// 航空機タイプ
export type AircraftCategory = 
  | 'propeller'      // プロペラ連絡機
  | 'commuter'       // 小型コミューター機
  | 'regional_jet'   // リージョナルジェット
  | 'mid_airliner'   // 中型ジェット旅客機
  | 'jumbo_jet'      // 大型ジャンボ機
  | 'supersonic'     // 超音速旅客機 (コンコルド風)
  | 'luxury_biz'     // 超豪華プライベート機
  | 'double_decker'  // 2階建て超巨大機 (A380風)
  | 'seaplane'       // 水上飛行艇
  | 'spaceplane';    // 次世代スペース旅客機

// コンセプト (開発方針)
export type AircraftConcept = 
  | 'eco_fuel'       // 超低燃費エコ
  | 'high_speed'     // 弾丸ハイスピード
  | 'vip_luxury'     // VIP極上ラグジュアリー
  | 'lcc_economy'    // LCC高密度コスパ
  | 'island_hopper'  // 短滑走・離島フライト
  | 'sightseeing'    // 絶景パノラマ観光
  | 'silent_cabin'   // 静粛安眠フライト
  | 'future_ai';     // AI全自動ハイテク

// 開発中プロジェクト
export interface AircraftProject {
  id: string;
  name: string;
  category: AircraftCategory;
  concept: AircraftConcept;
  leaderStaffId: string;
  
  // 開発進行状況 (0〜100)
  progress: number;
  phase: 'planning' | 'developing' | 'debugging' | 'reviewing' | 'completed';
  
  // 開発ポイント
  speedPoints: number;    // 速度・航続
  comfortPoints: number;  // 快適性
  safetyPoints: number;   // 安全性
  designPoints: number;   // デザイン
  
  // バグ数
  bugs: number;
  fixedBugs: number;
  
  // コスト・予算
  budget: number;
  spentFunds: number;
  
  // 審査・レビュー点数 (40点満点)
  reviews?: {
    critic1: { name: string; score: number; comment: string }; // 月刊エアライン
    critic2: { name: string; score: number; comment: string }; // 週刊つばさ
    critic3: { name: string; score: number; comment: string }; // 航空経済新聞
    critic4: { name: string; score: number; comment: string }; // 辛口ベテラン機長
    totalScore: number;
    hallOfFame: boolean; // 32点以上で殿堂入り！
  };
  
  // 販売実績・寿命・市場トレンド
  unitPrice: number; // 定価 ($M)
  unitCost: number;  // 製造原価 ($M)
  salesVolume: number; // 累計販売機数
  revenue: number; // 累計売上高 ($M)
  activeMonths: number; // 発売からの経過月数
  marketLifespanMonths?: number; // 推定総販売寿命（ヶ月）
  currentPopularity?: number; // 現在の市場需要度 (0〜100%)
  isDiscontinued: boolean;
  hasEnteredGrandPrix?: boolean; // グランプリ出展済みフラグ (重複出展防止)
  grandPrixAward?: string; // 受賞タイトル
}

// 施設・オフィス家具
export interface FacilityItem {
  id: string;
  name: string;
  category: 'office' | 'relax' | 'tech' | 'decoration';
  icon: string;
  description: string;
  cost: number;
  maintenanceCost: number;
  bonusType: 'hp_recovery' | 'design_boost' | 'tech_boost' | 'sense_boost' | 'aura_rate';
  bonusValue: number;
  unlocked: boolean;
  count: number;
}

// エアライン顧客
export interface AirlineClient {
  id: string;
  name: string;
  country: string;
  logo: string;
  type: 'Flag Carrier' | 'Mega LCC' | 'Regional' | 'VIP Charter' | 'Cargo Alliance';
  preferredCategory: AircraftCategory;
  loyalty: number; // 0〜100
  totalOrders: number;
  ordersByModel?: Record<string, number>; // 機種ID -> 発注機数
}

// 月次財務・収支レポート
export interface MonthlyFinancialReport {
  year: number;
  month: number;
  planeSalesCount: number;      // 今月納入機数
  grossRevenue: number;         // 粗売上高 ($M)
  planeProductionCost: number;  // 製造原価 ($M)
  netSalesProfit: number;       // 販売粗利 ($M)
  staffSalaries: number;        // 社員給与 ($M)
  facilityMaintenance: number;  // 施設維持費 ($M)
  monthlyNetProfit: number;     // 今月の純損益 ($M) (黒字/赤字)
  closingBalance: number;       // 月末資金残高 ($M)
  topSellingModel?: string;     // 今月のベストセラー機種
  topBuyerAirline?: string;     // 今月の筆頭顧客エアライン
}

// グランプリ・航空ショー
export interface AirshowEvent {
  year: number;
  name: string;
  theme: string;
  targetCategory: AircraftCategory;
  prizeMoney: number;
  fameReward: number;
  completed: boolean;
  result?: {
    awardName: string;
    rank: 1 | 2 | 3 | 4;
    userModelName: string;
  };
}

// ニュース・トピックス
export interface GameNews {
  id: string;
  year: number;
  month: number;
  title: string;
  description: string;
  type: 'boom' | 'award' | 'event' | 'airline' | 'market';
}

// 全体ゲームステート
export interface KairoGameState {
  companyName: string;
  year: number;
  month: number;
  week: 1 | 2 | 3 | 4;
  funds: number; // 資金 ($M) (例: 50.0M)
  researchPoints: number; // 研究ポイント (💡)
  fame: number; // 知名度・名声 (⭐ 0〜1000)
  fans: number; // ファン数 (👥)
  officeLevel: 1 | 2 | 3 | 4; // オフィス規模 (1:ガレージ 2:プレハブ 3:ハイテク 4:メガタワー)
  maxDesks: number; // 机の数 (3, 5, 6, 8)
  
  // 社員一覧
  staff: StaffMember[];
  
  // 開発中プロジェクト (nullなら開発待機中)
  currentProject: AircraftProject | null;
  
  // 完成・販売中の歴代航空機一覧
  completedAircraft: AircraftProject[];
  
  // 購入・設置済み施設アイテム
  facilities: FacilityItem[];
  
  // 提携エアライン一覧
  airlines: AirlineClient[];
  
  // 財務・月次収支レポート履歴
  financialHistory: MonthlyFinancialReport[];
  lastMonthReport?: MonthlyFinancialReport;
  
  // ニュースログ
  newsLog: GameNews[];
  
  // 過去の受賞歴
  trophies: { year: number; title: string; modelName: string }[];
  lastGrandPrixYear?: number; // 最後にグランプリを開催・出展した年 (年1回限定)
  
  // ゲーム速度 (0:一時停止 1:標準 2:高速 3:超高速)
  gameSpeed: GameSpeed;
  
  // 統計
  totalPlanesSold: number;
  totalRevenueEarned: number;
  hallOfFameCount: number;
}
