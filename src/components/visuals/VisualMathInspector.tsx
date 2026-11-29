import React, { useMemo, useState } from 'react';
import { useCalculatorStore } from '../../store/calculatorStore';
import { useTrainerStore } from '../../store/trainerStore';
import {
  buildVisualScene,
  type ArgandScene,
  type BalanceScene,
  type BarsScene,
  type BitStripScene,
  type CurveScene,
  type HeatmapScene,
  type SceneMetric,
  type Transform2DScene,
  type VectorsScene,
} from '../../visuals/adapters';
import { formatNumber } from '../../engine';
import { Activity, ChevronDown, ChevronUp, Eye, RotateCw } from 'lucide-react';

interface VisualMathInspectorProps {
  defaultOpen?: boolean;
  compact?: boolean;
}

const W = 440;
const H = 228;
const PAD = { left: 42, right: 16, top: 16, bottom: 28 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

function niceTicks(min: number, max: number, count = 4): number[] {
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0) return [min];
  const rough = span / count;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / pow;
  const step = norm < 1.5 ? pow : norm < 3.5 ? 2 * pow : norm < 7.5 ? 5 * pow : 10 * pow;
  const first = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let t = first; t <= max + step * 0.001 && ticks.length < 10; t += step) {
    ticks.push(Math.abs(t) < 1e-12 ? 0 : Number(t.toPrecision(6)));
  }
  return ticks;
}

