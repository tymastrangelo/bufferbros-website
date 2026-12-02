// Wheel.jsx — self-contained spinning car-wheel loader (no CSS file needed)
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
      <circle cx="24" cy="24" r="20.5" fill="none" stroke="#0f252b" strokeWidth="6.5" />
      {/* tread glint */}
      <circle cx="24" cy="24" r="20.5" fill="none" stroke="#2e4a51" strokeWidth="1.4"
        strokeDasharray="10 119" strokeLinecap="round" />
      {/* rim + spokes — this part rotates */}
      <g className="wheel-spin" style={{ transformOrigin: '24px 24px' }}>
        <circle cx="24" cy="24" r="14.5" fill="none" stroke="#b9cfd0" strokeWidth="2.4" />
        {spokes.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 24 24)`}>
            <path d="M22.9 24 L21.6 10.6 M25.1 24 L26.4 10.6" stroke="#b9cfd0" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        ))}
        <circle cx="24" cy="24" r="4.6" fill="#b9cfd0" />
        <circle cx="24" cy="24" r="2.2" fill="#805b31" />
        <circle cx="24" cy="11.4" r="1.5" fill="#43565b" />
      </g>
    </svg>
  );
}
