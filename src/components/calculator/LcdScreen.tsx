import React from 'react';
import { useCalculatorStore } from '../../store/calculatorStore';
import { useTrainerStore } from '../../store/trainerStore';
import { StatusBar } from './screens/StatusBar';
import { SetupOverlay } from './screens/SetupOverlay';
import { MenuOverlay } from './screens/MenuOverlay';
import { OptnOverlay } from './screens/OptnOverlay';
import { CompScreen } from './screens/CompScreen';
import { TableScreen } from './screens/TableScreen';
import { EqnIneqScreen } from './screens/EqnIneqScreen';
import { MatrixVectorScreen } from './screens/MatrixVectorScreen';
import { StatDistScreen } from './screens/StatDistScreen';
import { SpreadsheetScreen } from './screens/SpreadsheetScreen';
import { RatioVerifyScreen } from './screens/RatioVerifyScreen';

export const LcdScreen: React.FC = () => {
  const mode = useCalculatorStore((s) => s.mode);
  const isPoweredOff = useCalculatorStore((s) => s.isPoweredOff);
  const setupOpen = useCalculatorStore((s) => s.setupOpen);
  const clrOpen = useCalculatorStore((s) => s.clrOpen);
  const rclOpen = useCalculatorStore((s) => s.rclOpen);
  const menuOpen = useCalculatorStore((s) => s.menuOpen);
  const optnOpen = useCalculatorStore((s) => s.optnOpen);
  const locale = useTrainerStore((t) => t.locale);

  if (isPoweredOff) {
    return (
      <div className="hw-lcd-glass p-2 flex flex-col items-center justify-center overflow-hidden h-[156px] select-none">
        <div className="font-mono-tech text-[11px] font-bold tracking-[0.22em] opacity-35">
          SC-X1 · OFF
        </div>
        <div className="font-mono-tech text-[8.5px] opacity-30 mt-1">
          {locale === 'vi' ? 'Bấm [ON] để bật máy' : 'Press [ON] to wake'}
        </div>
      </div>
    );
  }

  const setupOrClrOrRcl = setupOpen || clrOpen || rclOpen;
  const anyOverlayOpen = setupOrClrOrRcl || menuOpen || optnOpen;

  return (
    <div className="hw-lcd-glass p-2 flex flex-col justify-between overflow-hidden h-[156px]">
      <StatusBar />

      {setupOrClrOrRcl && <SetupOverlay />}
      {!setupOrClrOrRcl && menuOpen && <MenuOverlay />}
      {!setupOrClrOrRcl && !menuOpen && optnOpen && <OptnOverlay />}

      {!anyOverlayOpen && (
        <div className="flex-1 flex flex-col justify-between min-h-0 overflow-hidden relative z-10">
          {(mode === 'COMP' || mode === 'CMPLX' || mode === 'BASE_N') && <CompScreen />}
          {mode === 'TABLE' && <TableScreen />}
          {(mode === 'EQN' || mode === 'INEQ') && <EqnIneqScreen />}
          {(mode === 'MATRIX' || mode === 'VECTOR') && <MatrixVectorScreen />}
          {(mode === 'STAT' || mode === 'DIST') && <StatDistScreen />}
          {mode === 'SPREADSHEET' && <SpreadsheetScreen />}
          {(mode === 'RATIO' || mode === 'VERIFY') && <RatioVerifyScreen />}
        </div>
      )}
    </div>
  );
};
