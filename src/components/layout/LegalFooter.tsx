import React, { useEffect } from 'react';
import { useTrainerStore } from '../../store/trainerStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import { ShieldCheck, X } from 'lucide-react';

const OSS_LIBS = ['mathjs', 'decimal.js', 'fraction.js', 'jstat', 'katex', 'zustand', 'lucide-react'];

export const LegalFooter: React.FC = () => {
  const { locale, legalModalOpen, setLegalModalOpen } = useTrainerStore();
  const dict = locale === 'vi' ? vi : en;

  useEffect(() => {
    if (!legalModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegalModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [legalModalOpen, setLegalModalOpen]);

  return (
    <>
      <footer
        className="mt-4 border-t py-3 px-4 text-xs"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p className="opacity-85">{dict.legal.footerDisclaimer}</p>
          <button
            type="button"
            onClick={() => setLegalModalOpen(true)}
            className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-semibold text-orange-400 hover:underline shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            {dict.legal.legalLink}
          </button>
        </div>
      </footer>

      {legalModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setLegalModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
            className="max-w-xl w-full rounded-2xl border p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
            style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-strong)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="legal-modal-title" className="text-base font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-orange-500" aria-hidden="true" />
                {dict.legal.modalTitle}
              </h2>
              <button
                type="button"
                aria-label={dict.legal.close}
                onClick={() => setLegalModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm leading-relaxed opacity-90">
              <p>
                <strong>{dict.legal.sec1Title}</strong> {dict.legal.sec1Body}
              </p>
              <p>
                <strong>{dict.legal.sec2Title}</strong> {dict.legal.sec2BodyPrefix}{' '}
                <span className="inline-flex flex-wrap gap-1 my-1 align-middle">
                  {OSS_LIBS.map((lib) => (
                    <code
                      key={lib}
                      className="px-1.5 py-0.5 rounded font-mono-tech text-[11px] border"
                      style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-panel-elevated)' }}
                    >
                      {lib}
                    </code>
                  ))}
                </span>
                . {dict.legal.sec2BodySuffix}
              </p>
              <p>
                <strong>{dict.legal.sec3Title}</strong> {dict.legal.sec3Body}
              </p>
              <p>
                <strong>{dict.legal.sec4Title}</strong> {dict.legal.sec4Body}
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setLegalModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
              >
                {dict.legal.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
