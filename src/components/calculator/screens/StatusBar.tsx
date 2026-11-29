import React from 'react';
import { useCalculatorStore } from '../../../store/calculatorStore';

export const StatusBar: React.FC = () => {
  const s = useCalculatorStore();
  const hasM = Math.abs(s.variables.M) > 1e-12;

  return (
    <div className="flex items-center justify-between gap-1 pb-0.5 mb-1 border-b border-[#131d16]/30 text-[9px] font-mono-tech tracking-wider uppercase select-none shrink-0 relative z-10">
      <div className="flex items-center gap-1 flex-wrap">
        <span className={`px-1 leading-tight font-bold ${s.shiftActive ? 'lcd-inv' : 'opacity-20 border border-[#131d16]/40'}`}>
          S
        </span>
        <span className={`px-1 leading-tight font-bold ${s.alphaActive ? 'lcd-inv' : 'opacity-20 border border-[#131d16]/40'}`}>
          A
        </span>
        <span className={`px-1 leading-tight font-bold ${hasM ? 'lcd-inv' : 'opacity-20'}`}>
          M
        </span>
        {s.stoPending && <span className="px-1 leading-tight font-bold lcd-inv animate-pulse">STO</span>}
        {s.rclOpen && <span className="px-1 leading-tight font-bold lcd-inv">RCL</span>}
        <button
          type="button"
          onClick={s.toggleAngleUnit}
          className="px-1 leading-tight font-bold lcd-inv cursor-pointer"
          title="DEG / RAD / GRAD"
        >
          {s.angleUnit === 'DEG' ? 'D' : s.angleUnit === 'RAD' ? 'R' : 'G'}
        </button>
        {s.numberFormat.mode === 'FIX' && (
          <span className="px-1 leading-tight font-bold lcd-inv">Fix</span>
        )}
        {s.numberFormat.mode === 'SCI' && (
          <span className="px-1 leading-tight font-bold lcd-inv">Sci</span>
        )}
        <span className="px-1 leading-tight font-bold border border-[#131d16]/70">
          {s.dmsDisplay ? 'DMS' : s.preferExact ? 'Math' : 'Line'}
        </span>
        {s.overwriteMode && <span className="px-1 leading-tight font-bold lcd-inv">OVR</span>}
        {s.mode === 'CMPLX' && <span className="px-1 leading-tight font-bold lcd-inv italic">i</span>}
      </div>

      <div className="flex items-center gap-1.5 font-bold">
        {s.expression.length > 22 && (s.mode === 'COMP' || s.mode === 'CMPLX') && (
          <span className="text-[8px]" title="◄► Scroll">◄►</span>
        )}
        {s.history.length > 0 && (s.mode === 'COMP' || s.mode === 'CMPLX') && (
          <span className="text-[8.5px]" title="▲▼ Replay">▲▼</span>
        )}
        <span className="text-[8.5px] opacity-80">{s.mode}</span>
      </div>
    </div>
  );
};
