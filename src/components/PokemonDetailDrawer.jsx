import { useEffect, useState } from 'react'
import {
  X,
  Volume2,
  Sparkles,
  Play,
  Image as ImageIcon,
  Ruler,
  Weight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GitCompare,
} from 'lucide-react'
import {
  STAT_LABELS,
  TYPE_META,
  formatDexNumber,
  formatPokemonName,
} from '../data/pokemonMeta'
import {
  fetchPokemonById,
  fetchPokemonSpeciesDetails,
  fetchTypeEffectiveness,
} from '../services/pokeapi'
import { PokeballMark } from './PokeballMark'
import { TypeBadge } from './TypeBadge'

export function PokemonDetailDrawer({
  pokemon,
  isCaught,
  onToggleCatch,
  onClose,
  onSelectPokemonId,
  onSendToCompare,
}) {
  const [species, setSpecies] = useState(null)
  const [effectiveness, setEffectiveness] = useState(null)
  const [loadingExtra, setLoadingExtra] = useState(false)
  const [isShiny, setIsShiny] = useState(false)
  const [isAnimated, setIsAnimated] = useState(true)
  const [playingCry, setPlayingCry] = useState(false)

  useEffect(() => {
    if (!pokemon) return
    let active = true
    setLoadingExtra(true)
    setSpecies(null)
    setEffectiveness(null)
    setIsShiny(false)

    Promise.all([
      fetchPokemonSpeciesDetails(pokemon.id).catch(() => null),
      fetchTypeEffectiveness(pokemon.types).catch(() => null),
    ]).then(([sp, eff]) => {
      if (!active) return
      setSpecies(sp)
      setEffectiveness(eff)
      setLoadingExtra(false)
    })

    return () => {
      active = false
    }
  }, [pokemon])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!pokemon) return null

  const primaryType = pokemon.types[0] || 'normal'
  const meta = TYPE_META[primaryType] || TYPE_META.normal

  const fallbackArtwork = isShiny ? pokemon.artworkShiny : pokemon.artwork
  const currentImg = isAnimated
    ? isShiny
      ? pokemon.animatedSpriteShiny
      : pokemon.animatedSprite
    : fallbackArtwork

  const handlePlayCry = () => {
    if (!pokemon.cry || playingCry) return
    setPlayingCry(true)
    const audio = new Audio(pokemon.cry)
    audio.volume = 0.35
    audio.onended = () => setPlayingCry(false)
    audio.onerror = () => setPlayingCry(false)
    audio.play().catch(() => setPlayingCry(false))
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalles de ${formatPokemonName(pokemon.name)}`}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#070d1d]/45"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="animate-drawer-in relative z-10 flex h-full w-full max-w-[500px] flex-col border-l border-[var(--royal-border)] bg-[var(--royal-sheet)]">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[var(--royal-border)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="tabular-id rounded-md bg-[var(--royal-accent-soft)] px-2 py-0.5 text-[12.5px] font-semibold text-[var(--royal-accent)]">
              {formatDexNumber(pokemon.id)}
            </span>
            {species?.generation && (
              <span className="text-[12px] font-medium text-[var(--royal-muted)]">
                Gen {species.generation}
              </span>
            )}
            {(species?.isLegendary || species?.isMythical) && (
              <span className="rounded-full bg-[var(--royal-accent)] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                {species.isMythical ? 'Singular' : 'Legendario'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => pokemon.id > 1 && onSelectPokemonId(pokemon.id - 1)}
              disabled={pokemon.id <= 1}
              aria-label="Pokémon anterior"
              className="rounded-lg p-1.5 text-[var(--royal-muted)] transition-colors hover:bg-[var(--royal-surface-hover)] disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                pokemon.id < 1025 && onSelectPokemonId(pokemon.id + 1)
              }
              disabled={pokemon.id >= 1025}
              aria-label="Siguiente Pokémon"
              className="rounded-lg p-1.5 text-[var(--royal-muted)] transition-colors hover:bg-[var(--royal-surface-hover)] disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel"
              className="ml-1 rounded-lg p-1.5 text-[var(--royal-muted)] transition-colors hover:bg-[var(--royal-surface-hover)] hover:text-[var(--royal-ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Hero Showcase */}
          <div
            className="relative flex flex-col items-center rounded-2xl border border-[var(--royal-border)] p-5"
            style={{
              backgroundColor: meta.tint,
            }}
          >
            {/* Visual Controls */}
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsAnimated((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    isAnimated
                      ? 'bg-[var(--royal-accent)] text-white'
                      : 'border border-[var(--royal-border)] bg-[var(--royal-sheet)] text-[var(--royal-muted)] hover:text-[var(--royal-ink)]'
                  }`}
                >
                  {isAnimated ? (
                    <>
                      <Play className="h-3 w-3" /> Animado
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-3 w-3" /> Ilustración
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsShiny((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    isShiny
                      ? 'bg-amber-500 text-white'
                      : 'border border-[var(--royal-border)] bg-[var(--royal-sheet)] text-[var(--royal-muted)] hover:text-[var(--royal-ink)]'
                  }`}
                >
                  <Sparkles className="h-3 w-3" /> Variocolor
                </button>
              </div>

              {pokemon.cry && (
                <button
                  type="button"
                  onClick={handlePlayCry}
                  title="Escuchar grito oficial"
                  aria-label="Reproducir sonido oficial del Pokémon"
                  className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--royal-border)] bg-[var(--royal-sheet)] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    playingCry
                      ? 'border-[var(--royal-accent)] text-[var(--royal-accent)]'
                      : 'text-[var(--royal-muted)] hover:text-[var(--royal-ink)]'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Grito</span>
                </button>
              )}
            </div>

            {/* Official Artwork / Animated Character */}
            <div className="my-4 flex h-40 w-full items-center justify-center">
              <img
                src={currentImg}
                alt={formatPokemonName(pokemon.name)}
                onError={(e) => {
                  if (e.currentTarget.src !== fallbackArtwork) {
                    e.currentTarget.src = fallbackArtwork
                  }
                }}
                className={
                  isAnimated
                    ? 'h-28 w-28 object-contain'
                    : 'animate-royal-float h-36 w-36 object-contain'
                }
              />
            </div>

            {/* Title & Actions */}
            <div className="flex w-full items-end justify-between gap-3">
              <div>
                <h2 className="text-[22px] font-bold tracking-tight text-[var(--royal-ink)]">
                  {formatPokemonName(pokemon.name)}
                </h2>
                {species?.genus && (
                  <p className="text-[12.5px] font-medium text-[var(--royal-muted)]">
                    {species.genus}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {pokemon.types.map((t) => (
                    <TypeBadge key={t} type={t} size="md" />
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {onSendToCompare && (
                  <button
                    type="button"
                    onClick={() => onSendToCompare(pokemon.id)}
                    title="Enviar al Comparador"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] px-3 text-[12.5px] font-medium text-[var(--royal-ink)] transition-colors hover:border-[var(--royal-accent)] hover:text-[var(--royal-accent)]"
                  >
                    <GitCompare className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Comparar</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleCatch(pokemon.id)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-[12.5px] font-semibold transition-colors ${
                    isCaught
                      ? 'bg-[var(--royal-accent-soft)] text-[var(--royal-accent)] ring-1 ring-[var(--royal-accent)]/30'
                      : 'bg-[var(--royal-accent)] text-white hover:bg-[var(--royal-accent-hover)]'
                  }`}
                >
                  <PokeballMark caught={isCaught} size={16} />
                  <span>{isCaught ? 'Capturado' : 'Capturar'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Description */}
          <section>
            <h3 className="text-[13px] font-semibold text-[var(--royal-ink)]">
              Descripción Pokédex
            </h3>
            {loadingExtra && !species ? (
              <div className="mt-2 h-12 rounded-xl bg-[var(--royal-surface)]" />
            ) : (
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--royal-muted)]">
                {species?.description}
              </p>
            )}
          </section>

          {/* Physical Metrics */}
          <section className="grid grid-cols-3 divide-x divide-[var(--royal-border)] rounded-xl border border-[var(--royal-border)] bg-[var(--royal-surface)] py-3 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-[11.5px] text-[var(--royal-muted)]">
                <Ruler className="h-3.5 w-3.5" /> Altura
              </div>
              <div className="tabular-nums mt-0.5 text-[14px] font-semibold text-[var(--royal-ink)]">
                {pokemon.height.toFixed(1)} m
              </div>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-[11.5px] text-[var(--royal-muted)]">
                <Weight className="h-3.5 w-3.5" /> Peso
              </div>
              <div className="tabular-nums mt-0.5 text-[14px] font-semibold text-[var(--royal-ink)]">
                {pokemon.weight.toFixed(1)} kg
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[var(--royal-muted)]">
                Exp. Base
              </div>
              <div className="tabular-nums mt-0.5 text-[14px] font-semibold text-[var(--royal-ink)]">
                {pokemon.baseExperience}
              </div>
            </div>
          </section>

          {/* Base Stats */}
          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold text-[var(--royal-ink)]">
                Estadísticas Base
              </h3>
              <span className="tabular-nums text-[12px] font-medium text-[var(--royal-accent)]">
                Total: {pokemon.totalStats}
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {Object.entries(STAT_LABELS).map(([statKey, label]) => {
                const value = pokemon.stats[statKey] ?? 0
                const pct = Math.min(100, Math.round((value / 200) * 100))
                return (
                  <div key={statKey} className="flex items-center gap-3">
                    <span className="w-11 shrink-0 text-[12px] font-medium text-[var(--royal-muted)]">
                      {label.short}
                    </span>
                    <span className="tabular-nums w-9 shrink-0 text-right text-[13px] font-semibold text-[var(--royal-ink)]">
                      {value}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--royal-surface)]">
                      <div
                        className="h-full rounded-full transition-[width] duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor:
                            value >= 100
                              ? 'var(--royal-accent)'
                              : 'var(--royal-accent-bright)',
                          opacity: value >= 100 ? 1 : 0.72,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Abilities */}
          <section>
            <h3 className="text-[13px] font-semibold text-[var(--royal-ink)]">
              Habilidades
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {pokemon.abilities.map((ab) => (
                <span
                  key={ab.name}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--royal-border)] bg-[var(--royal-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--royal-ink)]"
                >
                  <span>{formatPokemonName(ab.name)}</span>
                  {ab.isHidden && (
                    <span className="rounded bg-[var(--royal-accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--royal-accent)]">
                      Oculta
                    </span>
                  )}
                </span>
              ))}
            </div>
          </section>

          {/* Type Weaknesses & Resistances */}
          {effectiveness && (
            <section className="space-y-3">
              <h3 className="text-[13px] font-semibold text-[var(--royal-ink)]">
                Efectividad de Combate
              </h3>
              {effectiveness.weaknesses.length > 0 && (
                <div>
                  <div className="mb-1.5 text-[11.5px] font-medium text-[var(--royal-muted)]">
                    Débil contra
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {effectiveness.weaknesses.map((w) => (
                      <TypeBadge key={w.name} type={w.name} multiplier={w.mult} />
                    ))}
                  </div>
                </div>
              )}
              {effectiveness.resistances.length > 0 && (
                <div>
                  <div className="mb-1.5 text-[11.5px] font-medium text-[var(--royal-muted)]">
                    Resistente a
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {effectiveness.resistances.map((r) => (
                      <TypeBadge key={r.name} type={r.name} multiplier={r.mult} />
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Evolution Chain */}
          {species?.evolutionStages?.length > 1 && (
            <section className="pb-2">
              <h3 className="text-[13px] font-semibold text-[var(--royal-ink)]">
                Línea Evolutiva
              </h3>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {species.evolutionStages.map((stageGroup, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    {idx > 0 && (
                      <ArrowRight className="h-4 w-4 shrink-0 text-[var(--royal-subtle)]" />
                    )}
                    <div className="flex flex-col gap-1.5">
                      {stageGroup.map((evo) => {
                        const isCurrent = evo.id === pokemon.id
                        return (
                          <button
                            key={evo.id}
                            type="button"
                            onClick={async () => {
                              if (evo.id === pokemon.id) return
                              await fetchPokemonById(evo.id)
                              onSelectPokemonId(evo.id)
                            }}
                            className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-colors ${
                              isCurrent
                                ? 'border-[var(--royal-accent)] bg-[var(--royal-accent-soft)]'
                                : 'border-[var(--royal-border)] bg-[var(--royal-surface)] hover:border-[var(--royal-accent-bright)]'
                            }`}
                          >
                            <img
                              src={evo.artwork}
                              alt={formatPokemonName(evo.name)}
                              className="h-9 w-9 object-contain"
                              loading="lazy"
                            />
                            <div>
                              <div className="text-[12.5px] font-semibold text-[var(--royal-ink)]">
                                {formatPokemonName(evo.name)}
                              </div>
                              {evo.trigger && (
                                <div className="text-[10.5px] text-[var(--royal-muted)]">
                                  {evo.trigger}
                                </div>
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
