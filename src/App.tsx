import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { GuideModal } from './components/GuideModal';
import { Stage1Hub } from './components/Stage1Hub';
import { Stage2Library } from './components/Stage2Library';
import { Stage3VerbHunter } from './components/Stage3VerbHunter';
import { Stage4TimePuzzle } from './components/Stage4TimePuzzle';
import { Stage5FinalMission } from './components/Stage5FinalMission';
import { TopBar } from './components/TopBar';
import { LIBRARY_TOPICS } from './data/curriculum';
import { TimeTravelerCanvas } from './three/TimeTravelerCanvas';
import { PlayerProgress, StageId } from './types/game';

const STORAGE_KEY = 'time_traveler_mpi_progress_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  studentName: '',
  currentStage: StageId.Stage1Hub,
  discoveredTopics: [],
  verbHunterSolved: [],
  verbHunterScore: 0,
  timePuzzleSolved: [],
  timePuzzleScore: 0,
  finalBestScore: null,
  finalAttempts: 0,
  earnedBadges: [],
};

function loadSavedProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      currentStage: parsed.currentStage ?? StageId.Stage1Hub,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(loadSavedProgress);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(
    LIBRARY_TOPICS[0].id
  );
  const [isMuted, setIsMuted] = useState(false);
  const [isHudCollapsed, setIsHudCollapsed] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);
  const [crystalTrigger, setCrystalTrigger] = useState<{
    index: number;
    nonce: number;
  } | null>(null);

  // Persist progress safely
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota / iframe restrictions
    }
  }, [progress]);

  const navigateToStage = useCallback((stage: StageId) => {
    soundEngine.playWarp();
    setIsHudCollapsed(false);
    setProgress((prev) => ({ ...prev, currentStage: stage }));
  }, []);

  const handleSetName = useCallback((studentName: string) => {
    setProgress((prev) => ({ ...prev, studentName }));
  }, []);

  const handleCompleteTopic = useCallback((topicId: string) => {
    setCelebrationTrigger((c) => c + 1);
    setProgress((prev) => {
      if (prev.discoveredTopics.includes(topicId)) return prev;
      const nextTopics = [...prev.discoveredTopics, topicId];
      const badges = new Set(prev.earnedBadges);
      if (nextTopics.length === LIBRARY_TOPICS.length) {
        badges.add('Library Scholar');
      }
      return {
        ...prev,
        discoveredTopics: nextTopics,
        earnedBadges: Array.from(badges),
      };
    });
  }, []);

  const handleSolveVerb = useCallback(
    (questionId: string, isFirstTryCorrect: boolean) => {
      setCelebrationTrigger((c) => c + 1);
      setProgress((prev) => {
        const alreadySolved = prev.verbHunterSolved.includes(questionId);
        const nextSolved = alreadySolved
          ? prev.verbHunterSolved
          : [...prev.verbHunterSolved, questionId];
        const points = alreadySolved ? 0 : isFirstTryCorrect ? 10 : 5;
        const badges = new Set(prev.earnedBadges);
        if (nextSolved.length >= 10) badges.add('Verb Hunter');
        return {
          ...prev,
          verbHunterSolved: nextSolved,
          verbHunterScore: prev.verbHunterScore + points,
          earnedBadges: Array.from(badges),
        };
      });
    },
    []
  );

  const handleSolvePuzzle = useCallback((puzzleId: string, isFirstTry: boolean) => {
    setCelebrationTrigger((c) => c + 1);
    setProgress((prev) => {
      const alreadySolved = prev.timePuzzleSolved.includes(puzzleId);
      const nextSolved = alreadySolved
        ? prev.timePuzzleSolved
        : [...prev.timePuzzleSolved, puzzleId];
      const points = alreadySolved ? 0 : isFirstTry ? 10 : 5;
      const badges = new Set(prev.earnedBadges);
      if (nextSolved.length >= 10) badges.add('Time Architect');
      return {
        ...prev,
        timePuzzleSolved: nextSolved,
        timePuzzleScore: prev.timePuzzleScore + points,
        earnedBadges: Array.from(badges),
      };
    });
  }, []);

  const handleFinishEvaluation = useCallback((percentage: number) => {
    setCelebrationTrigger((c) => c + 1);
    setProgress((prev) => {
      const best =
        prev.finalBestScore === null
          ? percentage
          : Math.max(prev.finalBestScore, percentage);
      const badges = new Set(prev.earnedBadges);
      if (percentage >= 75) badges.add('Master of the Past');
      return {
        ...prev,
        finalBestScore: best,
        finalAttempts: prev.finalAttempts + 1,
        earnedBadges: Array.from(badges),
      };
    });
  }, []);

  const handleSelectTopicFrom3D = useCallback((topicId: string) => {
    soundEngine.playClick();
    setSelectedTopicId(topicId);
    setIsHudCollapsed(false);
  }, []);

  const handlePortalActivateFrom3D = useCallback(() => {
    if (progress.currentStage === StageId.Stage1Hub) {
      navigateToStage(StageId.Stage2Library);
    }
  }, [navigateToStage, progress.currentStage]);

  const handleCrystalClickFrom3D = useCallback((crystalIndex: number) => {
    setCrystalTrigger({ index: crystalIndex, nonce: Date.now() });
    setIsHudCollapsed(false);
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  // Total learning stars earned across all 5 stages
  const totalStars =
    progress.discoveredTopics.length +
    progress.verbHunterSolved.length +
    progress.timePuzzleSolved.length +
    (progress.finalBestScore !== null && progress.finalBestScore >= 75 ? 5 : 0);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#090e1a] text-slate-100 select-none">
      {/* Persistent 3D World Viewport */}
      <div className="absolute inset-0 z-0">
        <TimeTravelerCanvas
          currentStage={progress.currentStage}
          selectedTopicId={selectedTopicId}
          discoveredTopics={progress.discoveredTopics}
          puzzleSolvedCount={progress.timePuzzleSolved.length}
          celebrationTrigger={celebrationTrigger}
          onSelectTopicFrom3D={handleSelectTopicFrom3D}
          onPortalActivateFrom3D={handlePortalActivateFrom3D}
          onCrystalClickFrom3D={handleCrystalClickFrom3D}
        />
      </div>

      {/* Top Navigation Bar */}
      <TopBar
        currentStage={progress.currentStage}
        studentName={progress.studentName}
        totalStars={totalStars}
        isMuted={isMuted}
        isHudCollapsed={isHudCollapsed}
        onSelectStage={navigateToStage}
        onToggleMute={handleToggleMute}
        onToggleHud={() => {
          soundEngine.playClick();
          setIsHudCollapsed((v) => !v);
        }}
        onOpenGuide={() => {
          soundEngine.playClick();
          setIsGuideOpen(true);
        }}
      />

      {/* Active Stage Interactive HUD */}
      {!isHudCollapsed && (
        <>
          {progress.currentStage === StageId.Stage1Hub && (
            <Stage1Hub
              progress={progress}
              onSetName={handleSetName}
              onStartJourney={(target) => {
                navigateToStage(target ?? StageId.Stage2Library);
              }}
              onOpenGuide={() => {
                soundEngine.playClick();
                setIsGuideOpen(true);
              }}
            />
          )}

          {progress.currentStage === StageId.Stage2Library && (
            <Stage2Library
              selectedTopicId={selectedTopicId}
              discoveredTopics={progress.discoveredTopics}
              onSelectTopic={setSelectedTopicId}
              onCompleteTopic={handleCompleteTopic}
              onPrevStage={() => navigateToStage(StageId.Stage1Hub)}
              onNextStage={() => navigateToStage(StageId.Stage3VerbHunter)}
              onPlayClick={() => soundEngine.playClick()}
              onPlaySuccess={() => soundEngine.playSuccess()}
              onPlayError={() => soundEngine.playError()}
            />
          )}

          {progress.currentStage === StageId.Stage3VerbHunter && (
            <Stage3VerbHunter
              solvedIds={progress.verbHunterSolved}
              score={progress.verbHunterScore}
              externalCrystalTrigger={crystalTrigger}
              onSolveQuestion={handleSolveVerb}
              onPrevStage={() => navigateToStage(StageId.Stage2Library)}
              onNextStage={() => navigateToStage(StageId.Stage4TimePuzzle)}
              onPlayClick={() => soundEngine.playClick()}
              onPlaySuccess={() => soundEngine.playSuccess()}
              onPlayError={() => soundEngine.playError()}
            />
          )}

          {progress.currentStage === StageId.Stage4TimePuzzle && (
            <Stage4TimePuzzle
              solvedIds={progress.timePuzzleSolved}
              score={progress.timePuzzleScore}
              onSolvePuzzle={handleSolvePuzzle}
              onPrevStage={() => navigateToStage(StageId.Stage3VerbHunter)}
              onNextStage={() => navigateToStage(StageId.Stage5FinalMission)}
              onPlayClick={() => soundEngine.playClick()}
              onPlaySuccess={() => soundEngine.playSuccess()}
              onPlayError={() => soundEngine.playError()}
            />
          )}

          {progress.currentStage === StageId.Stage5FinalMission && (
            <Stage5FinalMission
              studentName={progress.studentName}
              onFinishEvaluation={handleFinishEvaluation}
              onBackHome={() => navigateToStage(StageId.Stage1Hub)}
              onPlayClick={() => soundEngine.playClick()}
              onPlaySuccess={() => soundEngine.playSuccess()}
              onPlayError={() => soundEngine.playError()}
              onPlayFanfare={() => soundEngine.playFanfare()}
            />
          )}
        </>
      )}

      {/* Subtle Bottom Helper Caption in 3D Inspection Mode */}
      {isHudCollapsed && (
        <div className="pointer-events-none fixed bottom-4 inset-x-0 z-10 flex justify-center px-4">
          <div className="rounded-lg border border-white/15 bg-[#0b1120]/90 px-4 py-2 text-xs text-slate-300 text-center">
            Mode 3D Aktif · Seret layar untuk memutar kamera · Klik objek 3D atau tekan{' '}
            <strong className="text-amber-300">Tampilkan Panel</strong> di kanan atas
          </div>
        </div>
      )}

      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => {
          soundEngine.playClick();
          setIsGuideOpen(false);
        }}
      />
    </div>
  );
}
