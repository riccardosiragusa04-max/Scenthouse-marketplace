import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { Bell, ChevronLeft, Heart } from 'lucide-react'
import { toast } from 'sonner'
import { ListingCard } from '@/components/listing-card'
import { Button } from '@/components/ui/button'
import { allListings, articles, catalogue, communityRequests, forumThreads, formatEUR, getCatalogueEntry, highRiskBrands, imageUrl, priceReference } from '@/lib/fixtures'

export const Route = createFileRoute('/profumi/$perfumeId')({
  loader: ({ params }) => {
    const p = getCatalogueEntry(params.perfumeId)
    if (!p) throw notFound()
    return p
  },
  head: ({ loaderData }) => ({ meta: loaderData ? [{ title: `${loaderData.brand} ${loaderData.name} · Database Scent House` }] : [] }),
  component: PerfumePage,
})

function PerfumePage() {
  const p = Route.useLoaderData()
  const forSale = allListings().filter((l) => l.catalogueId === p.id)
  const ref = priceReference(p.id, 100)!
  const ref70 = priceReference(p.id, 70)!
  const related = articles.filter((a) => a.catalogueIds.includes(p.id))
  const threads = forumThreads.filter((t) => t.catalogueId === p.id)
  const requests = communityRequests.filter((r) => r.catalogueId === p.id)
  const sameFamily = catalogue.filter((c) => c.family === p.family && c.id !== p.id).slice(0, 6)

  return (
    <div className="mx-auto max-w-content px-4 pt-8 sm:px-6">
      <Link to="/profumi" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="size-4" /> Database profumi</Link>
      <div className="mt-6 grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <div>
          <img src={imageUrl(p.image, 1000, 1000)} alt={`${p.brand} ${p.name}`} className="aspect-square w-full object-cover" />
          <p className="mt-2 text-xs text-muted-foreground">Immagine illustrativa.</p>
        </div>
        <div>
          <p className="eyebrow text-muted-foreground">{p.brand}</p>
          <h1 className="mt-2 text-4xl leading-tight sm:text-5xl xl:text-6xl">{p.name}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{p.concentration} · {p.sizeMl} ml{p.year ? ` · ${p.year}` : ''}</p>

          <dl className="mt-8 grid grid-cols-[9rem_1fr] gap-y-3 border-y border-border py-6 text-sm">
            <dt className="text-muted-foreground">Famiglia</dt><dd>{p.family}</dd>
            <dt className="text-muted-foreground">Note principali</dt><dd>{p.notes.join(', ')}</dd>
            <dt className="text-muted-foreground">Listino indicativo</dt><dd>{formatEUR(p.retailPrice)} <span className="text-muted-foreground">(flacone pieno, da verificare)</span></dd>
            <dt className="text-muted-foreground">Usato, riferimento</dt><dd>{formatEUR(ref.low)}–{formatEUR(ref.high)} pieno · {formatEUR(ref70.low)}–{formatEUR(ref70.high)} al 70%</dd>
            <dt className="text-muted-foreground">Verifica</dt><dd>{highRiskBrands.includes(p.brand) ? 'Marchio tra i più contraffatti: verifica frequente' : 'Su richiesta o in base al rischio'}</dd>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button className="rounded-full" onClick={() => toast('Aggiunto alla lista dei desideri', { description: 'Ti scriviamo via mail quando un flacone arriva nel marketplace.' })}><Heart /> Lista dei desideri</Button>
            <Button variant="outline" className="rounded-full" onClick={() => toast('Avviso attivato', { description: `Riceverai una mail per ogni nuovo annuncio di ${p.name}.` })}><Bell /> Avvisami</Button>
            <Button asChild variant="outline" className="rounded-full"><Link to="/vendi" search={{ catalogo: p.id }}>Ce l’ho, lo vendo</Link></Button>
          </div>

          {(related.length > 0 || threads.length > 0 || requests.length > 0) && (
            <div className="mt-10 space-y-3 text-sm">
              {related.map((a) => <Link key={a.id} to="/news/$articleId" params={{ articleId: a.id }} className="block hover:text-bronze">News · {a.title}</Link>)}
              {threads.map((t) => <Link key={t.id} to="/forum/$threadId" params={{ threadId: t.id }} className="block hover:text-bronze">Forum · {t.title}</Link>)}
              {requests.map((r) => <Link key={r.id} to="/richieste" className="block hover:text-bronze">Richiesta di {r.author} · {r.detail}</Link>)}
            </div>
          )}
        </div>
      </div>

      <section className="mt-20">
        <h2 className="mb-8 text-4xl">{forSale.length ? 'In vendita ora' : 'Nessun flacone in vendita ora'}</h2>
        {forSale.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">{forSale.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
        ) : (
          <p className="text-muted-foreground">Attiva l’avviso o pubblica una richiesta alla community: chi lo ha potrà risponderti.</p>
        )}
      </section>

      <section className="mt-20">
        <h2 className="mb-6 text-3xl">Della stessa famiglia</h2>
        <ul className="flex flex-wrap gap-2">
          {sameFamily.map((c) => (
            <li key={c.id}><Link to="/profumi/$perfumeId" params={{ perfumeId: c.id }} className="inline-block rounded-full border border-border px-3 py-1 text-sm hover:border-bronze">{c.brand} {c.name}</Link></li>
          ))}
        </ul>
      </section>
    </div>
  )
}
