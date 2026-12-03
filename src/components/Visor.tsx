// Moldura de visor de câmera (decorativa): cantos, linhas de terços e círculo de foco.
export function Visor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 500" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <path d="M40 120V40h80M680 40h80v80M760 380v80h-80M120 460H40v-80" strokeWidth="4" />
      <path d="M267 40v420M533 40v420M40 167h720M40 333h720" opacity=".5" />
      <circle cx="400" cy="250" r="64" />
      <circle cx="400" cy="250" r="6" fill="currentColor" />
      <path d="M400 170v32M400 298v32M320 250h32M448 250h32" />
    </svg>
  );
}
