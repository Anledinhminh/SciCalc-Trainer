import React from 'react';
import { MENU_MODE_ORDER, useCalculatorStore } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import { vi } from '../../../i18n/vi';
import { en } from '../../../i18n/en';
import type { CalculatorMode } from '../../../types/calculator';
import { LcdModeIcon } from '../LcdIcons';

interface ModeTile {
  key: string;
  mode: CalculatorMode;
  labelVi: string;
  labelEn: string;
}

const MODE_TILES: ModeTile[] = [
  { key: '1', mode: 'COMP', labelVi: 'Tính toán', labelEn: 'Calculate' },
  { key: '2', mode: 'CMPLX', labelVi: 'Số phức', labelEn: 'Complex' },
  { key: '3', mode: 'BASE_N', labelVi: 'Hệ cơ số', labelEn: 'Base-N' },
  { key: '4', mode: 'MATRIX', labelVi: 'Ma trận', labelEn: 'Matrix' },
  { key: '5', mode: 'VECTOR', labelVi: 'Véc-tơ', labelEn: 'Vector' },
  { key: '6', mode: 'STAT', labelVi: 'Thống kê', labelEn: 'Statistics' },
  { key: '7', mode: 'DIST', labelVi: 'Phân phối', labelEn: 'Distribution' },
  { key: '8', mode: 'TABLE', labelVi: 'Bảng giá trị', labelEn: 'Table' },
  { key: '9', mode: 'EQN', labelVi: 'Phương trình', labelEn: 'Equation/Func' },
  { key: 'A', mode: 'INEQ', labelVi: 'Bất PT', labelEn: 'Inequality' },
  { key: 'B', mode: 'SPREADSHEET', labelVi: 'Bảng tính', labelEn: 'Spreadsheet' },
  { key: 'C', mode: 'RATIO', labelVi: 'Tỉ lệ thức', labelEn: 'Ratio' },
  { key: 'D', mode: 'VERIFY', labelVi: 'Kiểm chứng', labelEn: 'Verify' },
];

export const MenuOverlay: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;
  const activeMenuTile = MODE_TILES[s.menuCursor] ?? MODE_TILES[0];

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative z-10">
      <div className="lcd-inv px-1.5 py-0.5 mb-1 flex items-center justify-between text-[9.5px] font-mono-tech font-bold shrink-0">
        <span>
          {activeMenuTile.key}: {locale === 'vi' ? activeMenuTile.labelVi : activeMenuTile.labelEn}
        </span>
        <button type="button" aria-label={dict.legal.close} onClick={() => s.setMenuOpen(false)} className="cursor-pointer opacity-80">
          [AC]
        </button>
      </div>

      <div className="grid grid-cols-4 gap-0.5 overflow-y-auto pr-0.5 flex-1">
        {MODE_TILES.map((item) => {
          const idx = MENU_MODE_ORDER.indexOf(item.mode);
          const selected = s.menuCursor === idx;
          return (
            <button
              key={item.mode}
              type="button"
              onClick={() => s.setMode(item.mode)}
              className={`flex flex-col items-center justify-center py-0.5 px-0.5 border cursor-pointer transition ${
                selected
                  ? 'lcd-inv border-[#131d16]'
                  : 'border-[#131d16]/35 hover:bg-[#131d16]/10'
              }`}
            >
              <div className="flex items-center gap-0.5">
                <span className="font-mono-tech text-[8px] font-bold">{item.key}</span>
                <LcdModeIcon mode={item.mode} className="w-3.5 h-3.5" />
              </div>
              <span className="font-mono-tech text-[7px] truncate w-full text-center leading-none mt-0.5 font-semibold">
                {locale === 'vi' ? item.labelVi : item.labelEn}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
