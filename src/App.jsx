import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  Shuffle,
  Moon,
  Sun,
  Menu,
  X,
  Play,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import {
  GENERATIONS,
  ROYAL_COMPANIONS,
  TOTAL_SPECIES,
  TYPE_LIST,
  TYPE_META,
} from './data/pokemonMeta'
import {
  fetchAllSpeciesIndex,
  fetchIdsByType,
  fetchPokemonBatch,
  fetchPokemonById,
} from './services/pokeapi'
import { Sidebar } from './components/Sidebar'
import { PokemonCard } from './components/PokemonCard'
import { PokemonDetailDrawer } from './components/PokemonDetailDrawer'
import { CompareView } from './components/CompareView'
import { AboutView } from './components/AboutView'
import { PokeballMark } from './components/PokeballMark'

const COLLECTION_KEY = 'pokedex_royal_collection_v1'
const THEME_KEY = 'pokedex_royal_theme_v1'

export function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || 'light'
    } catch {
      return 'light'
    }
  })

  const [activeTab, setActiveTab] = useState('explore')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const [speciesIndex, setSpeciesIndex] = useState(() =>
    Array.from({ length: TOTAL_SPECIES }, (_, i) => ({
      id: i + 1,
      name: '',
    })),
  )
  const [indexLoading, setIndexLoading] = useState(false)
  const [indexError, setIndexError] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [typeIdSet, setTypeIdSet] = useState(null)
  const [selectedGen, setSelectedGen] = useState('all')
  const [pageSize, setPageSize] = useState(16)
  const [currentPage, setCurrentPage] = useState(1)
  const [animatedCards, setAnimatedCards] = useState(false)

  const [pageItems, setPageItems] = useState([])
  const [pageLoading, setPageLoading] = useState(false)
  const [pageError, setPageError] = useState(null)

  const [collectionIds, setCollectionIds] = useState(() => {
    try {
      const saved = localStorage.getItem(COLLECTION_KEY)
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })
  const [collectionItems, setCollectionItems] = useState([])
  const [collectionLoading, setCollectionLoading] = useState(false)

  const [selectedPokemon, setSelectedPokemon] = useState(null)
  const [compareLeftId, setCompareLeftId] = useState(448)
  const [companionIndex, setCompanionIndex] = useState(0)
  const [showCompanion, setShowCompanion] = useState(true)

  const searchInputRef = useRef(null)
  const lastLoadedPageKeyRef = useRef('')

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Ignore
    }
  }, [theme])

  // Persist collection
  useEffect(() => {
    try {
      localStorage.setItem(COLLECTION_KEY, JSON.stringify(collectionIds))
    } catch {
      // Ignore
    }
  }, [collectionIds])

  // Keyboard shortcut "/" to focus search
  useEffect(() => {
    const handleKey = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // Load master index of 1025 species (non-blocking for page 1)
  const loadIndex = useCallback(async () => {
    setIndexError(null)
    try {
      const list = await fetchAllSpeciesIndex()
      setSpeciesIndex(list)
    } catch (err) {
      setIndexError(err.message || 'Error al conectar con PokéAPI.')
    } finally {
      setIndexLoading(false)
    }
  }, [])

  useEffect(() => {
    loadIndex()
  }, [loadIndex])

  // Load type filter IDs when selectedType changes
  useEffect(() => {
    let active = true
    if (selectedType === 'all') {
      setTypeIdSet(null)
      return
    }
    fetchIdsByType(selectedType)
      .then((set) => {
        if (active) setTypeIdSet(set)
      })
      .catch(() => {
        if (active) setTypeIdSet(null)
      })
    return () => {
      active = false
    }
  }, [selectedType])

  // Compute filtered list
  const filteredSpecies = useMemo(() => {
    const gen = GENERATIONS.find((g) => g.id === selectedGen) || GENERATIONS[0]
    const q = searchQuery.trim().toLowerCase()
    const cleanNum = q.replace(/^#/, '')
    const isNumericQuery = /^\d+$/.test(cleanNum)

    return speciesIndex.filter((item) => {
      if (item.id < gen.min || item.id > gen.max) return false
      if (typeIdSet && !typeIdSet.has(item.id)) return false
      if (!q) return true
      if (isNumericQuery) {
        return (
          String(item.id) === cleanNum ||
          String(item.id).padStart(4, '0').includes(cleanNum)
        )
      }
      return item.name.toLowerCase().includes(q)
    })
  }, [speciesIndex, selectedGen, typeIdSet, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredSpecies.length / pageSize))

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedType, selectedGen, pageSize])

  // Clamp currentPage if out of bounds
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  // Load current page items
  useEffect(() => {
    if (activeTab !== 'explore' || indexLoading) return
    const start = (currentPage - 1) * pageSize
    const sliceIds = filteredSpecies
      .slice(start, start + pageSize)
      .map((s) => s.id)
    const pageKey = sliceIds.join(',')

    if (sliceIds.length === 0) {
      lastLoadedPageKeyRef.current = ''
      setPageItems([])
      setPageLoading(false)
      return
    }

    if (pageKey === lastLoadedPageKeyRef.current) {
      return
    }

    let active = true
    setPageLoading(true)
    setPageError(null)

    fetchPokemonBatch(sliceIds)
      .then((items) => {
        if (!active) return
        lastLoadedPageKeyRef.current = pageKey
        setPageItems(items)
        setPageLoading(false)
      })
      .catch(() => {
        if (!active) return
        setPageError('No se pudieron cargar las especies de esta página.')
        setPageLoading(false)
      })

    return () => {
      active = false
    }
  }, [activeTab, indexLoading, filteredSpecies, currentPage, pageSize])

  // Load collection items when viewing Mi Colección
  useEffect(() => {
    if (activeTab !== 'collection') return
    if (collectionIds.length === 0) {
      setCollectionItems([])
      return
    }
    let active = true
    setCollectionLoading(true)
    fetchPokemonBatch(collectionIds)
      .then((items) => {
        if (!active) return
        setCollectionItems(items)
        setCollectionLoading(false)
      })
      .catch(() => {
        if (active) setCollectionLoading(false)
      })
    return () => {
      active = false
    }
  }, [activeTab, collectionIds])

  const toggleCatch = useCallback((id) => {
    setCollectionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }, [])

  const handleOpenPokemonById = useCallback(async (id) => {
    try {
      const data = await fetchPokemonById(id)
      setSelectedPokemon(data)
    } catch {
      // Ignore
    }
  }, [])

  const handleRandomPokemon = useCallback(async () => {
    const pool = filteredSpecies.length > 0 ? filteredSpecies : speciesIndex
    if (pool.length === 0) {
      const randomId = Math.floor(Math.random() * TOTAL_SPECIES) + 1
      await handleOpenPokemonById(randomId)
      return
    }
    const pick = pool[Math.floor(Math.random() * pool.length)]
    await handleOpenPokemonById(pick.id)
  }, [filteredSpecies, speciesIndex, handleOpenPokemonById])

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedType('all')
    setSelectedGen('all')
  }

  const activeGen = GENERATIONS.find((g) => g.id === selectedGen) || GENERATIONS[0]

  // Generate compact page numbers
  const pageNumbers = useMemo(() => {
    const pages = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (currentPage > 3) pages.push('...')
      const start = Math.max(2, currentPage - 1)
      const end = Math.min(totalPages - 1, currentPage + 1)
      for (let i = start; i <= end; i++) pages.push(i)
      if (currentPage < totalPages - 2) pages.push('...')
      pages.push(totalPages)
    }
    return pages
  }, [currentPage, totalPages])

  return (
    <div className="min-h-screen bg-[var(--royal-frame)] text-[var(--royal-ink)]">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          collectionCount={collectionIds.length}
          selectedGen={selectedGen}
          onSelectGen={setSelectedGen}
          companionIndex={companionIndex}
          onCycleCompanion={() =>
            setCompanionIndex((i) => (i + 1) % ROYAL_COMPANIONS.length)
          }
          onOpenCompanionDetail={handleOpenPokemonById}
          showCompanion={showCompanion}
          onToggleCompanion={() => setShowCompanion((v) => !v)}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />

        {/* Right Main Frame: Top Bar + Sheet */}
        <div className="flex min-w-0 flex-1 flex-col lg:pr-3 lg:pb-3">
          {/* Top Chrome Bar */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2.5 bg-[var(--royal-frame)] px-3 lg:px-2">
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Abrir menú de navegación"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] text-[var(--royal-ink)]"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>

            {/* Global Search Bar */}
            <div className="relative flex-1 max-w-xl">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--royal-subtle)]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  if (activeTab !== 'explore') setActiveTab('explore')
                }}
                placeholder="Buscar Pokémon o #..."
                aria-label="Buscar Pokémon por nombre o número"
                className="h-9 w-full rounded-xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] pr-10 pl-9 text-[13.5px] text-[var(--royal-ink)] placeholder:text-[var(--royal-subtle)] transition-colors focus:border-[var(--royal-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--royal-accent-ring)]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[var(--royal-muted)] hover:bg-[var(--royal-surface-hover)] hover:text-[var(--royal-ink)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="tabular-id pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-[var(--royal-border)] bg-[var(--royal-surface)] px-1.5 py-0.5 text-[10.5px] text-[var(--royal-subtle)] sm:inline-block">
                  /
                </kbd>
              )}
            </div>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAnimatedCards((v) => !v)}
                title="Alternar sprites oficiales animados en las tarjetas"
                className={`hidden h-9 items-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-medium transition-colors sm:inline-flex ${
                  animatedCards
                    ? 'border-[var(--royal-accent)] bg-[var(--royal-accent-soft)] text-[var(--royal-accent)]'
                    : 'border-[var(--royal-border)] bg-[var(--royal-sheet)] text-[var(--royal-muted)] hover:text-[var(--royal-ink)]'
                }`}
              >
                <Play className="h-3.5 w-3.5" />
                <span>Animados</span>
              </button>

              <button
                type="button"
                onClick={handleRandomPokemon}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--royal-accent)] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[var(--royal-accent-hover)]"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Aleatorio</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setTheme((t) => (t === 'light' ? 'dark' : 'light'))
                }
                aria-label={
                  theme === 'light'
                    ? 'Cambiar a tema oscuro Royal Navy'
                    : 'Cambiar a tema claro Royal Blue'
                }
                title="Alternar tema"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] text-[var(--royal-muted)] transition-colors hover:border-[var(--royal-accent-bright)] hover:text-[var(--royal-ink)]"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>
            </div>
          </header>

          {/* Main Framed White Sheet */}
          <main className="flex-1 rounded-t-2xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] p-4 sm:p-6 lg:rounded-2xl">
            {activeTab === 'explore' && (
              <div className="space-y-5">
                {/* Sheet Header */}
                <div className="flex flex-col gap-3 border-b border-[var(--royal-border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h1 className="text-[22px] font-bold tracking-tight text-[var(--royal-ink)]">
                      Explorador de Especies
                    </h1>
                    <p className="mt-0.5 text-[13.5px] text-[var(--royal-muted)]">
                      {activeGen.label} · Base de datos nacional
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums rounded-lg border border-[var(--royal-border)] bg-[var(--royal-surface)] px-2.5 py-1 text-[13px] font-medium text-[var(--royal-ink)]">
                      {filteredSpecies.length.toLocaleString('es-ES')} especies
                    </span>
                    <span className="tabular-nums rounded-lg border border-[var(--royal-border)] bg-[var(--royal-surface)] px-2.5 py-1 text-[13px] text-[var(--royal-muted)]">
                      Pág. {currentPage} / {totalPages}
                    </span>
                    <select
                      aria-label="Cantidad de especies por página"
                      value={pageSize}
                      onChange={(e) => setPageSize(Number(e.target.value))}
                      className="h-8 rounded-lg border border-[var(--royal-border)] bg-[var(--royal-surface)] px-2.5 text-[13px] font-medium text-[var(--royal-ink)] focus:border-[var(--royal-accent)] focus:outline-none"
                    >
                      <option value={12}>12 / pág</option>
                      <option value={16}>16 / pág</option>
                      <option value={24}>24 / pág</option>
                      <option value={36}>36 / pág</option>
                    </select>
                  </div>
                </div>

                {/* Type Filter Strip */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {TYPE_LIST.map((t) => {
                    const active = selectedType === t.id
                    const meta = TYPE_META[t.id]
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedType(t.id)}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors ${
                          active
                            ? 'bg-[var(--royal-accent)] text-white'
                            : 'border border-[var(--royal-border)] bg-[var(--royal-surface)] text-[var(--royal-muted)] hover:border-[var(--royal-border-strong)] hover:text-[var(--royal-ink)]'
                        }`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: active ? '#ffffff' : meta.dot,
                          }}
                        />
                        <span>{t.label}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Error Banner */}
                {(indexError || pageError) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
                    <span>{indexError || pageError}</span>
                    <button
                      type="button"
                      onClick={loadIndex}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1 text-[12px] font-semibold text-white hover:bg-red-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reintentar
                    </button>
                  </div>
                )}

                {/* Species Grid */}
                {indexLoading || pageLoading ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: Math.min(pageSize, 12) }).map(
                      (_, idx) => (
                        <div
                          key={idx}
                          className="h-[274px] rounded-2xl border border-[var(--royal-border)] bg-[var(--royal-surface)] p-4"
                        >
                          <div className="flex justify-between">
                            <div className="h-4 w-12 rounded bg-[var(--royal-border)]" />
                            <div className="h-6 w-6 rounded-full bg-[var(--royal-border)]" />
                          </div>
                          <div className="my-4 h-28 rounded-xl bg-[var(--royal-border)]/50" />
                          <div className="h-4 w-28 rounded bg-[var(--royal-border)]" />
                        </div>
                      ),
                    )}
                  </div>
                ) : pageItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--royal-border-strong)] bg-[var(--royal-surface)] py-16 text-center">
                    <PokeballMark
                      caught={false}
                      size={36}
                      className="text-[var(--royal-subtle)]"
                    />
                    <h2 className="mt-3 text-[16px] font-semibold text-[var(--royal-ink)]">
                      Sin coincidencias encontradas
                    </h2>
                    <p className="mt-1 max-w-sm text-[13px] text-[var(--royal-muted)]">
                      No hay Pokémon que coincidan con los filtros activos en este momento.
                    </p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--royal-accent)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--royal-accent-hover)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Limpiar filtros
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {pageItems.map((pokemon) => (
                      <PokemonCard
                        key={pokemon.id}
                        pokemon={pokemon}
                        isCaught={collectionIds.includes(pokemon.id)}
                        onToggleCatch={toggleCatch}
                        onSelect={setSelectedPokemon}
                        animatedMode={animatedCards}
                      />
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && !indexLoading && (
                  <nav
                    aria-label="Paginación de especies"
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--royal-border)] pt-4"
                  >
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => {
                        setCurrentPage((p) => Math.max(1, p - 1))
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--royal-border)] bg-[var(--royal-surface)] px-3 text-[13px] font-medium text-[var(--royal-ink)] transition-colors hover:border-[var(--royal-accent)] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Anterior
                    </button>

                    <div className="flex flex-wrap items-center gap-1">
                      {pageNumbers.map((pageNum, idx) =>
                        pageNum === '...' ? (
                          <span
                            key={`dots-${idx}`}
                            className="px-2 text-[13px] text-[var(--royal-subtle)]"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => {
                              setCurrentPage(pageNum)
                              window.scrollTo({ top: 0, behavior: 'smooth' })
                            }}
                            className={`tabular-nums h-8 min-w-[32px] rounded-lg px-2 text-[12.5px] font-medium transition-colors ${
                              currentPage === pageNum
                                ? 'bg-[var(--royal-accent)] text-white'
                                : 'text-[var(--royal-muted)] hover:bg-[var(--royal-surface-hover)] hover:text-[var(--royal-ink)]'
                            }`}
                          >
                            {pageNum}
                          </button>
                        ),
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => {
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--royal-border)] bg-[var(--royal-surface)] px-3 text-[13px] font-medium text-[var(--royal-ink)] transition-colors hover:border-[var(--royal-accent)] disabled:opacity-40"
                    >
                      Siguiente
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </nav>
                )}
              </div>
            )}

            {activeTab === 'collection' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--royal-border)] pb-4">
                  <div>
                    <h1 className="text-[22px] font-bold tracking-tight text-[var(--royal-ink)]">
                      Mi Colección
                    </h1>
                    <p className="mt-0.5 text-[13.5px] text-[var(--royal-muted)]">
                      Especies capturadas y guardadas localmente en tu Pokédex Royal.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="tabular-nums rounded-lg border border-[var(--royal-border)] bg-[var(--royal-surface)] px-2.5 py-1 text-[12px] font-medium text-[var(--royal-accent)]">
                      {collectionIds.length} / {TOTAL_SPECIES}
                    </span>
                    {collectionIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setCollectionIds([])}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--royal-border)] bg-[var(--royal-surface)] px-2.5 text-[12px] font-medium text-[var(--royal-muted)] hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Vaciar
                      </button>
                    )}
                  </div>
                </div>

                {collectionLoading ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {collectionIds.map((id) => (
                      <div
                        key={id}
                        className="h-[274px] rounded-2xl border border-[var(--royal-border)] bg-[var(--royal-surface)]"
                      />
                    ))}
                  </div>
                ) : collectionItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--royal-border-strong)] bg-[var(--royal-surface)] py-16 text-center">
                    <PokeballMark
                      caught={false}
                      size={38}
                      className="text-[var(--royal-accent)]"
                    />
                    <h2 className="mt-3 text-[16px] font-semibold text-[var(--royal-ink)]">
                      Tu colección está vacía
                    </h2>
                    <p className="mt-1 max-w-sm text-[13px] text-[var(--royal-muted)]">
                      Toca el ícono de Pokéball en cualquier tarjeta del explorador para registrarlo aquí.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('explore')}
                      className="mt-4 rounded-xl bg-[var(--royal-accent)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--royal-accent-hover)]"
                    >
                      Explorar especies
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {collectionItems.map((pokemon) => (
                      <PokemonCard
                        key={pokemon.id}
                        pokemon={pokemon}
                        isCaught
                        onToggleCatch={toggleCatch}
                        onSelect={setSelectedPokemon}
                        animatedMode={animatedCards}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'compare' && (
              <CompareView
                speciesIndex={speciesIndex}
                initialLeftId={compareLeftId}
                onSelectPokemon={setSelectedPokemon}
              />
            )}

            {activeTab === 'about' && (
              <AboutView onSelectPokemonId={handleOpenPokemonById} />
            )}
          </main>
        </div>
      </div>

      {/* Detail Slide-over Drawer */}
      <PokemonDetailDrawer
        pokemon={selectedPokemon}
        isCaught={
          selectedPokemon ? collectionIds.includes(selectedPokemon.id) : false
        }
        onToggleCatch={toggleCatch}
        onClose={() => setSelectedPokemon(null)}
        onSelectPokemonId={handleOpenPokemonById}
        onSendToCompare={(id) => {
          setCompareLeftId(id)
          setSelectedPokemon(null)
          setActiveTab('compare')
        }}
      />
    </div>
  )
}

export default App
