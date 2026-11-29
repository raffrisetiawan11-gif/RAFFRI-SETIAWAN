import React from 'react';
import { BookOpen, Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';
import { STAGES } from '../data/curriculum';
import { StageId } from '../types/game';

interface TopBarProps {
  currentStage: StageId;
  studentName: string;
  totalStars: number;
  isMuted: boolean;
  isHudCollapsed: boolean;
  onSelectStage: (stage: StageId) => void;
  onToggleMute: () => void;
  onToggleHud: () => void;
  onOpenGuide: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentStage,
  studentName,
  totalStars,
  isMuted,
  isHudCollapsed,
  onSelectStage,
  onToggleMute,
  onToggleHud,
  onOpenGuide,
}) => {
  return (
    <header className="relative z-20 flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-3 bg-[#090e1a]/92 border-b border-white/12">
      {/* Zone 1: Single-line Brand Title */}
      <button
        type="button"
        onClick={() => onSelectStage(StageId.Stage1Hub)}
        className="font-display text-base sm:text-lg font-bold tracking-tight text-white hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 rounded"
      >
        Time Traveler
      </button>

      {/* Zone 2: 5 concise single-line Stage links */}
      <nav
        aria-label="Navigasi Stage"
        className="hidden lg:flex items-center gap-6 text-sm font-medium"
      >
        {STAGES.map((stage) => {
          const isActive = stage.id === currentStage;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 rounded ${
                isActive
                  ? 'text-amber-300 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span>
                {stage.id}. {stage.shortName}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-amber-400 rounded-full"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Student Info & Functional Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {studentName && (
          <span className="hidden sm:inline-block text-xs text-slate-300 tabular-nums whitespace-nowrap shrink-0 max-w-[160px] truncate">
            {studentName} · {totalStars} Bintang
          </span>
        )}

        <button
          type="button"
          onClick={onOpenGuide}
          title="Tujuan & Petunjuk Penggunaan"
          aria-label="Tujuan dan Petunjuk Penggunaan"
          className="inline-flex items-center justify-center h-9 px-3 rounded-lg border border-white/15 bg-slate-800/80 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-4 h-4 sm:mr-1.5" />
          <span className="hidden sm:inline">Panduan</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          title={isMuted ? 'Aktifkan Suara' : 'Matikan Suara'}
          aria-label={isMuted ? 'Aktifkan Suara' : 'Matikan Suara'}
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/15 bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors shrink-0"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onToggleHud}
          className="inline-flex items-center justify-center h-9 px-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          {isHudCollapsed ? (
            <>
              <Eye className="w-4 h-4 mr-1.5" />
              <span>Tampilkan Panel</span>
            </>
          ) : (
            <>
              <EyeOff className="w-4 h-4 mr-1.5" />
              <span>Mode 3D</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
