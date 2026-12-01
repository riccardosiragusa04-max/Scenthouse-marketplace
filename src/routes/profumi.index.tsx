import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { brands, catalogue, families, formatEUR, imageUrl, listings, sortKey, type Concentration, type Family } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

const concentrations: Concentration[] = ['Extrait de Parfum', 'Parfum', 'Eau de Parfum', 'Eau de Toilette', 'Eau de Cologne', 'Olio profumato']
const maxRetail = Math.ceil(Math.max(...catalogue.map((c) => c.retailPrice)) / 50) * 50

interface DbSearch {
  q?: string
  marchio?: string
  famiglia?: Family
  concentrazione?: Concentration
  prezzoMax?: number
}

export const Route = createFileRoute('/profumi/')({
  validateSearch: (s: Record<string, unknown>): DbSearch => ({
    q: typeof s.q === 'string' && s.q.trim() ? s.q : undefined,
    marchio: typeof s.marchio === 'string' && brands.includes(s.marchio) ? s.marchio : undefined,
    famiglia: families.find((f) => f === s.famiglia),
    concentrazione: concentrations.find((c) => c === s.concentrazione),
    prezzoMax: typeof s.prezzoMax === 'number' ? s.prezzoMax : typeof s.prezzoMax === 'string' && +s.prezzoMax > 0 ? +s.prezzoMax : undefined,
  }),
  head: () => ({ meta: [{ title: 'Database profumi · Scent House' }] }),
  component: DatabasePage,
})

const ALL = '__all'

/** The perfume database: admitted brands in order, two or three perfumes each, with filters. */
function DatabasePage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/profumi/' })
  const set = (patch: Partial<DbSearch>) => navigate({ search: (p) => ({ ...p, ...patch }), replace: true, resetScroll: false })
  const term = search.q?.toLowerCase()

  const list = catalogue.filter(
    (c) =>
      (!term || `${c.brand} ${c.name} ${c.notes.join(' ')}`.toLowerCase().includes(term)) &&
      (!search.marchio || c.brand === search.marchio) &&
      (!search.famiglia || c.family === search.famiglia) &&
      (!search.concentrazione || c.concentration === search.concentrazione) &&
      (!search.prezzoMax || c.retailPrice <= search.prezzoMax),
  )
  const groups = brands.map((b) => ({ brand: b, items: list.filter((c) => c.brand === b).sort((x, y) => x.name.localeCompare(y.name)) })).filter((g) => g.items.length)
  const forSale = (id: string) => listings.filter((l) => l.catalogueId === id).length
  const active = [search.q, search.marchio, search.famiglia, search.concentrazione, search.prezzoMax].filter(Boolean).length

  return (
    <div className="mx-auto max-w-content px-4 pt-10 sm:px-6 md:pt-14">
      <p className="eyebrow mb-3 text-muted-foreground">Database</p>
      <h1 className="text-5xl md:text-6xl xl:text-7xl">Database profumi</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        {brands.length} marchi ammessi dalla redazione, in ordine alfabetico, con {catalogue.length} profumi: famiglia, note principali e prezzo di
        listino indicativo. Ogni scheda porta agli annunci in vendita.
      </p>

      {/* Filters */}
      <div className="mt-8 grid gap-3 border-y border-border py-5 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            defaultValue={search.q}
            onChange={(e) => set({ q: e.target.value || undefined })}
            placeholder="Profumo, marchio o nota"
            aria-label="Cerca nel database"
            className="h-10 rounded-full bg-secondary pl-11"
          />
        </div>
        <FilterSelect label="Marchio" value={search.marchio} options={brands} onChange={(v) => set({ marchio: v })} />
        <FilterSelect label="Concentrazione" value={search.concentrazione} options={concentrations} onChange={(v) => set({ concentrazione: v as Concentration | undefined })} />
        <div className="flex items-center gap-3 px-1">
          <label htmlFor="prezzo" className="shrink-0 text-xs text-muted-foreground">Prezzo fino a</label>
          <input
            id="prezzo"
            type="range"
            min={50}
            max={maxRetail}
            step={10}
            value={search.prezzoMax ?? maxRetail}
            onChange={(e) => set({ prezzoMax: +e.target.value >= maxRetail ? undefined : +e.target.value })}
            className="w-full accent-[var(--foreground)]"
          />
          <span className="w-14 shrink-0 text-right text-sm">{search.prezzoMax ? formatEUR(search.prezzoMax) : 'Tutti'}</span>
        </div>
        <div className="flex flex-wrap gap-1.5 md:col-span-4" role="group" aria-label="Famiglia olfattiva">
          {families.map((f) => (
            <button
              key={f}
              aria-pressed={search.famiglia === f}
              onClick={() => set({ famiglia: search.famiglia === f ? undefined : f })}
              className={cn('rounded-full border px-3 py-1 text-xs', search.famiglia === f ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:text-foreground')}
            >
              {f}
            </button>
          ))}
          {active > 0 && (
            <button onClick={() => navigate({ search: {}, replace: true })} className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground underline underline-offset-4">
              <X className="size-3" /> Azzera filtri
            </button>
          )}
        </div>
      </div>

      {/* Brand index */}
      <nav aria-label="Marchi" className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {groups.map((g) => (
          <a key={g.brand} href={`#${slug(g.brand)}`} className="text-muted-foreground hover:text-foreground">{g.brand}</a>
        ))}
      </nav>

      <p className="mt-6 text-sm text-muted-foreground">{list.length} profumi · {groups.length} marchi</p>

      <div className="mt-6 space-y-14">
        {groups.map(({ brand, items }) => (
          <section key={brand} id={slug(brand)} className="scroll-mt-40">
            <div className="mb-5 flex items-baseline justify-between border-b border-foreground pb-2">
              <h2 className="text-2xl font-extrabold tracking-tight uppercase sm:text-3xl">{brand}</h2>
              <button onClick={() => set({ marchio: brand })} className="text-xs text-muted-foreground hover:text-foreground">
                {items.length} {items.length === 1 ? 'profumo' : 'profumi'}
              </button>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {items.map((c) => (
                <li key={c.id}>
                  <Link to="/profumi/$perfumeId" params={{ perfumeId: c.id }} className="group block">
                    <div className="relative border border-border">
                      <img src={imageUrl(c.image, 375)} alt={`${c.brand} ${c.name}`} className="aspect-[3/4] w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" loading="lazy" />
                      {forSale(c.id) > 0 && (
                        <span className="absolute top-2 left-2 rounded-full bg-[oklch(0.18_0.022_258)] px-2 py-0.5 text-[0.65rem] font-medium text-white">
                          {forSale(c.id)} in vendita
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-tight font-semibold">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.family} · {c.concentration} · {c.sizeMl} ml</p>
                    <p className="mt-1 text-sm">{formatEUR(c.retailPrice)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {list.length === 0 && <p className="text-muted-foreground">Nessun profumo con questi filtri. Prova ad allargare il prezzo o a togliere la famiglia.</p>}
      </div>
      <p className="mt-12 text-xs text-muted-foreground">
        Prezzi di listino indicativi per il flacone indicato, da verificare sui listini dei marchi. Foto dei flaconi: <Link to="/crediti" className="underline">crediti</Link>.
      </p>
    </div>
  )
}

const slug = (s: string) => sortKey(s).replace(/[^a-z0-9]+/g, '-')

function FilterSelect({ label, value, options, onChange }: { label: string; value?: string; options: string[]; onChange: (v?: string) => void }) {
  return (
    <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? undefined : v)}>
      <SelectTrigger className="h-10 w-full rounded-full" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{label}: tutti</SelectItem>
        {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}
