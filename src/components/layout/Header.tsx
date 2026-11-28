import React from 'react';
import { useTrainerStore } from '../../store/trainerStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import { BookOpen, Calculator as CalcIcon, Moon, Sun, Languages } from 'lucide-react';

export const Header: React.FC = () => {
  const { locale, setLocale, theme, toggleTheme, sandboxMode, setSandboxMode } = useTrainerStore();
  const dict = locale === 'vi' ? vi : en;

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: theme === 'dark' ? 'rgba(13,14,16,0.92)' : 'rgba(238,236,230,0.94)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        {/* Neutral Clean-Room Geometric Brand Logo */}
        <div className="flex items-center gap-2.5 min-w-0">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            className="shrink-0"
            aria-hidden="true"
          >
            <rect width="28" height="28" rx="6" fill="#F97316" />
            <rect x="5" y="5" width="18" height="6" rx="1.5" fill="#111214" />
            <circle cx="8" cy="16" r="2" fill="#111214" />
            <circle cx="14" cy="16" r="2" fill="#111214" />
            <circle cx="20" cy="16" r="2" fill="#111214" />
            <circle cx="8" cy="22" r="2" fill="#111214" />
            <circle cx="14" cy="22" r="2" fill="#111214" />
            <rect x="18" y="20" width="4" height="4" rx="1" fill="#FFFFFF" />
          </svg>
          <div className="min-w-0">
            <div className="font-mono-tech font-bold text-sm tracking-tight flex items-center gap-1.5">
              <span>{dict.appName}</span>
              <span
                className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] border opacity-75"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                {dict.openSourceBadge}
              </span>
            </div>
            <p className="text-[11px] opacity-65 truncate hidden md:block">{dict.tagline}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Guided vs Sandbox Switch */}
          <div
            className="inline-flex rounded-lg border p-0.5 text-xs"
            style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => setSandboxMode(false)}
              aria-label={dict.guidedMode}
              aria-pressed={!sandboxMode}
              title={dict.guidedMode}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                !sandboxMode ? 'bg-orange-500 text-white' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.guidedMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setSandboxMode(true)}
              aria-label={dict.sandboxMode}
              aria-pressed={sandboxMode}
              title={dict.sandboxMode}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                sandboxMode ? 'bg-orange-500 text-white' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <CalcIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.sandboxMode}</span>
            </button>
          </div>

          {/* VI / EN Toggle */}
          <button
            type="button"
            onClick={() => setLocale(locale === 'vi' ? 'en' : 'vi')}
            aria-label={dict.switchLanguage}
            title={dict.switchLanguage}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono-tech font-bold cursor-pointer hover:border-orange-500/60"
            style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
          >
            <Languages className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
            {locale.toUpperCase()}
          </button>

          {/* Dark Industrial / Light Braun Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? dict.switchToLight : dict.switchToDark}
            title={theme === 'dark' ? dict.switchToLight : dict.switchToDark}
            className="p-1.5 rounded-lg border cursor-pointer hover:border-orange-500/60"
            style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-zinc-700" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
