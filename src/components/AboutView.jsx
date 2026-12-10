import { Sparkles, Database, Keyboard, Layers } from 'lucide-react'
import { ROYAL_COMPANIONS } from '../data/pokemonMeta'

export function AboutView({ onSelectPokemonId }) {
  const highlights = [
    {
      icon: Layers,
      title: 'Diseño Royal Blue Minimalista',
      desc: 'Construido con React, Vite y Tailwind CSS v4 usando una paleta Royal Blue de alto contraste, superficies limpias y tipografía IBM Plex.',
    },
    {
      icon: Database,
      title: 'Datos en Tiempo Real (PokéAPI v2)',
      desc: 'Acceso completo a las 1,025 especies nacionales desde Kanto hasta Paldea, con descripciones en español, evoluciones, gritos oficiales y efectividad de tipos.',
    },
    {
      icon: Sparkles,
      title: 'Personajes Oficiales Animados',
      desc: 'Incluye sprites animados oficiales de Pokémon al explorar, inspeccionar fichas o interactuar con el compañero animado en la barra lateral.',
    },
    {
      icon: Keyboard,
      title: 'Atajos de Productividad',
      desc: 'Presiona "/" en cualquier momento para enfocar el buscador instantáneo, o "Esc" para cerrar el panel de inspección.',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--royal-border)] pb-4">
        <h1 className="text-[22px] font-bold tracking-tight text-[var(--royal-ink)]">
          Acerca de Pokédex Royal
        </h1>
        <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-[var(--royal-muted)]">
          Proyecto desarrollado para Desarrollo de Portales Web II (UNICAH). Diseñado como un
          explorador moderno, minimalista y funcional del universo Pokémon con paleta Royal Blue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {highlights.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--royal-border)] bg-[var(--royal-surface)] p-5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--royal-accent-soft)] text-[var(--royal-accent)]">
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="mt-3 text-[15px] font-semibold text-[var(--royal-ink)]">
                {item.title}
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--royal-muted)]">
                {item.desc}
              </p>
            </div>
          )
        })}
      </div>

      {/* Showcase of Official Animated Pokémon Companions */}
      <div className="rounded-2xl border border-[var(--royal-border)] bg-[var(--royal-surface)] p-5">
        <h2 className="text-[15px] font-semibold text-[var(--royal-ink)]">
          Compañeros Oficiales Destacados
        </h2>
        <p className="mt-1 text-[13px] text-[var(--royal-muted)]">
          Haz clic en cualquiera para abrir su ficha técnica completa en la Pokédex.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ROYAL_COMPANIONS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectPokemonId(c.id)}
              className="flex flex-col items-center rounded-xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] p-4 transition-[transform,border-color] hover:-translate-y-0.5 hover:border-[var(--royal-accent)]"
            >
              <img
                src={c.sprite}
                alt={c.name}
                className="h-16 w-16 object-contain"
                loading="lazy"
              />
              <span className="mt-2.5 text-[13.5px] font-semibold text-[var(--royal-ink)]">
                {c.name}
              </span>
              <span className="text-[11.5px] text-[var(--royal-muted)]">
                {c.role}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
