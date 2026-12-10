import { Compass, Bookmark, GitCompare, Info, Sparkles, RefreshCw, X } from 'lucide-react'
import { GENERATIONS, ROYAL_COMPANIONS, formatDexNumber } from '../data/pokemonMeta'
import { RoyalEmblem } from './PokeballMark'

export function Sidebar({
  activeTab,
  onSelectTab,
  collectionCount,
  selectedGen,
  onSelectGen,
  companionIndex,
  onCycleCompanion,
  onOpenCompanionDetail,
  showCompanion,
  onToggleCompanion,
  mobileOpen,
  onCloseMobile,
}) {
  const companion = ROYAL_COMPANIONS[companionIndex % ROYAL_COMPANIONS.length]

  const navItems = [
    { id: 'explore', label: 'Explorar', icon: Compass },
    {
      id: 'collection',
      label: 'Mi Colección',
      icon: Bookmark,
      count: collectionCount,
    },
    { id: 'compare', label: 'Comparador', icon: GitCompare },
    { id: 'about', label: 'Acerca de', icon: Info },
  ]

  const content = (
    <div className="flex h-full flex-col justify-between px-3 py-4">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => {
              onSelectTab('explore')
              onCloseMobile?.()
            }}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <RoyalEmblem size={32} />
            <div>
              <div className="text-[15px] font-semibold leading-tight tracking-tight text-[var(--royal-ink)]">
                Pokédex
              </div>
              <div className="text-[11px] font-medium text-[var(--royal-muted)]">
                Royal Edition
              </div>
            </div>
          </button>

          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Cerrar menú"
              className="rounded-lg p-1.5 text-[var(--royal-muted)] hover:bg-[var(--royal-surface-hover)] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav aria-label="Navegación principal" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id)
                  onCloseMobile?.()
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--royal-sheet)] text-[var(--royal-accent)] ring-1 ring-[var(--royal-border)]'
                    : 'text-[var(--royal-muted)] hover:bg-[var(--royal-sheet)]/60 hover:text-[var(--royal-ink)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`tabular-nums rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                      isActive
                        ? 'bg-[var(--royal-accent-soft)] text-[var(--royal-accent)]'
                        : 'bg-[var(--royal-surface-hover)] text-[var(--royal-muted)]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Regions Filter */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between px-2.5 text-[12.5px] font-medium text-[var(--royal-subtle)]">
            <span>Región</span>
            {selectedGen !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectGen('all')}
                className="text-[12px] font-medium text-[var(--royal-accent)] hover:underline"
              >
                Restablecer
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1">
            {GENERATIONS.map((gen) => {
              const active = selectedGen === gen.id
              const isAll = gen.id === 'all'
              return (
                <button
                  key={gen.id}
                  type="button"
                  onClick={() => {
                    onSelectGen(gen.id)
                    if (activeTab !== 'explore') onSelectTab('explore')
                    onCloseMobile?.()
                  }}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
                    isAll ? 'col-span-2' : ''
                  } ${
                    active
                      ? 'bg-[var(--royal-accent-soft)] font-semibold text-[var(--royal-accent)]'
                      : 'text-[var(--royal-muted)] hover:bg-[var(--royal-sheet)]/70 hover:text-[var(--royal-ink)]'
                  }`}
                >
                  <span className="truncate">{gen.short}</span>
                  {isAll && (
                    <span className="tabular-id text-[11.5px] opacity-80">
                      1–1025
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Animated Official Companion Card */}
      <div className="mt-4 pt-3">
        {showCompanion ? (
          <div className="rounded-xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] p-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--royal-accent)]">
                <Sparkles className="h-3 w-3" />
                Compañero oficial
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onCycleCompanion}
                  title="Cambiar compañero"
                  aria-label="Cambiar compañero Pokémon"
                  className="rounded-md p-1 text-[var(--royal-muted)] transition-colors hover:bg-[var(--royal-surface-hover)] hover:text-[var(--royal-ink)]"
                >
                  <RefreshCw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={onToggleCompanion}
                  title="Ocultar compañero"
                  aria-label="Ocultar compañero Pokémon"
                  className="rounded-md p-1 text-[var(--royal-muted)] transition-colors hover:bg-[var(--royal-surface-hover)] hover:text-[var(--royal-ink)]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onOpenCompanionDetail(companion.id)
                onCloseMobile?.()
              }}
              className="mt-2 flex w-full items-center gap-3 rounded-lg bg-[var(--royal-surface)] p-2 text-left transition-colors hover:bg-[var(--royal-surface-hover)]"
            >
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--royal-accent-soft)]">
                <img
                  src={companion.sprite}
                  alt={companion.name}
                  className="h-10 w-10 object-contain"
                  loading="lazy"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13.5px] font-semibold text-[var(--royal-ink)]">
                    {companion.name}
                  </span>
                  <span className="tabular-id text-[12px] text-[var(--royal-muted)]">
                    {formatDexNumber(companion.id)}
                  </span>
                </div>
                <div className="truncate text-[12px] text-[var(--royal-muted)]">
                  {companion.role}
                </div>
              </div>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onToggleCompanion}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--royal-border)] py-2 text-[12px] font-medium text-[var(--royal-muted)] transition-colors hover:border-[var(--royal-accent)] hover:text-[var(--royal-accent)]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Mostrar compañero animado
          </button>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Rail */}
      <aside className="hidden w-[236px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>

      {/* Mobile Overlay Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#070d1d]/45"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[264px] border-r border-[var(--royal-border)] bg-[var(--royal-frame)]">
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
