export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className={`logo${inverted ? " logo--inverted" : ""}`}>
      <svg className="logo__mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill="currentColor" />
        <path
          d="M10.5 28.5C7.7 24.4 7.4 17.4 11.2 12L20 22.1L28.8 12C32.6 17.4 32.3 24.4 29.5 28.5"
          stroke="var(--logo-stroke)"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="logo__word">meridian</span>
    </span>
  );
}
