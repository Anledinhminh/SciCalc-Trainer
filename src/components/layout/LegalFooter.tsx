import React, { useEffect } from 'react';
import { useTrainerStore } from '../../store/trainerStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import { ShieldCheck, X } from 'lucide-react';

const OSS_LIBS = ['decimal.js', 'fraction.js', 'jstat', 'katex', 'zustand', 'lucide-react'];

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
        className="border-t py-3 px-5 text-[11.5px]"
        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
      >
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p>{dict.legal.footerDisclaimer}</p>
          <button
            type="button"
            onClick={() => setLegalModalOpen(true)}
            className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-semibold hover:underline shrink-0 cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            {dict.legal.legalLink}
          </button>
        </div>
      </footer>

      {legalModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLegalModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
            className="max-w-xl w-full rounded-xl border p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
              <h2 id="legal-modal-title" className="font-display text-lg font-semibold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                {dict.legal.modalTitle}
              </h2>
              <button
                type="button"
                aria-label={dict.legal.close}
                onClick={() => setLegalModalOpen(false)}
                className="p-1 rounded-md hover:opacity-75 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>{dict.legal.sec1Title}</strong> {dict.legal.sec1Body}
              </p>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>{dict.legal.sec2Title}</strong> {dict.legal.sec2BodyPrefix}{' '}
                <span className="inline-flex flex-wrap gap-1 my-1 align-middle">
                  {OSS_LIBS.map((lib) => (
                    <code
                      key={lib}
                      className="px-1.5 py-0.5 rounded font-mono-tech text-[11px] border"
                      style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
                    >
                      {lib}
                    </code>
                  ))}
                </span>
                . {dict.legal.sec2BodySuffix}
              </p>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>{dict.legal.sec3Title}</strong> {dict.legal.sec3Body}
              </p>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>{dict.legal.sec4Title}</strong> {dict.legal.sec4Body}
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setLegalModalOpen(false)}
                className="px-4 py-1.5 rounded-md text-white text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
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
