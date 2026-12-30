import { memo, useMemo, useState } from 'react';
import type { ChartPoint } from '../data/zaplineData';

interface DashboardChartProps {
  data: ChartPoint[];
  scale?: number;
  compact?: boolean;
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
function toPersianDigits(input: string): string {
  return input.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]).replace('.', '٫');
}

export const DashboardChart = memo(function DashboardChart({
  data,
  scale = 1,
  compact = false,
}: DashboardChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 560;
  const height = compact ? 150 : 176;
  const padL = 12;
  const padR = 12;
  const padT = 18;
  const padB = 26;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const { coords, linePath, areaPath } = useMemo(() => {
    const scaledData = data.map((d) => ({
      ...d,
      displayVal: Math.round(d.value * scale * 2.4 * 10) / 10,
    }));
    const vals = scaledData.map((d) => d.value);
    const minVal = Math.min(...vals) * 0.72;
    const maxVal = Math.max(...vals) * 1.1;

    const pts = scaledData.map((d, i) => {
      const x = padL + (i / Math.max(1, scaledData.length - 1)) * innerW;
      const norm = (d.value - minVal) / Math.max(1, maxVal - minVal);
      const y = padT + (1 - norm) * innerH;
      return {
        x,
        y,
        day: d.day,
        shortDay: d.day.split(' ')[0],
        valText: toPersianDigits(d.displayVal.toFixed(1)),
      };
    });

    const line = pts.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = pts[i - 1];
      const cpX = (prev.x + pt.x) / 2;
      return `${acc} C ${cpX} ${prev.y}, ${cpX} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');

    const area = `${line} L ${pts[pts.length - 1].x} ${height - padB} L ${pts[0].x} ${height - padB} Z`;
    return { coords: pts, linePath: line, areaPath: area };
  }, [data, scale, innerW, innerH, height]);

  const gridRows = [0.2, 0.5, 0.8];
  const activePoint = hoverIdx !== null ? coords[hoverIdx] : null;

  return (
    <div className="relative w-full select-none" dir="ltr">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
        aria-label="نمودار روند روزانه معاملات"
      >
        <defs>
          <linearGradient id="zapline-area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a020ff" stopOpacity="0.46" />
            <stop offset="52%" stopColor="#7a1cf8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#7a1cf8" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="zapline-line-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7a1cf8" />
            <stop offset="45%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#9312ff" />
          </linearGradient>
        </defs>

        {gridRows.map((ratio) => {
          const y = padT + ratio * innerH;
          return (
            <line
              key={ratio}
              x1={padL}
              x2={width - padR}
              y1={y}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 4"
            />
          );
        })}

        <path d={areaPath} fill="url(#zapline-area-fill)" />

        <path
          d={linePath}
          fill="none"
          stroke="rgba(160,32,255,0.32)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d={linePath}
          fill="none"
          stroke="url(#zapline-line-stroke)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {coords.map((pt, i) => {
          const showLabel = compact ? i % 2 === 0 || i === coords.length - 1 : true;
          return (
            <g key={pt.day}>
              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 6}
                  textAnchor="middle"
                  fill={hoverIdx === i ? '#f7f7f8' : 'rgba(139,137,136,0.78)'}
                  fontSize="10.5"
                  fontFamily="Peyda, sans-serif"
                >
                  {pt.shortDay}
                </text>
              )}
              <rect
                x={pt.x - innerW / coords.length / 2}
                y={0}
                width={innerW / coords.length}
                height={height}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
                className="cursor-crosshair"
              />
            </g>
          );
        })}

        {activePoint && (
          <g pointerEvents="none">
            <line
              x1={activePoint.x}
              x2={activePoint.x}
              y1={padT}
              y2={height - padB}
              stroke="rgba(192,132,252,0.4)"
              strokeDasharray="2 3"
            />
            <circle cx={activePoint.x} cy={activePoint.y} r="7" fill="rgba(160,32,255,0.3)" />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="3.5"
              fill="#f7f7f8"
              stroke="#9312ff"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {activePoint && (
        <div
          dir="rtl"
          className="absolute pointer-events-none px-2.5 py-1.5 rounded-lg border border-[#9312ff]/45 bg-[#100c19]/95 shadow-lg text-[11px] leading-tight text-right"
          style={{
            left: `${Math.min(82, Math.max(12, (activePoint.x / width) * 100))}%`,
            top: `${Math.max(0, (activePoint.y / height) * 100 - 22)}%`,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="text-[#8b8988]">{activePoint.day}</div>
          <div className="text-[#f7f7f8] font-medium tabular-nums">
            {activePoint.valText} هزار دلار
          </div>
        </div>
      )}
    </div>
  );
});
