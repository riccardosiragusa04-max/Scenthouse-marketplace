import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Lock, MessageSquareText, PackageCheck, Search, ShieldCheck } from 'lucide-react'
import { ListingCard, LogoMark } from '@/components/listing-card'
import { Button } from '@/components/ui/button'
import { allListings, articles, communityRequests, families, formatEUR, getCatalogueEntry, imageUrl, platformSettings, recentListings } from '@/lib/fixtures'

export const Route = createFileRoute('/marketplace')({
  head: () => ({ meta: [{ title: 'Marketplace · Scent House' }] }),
  component: MarketplaceHome,
})

/** Marketplace entry (ch. 5.2): open to anyone, recent listings next to requests and editorial content. */
function MarketplaceHome() {
  const recent = recentListings(8)
  const verified = allListings().filter((l) => l.verified).slice(0, 4)
  const traded = new Set(recent.map((l) => l.catalogueId))
  const related = articles.filter((a) => a.catalogueIds.some((id) => traded.has(id))).slice(0, 3)
  const s = platformSettings

  return (
    <>
      <section className="mx-auto max-w-content px-4 pt-10 sm:px-6 md:pt-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3 text-bronze">Marketplace</p>
            <h1 className="text-5xl leading-[1.02] sm:text-7xl">Flaconi che <em className="font-normal">cambiano casa.</em></h1>
            <p className="mt-5 max-w-lg text-muted-foreground">
              Profumi di nicchia usati o sigillati, venduti dai membri della community. Puoi sfogliare tutto senza registrarti: il profilo
              serve solo quando acquisti.
            </p>
          </div>
          <nav aria-label="Marketplace" className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="rounded-full"><Link to="/cerca"><Search /> Cerca con i filtri</Link></Button>
            <Button asChild variant="outline" className="rounded-full"><Link to="/richieste">Richieste</Link></Button>
            <Button asChild variant="outline" className="rounded-full"><Link to="/ordini">I miei ordini</Link></Button>
            <Button asChild className="rounded-full"><Link to="/vendi">Vendi un flacone</Link></Button>
          </nav>
        </div>

        <div className="mt-10 grid border-y border-border md:grid-cols-3">
          <Pillar icon={ShieldCheck} title="Verifica dove serve" text="Valore, marchio e livello del venditore decidono quando il flacone passa dagli specialisti. Puoi richiederla tu su qualsiasi annuncio." />
          <Pillar icon={Lock} title="Pagamento trattenuto" text={`Il venditore viene pagato quando confermi la ricezione, o dopo ${s.disputeWindowHours} ore dalla consegna senza contestazioni.`} />
          <Pillar icon={PackageCheck} title="Spedizione assicurata" text="Un operatore autorizzato al trasporto di profumi, con l’assicurazione già compresa nel prezzo che vedi." />
        </div>
      </section>

      <Shelf eyebrow="Novità" title="Annunci più recenti" listings={recent} priority />

      <section className="mx-auto mt-24 grid max-w-content gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="eyebrow mb-2 text-muted-foreground">Dalla community</p>
              <h2 className="text-4xl">Richieste dei membri</h2>
            </div>
            <Link to="/richieste" className="text-sm text-muted-foreground hover:text-foreground">Tutte</Link>
          </div>
          <ul className="divide-y divide-border border-y border-border">
            {communityRequests.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-4 py-4">
                <div>
                  <p className="font-display text-xl">{r.title}</p>
                  <p className="text-sm text-muted-foreground">{r.detail}</p>
                </div>
                <span className="shrink-0 text-right text-xs text-muted-foreground">
                  {r.maxPrice ? `fino a ${formatEUR(r.maxPrice)}` : '—'}
                  <span className="mt-1 flex items-center justify-end gap-1"><MessageSquareText className="size-3.5" />{r.responses}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mb-6">
            <p className="eyebrow mb-2 text-muted-foreground">News</p>
            <h2 className="text-4xl">Sui profumi in vendita ora</h2>
          </div>
          <ul className="space-y-5">
            {related.map((a) => (
              <li key={a.id}>
                <Link to="/news/$articleId" params={{ articleId: a.id }} className="group grid grid-cols-[7rem_1fr] gap-4">
                  <img src={imageUrl(a.image, 280, 200)} alt="" className="aspect-[7/5] w-full object-cover" loading="lazy" />
                  <span>
                    <span className="eyebrow block text-bronze">{a.section}</span>
                    <span className="font-display text-xl group-hover:text-bronze">{a.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {a.catalogueIds.map((id) => getCatalogueEntry(id)?.name).filter(Boolean).join(', ')}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-content px-4 sm:px-6">
        <div className="grid items-center gap-10 border border-border bg-card p-6 md:grid-cols-[auto_1fr] md:p-10">
          <LogoMark className="mx-auto h-40 w-auto" />
          <div className="max-w-2xl">
            <p className="eyebrow mb-3 text-bronze">Il sigillo</p>
            <h2 className="text-4xl leading-tight">Un controllo solo non basta. Ne mettiamo tre, uno sull’altro.</h2>
            <ol className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
              <li><span className="font-medium">I. Chi vende.</span> <span className="text-muted-foreground">Identità verificata e limiti che si allentano vendita dopo vendita.</span></li>
              <li><span className="font-medium">II. Che cosa si vende.</span> <span className="text-muted-foreground">Quattro foto obbligatorie, controllate dalla redazione.</span></li>
              <li><span className="font-medium">III. Il flacone in mano.</span> <span className="text-muted-foreground">Quando il rischio è alto, gli specialisti lo controllano prima che arrivi a te.</span></li>
            </ol>
          </div>
        </div>
      </section>

      <Shelf eyebrow="Con il sigillo Scent House" title="Già verificati" listings={verified} verifiedLink />

      <section className="mx-auto mt-24 max-w-content px-4 sm:px-6">
        <p className="eyebrow mb-3 text-muted-foreground">Esplora per famiglia olfattiva</p>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {families.map((f) => (
            <Link key={f} to="/cerca" search={{ famiglia: f }} className="font-display text-3xl text-foreground/60 transition-colors hover:text-foreground motion-reduce:transition-none sm:text-4xl">
              {f}
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

function Pillar({ icon: Icon, title, text }: { icon: typeof ShieldCheck; title: string; text: string }) {
  return (
    <div className="flex gap-4 border-border py-8 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0">
      <Icon className="mt-1 size-5 shrink-0 text-bronze" aria-hidden strokeWidth={1.5} />
      <div>
        <h2 className="text-xl">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
      </div>
    </div>
  )
}

function Shelf({ eyebrow, title, listings, priority, verifiedLink }: { eyebrow: string; title: string; listings: ReturnType<typeof allListings>; priority?: boolean; verifiedLink?: boolean }) {
  return (
    <section className="mx-auto mt-24 max-w-content px-4 sm:px-6">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-muted-foreground">{eyebrow}</p>
          <h2 className="text-4xl sm:text-5xl">{title}</h2>
        </div>
        <Link to="/cerca" search={verifiedLink ? { verifica: 'sigillo' as const } : {}} className="hidden items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground sm:inline-flex">
          Vedi tutti <ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {listings.map((l, i) => <ListingCard key={l.id} listing={l} priority={priority && i < 2} />)}
      </div>
    </section>
  )
}
