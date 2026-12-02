export type GamePhase = 'title' | 'register' | 'briefing' | 'playing' | 'feedback' | 'result';

export type BehavioralAxis = 'risk' | 'independence' | 'horizon' | 'resilience';

export interface BehavioralVector {
  risk: number;
  independence: number;
  horizon: number;
  resilience: number;
}

export interface PlayerProfile {
  fullName: string;
  studentId: string;
  telegramOptIn: boolean;
  registeredAt: string;
}

export type ReactionKind = 'bull_surge' | 'fortress' | 'chess_master' | 'high_voltage' | 'gold_vault';

export type SceneKey =
  | 'trading_floor_rep'
  | 'summit_gavel'
  | 'lp_shock'
  | 'arbitration_vault'
  | 'whipsaw_tape'
  | 'risk_prism'
  | 'inflation_tsunami'
  | 'boardroom_crossroads'
  | 'sovereign_mandate'
  | 'asset_matrix'
  | 'skyline_leverage'
  | 'deep_tech_pitch'
  | 'black_monday';

export interface SprintChoice {
  id: 'a' | 'b' | 'c';
  keyLabel: 'الف' | 'ب' | 'ج';
  title: string;
  description: string;
  stanceTag: string;
  runwayDelta: number;
  stabilityDelta: number;
  alphaDelta: number;
  scores: BehavioralVector;
  reaction: ReactionKind;
  headlineResult: string;
  /** Non-judgmental behavioral insight explaining what this school of thought prioritizes */
  feedback: string;
  /** Clear strategic trade-off: what you gained vs what you intentionally traded off */
  gainNote: string;
  tradeoffNote: string;
  marketShift: {
    tehranIndex: number;
    goldOunce: number;
    fearGreed: number;
  };
}

export interface SprintScenario {
  id: number;
  actNumber: 1 | 2 | 3;
  actTitle: string;
  title: string;
  location: string;
  scene: SceneKey;
  breakingWire: string;
  story: string;
  executiveNote: string;
  choices: [SprintChoice, SprintChoice, SprintChoice];
}

export interface IntroBriefingSlide {
  id: number;
  chapterLabel: string;
  title: string;
  subtitle: string;
  body: string;
  principleTitle: string;
  principleBody: string;
  visualKey: 'vault_command' | 'market_storm' | 'legends_reveal';
}

export interface PersonaProfile {
  id: string;
  nameFa: string;
  nameEn: string;
  epithet: string;
  pompianBit: string;
  pompianBitFa: string;
  imagePath: string;
  imageScaleClass: string;
  accentHex: string;
  signatureProp: 'compound_chart' | 'mars_rocket' | 'ai_wafer' | 'black_swan' | 'macro_scales' | 'chess_knight';
  quotes: string[];
  vector: BehavioralVector;
  summary: string;
  powerEdge: string;
  blindspot: string;
  signatureMove: string;
}

export interface DecisionLogEntry {
  sprintId: number;
  sprintTitle: string;
  choiceKey: 'الف' | 'ب' | 'ج';
  choiceTitle: string;
  stanceTag: string;
  runwayDelta: number;
  stabilityDelta: number;
  alphaDelta: number;
  runwayAfter: number;
  stabilityAfter: number;
  reaction: ReactionKind;
}

export interface MarketSnapshot {
  tehranIndex: number;
  tehranChangePct: number;
  goldOunce: number;
  goldChangePct: number;
  fearGreed: number;
  volatilityVix: number;
}

export interface GameState {
  phase: GamePhase;
  player: PlayerProfile | null;
  currentSprintIndex: number;
  runway: number;
  stability: number;
  alphaClout: number;
  scores: BehavioralVector;
  equityHistory: number[];
  stabilityHistory: number[];
  decisionLog: DecisionLogEntry[];
  lastChoice: SprintChoice | null;
  market: MarketSnapshot;
}

export interface MatchResult {
  persona: PersonaProfile;
  similarity: number;
  userVector: BehavioralVector;
  rankings: Array<{ persona: PersonaProfile; similarity: number }>;
  investorTitle: string;
}

export interface SheetSubmissionPayload {
  submittedAt: string;
  fullName: string;
  studentId: string;
  telegramOptIn: boolean;
  matchedPersonaId: string;
  matchedPersonaFa: string;
  matchedPersonaEn: string;
  similarityPct: number;
  pompianBit: string;
  investorTitle: string;
  riskScore: number;
  independenceScore: number;
  horizonScore: number;
  resilienceScore: number;
  finalRunway: number;
  finalStability: number;
  finalAlpha: number;
  choicesSequence: string;
}

export type SheetSyncStatus = 'idle' | 'syncing' | 'synced' | 'pending_config' | 'error';

export interface StoredAttemptRecord {
  studentId: string;
  fullName: string;
  telegramOptIn: boolean;
  completedAt: string;
  state: GameState;
  match: MatchResult;
}

