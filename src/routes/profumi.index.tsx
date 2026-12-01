import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { alphabet, catalogue, families, formatEUR, imageUrl, indexLetter, listings, type Family } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/profumi/')({
  validateSearch: (s: Record<string, unknown>): { q?: string; famiglia?: Family } => ({
    q: typeof s.q === 'string' && s.q.trim() ? s.q : undefined,
    famiglia: families.find((f) => f === s.famiglia),
  }),
  head: () => ({ meta: [{ title: 'Database profumi · Scent House' }] }),
  component: DatabasePage,
})

/** The perfume database: the catalogue of admitted brands, indexed A–Z by brand. */
function DatabasePage() {
  const { q, famiglia } = Route.useSearch()
  const navigate = useNavigate({ from: '/profumi/' })
  const term = q?.toLowerCase()
  const list = catalogue.filter((c) => (!term || `${c.brand} ${c.name} ${c.notes.join(' ')}`.toLowerCase().includes(term)) && (!famiglia || c.family === famiglia))
  const byLetter = alphabet.map((L) => ({ L, items: list.filter((c) => indexLetter(c.brand) === L).sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name)) }))
  const forSale = (id: string) => listings.filter((l) => l.catalogueId === id).length

  return (
    <div className="mx-auto max-w-content px-4 pt-10 sm:px-6 md:pt-14">
      <p className="eyebrow mb-3 text-bronze">Database</p>
      <h1 className="text-5xl sm:text-7xl">Database profumi</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        I marchi ammessi dalla redazione, dalla A alla Z: {catalogue.length} profumi con famiglia, note e prezzo di listino indicativo. Ogni scheda
        porta agli annunci in vendita e alla lista dei desideri.
      </p>

      <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            defaultValue={q}
            onChange={(e) => navigate({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
            placeholder="Marchio, profumo o nota"
            aria-label="Cerca nel database"
            className="h-11 rounded-full bg-secondary pl-11"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {families.map((f) => (
            <button
              key={f}
              aria-pressed={famiglia === f}
              onClick={() => navigate({ search: (p) => ({ ...p, famiglia: famiglia === f ? undefined : f }), replace: true })}
              className={cn('rounded-full border px-3 py-1 text-xs', famiglia === f ? 'border-bronze text-foreground' : 'border-border text-muted-foreground hover:text-foreground')}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <nav aria-label="Indice alfabetico" className="sticky top-[7.5rem] z-10 -mx-4 mt-8 flex flex-wrap justify-center gap-1 border-y border-border bg-background/95 px-4 py-2 backdrop-blur md:top-[7.25rem]">
        {byLetter.map(({ L, items }) =>
          items.length ? (
            <a key={L} href={`#lettera-${L}`} className="grid size-8 place-items-center rounded-full text-sm hover:bg-secondary hover:text-bronze">{L}</a>
          ) : (
            <span key={L} className="grid size-8 place-items-center text-sm text-muted-foreground/40" aria-hidden>{L}</span>
          ),
        )}
      </nav>

      <div className="mt-6 space-y-12">
        {byLetter.filter((g) => g.items.length).map(({ L, items }) => (
          <section key={L} id={`lettera-${L}`} className="scroll-mt-48">
            <h2 className="font-display border-b border-border pb-2 text-5xl text-bronze">{L}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((c) => (
                <li key={c.id}>
                  <Link to="/profumi/$perfumeId" params={{ perfumeId: c.id }} className="flex items-center gap-4 border border-border bg-card p-3 hover:border-bronze">
                    <img src={imageUrl(c.image, 120, 120)} alt="" className="size-16 object-cover" loading="lazy" />
                    <span className="min-w-0 flex-1">
                      <span className="eyebrow block truncate text-muted-foreground">{c.brand}</span>
                      <span className="font-display block truncate text-xl">{c.name}</span>
                      <span className="block text-xs text-muted-foreground">{c.family} · {c.sizeMl} ml · {formatEUR(c.retailPrice)}</span>
                    </span>
                    {forSale(c.id) > 0 && <span className="shrink-0 rounded-full border border-bronze/50 px-2 py-0.5 text-[0.7rem] text-bronze">{forSale(c.id)} in vendita</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {list.length === 0 && <p className="text-muted-foreground">Nessun profumo trovato. Puoi proporlo alla redazione dalla pagina Vendi.</p>}
      </div>
      <p className="mt-12 text-xs text-muted-foreground">
        Prezzi di listino indicativi per il flacone pieno, da verificare sui listini dei marchi. Le immagini sono illustrative. Per alcune lettere
        (Q, W, Y) non ci sono ancora marchi ammessi.
      </p>
    </div>
  )
}
