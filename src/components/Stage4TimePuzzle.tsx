import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { TIME_PUZZLE_ITEMS } from '../data/curriculum';

interface Stage4TimePuzzleProps {
  solvedIds: string[];
  score: number;
  onSolvePuzzle: (puzzleId: string, isFirstTry: boolean) => void;
  onPrevStage: () => void;
  onNextStage: () => void;
  onPlayClick: () => void;
  onPlaySuccess: () => void;
  onPlayError: () => void;
}

export const Stage4TimePuzzle: React.FC<Stage4TimePuzzleProps> = ({
  solvedIds,
  score,
  onSolvePuzzle,
  onPrevStage,
  onNextStage,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const puzzle = TIME_PUZZLE_ITEMS[currentIndex];
  const total = TIME_PUZZLE_ITEMS.length;

  // Word-order state (tracks indices into puzzle.tokens)
  const [placedTokenIndices, setPlacedTokenIndices] = useState<number[]>([]);
  // Fill-blank state
  const [pickedBlank, setPickedBlank] = useState<string | null>(null);
  // Fix-error state
  const [pickedWordIdx, setPickedWordIdx] = useState<number | null>(null);
  const [pickedReplacement, setPickedReplacement] = useState<string | null>(null);

  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isDragOverZone, setIsDragOverZone] = useState(false);

  useEffect(() => {
    setPlacedTokenIndices([]);
    setPickedBlank(null);
    setPickedWordIdx(null);
    setPickedReplacement(null);
    setStatus('idle');
    setShowHint(false);
    setAttempts(0);
    setIsDragOverZone(false);
  }, [currentIndex]);

  const kindLabel =
    puzzle.kind === 'word-order'
      ? 'Susun Kalimat'
      : puzzle.kind === 'fill-blank'
        ? 'Lengkapi Kalimat'
        : 'Perbaiki Kesalahan';

  const handleAddToken = (tokenIdx: number) => {
    if (status === 'correct') return;
    if (placedTokenIndices.includes(tokenIdx)) return;
    onPlayClick();
    setPlacedTokenIndices((prev) => [...prev, tokenIdx]);
    if (status === 'wrong') setStatus('idle');
  };

  const handleRemoveToken = (tokenIdx: number) => {
    if (status === 'correct') return;
    onPlayClick();
    setPlacedTokenIndices((prev) => prev.filter((i) => i !== tokenIdx));
    if (status === 'wrong') setStatus('idle');
  };

  const handleCheckWordOrder = () => {
    if (!puzzle.tokens || !puzzle.correctSentence) return;
    const built = placedTokenIndices.map((i) => puzzle.tokens![i]).join(' ');
    if (built === puzzle.correctSentence) {
      setStatus('correct');
      onPlaySuccess();
      onSolvePuzzle(puzzle.id, attempts === 0);
    } else {
      setStatus('wrong');
      setAttempts((a) => a + 1);
      onPlayError();
    }
  };

  const handleCheckFillBlank = (option: string) => {
    if (status === 'correct') return;
    setPickedBlank(option);
    if (option === puzzle.correctAnswer) {
      setStatus('correct');
      onPlaySuccess();
      onSolvePuzzle(puzzle.id, attempts === 0);
    } else {
      setStatus('wrong');
      setAttempts((a) => a + 1);
      onPlayError();
    }
  };

  const handlePickErrorWord = (wordIdx: number) => {
    if (status === 'correct') return;
    onPlayClick();
    setPickedWordIdx(wordIdx);
    setPickedReplacement(null);
    if (status === 'wrong') setStatus('idle');
  };

  const handlePickReplacement = (opt: string) => {
    if (status === 'correct') return;
    setPickedReplacement(opt);
    const isRightWord = pickedWordIdx === puzzle.faultyIndex;
    const isRightFix = opt === puzzle.correctReplacement;
    if (isRightWord && isRightFix) {
      setStatus('correct');
      onPlaySuccess();
      onSolvePuzzle(puzzle.id, attempts === 0);
    } else {
      setStatus('wrong');
      setAttempts((a) => a + 1);
      onPlayError();
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 top-[61px] z-10 flex flex-col justify-end lg:justify-center lg:items-start p-3 sm:p-6">
      <div className="pointer-events-auto w-full lg:max-w-[580px] max-h-[70vh] lg:max-h-[85vh] flex flex-col rounded-xl border border-white/15 bg-[#0b1120]/94 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 pt-4 pb-3.5 border-b border-white/10">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
            <span className="text-amber-300 font-medium">
              Stage 4 · The Time Puzzle · Teka-Teki {currentIndex + 1} / {total}
            </span>
            <span>
              Selesai: {solvedIds.length} / {total} · Skor:{' '}
              <strong className="text-amber-300">{score}</strong>
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-white mt-1">
            Build the Past — {kindLabel}
          </h2>

          {/* Puzzle selector strip */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            {TIME_PUZZLE_ITEMS.map((item, idx) => {
              const isSolved = solvedIds.includes(item.id);
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    setCurrentIndex(idx);
                  }}
                  aria-label={`Teka-teki ${idx + 1}`}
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

        {/* Body */}
        <div className="p-5 overflow-y-auto custom-scroll space-y-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
              {puzzle.promptId}
            </p>
            <button
              type="button"
              onClick={() => {
                onPlayClick();
                setShowHint((v) => !v);
              }}
              className="h-8 px-2.5 rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-300 text-xs font-medium inline-flex items-center gap-1 shrink-0 hover:bg-amber-500/20"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Petunjuk</span>
            </button>
          </div>

          {showHint && (
            <div className="px-3.5 py-2.5 rounded-lg bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">
              Petunjuk: {puzzle.hintId}
            </div>
          )}

          {/* MODE 1: WORD ORDER */}
          {puzzle.kind === 'word-order' && puzzle.tokens && (
            <div className="space-y-3">
              {/* Drop / Assembly Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOverZone(true);
                }}
                onDragLeave={() => setIsDragOverZone(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOverZone(false);
                  const idxStr = e.dataTransfer.getData('text/token-idx');
                  if (idxStr !== '') handleAddToken(Number(idxStr));
                }}
                className={`min-h-[68px] p-3 rounded-xl border-2 border-dashed flex flex-wrap items-center gap-2 transition-colors ${
                  isDragOverZone
                    ? 'border-amber-400 bg-amber-500/10'
                    : status === 'correct'
                      ? 'border-emerald-400 bg-emerald-500/10'
                      : status === 'wrong'
                        ? 'border-rose-400 bg-rose-500/10'
                        : 'border-white/20 bg-slate-900/90'
                }`}
              >
                {placedTokenIndices.length === 0 ? (
                  <span className="text-xs text-slate-500">
                    Seret atau ketuk kata-kata di bawah ke kotak ini secara berurutan...
                  </span>
                ) : (
                  placedTokenIndices.map((tokenIdx) => (
                    <button
                      key={tokenIdx}
                      type="button"
                      onClick={() => handleRemoveToken(tokenIdx)}
                      disabled={status === 'correct'}
                      className="h-9 px-3 rounded-lg bg-sky-500/25 border border-sky-400/50 text-white text-sm font-medium hover:bg-rose-500/25 hover:border-rose-400/50 transition-colors"
                    >
                      {puzzle.tokens![tokenIdx]}
                    </button>
                  ))
                )}
              </div>

              {/* Word Bank */}
              <div className="flex flex-wrap gap-2">
                {puzzle.tokens.map((tok, idx) => {
                  const used = placedTokenIndices.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      draggable={!used && status !== 'correct'}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/token-idx', String(idx));
                      }}
                      disabled={used || status === 'correct'}
                      onClick={() => handleAddToken(idx)}
                      className={`h-10 px-3.5 rounded-lg border text-sm font-medium transition-colors ${
                        used
                          ? 'border-white/5 bg-slate-900/40 text-slate-600 cursor-not-allowed'
                          : 'border-white/15 bg-slate-800 text-slate-100 hover:border-amber-400 cursor-grab active:cursor-grabbing'
                      }`}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCheckWordOrder}
                  disabled={placedTokenIndices.length !== puzzle.tokens.length || status === 'correct'}
                  className="h-10 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 text-xs font-semibold transition-colors"
                >
                  Cek Susunan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    setPlacedTokenIndices([]);
                    setStatus('idle');
                  }}
                  disabled={status === 'correct'}
                  className="h-10 px-3 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 disabled:opacity-45 text-slate-200 text-xs font-medium"
                >
                  Reset Kata
                </button>
              </div>
            </div>
          )}

          {/* MODE 2: FILL IN THE BLANK */}
          {puzzle.kind === 'fill-blank' && puzzle.options && (
            <div className="space-y-3">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOverZone(true);
                }}
                onDragLeave={() => setIsDragOverZone(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOverZone(false);
                  const val = e.dataTransfer.getData('text/blank-opt');
                  if (val) handleCheckFillBlank(val);
                }}
                className={`p-4 rounded-xl border text-base sm:text-lg font-medium text-white leading-relaxed ${
                  isDragOverZone
                    ? 'border-amber-400 bg-amber-500/10'
                    : status === 'correct'
                      ? 'border-emerald-400/60 bg-emerald-500/10'
                      : status === 'wrong'
                        ? 'border-rose-400/60 bg-rose-500/10'
                        : 'border-white/15 bg-slate-900/90'
                }`}
              >
                {puzzle.sentenceBefore ? `${puzzle.sentenceBefore} ` : ''}
                <span className="inline-flex items-center justify-center min-w-[84px] px-3 py-0.5 mx-1 rounded-md border border-dashed border-amber-400/70 bg-slate-800 font-mono-code text-sm font-bold text-amber-300">
                  {pickedBlank ?? '_____'}
                </span>{' '}
                {puzzle.sentenceAfter}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {puzzle.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    draggable={status !== 'correct'}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/blank-opt', opt);
                    }}
                    onClick={() => handleCheckFillBlank(opt)}
                    className={`h-11 px-3 rounded-lg border font-mono-code text-sm font-semibold transition-colors ${
                      status === 'correct' && opt === puzzle.correctAnswer
                        ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                        : status === 'wrong' && pickedBlank === opt
                          ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                          : 'border-white/15 bg-slate-800 text-white hover:border-amber-400'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MODE 3: FIX ERROR */}
          {puzzle.kind === 'fix-error' && puzzle.faultySentenceWords && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl border border-white/15 bg-slate-900/90">
                <div className="text-xs text-slate-400 mb-2">
                  Langkah 1: Ketuk kata yang salah dalam kalimat berikut:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {puzzle.faultySentenceWords.map((word, wIdx) => {
                    const isPicked = pickedWordIdx === wIdx;
                    const isRightTarget = wIdx === puzzle.faultyIndex;
                    let cls =
                      'border-white/10 bg-slate-800 text-white hover:border-amber-400';
                    if (status === 'correct' && isRightTarget) {
                      cls = 'border-emerald-400 bg-emerald-500/25 text-emerald-100';
                    } else if (isPicked) {
                      cls = 'border-amber-400 bg-amber-500/25 text-amber-100';
                    }

                    return (
                      <button
                        key={wIdx}
                        type="button"
                        onClick={() => handlePickErrorWord(wIdx)}
                        className={`h-10 px-3 rounded-lg border text-sm font-medium transition-colors ${cls}`}
                      >
                        {status === 'correct' && isRightTarget
                          ? puzzle.correctReplacement
                          : word}
                      </button>
                    );
                  })}
                </div>
              </div>

              {pickedWordIdx !== null && puzzle.replacementOptions && (
                <div>
                  <div className="text-xs text-slate-300 mb-2">
                    Langkah 2: Pilih kata perbaikan untuk menggantikan{' '}
                    <span className="font-mono-code text-amber-300">
                      “{puzzle.faultySentenceWords[pickedWordIdx]}”
                    </span>
                    :
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {puzzle.replacementOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handlePickReplacement(opt)}
                        className={`h-11 px-3 rounded-lg border font-mono-code text-sm font-semibold transition-colors ${
                          status === 'correct' && opt === puzzle.correctReplacement
                            ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                            : status === 'wrong' && pickedReplacement === opt
                              ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                              : 'border-white/15 bg-slate-800 text-white hover:border-amber-400'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Feedback & Explanation */}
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
                    <span>Correct! Susunan & tata bahasa tepat!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span>
                      Try Again!{' '}
                      {puzzle.kind === 'fix-error' && pickedWordIdx !== puzzle.faultyIndex
                        ? 'Kata yang kamu pilih sudah benar; cari kata kerja atau to be yang keliru.'
                        : 'Periksa kembali pola Simple Past Tense.'}
                    </span>
                  </>
                )}
              </div>
              {status === 'correct' && (
                <div className="mt-1.5 space-y-1 text-xs text-slate-200">
                  <p>{puzzle.explanationId}</p>
                  <p className="text-slate-400">Arti: {puzzle.translationId}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-white/10 bg-slate-950/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevStage}
              className="h-10 px-3 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Verb Hunter</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onPlayClick();
                setCurrentIndex(0);
              }}
              className="h-10 px-3 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ulangi</span>
            </button>
          </div>

          {currentIndex < total - 1 ? (
            <button
              type="button"
              onClick={() => {
                onPlayClick();
                setCurrentIndex((i) => i + 1);
              }}
              className="h-10 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Teka-Teki Berikutnya</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextStage}
              className="h-10 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Stage 5: Final Mission</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
