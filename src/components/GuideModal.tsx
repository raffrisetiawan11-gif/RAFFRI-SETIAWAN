import React from 'react';
import { X, Compass, MousePointerClick, Award } from 'lucide-react';
import { LEARNING_OBJECTIVES, STAGES } from '../data/curriculum';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-xl border border-white/15 bg-[#0f172a] text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2 id="guide-modal-title" className="font-display text-xl font-bold text-white">
              Panduan & Tujuan Pembelajaran
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Bahasa Inggris Kelas VIII SMP · Kurikulum Merdeka Fase D · Simple Past Tense
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/10 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scroll space-y-6 text-sm leading-relaxed">
          <section>
            <h3 className="font-display text-base font-semibold text-amber-300 flex items-center gap-2">
              <Compass className="w-4 h-4" />
              Tujuan Pembelajaran
            </h3>
            <ol className="mt-2.5 space-y-2 text-slate-300 list-decimal list-inside">
              {LEARNING_OBJECTIVES.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ol>
          </section>

          <section className="pt-4 border-t border-white/10">
            <h3 className="font-display text-base font-semibold text-sky-300 flex items-center gap-2">
              <MousePointerClick className="w-4 h-4" />
              Cara Menggunakan Media 3D
            </h3>
            <ul className="mt-2.5 space-y-2 text-slate-300 list-disc list-inside">
              <li>
                <strong className="text-white">Navigasi Dunia 3D:</strong> Seret layar untuk memutar sudut kamera, scroll atau cubit layar untuk memperbesar/memperkecil tampilan 3D.
              </li>
              <li>
                <strong className="text-white">Klik Objek 3D:</strong> Di Stage 1 kamu dapat mengklik Portal Waktu, dan di Stage 2 kamu dapat mengklik langsung 8 artefak di atas meja untuk membuka materinya.
              </li>
              <li>
                <strong className="text-white">Mode 3D Penuh:</strong> Gunakan tombol <span className="text-amber-300 font-medium">Mode 3D</span> di kanan atas kapan saja untuk menyembunyikan panel teks dan melihat dunia 3D secara penuh.
              </li>
              <li>
                <strong className="text-white">Drag & Drop atau Tap:</strong> Pada Stage 3 & Stage 4, kamu dapat menyeret kartu kata/kristal maupun mengetuk pilihan secara langsung (nyaman di laptop dan smartphone).
              </li>
            </ul>
          </section>

          <section className="pt-4 border-t border-white/10">
            <h3 className="font-display text-base font-semibold text-emerald-300 flex items-center gap-2">
              <Award className="w-4 h-4" />
              Peta 5 Stage Petualangan
            </h3>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STAGES.map((st) => (
                <div
                  key={st.id}
                  className="p-3 rounded-lg border border-white/10 bg-slate-900/80"
                >
                  <div className="text-xs text-slate-400">
                    Stage {st.id} · {st.subtitle}
                  </div>
                  <div className="font-display font-semibold text-white mt-0.5">
                    {st.title}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{st.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="px-6 py-3.5 border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold transition-colors"
          >
            Mengerti, Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
};
