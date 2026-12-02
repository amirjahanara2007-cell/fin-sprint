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
  SprintChoice,
  StoredAttemptRecord,
} from './game/types';
import { TitleScreen } from './components/TitleScreen';
import { RegistrationScreen } from './components/RegistrationScreen';
import { BriefingScreen } from './components/BriefingScreen';
import { CommandDesk } from './components/CommandDesk';
import { ResultScreen } from './components/ResultScreen';
import { ScienceModal } from './components/ScienceModal';
import { soundEngine } from './utils/soundEngine';
import {
  buildSheetPayload,
  registerPlayerInSheet,
  saveCompletedAttemptLocally,
  submitToGoogleSheet,
  updateStoredPlayerName,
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

  // Silently persist completed attempt locally & overwrite/sync row in Google Sheets
  useEffect(() => {
    if (state.phase !== 'result' || !matchResult || submittedRunRef.current) return;
    submittedRunRef.current = true;

    const savedRecord = saveCompletedAttemptLocally(state, matchResult);
    const payload = buildSheetPayload(state, matchResult);
    void submitToGoogleSheet(payload, savedRecord);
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

  const handleCompleteNewRegistration = useCallback((profile: PlayerProfile) => {
    submittedRunRef.current = false;
    setIsReturningUser(false);
    setRestoredMatch(null);
    void registerPlayerInSheet(profile);
    // Enter rich 3-chapter Story & Tutorial Briefing before Sprint 1
    setState({
      ...createInitialGameState(true, profile),
      phase: 'briefing',
    });
  }, []);

  const handleCompleteReturningRegistration = useCallback(
    async (record: StoredAttemptRecord, editedFullName?: string) => {
      submittedRunRef.current = true;
      setIsReturningUser(true);

      let activeRecord = record;
      if (editedFullName && editedFullName !== record.fullName) {
        const { updatedRecord } = await updateStoredPlayerName(record, editedFullName);
        activeRecord = updatedRecord;
      }

      setRestoredMatch(activeRecord.match);
      setState({
        ...activeRecord.state,
        phase: 'result',
      });
    },
    [],
  );

  // Confirmed retake from RegistrationScreen tab -> starts fresh run that replaces previous result
  const handleRetakeFromRegistration = useCallback((profile: PlayerProfile) => {
    submittedRunRef.current = false;
    setIsReturningUser(false);
    setRestoredMatch(null);
    setState(createInitialGameState(true, profile));
  }, []);

  // Confirmed retake from ResultScreen modal -> starts fresh run with same player profile
  const handleRetakeFromResult = useCallback(() => {
    submittedRunRef.current = false;
    setIsReturningUser(false);
    setRestoredMatch(null);
    setState((prev) => createInitialGameState(true, prev.player));
  }, []);

  const handleStartMissionFromBriefing = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'playing',
    }));
  }, []);

  const handleUpdatePlayerNameOnResult = useCallback(
    async (newFullName: string) => {
      if (!matchResult || !state.player) return;
      const baseRecord: StoredAttemptRecord = {
        studentId: state.player.studentId,
        fullName: state.player.fullName,
        telegramOptIn: state.player.telegramOptIn,
        completedAt: new Date().toISOString(),
        state,
        match: matchResult,
      };
      const { updatedRecord } = await updateStoredPlayerName(baseRecord, newFullName);
      setRestoredMatch(updatedRecord.match);
      setState(updatedRecord.state);
    },
    [state, matchResult],
  );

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
    setState({
      ...createInitialGameState(false, null),
      phase: 'register',
    });
  }, []);

  const handleExitToTitle = useCallback(() => {
    submittedRunRef.current = false;
    setIsReturningUser(false);
    setRestoredMatch(null);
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
          onCompleteNew={handleCompleteNewRegistration}
          onCompleteReturning={handleCompleteReturningRegistration}
          onRetakeReturning={handleRetakeFromRegistration}
          onBack={handleExitToTitle}
          onOpenScience={() => setScienceOpen(true)}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {state.phase === 'briefing' && (
        <BriefingScreen
          player={state.player}
          onStartMission={handleStartMissionFromBriefing}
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
          isReturningUser={isReturningUser}
          onUpdatePlayerName={handleUpdatePlayerNameOnResult}
          onRetakeAttempt={handleRetakeFromResult}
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