function MetricStrip({ metrics }: { metrics: SceneMetric[] }) {
  if (metrics.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-2">
      {metrics.map((m, idx) => {
        const toneColor =
          m.tone === 'accent'
            ? 'var(--accent)'
            : m.tone === 'success'
            ? 'var(--success)'
            : m.tone === 'warn'
            ? '#f59e0b'
            : 'var(--text-primary)';
        return (
          <div
            key={`${m.label}-${idx}`}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[10.5px] font-mono-tech"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-app)' }}
          >
            <span style={{ color: 'var(--text-muted)' }}>{m.label}:</span>
            <span className="font-semibold" style={{ color: toneColor }}>
              {m.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}

const CurveSvg: React.FC<{ scene: CurveScene; locale: 'vi' | 'en' }> = ({ scene, locale }) => {
  const [xMin, xMax] = scene.xRange;
  const [yMin, yMax] = scene.yRange;
  const sx = (x: number) => PAD.left + ((x - xMin) / Math.max(1e-9, xMax - xMin)) * PLOT_W;
  const sy = (y: number) => PAD.top + ((yMax - y) / Math.max(1e-9, yMax - yMin)) * PLOT_H;

  const xTicks = niceTicks(xMin, xMax, 4);
  const yTicks = niceTicks(yMin, yMax, 4);
  const zeroX = xMin <= 0 && xMax >= 0 ? sx(0) : null;
  const zeroY = yMin <= 0 && yMax >= 0 ? sy(0) : null;

  const toPath = (pts: Array<{ x: number; y: number }>) =>
    pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`)
      .join(' ');

  const clipId = `clip-curve-${scene.title.length}`;

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none" role="img" aria-label={scene.title}>
        <defs>
          <clipPath id={clipId}>
            <rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} />
          </clipPath>
        </defs>

        {/* Gridlines */}
        {xTicks.map((t) => {
          const px = sx(t);
          return (
            <g key={`xt-${t}`}>
              <line x1={px} y1={PAD.top} x2={px} y2={H - PAD.bottom} stroke="var(--border-hairline)" strokeWidth="0.7" />
              <text x={px} y={H - PAD.bottom + 13} textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
                {formatNumber(t, 3)}
              </text>
            </g>
          );
        })}
        {yTicks.map((t) => {
          const py = sy(t);
          return (
            <g key={`yt-${t}`}>
              <line x1={PAD.left} y1={py} x2={W - PAD.right} y2={py} stroke="var(--border-hairline)" strokeWidth="0.7" />
              <text x={PAD.left - 5} y={py + 3} textAnchor="end" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
                {formatNumber(t, 3)}
              </text>
            </g>
          );
        })}

        {/* Principal Axes */}
        {zeroY !== null && (
          <line x1={PAD.left} y1={zeroY} x2={W - PAD.right} y2={zeroY} stroke="var(--border-strong)" strokeWidth="1.2" />
        )}
        {zeroX !== null && (
          <line x1={zeroX} y1={PAD.top} x2={zeroX} y2={H - PAD.bottom} stroke="var(--border-strong)" strokeWidth="1.2" />
        )}

        <g clipPath={`url(#${clipId})`}>
          {/* Shaded Areas */}
          {scene.shadedAreas?.map((area, ai) =>
            area.polygons.map((poly, pi) => (
              <path
                key={`area-${ai}-${pi}`}
                d={`${toPath(poly)} Z`}
                fill={area.color}
                fillOpacity={area.opacity ?? 0.25}
              />
            ))
          )}

          {/* Vertical Reference Lines */}
          {scene.verticalLines?.map((vl, vi) => {
            const px = sx(vl.x);
            return (
              <g key={`vl-${vi}`}>
                <line
                  x1={px}
                  y1={PAD.top}
                  x2={px}
                  y2={H - PAD.bottom}
                  stroke={vl.color}
                  strokeWidth="1.1"
                  strokeDasharray={vl.dashed ? '3 3' : undefined}
                />
                {vl.label && (
                  <text x={Math.min(W - PAD.right - 4, px + 3)} y={PAD.top + 11} fill={vl.color} fontSize="8.5" fontFamily="var(--font-mono)">
                    {vl.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Residuals */}
          {scene.residuals?.map((r, ri) => (
            <line
              key={`res-${ri}`}
              x1={sx(r.x)}
              y1={sy(r.y1)}
              x2={sx(r.x)}
              y2={sy(r.y2)}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
          ))}

          {/* Curves */}
          {scene.series.map((ser) =>
            ser.segments.map((seg, si) => (
              <path
                key={`${ser.id}-${si}`}
                d={toPath(seg)}
                fill="none"
                stroke={ser.color}
                strokeWidth={ser.strokeWidth ?? 2}
                strokeDasharray={ser.dashed ? '5 4' : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))
          )}

          {/* Markers */}
          {scene.markers?.map((m, mi) => {
            const px = sx(m.x);
            const py = sy(m.y);
            if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
            return (
              <g key={`mk-${mi}`}>
                {m.kind === 'ring' ? (
                  <circle cx={px} cy={py} r="3.2" fill="var(--bg-surface)" stroke={m.color} strokeWidth="1.6" />
                ) : m.kind === 'cross' ? (
                  <g stroke={m.color} strokeWidth="1.8">
                    <line x1={px - 3.5} y1={py - 3.5} x2={px + 3.5} y2={py + 3.5} />
                    <line x1={px + 3.5} y1={py - 3.5} x2={px - 3.5} y2={py + 3.5} />
                  </g>
                ) : (
                  <circle cx={px} cy={py} r="3.8" fill={m.color} stroke="var(--bg-surface)" strokeWidth="1.2" />
                )}
                {m.label && (
                  <text
                    x={Math.min(W - PAD.right - 34, Math.max(PAD.left + 4, px + 5))}
                    y={Math.max(PAD.top + 10, py - 6)}
                    fill={m.color}
                    fontSize="8.5"
                    fontWeight="600"
                    fontFamily="var(--font-mono)"
                  >
                    {m.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {/* Axis Border & Labels */}
        <rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} fill="none" stroke="var(--border-hairline)" strokeWidth="1" />
        {scene.xLabel && (
          <text x={W - PAD.right} y={H - 4} textAnchor="end" fill="var(--text-secondary)" fontSize="9" fontFamily="var(--font-mono)">
            {scene.xLabel}
          </text>
        )}
        {scene.yLabel && (
          <text x={PAD.left + 4} y={PAD.top - 4} textAnchor="start" fill="var(--text-secondary)" fontSize="9" fontFamily="var(--font-mono)">
            {scene.yLabel}
          </text>
        )}
      </svg>

      {/* Synchronized Sign Chart for INEQ */}
      {scene.signChart && (
        <div
          className="rounded-md border px-2.5 py-2"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-app)' }}
        >
          <div className="font-mono-tech text-[9.5px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
            {locale === 'vi' ? 'Trục xét dấu' : 'Sign Chart'}
          </div>
          <div className="flex items-center w-full">
            {scene.signChart.intervals.map((iv, idx) => (
              <React.Fragment key={idx}>
                <div
                  className="flex-1 h-6 flex items-center justify-center font-mono-tech text-xs font-bold rounded-[3px] border"
                  style={
                    iv.satisfied
                      ? { backgroundColor: 'rgba(34, 197, 94, 0.16)', borderColor: 'rgba(34, 197, 94, 0.5)', color: '#22c55e' }
                      : { backgroundColor: 'transparent', borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }
                  }
                >
                  {iv.sign}
                </div>
                {idx < scene.signChart!.roots.length && (
                  <div className="flex flex-col items-center px-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border-2"
                      style={{
                        borderColor: '#22c55e',
                        backgroundColor: scene.signChart!.inclusive ? '#22c55e' : 'var(--bg-app)',
                      }}
                    />
                    <span className="font-mono-tech text-[9px] mt-0.5" style={{ color: 'var(--text-primary)' }}>
                      {formatNumber(scene.signChart!.roots[idx], 3)}
                    </span>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const BarsSvg: React.FC<{ scene: BarsScene }> = ({ scene }) => {
  const [xMin, xMax] = scene.xRange;
  const yMax = Math.max(1e-6, scene.yMax);
  const plotH = scene.boxPlot ? PLOT_H - 26 : PLOT_H;
  const sx = (x: number) => PAD.left + ((x - xMin) / Math.max(1e-9, xMax - xMin)) * PLOT_W;
  const sy = (y: number) => PAD.top + ((yMax - y) / yMax) * plotH;
  const yTicks = niceTicks(0, yMax, 3);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none" role="img" aria-label={scene.title}>
      {yTicks.map((t) => {
        const py = sy(t);
        return (
          <g key={`by-${t}`}>
            <line x1={PAD.left} y1={py} x2={W - PAD.right} y2={py} stroke="var(--border-hairline)" strokeWidth="0.7" />
            <text x={PAD.left - 5} y={py + 3} textAnchor="end" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
              {formatNumber(t, 3)}
            </text>
          </g>
        );
      })}

      {scene.bars.map((b, idx) => {
        const bx = sx(b.x0);
        const bw = Math.max(3, sx(b.x1) - bx);
        const by = sy(b.height);
        const bh = Math.max(1, PAD.top + plotH - by);
        const fill = b.color ?? (b.highlighted ? '#e85d2a' : '#64748b');
        const showLbl = scene.bars.length <= 12 || idx % Math.ceil(scene.bars.length / 10) === 0;
        return (
          <g key={`bar-${idx}`}>
            <rect
              x={bx}
              y={by}
              width={bw}
              height={bh}
              rx="1.5"
              fill={fill}
              fillOpacity={b.highlighted ? 0.78 : 0.28}
              stroke={fill}
              strokeWidth="1"
            >
              <title>{`${b.label}: ${formatNumber(b.height, 5)}`}</title>
            </rect>
            {showLbl && (
              <text
                x={bx + bw / 2}
                y={PAD.top + plotH + 12}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
              >
                {b.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Synchronized Box Plot for STAT */}
      {scene.boxPlot && (
        <g transform={`translate(0, ${PAD.top + plotH + 22})`}>
          <line x1={sx(scene.boxPlot.min)} y1={8} x2={sx(scene.boxPlot.max)} y2={8} stroke="var(--text-secondary)" strokeWidth="1.3" />
          <line x1={sx(scene.boxPlot.min)} y1={3} x2={sx(scene.boxPlot.min)} y2={13} stroke="var(--text-secondary)" strokeWidth="1.3" />
          <line x1={sx(scene.boxPlot.max)} y1={3} x2={sx(scene.boxPlot.max)} y2={13} stroke="var(--text-secondary)" strokeWidth="1.3" />
          <rect
            x={sx(scene.boxPlot.q1)}
            y={2}
            width={Math.max(2, sx(scene.boxPlot.q3) - sx(scene.boxPlot.q1))}
            height={12}
            fill="#22c55e"
            fillOpacity="0.22"
            stroke="#22c55e"
            strokeWidth="1.4"
          />
          <line x1={sx(scene.boxPlot.median)} y1={1} x2={sx(scene.boxPlot.median)} y2={15} stroke="#22c55e" strokeWidth="2.2" />
          {scene.boxPlot.mean !== undefined && (
            <circle cx={sx(scene.boxPlot.mean)} cy={8} r="3" fill="#e85d2a" />
          )}
        </g>
      )}

      <line x1={PAD.left} y1={PAD.top + plotH} x2={W - PAD.right} y2={PAD.top + plotH} stroke="var(--border-strong)" strokeWidth="1.1" />
    </svg>
  );
};

const ArgandSvg: React.FC<{ scene: ArgandScene }> = ({ scene }) => {
  const cx = W / 2;
  const cy = H / 2;
  const radPx = Math.min(W, H) * 0.38;
  const scale = radPx / Math.max(1e-6, scene.maxRadius);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none" role="img" aria-label={scene.title}>
      <circle cx={cx} cy={cy} r={radPx * 0.5} fill="none" stroke="var(--border-hairline)" strokeDasharray="3 3" />
      <circle cx={cx} cy={cy} r={radPx} fill="none" stroke="var(--border-hairline)" strokeDasharray="3 3" />
      <line x1={cx - radPx - 18} y1={cy} x2={cx + radPx + 18} y2={cy} stroke="var(--border-strong)" strokeWidth="1.1" />
      <line x1={cx} y1={cy - radPx - 14} x2={cx} y2={cy + radPx + 14} stroke="var(--border-strong)" strokeWidth="1.1" />
      <text x={cx + radPx + 22} y={cy + 3} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">Re</text>
      <text x={cx + 5} y={cy - radPx - 6} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">Im</text>

      {scene.vectors.map((v, i) => {
        const px = cx + v.re * scale;
        const py = cy - v.im * scale;
        const vr = Math.hypot(v.re, v.im) * scale;
        return (
          <g key={`arg-${i}`}>
            {i === 0 && vr > 6 && (
              <circle cx={cx} cy={cy} r={vr} fill="none" stroke={v.color} strokeOpacity="0.28" strokeDasharray="4 3" />
            )}
            <line x1={cx} y1={cy} x2={px} y2={py} stroke={v.color} strokeWidth={i === 0 ? 2.4 : 1.5} strokeDasharray={i === 0 ? undefined : '4 3'} />
            <circle cx={px} cy={py} r={i === 0 ? 4.2 : 3} fill={v.color} />
            <text
              x={px + (v.re >= 0 ? 7 : -7)}
              y={py + (v.im >= 0 ? -6 : 12)}
              textAnchor={v.re >= 0 ? 'start' : 'end'}
              fill={v.color}
              fontSize="9.5"
              fontWeight="600"
              fontFamily="var(--font-mono)"
            >
              {v.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const VectorsSvg: React.FC<{ scene: VectorsScene; locale: 'vi' | 'en' }> = ({ scene, locale }) => {
  const [azimDeg, setAzimDeg] = useState(35);
  const cx = W / 2;
  const cy = H / 2 + (scene.dim === 3 ? 14 : 0);
  const scale = (Math.min(W, H) * 0.34) / Math.max(1e-6, scene.maxAbs);
  const rad = (azimDeg * Math.PI) / 180;
  const elev = (24 * Math.PI) / 180;

  const project = (vals: number[]): [number, number] => {
    const x = vals[0] ?? 0;
    const y = vals[1] ?? 0;
    const z = vals[2] ?? 0;
    if (scene.dim === 2) return [cx + x * scale, cy - y * scale];
    // Isometric projection (X front-right, Y right-back, Z up)
    const xr = x * Math.cos(rad) - y * Math.sin(rad);
    const yr = x * Math.sin(rad) + y * Math.cos(rad);
    const px = cx + xr * scale;
    const py = cy + (yr * Math.sin(elev) - z * Math.cos(elev)) * scale;
    return [px, py];
  };

  const axisLen = scene.maxAbs * 1.1;
  const [axX, axY] = project([axisLen, 0, 0]);
  const [ayX, ayY] = project([0, axisLen, 0]);
  const [azX, azY] = project([0, 0, axisLen]);

  return (
    <div className="space-y-1.5">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none" role="img" aria-label={scene.title}>
        {/* Axes */}
        <line x1={cx} y1={cy} x2={axX} y2={axY} stroke="var(--border-strong)" strokeWidth="1.2" />
        <line x1={cx} y1={cy} x2={ayX} y2={ayY} stroke="var(--border-strong)" strokeWidth="1.2" />
        <text x={axX + 4} y={axY + 3} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">x</text>
        <text x={ayX + 4} y={ayY + 3} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">y</text>
        {scene.dim === 3 && (
          <>
            <line x1={cx} y1={cy} x2={azX} y2={azY} stroke="var(--border-strong)" strokeWidth="1.2" />
            <text x={azX + 4} y={azY - 2} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">z</text>
          </>
        )}

        {/* Vectors */}
        {scene.vectors.map((v) => {
          const [px, py] = project(v.values);
          const [fx, fy] = scene.dim === 3 ? project([v.values[0], v.values[1], 0]) : [px, py];
          return (
            <g key={v.name}>
              {scene.dim === 3 && (
                <>
                  <line x1={cx} y1={cy} x2={fx} y2={fy} stroke={v.color} strokeOpacity="0.28" strokeDasharray="2 2" />
                  <line x1={fx} y1={fy} x2={px} y2={py} stroke={v.color} strokeOpacity="0.35" strokeDasharray="2 2" />
                </>
              )}
              <line x1={cx} y1={cy} x2={px} y2={py} stroke={v.color} strokeWidth={v.highlight ? 2.5 : 1.8} strokeLinecap="round" />
              <circle cx={px} cy={py} r="3.8" fill={v.color} />
              <text x={px + 6} y={py - 4} fill={v.color} fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
                {v.name}({v.values.map((n) => formatNumber(n, 2)).join(',')})
              </text>
            </g>
          );
        })}
      </svg>

      {scene.dim === 3 && (
        <div className="flex items-center gap-2 px-1 text-[10px] font-mono-tech" style={{ color: 'var(--text-muted)' }}>
          <RotateCw className="w-3 h-3 shrink-0" />
          <input
            type="range"
            min={0}
            max={360}
            value={azimDeg}
            onChange={(e) => setAzimDeg(Number(e.target.value))}
            aria-label={locale === 'vi' ? 'Xoay góc nhìn 3D' : 'Rotate 3D view'}
            className="flex-1 accent-[#e85d2a] cursor-pointer"
          />
          <span>{azimDeg}°</span>
        </div>
      )}
    </div>
  );
};

const Transform2DSvg: React.FC<{ scene: Transform2DScene }> = ({ scene }) => {
  const cx = W / 2;
  const cy = H / 2;
  const scale = (Math.min(W, H) * 0.36) / Math.max(1e-6, scene.maxAbs);
  const pt = (x: number, y: number) => `${(cx + x * scale).toFixed(1)},${(cy - y * scale).toFixed(1)}`;
  const [e1x, e1y] = scene.e1;
  const [e2x, e2y] = scene.e2;
  const fill = Math.abs(scene.det) < 1e-9 ? '#f59e0b' : scene.det < 0 ? '#ec4899' : '#e85d2a';

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none" role="img" aria-label={scene.title}>
      <line x1={20} y1={cy} x2={W - 20} y2={cy} stroke="var(--border-hairline)" strokeWidth="1" />
      <line x1={cx} y1={12} x2={cx} y2={H - 12} stroke="var(--border-hairline)" strokeWidth="1" />
      {/* Unit square */}
      <polygon
        points={`${pt(0, 0)} ${pt(1, 0)} ${pt(1, 1)} ${pt(0, 1)}`}
        fill="#64748b"
        fillOpacity="0.14"
        stroke="#94a3b8"
        strokeDasharray="3 3"
      />
      {/* Transformed parallelogram */}
      <polygon
        points={`${pt(0, 0)} ${pt(e1x, e1y)} ${pt(e1x + e2x, e1y + e2y)} ${pt(e2x, e2y)}`}
        fill={fill}
        fillOpacity="0.24"
        stroke={fill}
        strokeWidth="1.8"
      />
      <line x1={cx} y1={cy} x2={cx + e1x * scale} y2={cy - e1y * scale} stroke="#e85d2a" strokeWidth="2.4" />
      <line x1={cx} y1={cy} x2={cx + e2x * scale} y2={cy - e2y * scale} stroke="#3b82f6" strokeWidth="2.4" />
      <text x={cx + e1x * scale + 5} y={cy - e1y * scale - 4} fill="#e85d2a" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
        Ae₁({formatNumber(e1x, 2)},{formatNumber(e1y, 2)})
      </text>
      <text x={cx + e2x * scale + 5} y={cy - e2y * scale - 4} fill="#3b82f6" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
        Ae₂({formatNumber(e2x, 2)},{formatNumber(e2y, 2)})
      </text>
    </svg>
  );
};

const HeatmapView: React.FC<{ scene: HeatmapScene }> = ({ scene }) => (
  <div className="grid gap-1.5 py-2" style={{ gridTemplateColumns: `repeat(${scene.cols}, minmax(0, 1fr))` }}>
    {scene.values.flatMap((row, r) =>
      row.map((val, c) => {
        const intensity = Math.min(1, Math.abs(val) / Math.max(1e-6, scene.maxAbs));
        const bg =
          val > 0
            ? `rgba(232, 93, 42, ${(0.08 + intensity * 0.42).toFixed(2)})`
            : val < 0
            ? `rgba(59, 130, 246, ${(0.08 + intensity * 0.42).toFixed(2)})`
            : 'var(--bg-app)';
        return (
          <div
            key={`${r}-${c}`}
            className="rounded border py-2 px-1 text-center font-mono-tech text-xs font-semibold"
            style={{ backgroundColor: bg, borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
          >
            {formatNumber(val, 3)}
          </div>
        );
      })
    )}
  </div>
);

const BitStripView: React.FC<{ scene: BitStripScene }> = ({ scene }) => (
  <div className="space-y-2 py-1">
    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
      {Array.from({ length: 8 }, (_, nibbleIdx) => {
        const slice = scene.bits.slice(nibbleIdx * 4, nibbleIdx * 4 + 4);
        const startBit = 31 - nibbleIdx * 4;
        return (
          <div
            key={nibbleIdx}
            className="rounded border p-1 text-center"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-app)' }}
          >
            <div className="font-mono-tech text-[8.5px] mb-0.5" style={{ color: 'var(--text-muted)' }}>
              b{startBit}..{startBit - 3}
            </div>
            <div className="flex justify-center gap-0.5 font-mono-tech text-[11px] font-bold">
              {slice.map((b, bi) => {
                const isMsb = nibbleIdx === 0 && bi === 0;
                return (
                  <span
                    key={bi}
                    className="w-3.5 h-5 flex items-center justify-center rounded-[2px]"
                    style={{
                      backgroundColor:
                        isMsb && b === 1
                          ? 'rgba(232, 93, 42, 0.25)'
                          : b === 1
                          ? 'rgba(34, 197, 94, 0.18)'
                          : 'transparent',
                      color: isMsb && b === 1 ? '#e85d2a' : b === 1 ? '#22c55e' : 'var(--text-muted)',
                    }}
                  >
                    {b}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

const BalanceView: React.FC<{ scene: BalanceScene }> = ({ scene }) => {
  const maxAbs = Math.max(1e-6, Math.abs(scene.leftValue), Math.abs(scene.rightValue));
  const lPct = Math.min(100, (Math.abs(scene.leftValue) / maxAbs) * 100);
  const rPct = Math.min(100, (Math.abs(scene.rightValue) / maxAbs) * 100);
  const badgeColor =
    scene.badgeTone === 'success' ? '#22c55e' : scene.badgeTone === 'warn' ? '#f59e0b' : '#e85d2a';

  return (
    <div className="space-y-2.5 py-2">
      {[
        { lbl: scene.leftLabel, val: scene.leftValue, pct: lPct, color: '#e85d2a' },
        { lbl: scene.rightLabel, val: scene.rightValue, pct: rPct, color: '#3b82f6' },
      ].map((row, idx) => (
        <div key={idx} className="space-y-1">
          <div className="flex justify-between font-mono-tech text-[11px]">
            <span style={{ color: 'var(--text-secondary)' }}>{row.lbl}</span>
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {formatNumber(row.val, 5)}
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-app)' }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${row.pct}%`, backgroundColor: row.color }} />
          </div>
        </div>
      ))}
      <div className="pt-1 flex justify-end">
        <span
          className="font-mono-tech text-xs font-bold px-2.5 py-0.5 rounded border"
          style={{ borderColor: badgeColor, color: badgeColor, backgroundColor: 'var(--bg-app)' }}
        >
          {scene.badge}
        </span>
      </div>
    </div>
  );
};

export const VisualMathInspector: React.FC<VisualMathInspectorProps> = ({
  defaultOpen = false,
  compact = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const locale = useTrainerStore((s) => s.locale);
  const calcState = useCalculatorStore();

  const scene = useMemo(() => {
    if (!open) return null;
    return buildVisualScene(calcState, locale);
  }, [open, calcState, locale]);

  return (
    <section
      className="rounded-lg border overflow-hidden transition-colors"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left cursor-pointer hover:opacity-90"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Eye className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.1em] truncate">
            {locale === 'vi' ? 'Trực quan hóa đồng bộ' : 'Live Visual Inspector'}
          </span>
          <span
            className="font-mono-tech text-[9.5px] px-1.5 py-0.5 rounded border shrink-0"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
          >
            {calcState.mode}
          </span>
        </div>
        {open ? <ChevronUp className="w-3.5 h-3.5 opacity-60 shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />}
      </button>

      {open && scene && (
        <div className={`border-t ${compact ? 'px-2.5 py-2.5' : 'px-3.5 py-3'}`} style={{ borderColor: 'var(--border-hairline)' }}>
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <h3 className="text-xs font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
              {scene.title}
            </h3>
            {'subtitle' in scene && scene.subtitle && (
              <span className="font-mono-tech text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                {scene.subtitle}
              </span>
            )}
          </div>

          {scene.kind === 'curve' && <CurveSvg scene={scene} locale={locale} />}
          {scene.kind === 'bars' && <BarsSvg scene={scene} />}
          {scene.kind === 'argand' && <ArgandSvg scene={scene} />}
          {scene.kind === 'vectors' && <VectorsSvg scene={scene} locale={locale} />}
          {scene.kind === 'transform2d' && <Transform2DSvg scene={scene} />}
          {scene.kind === 'heatmap' && <HeatmapView scene={scene} />}
          {scene.kind === 'bitstrip' && <BitStripView scene={scene} />}
          {scene.kind === 'balance' && <BalanceView scene={scene} />}
          {scene.kind === 'empty' && (
            <div className="flex items-start gap-2 py-2 text-[11.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <Activity className="w-4 h-4 shrink-0 mt-0.5 opacity-55" />
              <p>{scene.hint}</p>
            </div>
          )}

          {'metrics' in scene && <MetricStrip metrics={scene.metrics} />}
        </div>
      )}
    </section>
  );
};
