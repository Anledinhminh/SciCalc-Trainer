import React from 'react';
import type { CalculatorMode } from '../../types/calculator';

/**
 * Clean-room custom monochrome 1-bit pixel-style vector icons
 * for the high-resolution dot-matrix LCD MENU grid.
 */
export const LcdModeIcon: React.FC<{ mode: CalculatorMode; className?: string }> = ({
  mode,
  className = 'w-5 h-5',
}) => {
  switch (mode) {
    case 'COMP':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className}>
          <path d="M5 7h6M8 4v6M14 7h5M5 17l5-5m0 5l-5-5M14 15h5M14 18h5" strokeLinecap="square" />
        </svg>
      );
    case 'CMPLX':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M4 18h16M7 4v16" strokeLinecap="square" />
          <circle cx="16" cy="9" r="2" fill="currentColor" />
          <path d="M7 18l9-9" strokeDasharray="2 2" />
        </svg>
      );
    case 'BASE_N':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <text x="3" y="11" fontSize="9" fontFamily="monospace" fontWeight="bold">01</text>
          <text x="5" y="20" fontSize="9" fontFamily="monospace" fontWeight="bold">AF</text>
        </svg>
      );
    case 'MATRIX':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M6 4H4v16h2M18 4h2v16h-2" />
          <circle cx="9" cy="9" r="1.2" fill="currentColor" />
          <circle cx="15" cy="9" r="1.2" fill="currentColor" />
          <circle cx="9" cy="15" r="1.2" fill="currentColor" />
          <circle cx="15" cy="15" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'VECTOR':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M5 19L18 6M12 6h6v6" strokeLinecap="square" />
          <circle cx="5" cy="19" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'STAT':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M4 20h16" strokeLinecap="square" />
          <rect x="6" y="12" width="3" height="8" fill="currentColor" />
          <rect x="11" y="6" width="3" height="14" fill="currentColor" />
          <rect x="16" y="9" width="3" height="11" fill="currentColor" />
        </svg>
      );
    case 'DIST':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M3 19h18M4 18c4 0 5-13 8-13s4 13 8 13" strokeLinecap="round" />
        </svg>
      );
    case 'TABLE':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="3" y="4" width="18" height="16" rx="1" />
          <path d="M3 9h18M3 14h18M11 4v16" />
        </svg>
      );
    case 'EQN':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <text x="2" y="12" fontSize="8.5" fontFamily="monospace" fontWeight="bold">ax²+</text>
          <text x="4" y="20" fontSize="8.5" fontFamily="monospace" fontWeight="bold">bx=0</text>
        </svg>
      );
    case 'INEQ':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M3 12h18" />
          <circle cx="8" cy="12" r="2.2" fill="currentColor" />
          <circle cx="16" cy="12" r="2.2" fill="currentColor" />
          <path d="M8 7h8M8 7l2-2M16 7l-2-2" />
        </svg>
      );
    case 'SPREADSHEET':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="3" y="4" width="18" height="16" />
          <path d="M3 9h18M3 14h18M9 4v16M15 4v16" />
          <rect x="9" y="9" width="6" height="5" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 'RATIO':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <text x="2" y="15" fontSize="9.5" fontFamily="monospace" fontWeight="bold">A:B</text>
        </svg>
      );
    case 'VERIFY':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className}>
          <path d="M4 13l5 5L20 6" strokeLinecap="square" />
        </svg>
      );
  }
};
