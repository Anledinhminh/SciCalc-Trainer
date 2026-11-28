import React from 'react';
import { useTrainerStore } from '../../store/trainerStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import { BookOpen, Calculator as CalcIcon, Flame, Moon, Sun } from 'lucide-react';

export const Header: React.FC = () => {
  const { locale, setLocale, theme, toggleTheme, activeView, setActiveView } = useTrainerStore();
  const dict = locale === 'vi' ? vi : en;

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: theme === 'dark' ? 'rgba(13, 15, 18, 0.92)' : 'rgba(245, 242, 234, 0.92)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="max-w-[1360px] mx-auto px-5 h-13 flex items-center justify-between gap-4">
        {/* Swiss Editorial Wordmark */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-baseline gap-0.5 select-none">
            <span className="font-display text-[20px] font-semibold tracking-tight leading-none">
              SciCalc
            </span>
            <span
              className="font-display italic text-[20px] font-medium leading-none"
              style={{ color: 'var(--accent)' }}
            >
              —Trainer
            </span>
          </div>
          <span
            className="hidden md:inline-block h-4 w-px"
            style={{ backgroundColor: 'var(--border-strong)' }}
            aria-hidden="true"
          />
          <span
            className="hidden md:inline-block font-mono-tech text-[10.5px] tracking-[0.12em] uppercase truncate"
            style={{ color: 'var(--text-muted)' }}
          >
            SC-X1 · {locale === 'vi' ? '13 CHẾ ĐỘ · THPT & ĐẠI HỌC' : '13 MODES · HS & UNIVERSITY'}
          </span>
        </div>

        {/* Clean Minimal Instrument Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Guided vs Trick Vault vs Sandbox Segmented Control */}
          <div
            className="inline-flex border p-0.5 rounded-md text-[11.5px]"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
          >
            <button
              type="button"
              onClick={() => setActiveView('guided')}
              aria-label={dict.guidedMode}
              aria-pressed={activeView === 'guided'}
              title={dict.guidedMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] font-medium transition cursor-pointer"
              style={
                activeView === 'guided'
                  ? { backgroundColor: 'var(--text-primary)', color: 'var(--bg-app)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.guidedMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('tricks')}
              aria-label={dict.trickVaultMode}
              aria-pressed={activeView === 'tricks'}
              title={dict.trickVaultMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] font-medium transition cursor-pointer"
              style={
                activeView === 'tricks'
                  ? { backgroundColor: 'var(--text-primary)', color: 'var(--bg-app)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.trickVaultMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('sandbox')}
              aria-label={dict.sandboxMode}
              aria-pressed={activeView === 'sandbox'}
              title={dict.sandboxMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] font-medium transition cursor-pointer"
              style={
                activeView === 'sandbox'
                  ? { backgroundColor: 'var(--text-primary)', color: 'var(--bg-app)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <CalcIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.sandboxMode}</span>
            </button>
          </div>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={() => setLocale(locale === 'vi' ? 'en' : 'vi')}
            aria-label={dict.switchLanguage}
            title={dict.switchLanguage}
            className="px-2.5 py-1.5 rounded-md border font-mono-tech text-[11px] font-semibold tracking-wider cursor-pointer transition hover:opacity-80"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            <span style={{ color: locale === 'vi' ? 'var(--accent)' : 'var(--text-muted)' }}>VI</span>
            <span className="mx-1 opacity-35">/</span>
            <span style={{ color: locale === 'en' ? 'var(--accent)' : 'var(--text-muted)' }}>EN</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? dict.switchToLight : dict.switchToDark}
            title={theme === 'dark' ? dict.switchToLight : dict.switchToDark}
            className="p-1.5 rounded-md border cursor-pointer transition hover:opacity-80"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
