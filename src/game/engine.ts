import { PERSONAS } from './personas';
import { SPRINTS } from './sprints';
import type {
  BehavioralVector,
  GameState,
  MatchResult,
  PersonaProfile,
  PlayerProfile,
  SprintChoice,
} from './types';

export const INITIAL_RUNWAY = 100;
export const INITIAL_STABILITY = 50;
export const INITIAL_ALPHA = 50;

export function normalizeDigits(input: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return input
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)))
    .trim();
}

export interface RegistrationValidation {
  valid: boolean;
  fullNameError?: string;
  studentIdError?: string;
  sanitizedFullName: string;
  sanitizedStudentId: string;
}

const PERSIAN_NAME_REGEX =
  /^[\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC\u06C0\u06D5\u200C\s]+$/;

export function isValidPersianFullName(name: string): boolean {
  const cleaned = name.replace(/\s+/g, ' ').trim();
  if (!cleaned || !PERSIAN_NAME_REGEX.test(cleaned)) return false;
  const words = cleaned.split(' ').filter((w) => w.replace(/\u200C/g, '').length >= 2);
  return words.length >= 2;
}

export function validateRegistration(
  fullName: string,
  studentId: string,
): RegistrationValidation {
  const sanitizedFullName = fullName.replace(/\s+/g, ' ').trim();
  const sanitizedStudentId = normalizeDigits(studentId).replace(/\s+/g, '');

  let fullNameError: string | undefined;
  let studentIdError: string | undefined;

  if (!sanitizedFullName) {
    fullNameError = 'لطفاً نام و نام خانوادگی خود را به فارسی وارد کنید.';
  } else if (!PERSIAN_NAME_REGEX.test(sanitizedFullName)) {
    fullNameError = 'نام و نام خانوادگی باید فقط با حروف فارسی نوشته شود (بدون حروف انگلیسی یا عدد).';
  } else if (!isValidPersianFullName(sanitizedFullName)) {
    fullNameError = 'لطفاً نام و نام خانوادگی را به‌صورت کامل وارد کنید (مثلاً: سهیل نادری).';
  }

  if (!sanitizedStudentId) {
    studentIdError = 'لطفاً شماره دانشجویی خود را وارد کنید.';
  } else if (!/^\d{9}$/.test(sanitizedStudentId)) {
    studentIdError = 'شماره دانشجویی باید دقیقاً ۹ رقم باشد (مثلاً ۴۰۱۱۲۳۴۵۶).';
  }

  return {
    valid: !fullNameError && !studentIdError,
    fullNameError,
    studentIdError,
    sanitizedFullName,
    sanitizedStudentId,
  };
}

