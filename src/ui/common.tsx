import { MODEL } from '../game/data';

/** Side view of a coach in the firm's livery; shape follows the model. */
export function BusArt({ model, className }: { model: string; className?: string }) {
  const m = MODEL[model];
  const double = model === 'cift';
  const vip = model === 'vip';
  const old = model === 'emektar';
  const h = double ? 62 : 46;
  const top = 70 - h;
  const body = old ? '#d9d2c3' : '#f3f1ec';
  const stripe = vip ? '#1d1d28' : '#ff6a3d';
  const windows = [];
  const rows = double ? 2 : 1;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < 7; i++) {
      windows.push(
        <rect key={`${r}-${i}`} x={42 + i * 20} y={top + 7 + r * 27} width={16} height={vip ? 11 : 14} rx={2} fill="#22304f" />,
      );
    }
  }
  return (
    <svg viewBox="0 0 220 96" className={className ?? 'bus-art'} role="img" aria-label={m.name}>
      <rect x="0" y="82" width="220" height="14" fill="#10162a" />
      <rect x="0" y="88" width="220" height="2" fill="#2a3456" />
      <path d={`M18 ${top + 4} Q18 ${top} 24 ${top} L196 ${top} Q206 ${top} 206 ${top + 10} L208 76 L18 76 Z`} fill={body} />
      <path d={`M190 ${top + 2} L204 ${top + 6} L206 ${top + 28} L190 ${top + 28} Z`} fill="#22304f" />
      {windows}
      <rect x="18" y={62} width="190" height="6" fill={stripe} />
      {vip && <rect x="18" y={56} width="190" height="3" fill="#c9a24a" />}
      <rect x="24" y={top + 6} width="12" height={74 - top - 18} rx="2" fill="#2b3a60" />
      <circle cx="54" cy="78" r="10" fill="#0d1220" />
      <circle cx="54" cy="78" r="4" fill="#5a6687" />
      <circle cx="170" cy="78" r="10" fill="#0d1220" />
      <circle cx="170" cy="78" r="4" fill="#5a6687" />
      {double && (
        <>
          <circle cx="146" cy="78" r="10" fill="#0d1220" />
          <circle cx="146" cy="78" r="4" fill="#5a6687" />
        </>
      )}
      <rect x="203" y="66" width="5" height="4" rx="1" fill="#f6b73c" />
    </svg>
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
      <span style={{ color: 'var(--line)' }}>{'★'.repeat(5 - full)}</span>
    </span>
  );
}

export const Icons = {
  home: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11 12 4l9 7" />
      <path d="M5 10v10h14V10" />
    </svg>
  ),
  map: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  ),
  route: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" />
    </svg>
  ),
  bus: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="3" width="16" height="15" rx="3" />
      <path d="M4 11h16M8 18v3M16 18v3" />
      <circle cx="8" cy="14.5" r=".6" fill="currentColor" />
      <circle cx="16" cy="14.5" r=".6" fill="currentColor" />
    </svg>
  ),
  sector: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="10" width="7" height="11" />
      <rect x="14" y="4" width="7" height="17" />
      <path d="M6 14h1M6 17h1M17 8h1M17 12h1M17 16h1" />
    </svg>
  ),
  shop: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </svg>
  ),
  gear: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  ),
};
