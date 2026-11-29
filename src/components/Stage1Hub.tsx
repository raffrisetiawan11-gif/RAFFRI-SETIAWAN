import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, MapPin, Play } from 'lucide-react';
import { LEARNING_OBJECTIVES, STAGES } from '../data/curriculum';
import { PlayerProgress, StageId } from '../types/game';

interface Stage1HubProps {
  progress: PlayerProgress;
  onSetName: (name: string) => void;
  onStartJourney: (targetStage?: StageId) => void;
  onOpenGuide: () => void;
}

export const Stage1Hub: React.FC<Stage1HubProps> = ({
  progress,
  onSetName,
  onStartJourney,
  onOpenGuide,
}) => {
  const [nameInput, setNameInput] = useState(progress.studentName);
  const [nameError, setNameError] = useState('');
  const [activeTab, setActiveTab] = useState<'mission' | 'map' | 'objectives'>('mission');

  const handleLaunch = (targetStage: StageId = StageId.Stage2Library) => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Masukkan nama lengkap atau nama panggilanmu terlebih dahulu.');
      return;
    }
    setNameError('');
    onSetName(trimmed);
    onStartJourney(targetStage);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 top-[61px] z-10 flex flex-col justify-end lg:justify-center lg:items-start p-3 sm:p-6">
      <div className="pointer-events-auto w-full lg:max-w-[540px] max-h-[68vh] lg:max-h-[84vh] flex flex-col rounded-xl border border-white/15 bg-[#0b1120]/94 shadow-2xl overflow-hidden">
        {/* Header block */}
        <div className="px-5 pt-5 pb-4 border-b border-white/10">
          <p className="text-xs text-amber-300 font-medium">
            Stage 1 · The Time Machine · Bahasa Inggris SMP Kelas VIII
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1 leading-tight text-balance">
            Time Traveler: Explore the Past with English
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
            Selamat datang di Laboratorium Mesin Waktu! Arsip sejarah bahasa Inggris telah terpecah ke berbagai era. Tugasmu sebagai Time Traveler adalah menjelajahi 5 stage waktu dan menguasai <strong className="text-white">Simple Past Tense</strong>.
          </p>

          {/* Interactive Tab Switcher */}
          <div className="mt-4 flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('mission')}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'mission'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Mulai Misi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'map'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Peta 5 Stage
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('objectives')}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'objectives'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Tujuan Belajar
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="p-5 overflow-y-auto custom-scroll space-y-4">
          {activeTab === 'mission' && (
            <>
              <div>
                <label
                  htmlFor="traveler-name"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Nama Time Traveler (untuk Sertifikat Akhir)
                </label>
                <input
                  id="traveler-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleLaunch(StageId.Stage2Library);
                  }}
                  placeholder="Contoh: Alya Putri / Kelas 8A"
                  maxLength={48}
                  className="w-full h-11 px-3.5 rounded-lg border border-white/15 bg-slate-900 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
                {nameError && (
                  <p className="mt-1.5 text-xs text-rose-400 font-medium">{nameError}</p>
                )}
              </div>

              <div className="p-3.5 rounded-lg bg-slate-900/90 border border-white/10 text-xs text-slate-300 space-y-1.5">
                <div className="font-semibold text-sky-300">Petunjuk Singkat Petualangan</div>
                <p>
                  Putar pemandangan 3D dengan menggeser layar, atau klik langsung Portal Waktu bercahaya emas di sebelah kanan mesin waktu untuk berpindah era.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleLaunch(StageId.Stage2Library)}
                  className="flex-1 h-11 px-5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>START JOURNEY</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="h-11 px-4 rounded-lg border border-white/15 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Petunjuk Lengkap</span>
                </button>
              </div>
            </>
          )}

          {activeTab === 'map' && (
            <div className="space-y-2.5">
              {STAGES.map((st) => {
                const isStageDone =
                  (st.id === StageId.Stage2Library && progress.discoveredTopics.length === 8) ||
                  (st.id === StageId.Stage3VerbHunter && progress.verbHunterSolved.length >= 10) ||
                  (st.id === StageId.Stage4TimePuzzle && progress.timePuzzleSolved.length >= 10) ||
                  (st.id === StageId.Stage5FinalMission && progress.finalBestScore !== null);

                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleLaunch(st.id)}
                    className="w-full text-left p-3 rounded-lg border border-white/10 bg-slate-900/85 hover:border-amber-400/60 hover:bg-slate-800/90 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-slate-400">
                        Stage {st.id} · {st.eraLabel}
                      </div>
                      <div className="font-display font-semibold text-sm text-white truncate">
                        {st.title} — {st.subtitle}
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      {isStageDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      <ArrowRight className="w-4 h-4 text-amber-300" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'objectives' && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                Capaian Belajar Fase D (Kelas VIII SMP)
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                {LEARNING_OBJECTIVES.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-code text-xs text-amber-300 mt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