export function createInitialGameState(
  autostart = false,
  player: PlayerProfile | null = null,
): GameState {
  const resolvedPlayer: PlayerProfile | null =
    player ??
    (autostart
      ? {
          fullName: 'شریک مدیر مهمان',
          studentId: '401123456',
          telegramOptIn: false,
          registeredAt: new Date().toISOString(),
        }
      : null);

  return {
    phase: autostart ? 'playing' : 'title',
    player: resolvedPlayer,
    currentSprintIndex: 0,
    runway: INITIAL_RUNWAY,
    stability: INITIAL_STABILITY,
    alphaClout: INITIAL_ALPHA,
    scores: {
      risk: 0,
      independence: 0,
      horizon: 0,
      resilience: 0,
    },
    equityHistory: [INITIAL_RUNWAY],
    stabilityHistory: [INITIAL_STABILITY],
    decisionLog: [],
    lastChoice: null,
    market: {
      tehranIndex: 2840000,
      tehranChangePct: 0.65,
      goldOunce: 2740,
      goldChangePct: 0.42,
      fearGreed: 54,
      volatilityVix: 18.4,
    },
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function applyChoiceToState(state: GameState, choice: SprintChoice): GameState {
  const sprint = SPRINTS[state.currentSprintIndex];
  if (!sprint) return state;

  const nextRunway = state.runway + choice.runwayDelta;
  const nextStability = clamp(state.stability + choice.stabilityDelta, 15, 100);
  const nextAlpha = clamp(state.alphaClout + choice.alphaDelta, 20, 220);

  const nextScores: BehavioralVector = {
    risk: state.scores.risk + choice.scores.risk,
    independence: state.scores.independence + choice.scores.independence,
    horizon: state.scores.horizon + choice.scores.horizon,
    resilience: state.scores.resilience + choice.scores.resilience,
  };

  const nextTehran = Math.round(
    state.market.tehranIndex * (1 + choice.marketShift.tehranIndex / 100),
  );
  const nextGold = Math.round(state.market.goldOunce + choice.marketShift.goldOunce);
  const nextFearGreed = clamp(state.market.fearGreed + choice.marketShift.fearGreed, 12, 94);
  const nextVix = Number(
    clamp(
      state.market.volatilityVix +
        (choice.scores.risk >= 3 ? 2.4 : choice.scores.risk <= -2 ? -1.2 : 0.3),
      11.5,
      44.0,
    ).toFixed(1),
  );

  return {
    ...state,
    phase: 'feedback',
    runway: nextRunway,
    stability: nextStability,
    alphaClout: nextAlpha,
    scores: nextScores,
    equityHistory: [...state.equityHistory, nextRunway],
    stabilityHistory: [...state.stabilityHistory, nextStability],
    decisionLog: [
      {
        sprintId: sprint.id,
        sprintTitle: sprint.title,
        choiceKey: choice.keyLabel,
        choiceTitle: choice.title,
        stanceTag: choice.stanceTag,
        runwayDelta: choice.runwayDelta,
        stabilityDelta: choice.stabilityDelta,
        alphaDelta: choice.alphaDelta,
        runwayAfter: nextRunway,
        stabilityAfter: nextStability,
        reaction: choice.reaction,
      },
      ...state.decisionLog,
    ],
    lastChoice: choice,
    market: {
      tehranIndex: nextTehran,
      tehranChangePct: choice.marketShift.tehranIndex,
      goldOunce: nextGold,
      goldChangePct: Number(
        ((choice.marketShift.goldOunce / Math.max(1, state.market.goldOunce)) * 100).toFixed(2),
      ),
      fearGreed: nextFearGreed,
      volatilityVix: nextVix,
    },
  };
}

export function advanceAfterFeedback(state: GameState): GameState {
  if (state.currentSprintIndex >= SPRINTS.length - 1) {
    return {
      ...state,
      phase: 'result',
    };
  }
  return {
    ...state,
    phase: 'playing',
    currentSprintIndex: state.currentSprintIndex + 1,
  };
}

export function normalizeAxis(raw: number, minRaw: number, maxRaw: number): number {
  const clamped = clamp(raw, minRaw, maxRaw);
  return Math.round(((clamped - minRaw) / (maxRaw - minRaw)) * 100);
}

export function normalizeBehavioralVector(scores: BehavioralVector): BehavioralVector {
  return {
    risk: normalizeAxis(scores.risk, -36, 48),
    independence: normalizeAxis(scores.independence, -6, 28),
    horizon: normalizeAxis(scores.horizon, -16, 30),
    resilience: normalizeAxis(scores.resilience, -18, 32),
  };
}

export function computeCosineSimilarity(u: BehavioralVector, p: BehavioralVector): number {
  const dot =
    u.risk * p.risk +
    u.independence * p.independence +
    u.horizon * p.horizon +
    u.resilience * p.resilience;
  const magU = Math.sqrt(
    u.risk ** 2 + u.independence ** 2 + u.horizon ** 2 + u.resilience ** 2,
  );
  const magP = Math.sqrt(
    p.risk ** 2 + p.independence ** 2 + p.horizon ** 2 + p.resilience ** 2,
  );
  if (magU === 0 || magP === 0) return 0;

  const cosine = dot / (magU * magP);
  const avgDiff =
    (Math.abs(u.risk - p.risk) +
      Math.abs(u.independence - p.independence) +
      Math.abs(u.horizon - p.horizon) +
      Math.abs(u.resilience - p.resilience)) /
    400;
  const blended = cosine * 0.65 + (1 - avgDiff) * 0.35;
  return clamp(Math.round(blended * 100), 12, 99);
}

export function getInvestorRankTitle(runway: number, stability: number, alphaClout: number): string {
  const powerIndex = runway * 0.42 + stability * 0.58 + alphaClout * 0.55;
  if (powerIndex >= 210) return 'امپراتورِ تالار سرمایه';
  if (powerIndex >= 170) return 'شریکِ ارشدِ استراتژیک';
  if (powerIndex >= 130) return 'مدیرِ صندوقِ مقتدر';
  if (powerIndex >= 95) return 'استراتژیستِ بازار سرمایه';
  return 'شریکِ تازه‌نفسِ صندوق';
}

export function evaluateMatchResult(
  state: Pick<GameState, 'scores' | 'runway' | 'stability' | 'alphaClout'>,
  personas: PersonaProfile[] = PERSONAS,
): MatchResult {
  const userVector = normalizeBehavioralVector(state.scores);
  const rankings = personas
    .map((persona) => ({
      persona,
      similarity: computeCosineSimilarity(userVector, persona.vector),
    }))
    .sort((a, b) => b.similarity - a.similarity);

  const best = rankings[0];
  return {
    persona: best.persona,
    similarity: best.similarity,
    userVector,
    rankings,
    investorTitle: getInvestorRankTitle(state.runway, state.stability, state.alphaClout),
  };
}

export function formatPersianNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}
