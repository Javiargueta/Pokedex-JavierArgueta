export function PokeballMark({
  caught = false,
  size = 20,
  className = '',
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="9.25"
        stroke="currentColor"
        strokeWidth="1.75"
        fill={caught ? 'currentColor' : 'none'}
        fillOpacity={caught ? '0.14' : '0'}
      />
      {caught && (
        <path
          d="M2.85 11.25A9.25 9.25 0 0 1 21.15 11.25H2.85Z"
          fill="currentColor"
        />
      )}
      <path
        d="M2.75 12H8.75M15.25 12H21.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle
        cx="12"
        cy="12"
        r="3.25"
        fill="var(--royal-sheet)"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      {caught && <circle cx="12" cy="12" r="1.35" fill="currentColor" />}
    </svg>
  )
}

export function RoyalEmblem({ size = 32 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center rounded-xl bg-[var(--royal-accent)] text-white"
    >
      <svg
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M3 12H8.5M15.5 12H21"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle
          cx="12"
          cy="12"
          r="3.2"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    </div>
  )
}
