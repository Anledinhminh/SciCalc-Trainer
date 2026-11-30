import React, { Suspense, lazy } from 'react';
import { useCalculatorStore } from '../../store/calculatorStore';
import { useTrainerStore } from '../../store/trainerStore';
import { StatusBar } from './screens/StatusBar';
import { MenuOverlay } from './screens/MenuOverlay';
import { CompScreen } from './screens/CompScreen';

const SetupOverlay = lazy(() =>
  import('./screens/SetupOverlay').then((m) => ({ default: m.SetupOverlay }))
);
const OptnOverlay = lazy(() =>
  import('./screens/OptnOverlay').then((m) => ({ default: m.OptnOverlay }))
);
const TableScreen = lazy(() =>
  import('./screens/TableScreen').then((m) => ({ default: m.TableScreen }))
);
const EqnIneqScreen = lazy(() =>
  import('./screens/EqnIneqScreen').then((m) => ({ default: m.EqnIneqScreen }))
);
const MatrixVectorScreen = lazy(() =>
  import('./screens/MatrixVectorScreen').then((m) => ({ default: m.MatrixVectorScreen }))
);
const StatDistScreen = lazy(() =>
  import('./screens/StatDistScreen').then((m) => ({ default: m.StatDistScreen }))
);
const SpreadsheetScreen = lazy(() =>
  import('./screens/SpreadsheetScreen').then((m) => ({ default: m.SpreadsheetScreen }))
);
const RatioVerifyScreen = lazy(() =>
  import('./screens/RatioVerifyScreen').then((m) => ({ default: m.RatioVerifyScreen }))
);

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

      <Suspense fallback={<div className="flex-1" />}>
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
      </Suspense>
    </div>
  );
};
