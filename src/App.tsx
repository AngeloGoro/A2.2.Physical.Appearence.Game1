import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { LEVELS } from './data/levels';
import { SuspectPortrait } from './components/SuspectPortrait';
import { VocabGuideModal } from './components/VocabGuideModal';
import { GameState, LevelData, RoundResult, SuspectProfile } from './types/game';
import { soundFX } from './utils/sound';

const ROUND_SECONDS = 30;
const BEST_SCORE_STORAGE_KEY = 'suspect_lineup_best_score_v1';
const TITLE_BACKDROP_SRC =
  '/src/assets/images/title_lineup_backdrop_1797087008846.jpg';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareShuffledLevels(): LevelData[] {
  return LEVELS.map((lvl) => {
    const shuffled = shuffleArray(lvl.suspects).map((suspect, index) => ({
      ...suspect,
      codename: `Suspect #${index + 1}`,
    }));
    return {
      ...lvl,
      suspects: shuffled,
    };
  });
}

function formatStatementParts(statement: string): React.ReactNode {
  // Subtle emphasis on key grammar verbs ("is", "has", "is wearing") when helper mode is enabled
  const tokens = statement.split(
    /(\bis wearing\b|\bis\b|\bhas\b)/gi
  );
  return tokens.map((part, i) => {
    const lower = part.toLowerCase();
    if (lower === 'is wearing' || lower === 'is' || lower === 'has') {
      return (
        <span
          key={i}
          className="underline decoration-[#FF8A5B] decoration-2 underline-offset-4 font-bold text-[#FFD8C7]"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [levels, setLevels] = useState<LevelData[]>(() => prepareShuffledLevels());
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [lastWrongFeedback, setLastWrongFeedback] = useState<string | null>(
    null
  );
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [roundOutcome, setRoundOutcome] = useState<
    'solved' | 'timeout' | null
  >(null);
  const [lastPointsEarned, setLastPointsEarned] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);

  const [isMuted, setIsMuted] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [highlightGrammar, setHighlightGrammar] = useState(true);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const currentLevel = levels[currentLevelIdx];

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundFX.setMuted(next);
      return next;
    });
  }, []);

  const startGame = useCallback(() => {
    setLevels(prepareShuffledLevels());
    setCurrentLevelIdx(0);
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setStreak(0);
    setEliminatedIds([]);
    setLastWrongFeedback(null);
    setShakingId(null);
    setRoundOutcome(null);
    setLastPointsEarned(0);
    setResults([]);
    setGameState('PLAYING');
  }, []);

  const advanceLevel = useCallback(() => {
    if (currentLevelIdx + 1 >= levels.length) {
      soundFX.playVictory();
      setGameState('GAME_OVER');
      return;
    }
    setCurrentLevelIdx((prev) => prev + 1);
    setTimeLeft(ROUND_SECONDS);
    setEliminatedIds([]);
    setLastWrongFeedback(null);
    setShakingId(null);
    setRoundOutcome(null);
    setLastPointsEarned(0);
    setGameState('PLAYING');
  }, [currentLevelIdx, levels.length]);

  const handleSuspectClick = useCallback(
    (suspect: SuspectProfile) => {
      if (gameState !== 'PLAYING') return;
      if (eliminatedIds.includes(suspect.id)) return;

      if (suspect.isCulprit) {
        soundFX.playCorrect();
        const wrongCount = eliminatedIds.length;
        const firstTry = wrongCount === 0;
        const basePoints = Math.max(25, 100 - wrongCount * 30);
        const timeBonus = firstTry ? timeLeft * 2 : Math.floor(timeLeft * 0.5);
        const streakBonus = firstTry ? streak * 10 : 0;
        const earned = basePoints + timeBonus + streakBonus;

        const nextScore = score + earned;
        setScore(nextScore);
        setStreak((prev) => (firstTry ? prev + 1 : 0));
        setLastPointsEarned(earned);
        setLastWrongFeedback(null);
        setRoundOutcome('solved');
        setGameState('ROUND_END');

        setResults((prev) => [
          ...prev,
          {
            level: currentLevel.level,
            caseTitle: currentLevel.caseTitle,
            solved: true,
            firstTry,
            wrongAttempts: wrongCount,
            pointsEarned: earned,
            timeRemaining: timeLeft,
          },
        ]);

        if (nextScore > bestScore) {
          setBestScore(nextScore);
          try {
            localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(nextScore));
          } catch {
            // Ignore storage restrictions
          }
        }
      } else {
        soundFX.playWrong();
        setStreak(0);
        setEliminatedIds((prev) => [...prev, suspect.id]);
        setLastWrongFeedback(
          suspect.mismatchReason ||
            'Wrong! Check the witness statement carefully.'
        );
        setShakingId(suspect.id);
        window.setTimeout(() => {
          setShakingId((curr) => (curr === suspect.id ? null : curr));
        }, 360);
      }
    },
    [
      bestScore,
      currentLevel.caseTitle,
      currentLevel.level,
      eliminatedIds,
      gameState,
      score,
      streak,
      timeLeft,
    ]
  );

  // Countdown timer during PLAYING (pauses when Grammar Guide modal is open)
  useEffect(() => {
    if (gameState !== 'PLAYING' || isGuideOpen) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          soundFX.playWrong();
          setStreak(0);
          setRoundOutcome('timeout');
          setLastPointsEarned(0);
          setLastWrongFeedback(null);
          setGameState('ROUND_END');
          setResults((rPrev) => [
            ...rPrev,
            {
              level: currentLevel.level,
              caseTitle: currentLevel.caseTitle,
              solved: false,
              firstTry: false,
              wrongAttempts: eliminatedIds.length,
              pointsEarned: 0,
              timeRemaining: 0,
            },
          ]);
          return 0;
        }
        if (prev <= 6) {
          soundFX.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    currentLevel.caseTitle,
    currentLevel.level,
    eliminatedIds.length,
    gameState,
    isGuideOpen,
  ]);

  // Keyboard shortcuts: 1-4 pick suspect, Enter/Space start or advance, M mute
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isGuideOpen) return;

      if (e.key.toLowerCase() === 'm') {
        toggleMute();
        return;
      }

      if (gameState === 'TITLE_MENU') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (gameState === 'PLAYING') {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx !== -1 && currentLevel.suspects[idx]) {
          e.preventDefault();
          handleSuspectClick(currentLevel.suspects[idx]);
        }
        return;
      }

      if (gameState === 'ROUND_END') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          advanceLevel();
        }
        return;
      }

      if (gameState === 'GAME_OVER') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startGame();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    advanceLevel,
    currentLevel.suspects,
    gameState,
    handleSuspectClick,
    isGuideOpen,
    startGame,
    toggleMute,
  ]);

  const firstTryCount = useMemo(
    () => results.filter((r) => r.firstTry).length,
    [results]
  );
  const solvedCount = useMemo(
    () => results.filter((r) => r.solved).length,
    [results]
  );

  const detectiveRank = useMemo(() => {
    if (firstTryCount >= 9) return 'Chief Witness Inspector';
    if (firstTryCount >= 7) return 'Senior Lineup Detective';
    if (firstTryCount >= 5) return 'Field Detective';
    return 'Junior Precinct Officer';
  }, [firstTryCount]);

  // =========================================================================
  // TITLE SCREEN
  // =========================================================================
  if (gameState === 'TITLE_MENU') {
    return (
      <div className="relative min-h-screen w-full overflow-hidden bg-[#F3F5FA] flex items-center">
        {/* Key-art backdrop with graceful CSS fallback */}
        {!backdropFailed ? (
          <img
            src={TITLE_BACKDROP_SRC}
            alt="Stylized detective precinct and suspect lineup room"
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-right select-none"
          />
        ) : (
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#F3F5FA] via-[#E5ECF8] to-[#CFD9EE]"
            aria-hidden="true"
          />
        )}

        {/* Measured readability scrim over the left half so title & CTA always exceed 4.5:1 contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#F3F5FA] via-[#F3F5FA]/95 lg:via-[#F3F5FA]/88 to-[#F3F5FA]/20"
          aria-hidden="true"
        />

        <main className="relative z-10 w-full max-w-[1280px] mx-auto px-6 md:px-12 py-10 flex items-center">
          <div className="max-w-xl">
            {/* Bespoke inline SVG Title Lockup */}
            <div className="mb-6">
              <svg
                viewBox="0 0 460 112"
                className="w-full max-w-[440px] h-auto"
                role="img"
                aria-label="Suspect Lineup: Witness Detective"
              >
                {/* Ruler tick accent bar */}
                <rect x="0" y="6" width="52" height="52" rx="14" fill="#161B33" />
                <circle
                  cx="24"
                  cy="30"
                  r="11"
                  fill="none"
                  stroke="#FF8A5B"
                  strokeWidth="3.2"
                />
                <line
                  x1="32"
                  y1="38"
                  x2="41"
                  y2="47"
                  stroke="#FF8A5B"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <text
                  x="68"
                  y="24"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="12"
                  fontWeight="700"
                  fill="#3B5BDB"
                  letterSpacing="1.2"
                >
                  A2.2 ENGLISH CASE FILE
                </text>
                <text
                  x="68"
                  y="56"
                  fontFamily="Bricolage Grotesque, sans-serif"
                  fontSize="36"
                  fontWeight="800"
                  fill="#161B33"
                >
                  Suspect Lineup
                </text>
                <text
                  x="2"
                  y="96"
                  fontFamily="Bricolage Grotesque, sans-serif"
                  fontSize="26"
                  fontWeight="700"
                  fill="#FF5A36"
                >
                  Witness Detective
                </text>
                <line
                  x1="2"
                  y1="106"
                  x2="236"
                  y2="106"
                  stroke="#161B33"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.18"
                />
              </svg>
            </div>

            <p className="text-base md:text-lg leading-relaxed text-[#2B324D] font-medium mb-6 text-balance">
              Read the witness clue carefully, pay attention to adjective order
              and specific features, and identify the suspect!
            </p>

            {/* Unboxed metadata line (Zero-Pill discipline) */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-slate-600 mb-8">
              <span>10 Progressive Cases</span>
              <span aria-hidden="true">·</span>
              <span>30s Countdown Timer</span>
              <span aria-hidden="true">·</span>
              <span>Height, Build, Hair &amp; Features</span>
              {bestScore > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-[#161B33] font-bold">
                    Best Score: {bestScore}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={startGame}
                className="min-h-[48px] px-7 py-3 rounded-xl bg-[#FF5A36] hover:bg-[#E84825] active:scale-[0.98] text-white font-display font-bold text-base shadow-md shadow-[#FF5A36]/25 inline-flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Search className="w-5 h-5" />
                <span>Start Game</span>
              </button>

              <button
                type="button"
                onClick={() => setIsGuideOpen(true)}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-[#161B33] font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 text-[#3B5BDB]" />
                <span>Vocabulary Guide</span>
              </button>
            </div>

            <p className="mt-6 text-xs font-mono text-slate-500">
              Click or press 1–4 to pick a suspect · Enter to start or continue
              · M to mute
            </p>
          </div>
        </main>

        <VocabGuideModal
          isOpen={isGuideOpen}
          onClose={() => setIsGuideOpen(false)}
        />
      </div>
    );
  }

  // =========================================================================
  // GAME OVER / FINAL SCORE SCREEN
  // =========================================================================
  if (gameState === 'GAME_OVER') {
    return (
      <div className="min-h-screen bg-[#F3F5FA] flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-lg p-6 md:p-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6 mb-6">
            <div>
              <p className="text-xs font-mono font-bold text-[#3B5BDB] tracking-wider uppercase mb-1">
                Precinct Case Report
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-[#161B33] tracking-tight">
                {detectiveRank}
              </h1>
            </div>
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#161B33] text-white shrink-0">
              <Award className="w-5 h-5 text-[#FFB020]" />
              <span className="font-mono tabular-nums text-xl font-bold">
                {score} pts
              </span>
            </div>
          </div>

          {/* 3-stat summary row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="rounded-xl bg-[#F4F6FB] border border-slate-200 p-4">
              <div className="text-xs font-medium text-slate-600 mb-1">
                Cases Solved
              </div>
              <div className="font-mono tabular-nums text-2xl font-bold text-[#161B33]">
                {solvedCount} / {levels.length}
              </div>
            </div>
            <div className="rounded-xl bg-[#F4F6FB] border border-slate-200 p-4">
              <div className="text-xs font-medium text-slate-600 mb-1">
                First-Try Accuracy
              </div>
              <div className="font-mono tabular-nums text-2xl font-bold text-[#0CA678]">
                {firstTryCount} / {levels.length}
              </div>
            </div>
            <div className="rounded-xl bg-[#F4F6FB] border border-slate-200 p-4">
              <div className="text-xs font-medium text-slate-600 mb-1">
                Personal Best
              </div>
              <div className="font-mono tabular-nums text-2xl font-bold text-[#3B5BDB]">
                {bestScore} pts
              </div>
            </div>
          </div>

          {/* Case-by-case breakdown */}
          <div className="mb-8">
            <h2 className="text-sm font-semibold text-slate-700 mb-3">
              Lineup Case Log
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {results.map((r) => (
                <div
                  key={r.level}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {r.solved ? (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          r.firstTry ? 'text-[#10B981]' : 'text-[#F59E0B]'
                        }`}
                      />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 text-[#EF4444]" />
                    )}
                    <span className="truncate font-medium text-[#161B33]">
                      {r.level}. {r.caseTitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs font-mono tabular-nums">
                    <span className="text-slate-500">
                      {r.solved
                        ? r.firstTry
                          ? '1st try'
                          : `${r.wrongAttempts + 1} tries`
                        : 'Time up'}
                    </span>
                    <span className="font-bold text-[#161B33]">
                      +{r.pointsEarned}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#161B33] font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#3B5BDB]" />
              <span>Grammar Guide</span>
            </button>

            <button
              type="button"
              onClick={startGame}
              className="min-h-[46px] px-7 py-2.5 rounded-xl bg-[#FF5A36] hover:bg-[#E84825] text-white font-display font-bold text-base shadow-md shadow-[#FF5A36]/20 inline-flex items-center gap-2 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>
        </div>

        <VocabGuideModal
          isOpen={isGuideOpen}
          onClose={() => setIsGuideOpen(false)}
        />
      </div>
    );
  }

  // =========================================================================
  // ACTIVE PLAY & ROUND END VIEW
  // =========================================================================
  const timerPercent = (timeLeft / ROUND_SECONDS) * 100;
  const isTimerWarning = timeLeft <= 10 && timeLeft > 5;
  const isTimerDanger = timeLeft <= 5;
  const culprit = currentLevel.suspects.find((s) => s.isCulprit);

  return (
    <div className="min-h-screen bg-[#F3F5FA] text-[#161B33] flex flex-col">
      {/* Compact Single-Row Game HUD */}
      <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-3">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Zone 1: Case Progress */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setGameState('TITLE_MENU')}
              className="min-h-[40px] px-2.5 rounded-lg text-sm font-display font-bold text-[#161B33] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Return to title screen"
            >
              Suspect Lineup
            </button>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-mono tabular-nums font-bold text-[#3B5BDB] whitespace-nowrap shrink-0">
                {currentLevel.level} / {levels.length}
              </span>
              <span className="hidden sm:inline text-slate-600 truncate">
                {currentLevel.caseTitle}
              </span>
            </div>
          </div>

          {/* Zone 2: 30s Countdown Timer */}
          <div className="flex items-center gap-3 flex-1 max-w-xs min-w-[170px]">
            <div
              className={`flex items-center gap-1.5 font-mono tabular-nums text-sm font-bold whitespace-nowrap shrink-0 ${
                isTimerDanger
                  ? 'text-[#EF4444]'
                  : isTimerWarning
                    ? 'text-[#D97706]'
                    : 'text-[#161B33]'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{timeLeft}s</span>
            </div>
            <div
              className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={timeLeft}
              aria-valuemin={0}
              aria-valuemax={ROUND_SECONDS}
              aria-label="Round countdown timer"
            >
              <div
                className={`h-full transition-all duration-300 ease-linear ${
                  isTimerDanger
                    ? 'bg-[#EF4444]'
                    : isTimerWarning
                      ? 'bg-[#F59E0B]'
                      : 'bg-[#3B5BDB]'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
          </div>

          {/* Zone 3: Score & Utility Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="text-right pr-2 border-r border-slate-200">
              <div className="text-[11px] font-medium text-slate-500 leading-none">
                Score
              </div>
              <div className="font-mono tabular-nums text-base font-bold text-[#161B33]">
                {score}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#161B33] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#3B5BDB]" />
              <span className="hidden sm:inline">Guide</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 inline-flex items-center justify-center transition-colors cursor-pointer"
              aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Playfield */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 md:px-8 py-5 flex flex-col gap-5">
        {/* Witness Statement Card */}
        <section
          aria-label="Witness Statement"
          className="rounded-2xl bg-[#161B33] text-white p-5 md:p-6 shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
              <span className="font-bold text-[#FF8A5B]">
                WITNESS STATEMENT
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentLevel.difficultyLabel}</span>
            </div>

            <button
              type="button"
              onClick={() => setHighlightGrammar((v) => !v)}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {highlightGrammar ? 'Grammar Clues: On' : 'Grammar Clues: Off'}
            </button>
          </div>

          <p className="text-xl md:text-2xl font-display font-semibold leading-snug tracking-tight text-white">
            &ldquo;
            {highlightGrammar
              ? formatStatementParts(currentLevel.witnessStatement)
              : currentLevel.witnessStatement}
            &rdquo;
          </p>

          <p className="mt-2.5 text-xs md:text-sm text-slate-300">
            Tip: {currentLevel.focusTip}
          </p>
        </section>

        {/* Instant Feedback Strip */}
        {gameState === 'PLAYING' && lastWrongFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 flex items-center justify-between gap-3 text-[#991B1B]"
          >
            <div className="flex items-center gap-2.5 text-sm md:text-base font-semibold">
              <XCircle className="w-5 h-5 text-[#EF4444] shrink-0" />
              <span>{lastWrongFeedback}</span>
            </div>
            <span className="text-xs font-medium text-[#B91C1C] whitespace-nowrap shrink-0 hidden sm:inline">
              Select another suspect
            </span>
          </div>
        )}

        {gameState === 'ROUND_END' && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-2xl border p-4 md:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
              roundOutcome === 'solved'
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                {roundOutcome === 'solved' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                ) : (
                  <Clock className="w-5 h-5 text-[#D97706] shrink-0" />
                )}
                <h2 className="font-display font-bold text-lg">
                  {roundOutcome === 'solved'
                    ? `Match Confirmed! ${culprit?.codename} (+${lastPointsEarned} pts)`
                    : `Time's Up! The suspect was ${culprit?.codename}.`}
                </h2>
              </div>

              {/* Vocabulary trait breakdown */}
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs md:text-sm">
                {currentLevel.matchingTraits.map((trait) => (
                  <div key={trait.label} className="flex items-center gap-1.5">
                    <span className="font-semibold opacity-80">
                      {trait.label}:
                    </span>
                    <span className="font-bold">{trait.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={advanceLevel}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#161B33] hover:bg-[#252D52] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>
                {currentLevelIdx + 1 >= levels.length
                  ? 'See Final Score'
                  : 'Next Case'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 4-Suspect Lineup Grid */}
        <section
          aria-label="Suspect Lineup"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-5 flex-1 items-start"
        >
          {currentLevel.suspects.map((suspect, index) => {
            const isEliminated = eliminatedIds.includes(suspect.id);
            const isCorrect =
              gameState === 'ROUND_END' &&
              roundOutcome === 'solved' &&
              suspect.isCulprit;
            const isRevealed =
              gameState === 'ROUND_END' &&
              roundOutcome === 'timeout' &&
              suspect.isCulprit;
            const isShaking = shakingId === suspect.id;

            const portraitStatus: 'idle' | 'correct' | 'eliminated' | 'revealed' =
              isCorrect
                ? 'correct'
                : isRevealed
                  ? 'revealed'
                  : isEliminated
                    ? 'eliminated'
                    : 'idle';

            const isDisabled = gameState !== 'PLAYING' || isEliminated;

            return (
              <button
                key={suspect.id}
                type="button"
                disabled={isDisabled}
                onClick={() => handleSuspectClick(suspect)}
                className={`group relative text-left rounded-2xl bg-white border-2 transition-all duration-150 overflow-hidden flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B5BDB] ${
                  isShaking ? 'animate-shake' : ''
                } ${
                  isCorrect || isRevealed
                    ? 'border-[#10B981] ring-4 ring-[#10B981]/20 shadow-md'
                    : isEliminated
                      ? 'border-[#EF4444] bg-[#FEF2F2]/40 opacity-80 cursor-not-allowed'
                      : gameState === 'PLAYING'
                        ? 'border-slate-200 hover:border-[#3B5BDB] hover:-translate-y-0.5 hover:shadow-md cursor-pointer'
                        : 'border-slate-200 opacity-75 cursor-default'
                }`}
              >
                {/* Card Header */}
                <div
                  className={`px-3.5 py-2.5 border-b flex items-center justify-between gap-2 ${
                    isCorrect || isRevealed
                      ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                      : isEliminated
                        ? 'bg-[#FEF2F2] border-[#FECACA]'
                        : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <span className="font-display font-bold text-sm text-[#161B33] truncate">
                    {suspect.codename}
                  </span>

                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Match</span>
                    </span>
                  ) : isRevealed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Culprit</span>
                    </span>
                  ) : isEliminated ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#DC2626] whitespace-nowrap shrink-0">
                      <XCircle className="w-4 h-4" />
                      <span>Wrong</span>
                    </span>
                  ) : (
                    <span className="font-mono text-xs font-bold text-slate-500 group-hover:text-[#3B5BDB] transition-colors shrink-0">
                      Key {index + 1}
                    </span>
                  )}
                </div>

                {/* SVG Portrait + Height Ruler Wall */}
                <div className="p-2 bg-white w-full">
                  <SuspectPortrait suspect={suspect} status={portraitStatus} />
                </div>

                {/* Diagnostic footer on eliminated or matched card */}
                {isEliminated && suspect.mismatchReason && (
                  <div className="px-3 py-2 bg-[#FEF2F2] border-t border-[#FECACA] text-xs font-medium text-[#991B1B] leading-snug">
                    {suspect.mismatchReason}
                  </div>
                )}

                {(isCorrect || isRevealed) && (
                  <div className="px-3 py-2 bg-[#ECFDF5] border-t border-[#A7F3D0] text-xs font-semibold text-[#065F46] leading-snug">
                    {suspect.heightMeters.toFixed(2)}m · {suspect.build} ·{' '}
                    {suspect.hairLength} {suspect.hairShape}{' '}
                    {suspect.hairColor} hair
                  </div>
                )}
              </button>
            );
          })}
        </section>
      </main>

      <VocabGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
