import { GOOGLE_SHEET_CONFIG } from '../config/integration';
import type {
  GameState,
  MatchResult,
  PlayerProfile,
  SheetSubmissionPayload,
  SheetSyncStatus,
  StoredAttemptRecord,
} from '../game/types';

const LOCAL_STORAGE_KEY = 'finsprint_sheet_submissions_v1';
const LOCAL_REGISTRATIONS_KEY = 'finsprint_registrations_v1';
const LOCAL_ATTEMPTS_MAP_KEY = 'finsprint_completed_records_v1';

export function buildSheetPayload(
  state: GameState,
  match: MatchResult,
): SheetSubmissionPayload {
  const orderedChoices = [...state.decisionLog]
    .reverse()
    .map((entry) => `${entry.sprintId}:${entry.choiceKey}`)
    .join(' | ');

  return {
    submittedAt: new Date().toISOString(),
    fullName: state.player?.fullName ?? 'مهمان',
    studentId: state.player?.studentId ?? '-',
    telegramOptIn: state.player?.telegramOptIn ?? false,
    matchedPersonaId: match.persona.id,
    matchedPersonaFa: match.persona.nameFa,
    matchedPersonaEn: match.persona.nameEn,
    similarityPct: match.similarity,
    pompianBit: match.persona.pompianBit,
    investorTitle: match.investorTitle,
    riskScore: match.userVector.risk,
    independenceScore: match.userVector.independence,
    horizonScore: match.userVector.horizon,
    resilienceScore: match.userVector.resilience,
    finalRunway: state.runway,
    finalStability: state.stability,
    finalAlpha: state.alphaClout,
    choicesSequence: orderedChoices,
  };
}

function readAttemptMap(): Record<string, StoredAttemptRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_ATTEMPTS_MAP_KEY);
    return raw ? (JSON.parse(raw) as Record<string, StoredAttemptRecord>) : {};
  } catch {
    return {};
  }
}

export function saveCompletedAttemptLocally(
  state: GameState,
  match: MatchResult,
): StoredAttemptRecord | null {
  const studentId = state.player?.studentId?.trim();
  if (!studentId) return null;

  const record: StoredAttemptRecord = {
    studentId,
    fullName: state.player?.fullName ?? 'مهمان',
    telegramOptIn: state.player?.telegramOptIn ?? false,
    completedAt: new Date().toISOString(),
    state: {
      ...state,
      phase: 'result',
    },
    match,
  };

  if (typeof window !== 'undefined') {
    try {
      const map = readAttemptMap();
      map[studentId] = record;
      window.localStorage.setItem(LOCAL_ATTEMPTS_MAP_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
  return record;
}

export function getLocalCompletedAttempt(studentId: string): StoredAttemptRecord | null {
  const key = studentId.trim();
  if (!key) return null;
  const map = readAttemptMap();
  return map[key] ?? null;
}

/**
 * Checks whether a student has already completed the assessment (first locally,
 * then against the Google Sheet Web App when configured).
 */
export async function lookupPreviousAttempt(
  studentId: string,
): Promise<StoredAttemptRecord | null> {
  const local = getLocalCompletedAttempt(studentId);
  if (local) return local;

  const webhookUrl = GOOGLE_SHEET_CONFIG.APPS_SCRIPT_WEBHOOK_URL.trim();
  if (!webhookUrl || typeof window === 'undefined') {
    return null;
  }

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4500);
    const sep = webhookUrl.includes('?') ? '&' : '?';
    const res = await fetch(
      `${webhookUrl}${sep}studentId=${encodeURIComponent(studentId.trim())}`,
      {
        method: 'GET',
        signal: controller.signal,
      },
    );
    window.clearTimeout(timeout);
    if (!res.ok) return null;

    const data = (await res.json()) as {
      exists?: boolean;
      record?: StoredAttemptRecord | null;
    };
    if (data?.exists && data.record?.state && data.record?.match) {
      // Cache locally so subsequent checks are instant
      try {
        const map = readAttemptMap();
        map[studentId.trim()] = data.record;
        window.localStorage.setItem(LOCAL_ATTEMPTS_MAP_KEY, JSON.stringify(map));
      } catch {
        // ignore
      }
      return data.record;
    }
    return null;
  } catch {
    return null;
  }
}

function persistLocalBackup(payload: SheetSubmissionPayload): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    const existing: SheetSubmissionPayload[] = raw ? JSON.parse(raw) : [];
    existing.push(payload);
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(existing.slice(-200)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function persistLocalRegistration(profile: PlayerProfile): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(LOCAL_REGISTRATIONS_KEY);
    const existing: PlayerProfile[] = raw ? JSON.parse(raw) : [];
    existing.push(profile);
    window.localStorage.setItem(LOCAL_REGISTRATIONS_KEY, JSON.stringify(existing.slice(-200)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function isGoogleSheetConfigured(): boolean {
  return Boolean(GOOGLE_SHEET_CONFIG.APPS_SCRIPT_WEBHOOK_URL.trim());
}

/**
 * Immediately saves initial registration fields (fullName, studentId, telegramOptIn)
 * into Google Sheets as soon as the student submits the registration form.
 */
export async function registerPlayerInSheet(
  profile: PlayerProfile,
): Promise<SheetSyncStatus> {
  persistLocalRegistration(profile);

  const webhookUrl = GOOGLE_SHEET_CONFIG.APPS_SCRIPT_WEBHOOK_URL.trim();
  if (!webhookUrl) {
    return 'pending_config';
  }

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action: 'register',
        sheetId: GOOGLE_SHEET_CONFIG.SHEET_ID,
        registeredAt: profile.registeredAt,
        fullName: profile.fullName,
        studentId: profile.studentId,
        telegramOptIn: profile.telegramOptIn,
      }),
    });
    return 'synced';
  } catch {
    return 'error';
  }
}

