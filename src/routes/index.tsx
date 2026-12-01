import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, MessageSquareText, Search } from 'lucide-react'
import { useState } from 'react'
import { ListingCard } from '@/components/listing-card'
import { NewsletterForm } from '@/components/newsletter'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { articles, catalogue, communityRequests, events, formatEUR, forumThreads, getCatalogueEntry, imageOf, imageUrl, listings, memberChat, recentListings } from '@/lib/fixtures'

export const Route = createFileRoute('/')({
  component: Home,
})

/** Site home (ch. 5): one big announcement of new arrivals, then Scent House as a whole. */
function Home() {
  const recent = recentListings(4)
  const arrivals = catalogue.filter((c) => c.isNew)
  const lead = getCatalogueEntry('giardini-oro-e-miele-100')!
  const nextEvent = events[0]
  const sections = [
    { to: '/marketplace', label: 'Marketplace', text: `${listings.length} flaconi in vendita` },
    { to: '/news', label: 'News', text: `${articles.length} articoli` },
    { to: '/forum', label: 'Forum', text: `${forumThreads.length} discussioni` },
    { to: '/profumi', label: 'Database', text: `${catalogue.length} profumi` },
    { to: '/eventi', label: 'Eventi', text: `${events.length} in calendario` },
    { to: '/area-personale', label: 'Area personale', text: 'Guardaroba e desideri' },
  ] as const

  return (
    <>
      {/* Announcement, poster-style */}
      <section className="mx-auto max-w-content px-4 pt-8 sm:px-6 md:pt-12">
        <p className="eyebrow mb-4 text-muted-foreground">Nuovi arrivi · dicembre 2026</p>
        <h1 className="text-[3.2rem] sm:text-7xl lg:text-[8.5rem]">{lead.name}</h1>
        <p className="font-display mt-3 max-w-3xl text-xl font-semibold sm:text-3xl">
          di {lead.brand} è arrivato su Scent House, insieme alle novità di Björk &amp; Berries e Maison Crivelli
        </p>

        <Link to="/profumi/$perfumeId" params={{ perfumeId: lead.id }} className="group mt-8 block">
          <div className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
            {arrivals.map((c, i) => (
              <figure key={c.id} className="relative bg-product">
                <img src={imageUrl(c.image, 600)} alt={`${c.brand} ${c.name}`} className="aspect-[3/4] w-full transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none" loading={i < 2 ? 'eager' : 'lazy'} />
                <figcaption className="absolute bottom-3 left-3 text-[0.7rem] font-medium tracking-[0.12em] text-[oklch(0.18_0.022_258)] uppercase">
                  {c.brand} · {c.name}
                </figcaption>
              </figure>
            ))}
          </div>
        </Link>
      </section>

      {/* Search and sell, right below (ch. 5) */}
      <section aria-label="Cerca o vendi" className="mx-auto max-w-content px-4 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-border py-6 md:flex-row md:items-center">
          <HomeSearch />
          <Button asChild size="lg" className="h-12 rounded-full px-6 text-xs font-semibold tracking-[0.12em] uppercase">
            <Link to="/vendi">Vendi un flacone <ArrowRight /></Link>
          </Button>
        </div>
      </section>

      {/* Sections */}
      <nav aria-label="Sezioni di Scent House" className="mx-auto max-w-content px-4 sm:px-6">
        <ul className="grid grid-cols-2 border-b border-border md:grid-cols-3 lg:grid-cols-6">
          {sections.map((s) => (
            <li key={s.label} className="border-border lg:border-r lg:last:border-r-0">
              <Link to={s.to} className="group flex h-full items-start justify-between gap-2 py-6 lg:px-5 lg:first:pl-0">
                <span>
                  <span className="font-display block text-lg font-bold tracking-tight uppercase">{s.label}</span>
                  <span className="text-xs text-muted-foreground">{s.text}</span>
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <SectionHead eyebrow="Marketplace" title="Annunci più recenti" to="/marketplace" cta="Tutti gli annunci" />
      <div className="mx-auto grid max-w-content grid-cols-2 gap-x-4 gap-y-10 px-4 sm:gap-x-6 sm:px-6 lg:grid-cols-4">
        {recent.map((l, i) => <ListingCard key={l.id} listing={l} priority={i < 2} />)}
      </div>

      <SectionHead eyebrow="Dalla community" title="Chi cerca che cosa" to="/richieste" cta="Tutte le richieste" />
      <ul className="mx-auto grid max-w-content gap-px border-y border-border bg-border px-0 sm:grid-cols-2 lg:grid-cols-4">
        {communityRequests.map((r) => {
          const c = r.catalogueId ? getCatalogueEntry(r.catalogueId) : undefined
          return (
            <li key={r.id} className="flex gap-4 bg-background p-5">
              {c && <img src={imageUrl(c.image, 160)} alt="" className="h-24 w-[4.5rem] shrink-0" loading="lazy" />}
              <div className="flex flex-col">
                <p className="eyebrow text-muted-foreground">{r.author}</p>
                <h3 className="font-display mt-2 text-base leading-tight font-bold">{r.title}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">{r.detail}</p>
                <p className="mt-3 flex items-center gap-3 text-xs">
                  <span>{r.maxPrice ? `Fino a ${formatEUR(r.maxPrice)}` : 'Prezzo da proporre'}</span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground"><MessageSquareText className="size-3.5" />{r.responses}</span>
                </p>
              </div>
            </li>
          )
        })}
      </ul>

      <SectionHead eyebrow="News" title="Sui profumi che circolano ora" to="/news" cta="Tutte le news" />
      <div className="mx-auto grid max-w-content gap-8 px-4 sm:px-6 md:grid-cols-3">
        {articles.slice(0, 3).map((a) => {
          const perfume = a.catalogueIds[0] ? getCatalogueEntry(a.catalogueIds[0]) : undefined
          return (
            <article key={a.id} className="group">
              <Link to="/news/$articleId" params={{ articleId: a.id }}>
                <img src={imageUrl(a.image, 600)} alt="" className="aspect-[4/3] w-full border border-border" loading="lazy" />
                <p className="eyebrow mt-4 text-muted-foreground">{a.section}</p>
                <h3 className="font-display mt-2 text-xl leading-tight font-bold group-hover:underline">{a.title}</h3>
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
              <h2 className="text-3xl font-bold uppercase sm:text-4xl">Se ne parla nel forum</h2>
            </div>
            <Link to="/forum" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">Vai al forum <ArrowRight className="size-4" /></Link>
          </div>
          <ul className="divide-y divide-border border-y border-border">
            {forumThreads.slice(0, 3).map((t) => (
              <li key={t.id}>
                <Link to="/forum/$threadId" params={{ threadId: t.id }} className="flex items-center justify-between gap-4 py-4 hover:underline">
                  <span>
                    <span className="eyebrow block text-muted-foreground">{t.category}</span>
                    <span className="font-display text-lg font-semibold">{t.title}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{t.posts.length} messaggi · {t.lastActivity}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <aside className="border border-border bg-card p-6" aria-label="Chat dei membri">
          <p className="eyebrow mb-4 text-muted-foreground">Chat dei membri · ora</p>
          <ul className="space-y-3 text-sm">
            {memberChat.slice(-3).map((m, i) => (
              <li key={i}><span className="font-semibold">{m.author}</span> <span className="text-muted-foreground">{m.text}</span></li>
            ))}
          </ul>
          <Button asChild variant="outline" size="sm" className="mt-5 rounded-full"><Link to="/forum" hash="chat">Entra in chat</Link></Button>
        </aside>
      </section>

      <section className="mx-auto mt-24 grid max-w-content gap-6 px-4 sm:px-6 md:grid-cols-2">
        <Link to="/eventi" className="group grid grid-cols-[7rem_1fr] gap-5 border border-border bg-card p-5 hover:border-foreground sm:grid-cols-[9rem_1fr]">
          <img src={imageUrl(imageOf(nextEvent.catalogueIds[0]), 300)} alt="" className="aspect-[3/4] w-full" loading="lazy" />
          <div>
            <p className="eyebrow text-muted-foreground">Prossimo evento · {nextEvent.format}</p>
            <h2 className="font-display mt-2 text-2xl font-bold uppercase">{nextEvent.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{nextEvent.date} · {nextEvent.city} · {nextEvent.price ? formatEUR(nextEvent.price) : 'Gratuito'}</p>
            <p className="mt-3 text-sm text-muted-foreground">{nextEvent.seatsLeft} posti rimasti{nextEvent.memberPresale ? ' · prelazione per i membri' : ''}</p>
          </div>
        </Link>
        <div className="border border-border bg-card p-6">
          <p className="eyebrow text-muted-foreground">Newsletter</p>
          <h2 className="font-display mt-2 mb-4 text-2xl font-bold uppercase">Le novità, senza algoritmi</h2>
          <NewsletterForm />
        </div>
      </section>
    </>
  )
}

function HomeSearch() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  return (
    <form
      role="search"
      className="relative flex-1"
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
        className="h-12 rounded-full bg-secondary pl-12 text-base"
      />
    </form>
  )
}

function SectionHead({ eyebrow, title, to, cta }: { eyebrow: string; title: string; to: '/marketplace' | '/richieste' | '/news'; cta: string }) {
  return (
    <div className="mx-auto mt-24 mb-8 flex max-w-content items-end justify-between gap-4 px-4 sm:px-6">
      <div>
        <p className="eyebrow mb-2 text-muted-foreground">{eyebrow}</p>
        <h2 className="text-3xl font-bold uppercase sm:text-4xl">{title}</h2>
      </div>
      <Link to={to} className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        {cta} <ArrowRight className="size-4" />
      </Link>
    </div>
  )
}
