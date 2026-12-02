import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  advanceAfterFeedback,
  applyChoiceToState,
  createInitialGameState,
  evaluateMatchResult,
} from './game/engine';
import type {
  GameState,
  MatchResult,
  PlayerProfile,
  SheetSyncStatus,
  SprintChoice,
} from './game/types';
import { TitleScreen } from './components/TitleScreen';
import { RegistrationScreen } from './components/RegistrationScreen';
import { CommandDesk } from './components/CommandDesk';
import { ResultScreen } from './components/ResultScreen';
import { ScienceModal } from './components/ScienceModal';
import { soundEngine } from './utils/soundEngine';
import {
  buildSheetPayload,
  isGoogleSheetConfigured,
  lookupPreviousAttempt,
  registerPlayerInSheet,
  saveCompletedAttemptLocally,
  submitToGoogleSheet,
} from './utils/sheetSync';

function shouldAutoStart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [state, setState] = useState<GameState>(() => createInitialGameState(shouldAutoStart()));
  const [scienceOpen, setScienceOpen] = useState(false);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [sheetSyncStatus, setSheetSyncStatus] = useState<SheetSyncStatus>('idle');
  const [isReturningUser, setIsReturningUser] = useState(false);
  const [restoredMatch, setRestoredMatch] = useState<MatchResult | null>(null);
  const submittedRunRef = useRef<boolean>(false);

  // Mirror current phase on document.body.dataset.state for predictable QA/testing hooks
  useEffect(() => {
    const mapped =
      state.phase === 'result'
        ? 'gameover'
        : state.phase === 'feedback'
          ? 'playing'
          : state.phase;
    document.body.dataset.state = mapped;
  }, [state.phase]);

  const matchResult = useMemo(() => {
    if (state.phase !== 'result') return null;
    if (restoredMatch) return restoredMatch;
    return evaluateMatchResult(state);
  }, [state, restoredMatch]);

  // Persist completed attempt locally & sync once to Google Sheets when finishing a new run
  useEffect(() => {
    if (state.phase !== 'result' || !matchResult || submittedRunRef.current) return;
    submittedRunRef.current = true;
    setSheetSyncStatus('syncing');

    const savedRecord = saveCompletedAttemptLocally(state, matchResult);
    const payload = buildSheetPayload(state, matchResult);
    void submitToGoogleSheet(payload, savedRecord).then((status) => {
      setSheetSyncStatus(status);
    });
  }, [state, matchResult]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleEnterRegistration = useCallback(() => {
    setIsReturningUser(false);
    setRestoredMatch(null);
    setState((prev) => ({
      ...prev,
      phase: 'register',
    }));
  }, []);

  const handleRegistrationComplete = useCallback(async (profile: PlayerProfile) => {
    // 1. Check if this studentId already completed the test — block retakes and restore previous result!
    const existingRecord = await lookupPreviousAttempt(profile.studentId);
    if (existingRecord) {
      submittedRunRef.current = true;
      setIsReturningUser(true);
      setRestoredMatch(existingRecord.match);
      setSheetSyncStatus(isGoogleSheetConfigured() ? 'synced' : 'pending_config');
      setState({
        ...existingRecord.state,
        phase: 'result',
      });
      return;
    }

    // 2. First-time participant: record registration immediately to Google Sheets (+ local backup) and begin!
    submittedRunRef.current = false;
    setIsReturningUser(false);
    setRestoredMatch(null);
    setSheetSyncStatus('idle');
    void registerPlayerInSheet(profile);
    setState(createInitialGameState(true, profile));
  }, []);

  const handleSelectChoice = useCallback((choice: SprintChoice) => {
    setState((prev) => applyChoiceToState(prev, choice));
  }, []);

  const handleAdvanceFeedback = useCallback(() => {
    setState((prev) => advanceAfterFeedback(prev));
  }, []);

  const handleNewPlayer = useCallback(() => {
    submittedRunRef.current = false;
    setIsReturningUser(false);
    setRestoredMatch(null);
    setSheetSyncStatus('idle');
    setState({
      ...createInitialGameState(false, null),
      phase: 'register',
    });
  }, []);

  const handleExitToTitle = useCallback(() => {
    submittedRunRef.current = false;
    setIsReturningUser(false);
    setRestoredMatch(null);
    setSheetSyncStatus('idle');
    setState(createInitialGameState(false, null));
  }, []);

  return (
    <div className="min-h-screen w-full warroom-bg text-slate-100">
      {state.phase === 'title' && (
        <TitleScreen
          onStart={handleEnterRegistration}
          onOpenScience={() => setScienceOpen(true)}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {state.phase === 'register' && (
        <RegistrationScreen
          onComplete={handleRegistrationComplete}
          onBack={handleExitToTitle}
          onOpenScience={() => setScienceOpen(true)}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {(state.phase === 'playing' || state.phase === 'feedback') && (
        <CommandDesk
          state={state}
          onSelectChoice={handleSelectChoice}
          onAdvanceFeedback={handleAdvanceFeedback}
          onExitToTitle={handleExitToTitle}
          onOpenScience={() => setScienceOpen(true)}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {state.phase === 'result' && matchResult && (
        <ResultScreen
          state={state}
          match={matchResult}
          sheetSyncStatus={sheetSyncStatus}
          isReturningUser={isReturningUser}
          onNewPlayer={handleNewPlayer}
          onOpenScience={() => setScienceOpen(true)}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      <ScienceModal open={scienceOpen} onClose={() => setScienceOpen(false)} />
    </div>
  );
}