/**
 * Updates the student's row in Google Sheets with their final behavioral profile
 * and full saved attempt record (and keeps a local backup).
 */
export async function submitToGoogleSheet(
  payload: SheetSubmissionPayload,
  record?: StoredAttemptRecord | null,
): Promise<SheetSyncStatus> {
  persistLocalBackup(payload);

  const webhookUrl = GOOGLE_SHEET_CONFIG.APPS_SCRIPT_WEBHOOK_URL.trim();
  if (!webhookUrl) {
    return 'pending_config';
  }

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action: 'complete',
        sheetId: GOOGLE_SHEET_CONFIG.SHEET_ID,
        ...payload,
        resultJson: record ? JSON.stringify(record) : '',
      }),
    });
    return 'synced';
  } catch {
    return 'error';
  }
}

/**
 * Updates only the full name for an existing completed studentId (studentId remains immutable),
 * updating both local cache and the student's existing row in Google Sheets.
 */
export async function updateStoredPlayerName(
  record: StoredAttemptRecord,
  newFullName: string,
): Promise<{ updatedRecord: StoredAttemptRecord; syncStatus: SheetSyncStatus }> {
  const cleanedName = newFullName.replace(/\s+/g, ' ').trim();
  const updatedState: GameState = {
    ...record.state,
    phase: 'result',
    player: record.state.player
      ? { ...record.state.player, fullName: cleanedName }
      : {
          fullName: cleanedName,
          studentId: record.studentId,
          telegramOptIn: record.telegramOptIn,
          registeredAt: record.completedAt,
        },
  };

  const updatedRecord: StoredAttemptRecord = {
    ...record,
    fullName: cleanedName,
    state: updatedState,
  };

  saveCompletedAttemptLocally(updatedState, updatedRecord.match);
  const payload = buildSheetPayload(updatedState, updatedRecord.match);
  const syncStatus = await submitToGoogleSheet(payload, updatedRecord);
  return { updatedRecord, syncStatus };
}

