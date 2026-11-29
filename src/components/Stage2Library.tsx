import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { LIBRARY_TOPICS } from '../data/curriculum';
import { LibraryTopic } from '../types/game';

interface Stage2LibraryProps {
  selectedTopicId: string | null;
  discoveredTopics: string[];
  onSelectTopic: (topicId: string | null) => void;
  onCompleteTopic: (topicId: string) => void;
  onPrevStage: () => void;
  onNextStage: () => void;
  onPlayClick: () => void;
  onPlaySuccess: () => void;
  onPlayError: () => void;
}

export const Stage2Library: React.FC<Stage2LibraryProps> = ({
  selectedTopicId,
  discoveredTopics,
  onSelectTopic,
  onCompleteTopic,
  onPrevStage,
  onNextStage,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
}) => {
  const activeTopic: LibraryTopic | undefined = LIBRARY_TOPICS.find(
    (t) => t.id === selectedTopicId
  );

  const [miniChoice, setMiniChoice] = useState<number | null>(null);
  const [miniSubmitted, setMiniSubmitted] = useState(false);

  useEffect(() => {
    setMiniChoice(null);
    setMiniSubmitted(false);
  }, [selectedTopicId]);

  const handleCheckMini = (idx: number) => {
    if (!activeTopic) return;
    setMiniChoice(idx);
    setMiniSubmitted(true);
    if (idx === activeTopic.miniCheck.correctIndex) {
      onPlaySuccess();
      onCompleteTopic(activeTopic.id);
    } else {
      onPlayError();
    }
  };

  const discoveredCount = discoveredTopics.length;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 top-[61px] z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top-Left compact instruction strip + Topic detail panel when selected */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 flex-1 min-h-0">
        <div className="pointer-events-auto self-start rounded-xl border border-white/15 bg-[#0b1120]/92 px-4 py-3 max-w-md shadow-xl">
          <div className="text-xs text-sky-300 font-medium tabular-nums">
            Stage 2 · The Lost Time Library · {discoveredCount} / {LIBRARY_TOPICS.length} Artefak Terbuka
          </div>
          <h2 className="font-display text-lg font-bold text-white mt-0.5">
            Discover the Past
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Klik langsung artefak bercahaya di ruangan 3D atau pilih nomor topik di bagian bawah untuk mempelajari materi Simple Past Tense.
          </p>
        </div>

        {/* Active Topic Study Card */}
        {activeTopic && (
          <div className="pointer-events-auto w-full lg:w-[500px] max-h-[52vh] lg:max-h-[calc(100vh-175px)] flex flex-col rounded-xl border border-white/15 bg-[#0b1120]/95 shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs text-amber-300 font-medium truncate">
                  Artefak {activeTopic.index} dari 8 · {activeTopic.artifactName}
                </div>
                <h3 className="font-display text-lg font-bold text-white truncate">
                  {activeTopic.title} — {activeTopic.subtitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onSelectTopic(null);
                }}
                aria-label="Tutup panel materi"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/10 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto custom-scroll space-y-4 text-sm">
              {/* Penjelasan Singkat */}
              <div>
                <h4 className="text-xs font-semibold text-sky-300 mb-1">
                  Penjelasan Materi
                </h4>
                <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                  {activeTopic.explanationId}
                </p>
              </div>

              {/* Rumus */}
              <div>
                <h4 className="text-xs font-semibold text-amber-300 mb-1.5">
                  Rumus & Pola
                </h4>
                <div className="space-y-1.5">
                  {activeTopic.formulas.map((f, i) => (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-3 py-2 rounded-lg bg-slate-900 border border-white/10"
                    >
                      <span className="text-xs font-semibold text-slate-400">
                        {f.label}
                      </span>
                      <span className="font-mono-code text-xs text-amber-200">
                        {f.pattern}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contoh Kalimat + Terjemahan */}
              <div>
                <h4 className="text-xs font-semibold text-emerald-300 mb-1.5">
                  Contoh Kalimat & Terjemahan
                </h4>
                <div className="space-y-2">
                  {activeTopic.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg bg-slate-900/80 border border-white/10"
                    >
                      <div className="font-medium text-white text-xs sm:text-sm">
                        {ex.en}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Artinya: {ex.id}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contoh Kehidupan Nyata */}
              <div className="p-3.5 rounded-lg bg-sky-950/40 border border-sky-400/20">
                <div className="text-xs font-semibold text-sky-300">
                  {activeTopic.realLifeTitle}
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  {activeTopic.realLifeDesc}
                </p>
                <div className="mt-2 pt-2 border-t border-sky-400/15">
                  <div className="text-xs font-medium text-white">
                    “{activeTopic.realLifeSentence.en}”
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    ({activeTopic.realLifeSentence.id})
                  </div>
                </div>
              </div>

              {/* Latihan Pemahaman Singkat */}
              <div className="p-3.5 rounded-lg bg-slate-900 border border-white/15">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Cek Pemahaman Singkat
                  </span>
                  {discoveredTopics.includes(activeTopic.id) && (
                    <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tuntas
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm font-medium text-white mb-2.5">
                  {activeTopic.miniCheck.question}
                </p>

                <div className="space-y-1.5">
                  {activeTopic.miniCheck.options.map((opt, idx) => {
                    const isPicked = miniChoice === idx;
                    const isCorrect = idx === activeTopic.miniCheck.correctIndex;
                    let btnStyle =
                      'border-white/10 bg-slate-800/80 text-slate-200 hover:border-amber-400/60';
                    if (miniSubmitted && isPicked) {
                      btnStyle = isCorrect
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-rose-400 bg-rose-500/20 text-rose-100';
                    } else if (miniSubmitted && isCorrect) {
                      btnStyle = 'border-emerald-400/60 bg-emerald-500/10 text-emerald-200';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleCheckMini(idx)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs transition-colors min-h-[40px] ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {miniSubmitted && (
                  <p
                    className={`mt-2.5 text-xs font-medium ${
                      miniChoice === activeTopic.miniCheck.correctIndex
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }`}
                  >
                    {miniChoice === activeTopic.miniCheck.correctIndex
                      ? `Correct! ${activeTopic.miniCheck.feedback}`
                      : 'Try Again! Coba baca kembali rumus di atas lalu pilih jawaban yang paling tepat.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Compact Artifact Selector & Stage Navigation Dock */}
      <div className="pointer-events-auto mt-2 rounded-xl border border-white/15 bg-[#0b1120]/94 px-3 py-2.5 shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scroll pb-1 sm:pb-0">
          {LIBRARY_TOPICS.map((topic) => {
            const isActive = topic.id === selectedTopicId;
            const isDone = discoveredTopics.includes(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  onPlayClick();
                  onSelectTopic(topic.id);
                }}
                className={`h-10 px-3 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? 'border-amber-400 bg-amber-500 text-slate-950 font-semibold'
                    : isDone
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                      : 'border-white/10 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <span className="font-mono-code">{topic.index}.</span>
                <span>{topic.title}</span>
                {isDone && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrevStage}
            className="h-10 px-3.5 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali</span>
          </button>

          <button
            type="button"
            onClick={onNextStage}
            className="h-10 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Stage 3: Verb Hunter</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
