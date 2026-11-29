import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { VERB_HUNTER_CHALLENGES } from '../data/curriculum';

interface Stage3VerbHunterProps {
  solvedIds: string[];
  score: number;
  externalCrystalTrigger: { index: number; nonce: number } | null;
  onSolveQuestion: (questionId: string, isFirstTryCorrect: boolean) => void;
  onPrevStage: () => void;
  onNextStage: () => void;
  onPlayClick: () => void;
  onPlaySuccess: () => void;
  onPlayError: () => void;
}

export const Stage3VerbHunter: React.FC<Stage3VerbHunterProps> = ({
  solvedIds,
  score,
  externalCrystalTrigger,
  onSolveQuestion,
  onPrevStage,
  onNextStage,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [attemptsOnCurrent, setAttemptsOnCurrent] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);

  const challenge = VERB_HUNTER_CHALLENGES[currentIndex];
  const total = VERB_HUNTER_CHALLENGES.length;

  const submitAnswer = React.useCallback(
    (option: string) => {
      if (status === 'correct') return;
      setSelectedOption(option);
      if (option === challenge.correctV2) {
        setStatus('correct');
        setStreak((s) => s + 1);
        onPlaySuccess();
        onSolveQuestion(challenge.id, attemptsOnCurrent === 0);
      } else {
        setStatus('wrong');
        setAttemptsOnCurrent((a) => a + 1);
        setStreak(0);
        onPlayError();
      }
    },
    [attemptsOnCurrent, challenge, onPlayError, onPlaySuccess, onSolveQuestion, status]
  );

  // Allow clicking the 4 floating 3D crystals in the scene to pick option 0..3
  React.useEffect(() => {
    if (!externalCrystalTrigger) return;
    const opt = challenge.options[externalCrystalTrigger.index];
    if (opt) {
      submitAnswer(opt);
    }
  }, [externalCrystalTrigger, challenge.options, submitAnswer]);

  const handleGoQuestion = (nextIdx: number) => {
    onPlayClick();
    setCurrentIndex(nextIdx);
    setSelectedOption(null);
    setStatus('idle');
    setAttemptsOnCurrent(0);
    setIsDragOver(false);
  };

  const handleResetSession = () => {
    handleGoQuestion(0);
    setStreak(0);
  };

  const difficultyLabel =
    challenge.difficulty === 'easy'
      ? 'Mudah'
      : challenge.difficulty === 'medium'
        ? 'Menengah'
        : 'Menantang';

  const verbTypeLabel =
    challenge.verbType === 'regular' ? 'Regular Verb' : 'Irregular Verb';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 top-[61px] z-10 flex flex-col justify-end lg:justify-center lg:items-end p-3 sm:p-6">
      <div className="pointer-events-auto w-full lg:max-w-[560px] max-h-[68vh] lg:max-h-[84vh] flex flex-col rounded-xl border border-white/15 bg-[#0b1120]/94 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 pt-4 pb-3.5 border-b border-white/10">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
            <span className="text-cyan-300 font-medium">
              Stage 3 · The Verb Hunter · Soal {currentIndex + 1} / {total}
            </span>
            <span>
              Skor: <strong className="text-amber-300">{score}</strong> · Streak: {streak}
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-white mt-1">
            Find the Right V2 Verb
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            {difficultyLabel} · {verbTypeLabel} · Seret (drag & drop) atau ketuk kristal V2 ke dalam kotak kalimat.
          </p>

          {/* Progress Dots Bar (clickable question index) */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            {VERB_HUNTER_CHALLENGES.map((item, idx) => {
              const isSolved = solvedIds.includes(item.id);
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleGoQuestion(idx)}
                  aria-label={`Soal ${idx + 1}`}
                  className={`h-7 min-w-[28px] px-1.5 rounded text-xs font-mono-code transition-colors shrink-0 ${
                    isCurrent
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : isSolved
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Challenge Body */}
        <div className="p-5 overflow-y-auto custom-scroll space-y-4">
          {/* Base Verb Prompt */}
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-slate-900 border border-white/10">
            <span className="text-xs text-slate-300">Kata Kerja Dasar (V1):</span>
            <span className="font-mono-code text-sm font-bold text-cyan-300">
              {challenge.baseVerb} <span className="text-slate-400 font-normal">({challenge.meaningId})</span>
            </span>
          </div>

          {/* Sentence with Drop Target */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const dropped = e.dataTransfer.getData('text/plain');
              if (dropped) submitAnswer(dropped);
            }}
            className={`p-4 rounded-xl border transition-colors ${
              isDragOver
                ? 'border-amber-400 bg-amber-500/10'
                : status === 'correct'
                  ? 'border-emerald-400/60 bg-emerald-500/10'
                  : status === 'wrong'
                    ? 'border-rose-400/60 bg-rose-500/10'
                    : 'border-white/15 bg-slate-900/90'
            }`}
          >
            <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
              {challenge.sentenceBefore}{' '}
              <span
                className={`inline-flex items-center justify-center min-w-[96px] px-3 py-0.5 mx-1 rounded-md border font-mono-code text-sm font-bold align-baseline ${
                  status === 'correct'
                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                    : status === 'wrong'
                      ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                      : 'border-dashed border-amber-400/70 bg-slate-800 text-amber-300'
                }`}
              >
                {selectedOption ?? '___ V2 ___'}
              </span>{' '}
              {challenge.sentenceAfter}
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Arti: {challenge.translationId}
            </p>
          </div>

          {/* Draggable / Clickable V2 Crystals */}
          <div className="grid grid-cols-2 gap-2.5">
            {challenge.options.map((opt) => {
              const isPicked = selectedOption === opt;
              const isCorrectOption = opt === challenge.correctV2;

              let btnClass =
                'border-white/15 bg-slate-800/90 text-white hover:border-cyan-400 hover:bg-slate-800';
              if (status === 'correct' && isCorrectOption) {
                btnClass = 'border-emerald-400 bg-emerald-500/25 text-emerald-100';
              } else if (status === 'wrong' && isPicked) {
                btnClass = 'border-rose-400 bg-rose-500/25 text-rose-100';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  draggable={status !== 'correct'}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', opt);
                  }}
                  onClick={() => submitAnswer(opt)}
                  className={`h-12 px-4 rounded-lg border font-mono-code text-sm font-semibold transition-colors cursor-grab active:cursor-grabbing ${btnClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Immediate Feedback Banner */}
          {status !== 'idle' && (
            <div
              className={`p-3.5 rounded-lg border text-xs sm:text-sm ${
                status === 'correct'
                  ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-100'
                  : 'border-rose-400/50 bg-rose-950/50 text-rose-100'
              }`}
            >
              <div className="font-display font-bold flex items-center gap-1.5">
                {status === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Correct! Hebat!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span>Try Again! Perhatikan perubahan bentuk V2-nya.</span>
                  </>
                )}
              </div>
              {status === 'correct' && (
                <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                  {challenge.explanationId}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-5 py-3 border-t border-white/10 bg-slate-950/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevStage}
              className="h-10 px-3 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Library</span>
            </button>
            <button
              type="button"
              onClick={handleResetSession}
              title="Ulangi dari soal 1"
              className="h-10 px-3 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ulangi</span>
            </button>
          </div>

          {currentIndex < total - 1 ? (
            <button
              type="button"
              onClick={() => handleGoQuestion(currentIndex + 1)}
              className="h-10 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Soal Berikutnya</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextStage}
              className="h-10 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Stage 4: Time Puzzle</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
