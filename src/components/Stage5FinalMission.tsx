import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Home,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { FINAL_EVALUATION_QUESTIONS } from '../data/curriculum';
import { FinalQuizQuestion } from '../types/game';

interface Stage5FinalMissionProps {
  studentName: string;
  onFinishEvaluation: (percentage: number) => void;
  onBackHome: () => void;
  onPlayClick: () => void;
  onPlaySuccess: () => void;
  onPlayError: () => void;
  onPlayFanfare: () => void;
}

function shuffleQuestions(list: FinalQuizQuestion[]): FinalQuizQuestion[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getAchievementInfo(percentage: number): {
  title: string;
  badgeName: string;
  motivation: string;
  accentClass: string;
} {
  if (percentage >= 90) {
    return {
      title: 'Grand Master of Time',
      badgeName: 'Lencana Emas Master of the Past',
      motivation:
        'Luar biasa! Kamu menguasai seluruh pola, kata kerja reguler/irreguler, to be was/were, dan ekspresi waktu Simple Past Tense dengan sangat akurat.',
      accentClass: 'text-amber-300',
    };
  }
  if (percentage >= 75) {
    return {
      title: 'Chrono Explorer',
      badgeName: 'Lencana Perak Chrono Explorer',
      motivation:
        'Bagus sekali! Pemahamanmu tentang Simple Past Tense sudah kuat. Perhatikan kembali beberapa kata kerja tidak beraturan agar nilaimu semakin sempurna.',
      accentClass: 'text-sky-300',
    };
  }
  if (percentage >= 60) {
    return {
      title: 'Time Apprentice',
      badgeName: 'Lencana Perunggu Time Apprentice',
      motivation:
        'Usaha yang baik! Kamu sudah memahami dasar Simple Past Tense. Coba jelajahi kembali Lost Time Library untuk memperkuat pola negatif dan kalimat tanya.',
      accentClass: 'text-emerald-300',
    };
  }
  return {
    title: 'Time Cadet',
    badgeName: 'Sertifikat Partisipasi Time Cadet',
    motivation:
      'Tetap semangat! Belajar bahasa Inggris butuh latihan bertahap. Kunjungi kembali Stage 2, 3, dan 4 lalu coba evaluasi ini lagi!',
    accentClass: 'text-rose-300',
  };
}

function downloadCertificatePng(
  studentName: string,
  percentage: number,
  correctCount: number,
  totalQuestions: number,
  categoryTitle: string
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1200, 800);
  grad.addColorStop(0, '#090e1a');
  grad.addColorStop(1, '#111c33');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 800);

  // Ornamental gold border
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, 1128, 728);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, 1096, 696);

  // Header
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MEDIA PEMBELAJARAN INTERAKTIF 3D · BAHASA INGGRIS SMP FASE D', 600, 120);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 600, 195);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '600 26px sans-serif';
  ctx.fillText('TIME TRAVELER – EXPLORE THE PAST WITH ENGLISH', 600, 245);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '24px sans-serif';
  ctx.fillText('Diberikan kepada penjelajah waktu:', 600, 325);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(studentName || 'Time Traveler', 600, 395);

  // Underline
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(320, 418);
  ctx.lineTo(880, 418);
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '24px sans-serif';
  ctx.fillText(
    `Telah menyelesaikan Misi Evaluasi Simple Past Tense dengan predikat:`,
    600,
    475
  );

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(categoryTitle, 600, 535);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 32px monospace';
  ctx.fillText(
    `NILAI AKHIR: ${percentage}% (${correctCount}/${totalQuestions} Benar)`,
    600,
    600
  );

  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px sans-serif';
  ctx.fillText(`Tanggal Penyelesaian: ${dateStr}`, 600, 685);

  const link = document.createElement('a');
  link.download = `Sertifikat_Time_Traveler_${(studentName || 'Siswa').replace(/\s+/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export const Stage5FinalMission: React.FC<Stage5FinalMissionProps> = ({
  studentName,
  onFinishEvaluation,
  onBackHome,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
  onPlayFanfare,
}) => {
  const [attemptSeed, setAttemptSeed] = useState(0);
  const questions = useMemo(
    () => shuffleQuestions(FINAL_EVALUATION_QUESTIONS),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attemptSeed]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const q = questions[currentIndex];
  const total = questions.length;
  const pickedOption = answers[q.id];
  const hasAnsweredCurrent = pickedOption !== undefined;

  const correctCount = questions.reduce(
    (acc, item) => (answers[item.id] === item.correctIndex ? acc + 1 : acc),
    0
  );
  const wrongCount = total - correctCount;
  const percentage = Math.round((correctCount / total) * 100);
  const achievement = getAchievementInfo(percentage);

  const handleSelectOption = (optIdx: number) => {
    if (hasAnsweredCurrent || isSubmitted) return;
    setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
    if (optIdx === q.correctIndex) {
      onPlaySuccess();
    } else {
      onPlayError();
    }
  };

  const handleCompleteMission = () => {
    setIsSubmitted(true);
    onPlayFanfare();
    onFinishEvaluation(percentage);
  };

  const handleRetry = () => {
    onPlayClick();
    setAttemptSeed((s) => s + 1);
    setCurrentIndex(0);
    setAnswers({});
    setIsSubmitted(false);
    setShowReview(false);
  };

  const optionLetters = ['A', 'B', 'C', 'D'] as const;

  if (isSubmitted) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 top-[61px] z-10 flex items-center justify-center p-3 sm:p-6">
        <div className="pointer-events-auto w-full max-w-2xl max-h-[84vh] flex flex-col rounded-xl border border-amber-400/35 bg-[#0b1120]/96 shadow-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-white/10 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 mb-2">
              <Award className="w-6 h-6" />
            </div>
            <div className="text-xs text-slate-400">
              Stage 5 · Hasil Evaluasi Akhir · {studentName || 'Time Traveler'}
            </div>
            <h2 className={`font-display text-2xl sm:text-3xl font-bold mt-1 ${achievement.accentClass}`}>
              {achievement.title}
            </h2>
            <p className="text-xs text-sky-300 mt-1 font-medium">{achievement.badgeName}</p>
          </div>

          <div className="p-5 sm:p-6 overflow-y-auto custom-scroll space-y-5">
            {/* Score Summary Strip */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-white/10">
                <div className="text-xs text-slate-400">Nilai Akhir</div>
                <div className="font-mono-code text-2xl sm:text-3xl font-bold text-amber-300 tabular-nums mt-0.5">
                  {percentage}%
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-400/25">
                <div className="text-xs text-slate-400">Jawaban Benar</div>
                <div className="font-mono-code text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums mt-0.5">
                  {correctCount}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-rose-400/25">
                <div className="text-xs text-slate-400">Jawaban Salah</div>
                <div className="font-mono-code text-2xl sm:text-3xl font-bold text-rose-400 tabular-nums mt-0.5">
                  {wrongCount}
                </div>
              </div>
            </div>

            {/* Motivational Message */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed">
              {achievement.motivation}
            </div>

            {/* Digital Certificate Preview Card */}
            <div className="p-5 rounded-xl border-2 border-amber-400/50 bg-[#0f172a] text-center space-y-2">
              <div className="text-xs text-sky-300 font-medium">
                SERTIFIKAT PENYELESAIAN MISI
              </div>
              <div className="font-display text-xl font-bold text-white">
                {studentName || 'Time Traveler'}
              </div>
              <div className="text-xs text-slate-300">
                Telah menyelesaikan petualangan <strong className="text-amber-300">Time Traveler – Explore the Past with English</strong> dengan nilai <strong className="font-mono-code text-white">{percentage} / 100</strong> ({achievement.title}).
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    downloadCertificatePng(
                      studentName,
                      percentage,
                      correctCount,
                      total,
                      achievement.title
                    );
                  }}
                  className="h-10 px-4 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Sertifikat (PNG)</span>
                </button>
              </div>
            </div>

            {/* Question Review Accordion */}
            <div>
              <button
                type="button"
                onClick={() => setShowReview((v) => !v)}
                className="w-full h-10 px-4 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center justify-between"
              >
                <span>Lihat Pembahasan Lengkap ({total} Soal)</span>
                {showReview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showReview && (
                <div className="mt-3 space-y-2.5">
                  {questions.map((item, idx) => {
                    const userPick = answers[item.id];
                    const isRight = userPick === item.correctIndex;
                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-lg border border-white/10 bg-slate-900/90 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-300">
                            Soal {idx + 1} · {item.category}
                          </span>
                          <span className={isRight ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                            {isRight ? 'Benar' : 'Salah'}
                          </span>
                        </div>
                        <p className="text-white font-medium">{item.question}</p>
                        <p className="text-emerald-300">
                          Kunci: {optionLetters[item.correctIndex]}. {item.options[item.correctIndex]}
                        </p>
                        {!isRight && userPick !== undefined && (
                          <p className="text-rose-300">
                            Jawabanmu: {optionLetters[userPick]}. {item.options[userPick]}
                          </p>
                        )}
                        <p className="text-slate-400">{item.explanationId}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-3.5 border-t border-white/10 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleRetry}
              className="h-10 px-4 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulangi Evaluasi</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="h-10 px-5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>Kembali ke Menu Utama</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 top-[61px] z-10 flex flex-col justify-end lg:justify-center lg:items-end p-3 sm:p-6">
      <div className="pointer-events-auto w-full lg:max-w-[600px] max-h-[72vh] lg:max-h-[86vh] flex flex-col rounded-xl border border-white/15 bg-[#0b1120]/95 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 pt-4 pb-3.5 border-b border-white/10">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
            <span className="text-amber-300 font-medium">
              Stage 5 · The Final Time Mission · Soal {currentIndex + 1} / {total}
            </span>
            <span>
              Terjawab: {answeredCount} / {total}
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-white mt-1">
            Master of the Past — {q.category}
          </h2>

          {/* Question Navigator */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            {questions.map((item, idx) => {
              const userAns = answers[item.id];
              const isCurrent = idx === currentIndex;
              let cls = 'bg-slate-800 text-slate-300 hover:bg-slate-700';
              if (isCurrent) {
                cls = 'bg-amber-500 text-slate-950 font-bold';
              } else if (userAns !== undefined) {
                cls =
                  userAns === item.correctIndex
                    ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                    : 'bg-rose-500/25 text-rose-200 border border-rose-400/40';
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    setCurrentIndex(idx);
                  }}
                  className={`h-7 min-w-[28px] px-1.5 rounded text-xs font-mono-code shrink-0 transition-colors ${cls}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Body */}
        <div className="p-5 overflow-y-auto custom-scroll space-y-4">
          {q.contextPassage && (
            <div className="p-3.5 rounded-lg bg-slate-900 border border-sky-400/25 text-xs sm:text-sm text-slate-200 leading-relaxed">
              <div className="text-xs font-semibold text-sky-300 mb-1">
                Baca Teks Berikut:
              </div>
              {q.contextPassage}
            </div>
          )}

          <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
            {q.question}
          </p>

          <div className="space-y-2">
            {q.options.map((opt, idx) => {
              const isPicked = pickedOption === idx;
              const isCorrect = idx === q.correctIndex;
              let btnStyle =
                'border-white/15 bg-slate-800/90 text-slate-100 hover:border-amber-400';
              if (hasAnsweredCurrent) {
                if (isCorrect) {
                  btnStyle = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                } else if (isPicked) {
                  btnStyle = 'border-rose-400 bg-rose-500/20 text-rose-100';
                } else {
                  btnStyle = 'border-white/10 bg-slate-900/60 text-slate-400';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={hasAnsweredCurrent}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-xs sm:text-sm transition-colors flex items-center gap-3 min-h-[44px] ${btnStyle}`}
                >
                  <span className="font-mono-code font-bold text-amber-300 shrink-0">
                    {optionLetters[idx]}.
                  </span>
                  <span className="flex-1">{opt}</span>
                </button>
              );
            })}
          </div>

          {hasAnsweredCurrent && (
            <div
              className={`p-3.5 rounded-lg border text-xs sm:text-sm ${
                pickedOption === q.correctIndex
                  ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-100'
                  : 'border-rose-400/50 bg-rose-950/50 text-rose-100'
              }`}
            >
              <div className="font-display font-bold flex items-center gap-1.5">
                {pickedOption === q.correctIndex ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Correct! Jawabanmu tepat.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span>
                      Kurang tepat — Kunci: {optionLetters[q.correctIndex]}.{' '}
                      {q.options[q.correctIndex]}
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                {q.explanationId}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-white/10 bg-slate-950/60 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="h-10 px-3 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </button>

          <div className="flex items-center gap-2">
            {currentIndex < total - 1 ? (
              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  setCurrentIndex((i) => i + 1);
                }}
                className="h-10 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Soal Berikutnya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : null}

            {(answeredCount === total || currentIndex === total - 1) && (
              <button
                type="button"
                disabled={answeredCount < total}
                onClick={handleCompleteMission}
                className="h-10 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Selesaikan Misi ({answeredCount}/{total})</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
