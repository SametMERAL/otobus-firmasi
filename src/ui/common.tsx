import { ReactNode } from 'react';
import { LogoId, MODEL } from '../game/data';

/** Firma renginde otobüs yan görünüşü; şekil modele göre değişir. */
export function BusArt({ model, color = '#ff6a3d', className }: { model: string; color?: string; className?: string }) {
  const m = MODEL[model];
  const city = m.cat === 'sehir';
  const double = model === 'cift';
  const vip = model === 'vip';
  const old = model === 'emektar';
  const long = model === 'koruklu';
  const midi = model === 'midi';
  const x0 = midi ? 50 : long ? 6 : 18;
  const x1 = midi ? 170 : long ? 214 : 208;
  const h = double ? 62 : city ? 50 : 46;
  const top = 70 - h;
  const body = old ? '#d9d2c3' : '#f3f1ec';
  const windows: ReactNode[] = [];
  const rows = double ? 2 : 1;
  const winCount = Math.floor((x1 - x0 - 40) / 20);
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < winCount; i++) {
      windows.push(
        <rect key={`${r}-${i}`} x={x0 + 24 + i * 20} y={top + 7 + r * 27} width={16} height={city ? 22 : vip ? 11 : 14} rx={2} fill="#22304f" />,
      );
    }
  }
  const wheels = midi ? [72, 150] : long ? [40, 122, 186] : double ? [54, 146, 170] : [54, 170];
  return (
    <svg viewBox="0 0 220 96" className={className ?? 'bus-art'} role="img" aria-label={m.name}>
      <rect x="0" y="82" width="220" height="14" fill="#10162a" />
      <rect x="0" y="88" width="220" height="2" fill="#2a3456" />
      <path d={`M${x0} ${top + 4} Q${x0} ${top} ${x0 + 6} ${top} L${x1 - 12} ${top} Q${x1 - 2} ${top} ${x1 - 2} ${top + 10} L${x1} 76 L${x0} 76 Z`} fill={body} />
      {model === 'elektrik' && <rect x={x0 + 30} y={top - 5} width={x1 - x0 - 70} height="6" rx="2" fill="#9fb0c9" />}
      {long && <rect x="104" y={top} width="8" height={76 - top} fill="#2b3a60" />}
      <path d={`M${x1 - 18} ${top + 2} L${x1 - 4} ${top + 6} L${x1 - 2} ${top + 28} L${x1 - 18} ${top + 28} Z`} fill="#22304f" />
      {windows}
      <rect x={x0} y={62} width={x1 - x0} height="6" fill={color} />
      {vip && <rect x={x0} y={56} width={x1 - x0} height="3" fill="#c9a24a" />}
      <rect x={x0 + 6} y={top + 6} width="12" height={74 - top - 18} rx="2" fill="#2b3a60" />
      {wheels.map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="78" r="10" fill="#0d1220" />
          <circle cx={cx} cy="78" r="4" fill="#5a6687" />
        </g>
      ))}
      <rect x={x1 - 5} y="66" width="5" height="4" rx="1" fill="#f6b73c" />
    </svg>
  );
}

const LOGO_PATHS: Record<LogoId, ReactNode> = {
  yildiz: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z" />,
  simsek: <path d="M13.5 2.5 5 13.5h6l-1.5 8 8.5-11h-6l1.5-8z" />,
  kanat: <path d="M2.5 13c4-1 7-4 9.5-8.5 0 0 .5 6 4 7.5 2 .8 4 .5 5.5 0-2 3.5-6 5.5-10 5.5-4 0-6.5-2-9-4.5z" />,
  dag: <path d="M2 19 9 7l3.5 5.5L15 9l7 10H2z" />,
  dalga: <path d="M2 14c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3v5H2v-5zM2 8c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3" />,
  ok: <path d="M3 12h13M12 6l6 6-6 6" />,
};

export function Logo({ logo, color, size = 40 }: { logo: LogoId; color: string; size?: number }) {
  const stroke = logo === 'ok' || logo === 'dalga';
  return (
    <span className="logo-badge" style={{ width: size, height: size, background: color }}>
      <svg
        viewBox="0 0 24 24"
        width={size * 0.6}
        height={size * 0.6}
        fill={stroke ? 'none' : '#fff'}
        stroke={stroke ? '#fff' : 'none'}
        strokeWidth={stroke ? 2.4 : 0}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {LOGO_PATHS[logo]}
      </svg>
    </span>
  );
}

export function Plate({ text }: { text: string }) {
  return (
    <span className="plate">
      <span>{text}</span>
    </span>
  );
}

export function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span aria-label={`${full} / 5`} style={{ color: 'var(--board)', letterSpacing: '1px' }}>
      {'★'.repeat(full)}
      <span style={{ color: 'var(--line)' }}>{'★'.repeat(Math.max(0, 5 - full))}</span>
    </span>
  );
}

export function Spark({ values, w = 120, h = 32 }: { values: number[]; w?: number; h?: number }) {
  if (values.length < 2) return <svg width={w} height={h} />;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (w - 4) + 2, h - 3 - ((v - min) / span) * (h - 6)]);
  const up = values[values.length - 1] >= values[0];
  const c = up ? 'var(--good)' : 'var(--bad)';
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
  const last = pts[pts.length - 1];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path d={`${d}L${last[0]},${h}L2,${h}Z`} fill={c} opacity="0.12" />
      <path d={d} fill="none" stroke={c} strokeWidth="1.6" />
      <circle cx={last[0]} cy={last[1]} r="2.5" fill={c} />
    </svg>
  );
}

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const Icons = {
  home: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M3 11 12 4l9 7" />
      <path d="M5 10v10h14V10" />
    </svg>
  ),
  map: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  ),
  route: (
    <svg viewBox="0 0 24 24" {...S}>
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" />
    </svg>
  ),
  bus: (
    <svg viewBox="0 0 24 24" {...S}>
      <rect x="4" y="3" width="16" height="15" rx="3" />
      <path d="M4 11h16M8 18v3M16 18v3" />
    </svg>
  ),
  market: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M3 17l5-5 4 3 8-8" />
      <path d="M15 7h5v5" />
    </svg>
  ),
  sector: (
    <svg viewBox="0 0 24 24" {...S}>
      <rect x="3" y="10" width="7" height="11" />
      <rect x="14" y="4" width="7" height="17" />
      <path d="M6 14h1M6 17h1M17 8h1M17 12h1M17 16h1" />
    </svg>
  ),
  gear: (
    <svg viewBox="0 0 24 24" width="18" height="18" {...S}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  ),
  sound: (
    <svg viewBox="0 0 24 24" width="18" height="18" {...S}>
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
    </svg>
  ),
  mute: (
    <svg viewBox="0 0 24 24" width="18" height="18" {...S}>
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      <path d="m17 9 5 6M22 9l-5 6" />
    </svg>
  ),
  shop: (
    <svg viewBox="0 0 24 24" width="18" height="18" {...S}>
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </svg>
  ),
};

export function Jeton({ n }: { n: number }) {
  return (
    <span className="jeton" aria-label={`${n} jeton`}>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#f6b73c" />
        <circle cx="12" cy="12" r="6.5" fill="none" stroke="#a86b00" strokeWidth="2" />
        <path d="M12 8v8M9.5 10.5h5" stroke="#a86b00" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {n}
    </span>
  );
}
