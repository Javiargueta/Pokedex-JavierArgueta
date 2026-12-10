import { TYPE_META } from '../data/pokemonMeta'

export function TypeBadge({ type, size = 'sm', multiplier = null }) {
  const meta = TYPE_META[type] || TYPE_META.normal
  const sizeClass =
    size === 'md'
      ? 'px-3 py-1 text-[13px] gap-1.5'
      : 'px-2.5 py-0.5 text-[12px] gap-1.5'

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium tracking-tight ${sizeClass}`}
      style={{
        backgroundColor: meta.bg,
        color: meta.text,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.dot }}
      />
      <span>{meta.label}</span>
      {multiplier !== null && (
        <span className="tabular-nums opacity-80">×{multiplier}</span>
      )}
    </span>
  )
}
