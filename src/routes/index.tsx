import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, BookOpen, CalendarDays, Library, MessageSquareText, MessagesSquare, Search, ShoppingBag, UserRound } from 'lucide-react'
import { useState } from 'react'
import { ListingCard } from '@/components/listing-card'
import { NewsletterForm } from '@/components/newsletter'
import { RawMaterialsHero } from '@/components/raw-materials-hero'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { articles, catalogue, communityRequests, events, formatEUR, forumThreads, getCatalogueEntry, imageUrl, listings, memberChat, recentListings } from '@/lib/fixtures'

export const Route = createFileRoute('/')({
  component: Home,
})

/** Site home (ch. 5): Scent House as a whole, community and marketplace. */
function Home() {
  const recent = recentListings(4)
  const nextEvent = events[0]
  const tiles = [
    { to: '/marketplace', label: 'Marketplace', text: `${listings.length} flaconi in vendita`, icon: ShoppingBag },
    { to: '/news', label: 'News', text: `${articles.length} articoli e approfondimenti`, icon: BookOpen },
    { to: '/forum', label: 'Forum', text: `${forumThreads.length} discussioni attive e chat`, icon: MessagesSquare },
    { to: '/profumi', label: 'Database profumi', text: `${catalogue.length} profumi dalla A alla Z`, icon: Library },
    { to: '/eventi', label: 'Eventi', text: `${events.length} incontri in programma`, icon: CalendarDays },
    { to: '/area-personale', label: 'Area personale', text: 'Guardaroba, desideri, ordini', icon: UserRound },
  ] as const

  return (
    <>
      <section className="mx-auto max-w-content px-4 pt-6 sm:px-6 md:pt-8">
        <RawMaterialsHero className="min-h-[34rem] border border-border md:min-h-[38rem]">
          <div className="relative z-10 flex min-h-[34rem] flex-col justify-center p-6 sm:p-12 md:min-h-[38rem] md:max-w-[52%]">
            <p className="eyebrow mb-5 text-bronze">Testa, cuore, fondo</p>
            <h1 className="text-[2.8rem] leading-[1.02] sm:text-6xl lg:text-7xl">
              La casa della <em className="font-normal">profumeria di nicchia.</em>
            </h1>
            <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
              Una community che racconta i profumi, li confronta e li custodisce. E un marketplace dove i flaconi cambiano casa con
              regole condivise e garanzie vere.
            </p>
            <HeroSearch />
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full">
                <Link to="/vendi">Vendi un flacone <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/marketplace">Esplora il marketplace</Link>
              </Button>
            </div>
          </div>
        </RawMaterialsHero>
      </section>

      {/* Sections */}
      <section aria-label="Sezioni di Scent House" className="mx-auto mt-10 max-w-content px-4 sm:px-6">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {tiles.map((t) => (
            <li key={t.label}>
              <Link to={t.to} className="group flex h-full flex-col gap-6 border border-border bg-card p-5 transition-colors hover:border-bronze motion-reduce:transition-none">
                <t.icon className="size-6 text-bronze" strokeWidth={1.4} aria-hidden />
                <span>
                  <span className="font-display block text-xl">{t.label}</span>
                  <span className="text-xs text-muted-foreground">{t.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <SectionHead eyebrow="Marketplace" title="Annunci più recenti" to="/marketplace" cta="Tutti gli annunci" />
      <div className="mx-auto grid max-w-content grid-cols-2 gap-x-4 gap-y-10 px-4 sm:gap-x-6 sm:px-6 lg:grid-cols-4">
        {recent.map((l, i) => <ListingCard key={l.id} listing={l} priority={i < 2} />)}
      </div>

      <SectionHead eyebrow="Dalla community" title="Chi cerca che cosa" to="/richieste" cta="Tutte le richieste" />
      <ul className="mx-auto grid max-w-content gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {communityRequests.map((r) => (
          <li key={r.id} className="flex flex-col border border-border bg-card p-5">
            <p className="eyebrow text-muted-foreground">{r.author} · {r.createdAt}</p>
            <h3 className="font-display mt-3 text-2xl leading-tight">{r.title}</h3>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">{r.detail}</p>
            <p className="mt-4 flex items-center justify-between text-xs">
              <span>{r.maxPrice ? `Fino a ${formatEUR(r.maxPrice)}` : 'Prezzo da proporre'}</span>
              <span className="inline-flex items-center gap-1 text-muted-foreground"><MessageSquareText className="size-3.5" />{r.responses}</span>
            </p>
          </li>
        ))}
      </ul>

      <SectionHead eyebrow="News" title="Sui profumi che circolano ora" to="/news" cta="Tutte le news" />
      <div className="mx-auto grid max-w-content gap-8 px-4 sm:px-6 md:grid-cols-3">
        {articles.slice(0, 3).map((a) => {
          const perfume = a.catalogueIds[0] ? getCatalogueEntry(a.catalogueIds[0]) : undefined
          return (
            <article key={a.id} className="group">
              <Link to="/news/$articleId" params={{ articleId: a.id }}>
                <img src={imageUrl(a.image, 800, 560)} alt="" className="aspect-[10/7] w-full object-cover opacity-90 transition-opacity group-hover:opacity-100" loading="lazy" />
                <p className="eyebrow mt-4 text-bronze">{a.section}</p>
                <h3 className="font-display mt-2 text-2xl leading-tight">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
              </Link>
              {perfume && (
                <Link to="/profumi/$perfumeId" params={{ perfumeId: perfume.id }} className="mt-3 inline-block text-sm underline underline-offset-4">
                  {perfume.brand} {perfume.name} nel database
                </Link>
              )}
            </article>
          )
        })}
      </div>

      <section className="mx-auto mt-24 grid max-w-content gap-6 px-4 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="eyebrow mb-2 text-muted-foreground">Forum</p>
              <h2 className="text-4xl sm:text-5xl">Se ne parla nel forum</h2>
            </div>
            <Link to="/forum" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">Vai al forum <ArrowRight className="size-4" /></Link>
          </div>
          <ul className="divide-y divide-border border-y border-border">
            {forumThreads.slice(0, 3).map((t) => (
              <li key={t.id}>
                <Link to="/forum/$threadId" params={{ threadId: t.id }} className="flex items-center justify-between gap-4 py-4 hover:text-bronze">
                  <span>
                    <span className="eyebrow block text-muted-foreground">{t.category}</span>
                    <span className="font-display text-xl">{t.title}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{t.posts.length} messaggi · {t.lastActivity}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <aside className="border border-border bg-card p-6" aria-label="Chat dei membri">
          <p className="eyebrow mb-4 text-bronze">Chat dei membri · ora</p>
          <ul className="space-y-3 text-sm">
            {memberChat.slice(-3).map((m, i) => (
              <li key={i}><span className="font-medium">{m.author}</span> <span className="text-muted-foreground">{m.text}</span></li>
            ))}
          </ul>
          <Button asChild variant="outline" size="sm" className="mt-5 rounded-full"><Link to="/forum" hash="chat">Entra in chat</Link></Button>
        </aside>
      </section>

      <section className="mx-auto mt-24 grid max-w-content gap-6 px-4 sm:px-6 md:grid-cols-2">
        <Link to="/eventi" className="group grid grid-cols-[8rem_1fr] gap-5 border border-border bg-card p-5 hover:border-bronze sm:grid-cols-[11rem_1fr]">
          <img src={imageUrl(nextEvent.image, 360, 360)} alt="" className="aspect-square w-full object-cover" loading="lazy" />
          <div>
            <p className="eyebrow text-bronze">Prossimo evento · {nextEvent.format}</p>
            <h2 className="font-display mt-2 text-3xl">{nextEvent.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{nextEvent.date} · {nextEvent.city} · {formatEUR(nextEvent.price)}</p>
            <p className="mt-3 text-sm text-muted-foreground">{nextEvent.seatsLeft} posti rimasti{nextEvent.memberPresale ? ' · prelazione per i membri' : ''}</p>
          </div>
        </Link>
        <div className="border border-border bg-card p-6">
          <p className="eyebrow text-bronze">Newsletter</p>
          <h2 className="font-display mt-2 mb-4 text-3xl">Le novità, senza algoritmi</h2>
          <NewsletterForm />
        </div>
      </section>
    </>
  )
}

function HeroSearch() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  return (
    <form
      role="search"
      className="relative mt-8 max-w-md"
      onSubmit={(e) => {
        e.preventDefault()
        navigate({ to: '/cerca', search: q.trim() ? { q: q.trim() } : {} })
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Cerca un profumo per nome o marchio"
        aria-label="Cerca un profumo per nome o marchio"
        className="h-12 rounded-full border-border bg-background/70 pl-12 text-base"
      />
    </form>
  )
}

function SectionHead({ eyebrow, title, to, cta }: { eyebrow: string; title: string; to: '/marketplace' | '/richieste' | '/news'; cta: string }) {
  return (
    <div className="mx-auto mt-24 mb-8 flex max-w-content items-end justify-between gap-4 px-4 sm:px-6">
      <div>
        <p className="eyebrow mb-2 text-muted-foreground">{eyebrow}</p>
        <h2 className="text-4xl sm:text-5xl">{title}</h2>
      </div>
      <Link to={to} className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        {cta} <ArrowRight className="size-4" />
      </Link>
    </div>
  )
}
