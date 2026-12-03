// Linhas de campo de futebol, só decoração (herda a cor do texto).
export function LinhasDeCampo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 500" fill="none" stroke="currentColor" strokeWidth="2" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect x="20" y="20" width="760" height="460" rx="6" />
      <line x1="400" y1="20" x2="400" y2="480" />
      <circle cx="400" cy="250" r="72" />
      <circle cx="400" cy="250" r="4" fill="currentColor" />
      <rect x="20" y="130" width="120" height="240" />
      <rect x="20" y="192" width="44" height="116" />
      <rect x="660" y="130" width="120" height="240" />
      <rect x="736" y="192" width="44" height="116" />
    </svg>
  );
}
