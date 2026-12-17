// Wheel.jsx — self-contained spinning car-wheel loader. Colours are the site tokens (set through
// style, since SVG paint attributes don't take CSS variables): a dark tire, an off-white rim, the blue hub.
const TIRE = { stroke: 'var(--line-strong)' };
const GLINT = { stroke: 'var(--fg-2)' };
const RIM = { stroke: 'var(--fg)' };

export default function Wheel({ size = 28, className = '' }) {
  const spokes = Array.from({ length: 5 }, (_, i) => i * 72);
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} role="status" aria-label="Loading">
      <style>{`
        .wheel-spin { animation: wheel-turn 0.9s linear infinite; }
        @keyframes wheel-turn { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .wheel-spin { animation: none; } }
      `}</style>
      {/* tire */}
      <circle cx="24" cy="24" r="20.5" fill="none" style={TIRE} strokeWidth="6.5" />
      {/* tread glint */}
      <circle cx="24" cy="24" r="20.5" fill="none" style={GLINT} strokeWidth="1.4"
        strokeDasharray="10 119" strokeLinecap="round" />
      {/* rim + spokes — this part rotates */}
      <g className="wheel-spin" style={{ transformOrigin: '24px 24px' }}>
        <circle cx="24" cy="24" r="14.5" fill="none" style={RIM} strokeWidth="2.4" />
        {spokes.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 24 24)`}>
            <path d="M22.9 24 L21.6 10.6 M25.1 24 L26.4 10.6" style={RIM} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        ))}
        <circle cx="24" cy="24" r="4.6" style={{ fill: 'var(--fg)' }} />
        <circle cx="24" cy="24" r="2.2" style={{ fill: 'var(--accent)' }} />
        <circle cx="24" cy="11.4" r="1.5" style={{ fill: 'var(--fg-2)' }} />
      </g>
    </svg>
  );
}
