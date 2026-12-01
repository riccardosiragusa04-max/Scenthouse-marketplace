import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { BadgeCheck, ChevronLeft, Clock, Star } from 'lucide-react'
import { ListingCard, LogoMark } from '@/components/listing-card'
import { allListings, forumThreads, getMember, reviews, sellerLevel, sellerLevels } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/membri/$memberId')({
  loader: ({ params }) => {
    const m = getMember(params.memberId)
    if (!m) throw notFound()
    return m
  },
  head: ({ loaderData }) => ({ meta: loaderData ? [{ title: `${loaderData.handle} · Scent House` }] : [] }),
  component: MemberPage,
})

/** Public profile: the history that makes a seller recognisable as reliable (ch. 4.3 and 4.4). */
function MemberPage() {
  const m = Route.useLoaderData()
  const level = sellerLevel(m)
  const active = allListings().filter((l) => l.sellerId === m.id)
  const memberReviews = reviews.filter((r) => r.memberId === m.id)
  const posts = forumThreads.filter((t) => t.posts.some((p) => p.author === m.handle))

  return (
    <div className="mx-auto max-w-content px-4 pt-8 sm:px-6">
      <Link to="/marketplace" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="size-4" /> Marketplace</Link>
      <header className="mt-8 grid gap-8 border-b border-border pb-10 md:grid-cols-[auto_1fr_auto] md:items-center">
        <div className="font-display grid size-24 place-items-center rounded-full bg-accent text-5xl uppercase">{m.handle[0]}</div>
        <div>
          <h1 className="text-5xl">{m.name ?? m.handle}</h1>
          {m.name && <p className="mt-1 text-sm text-muted-foreground">@{m.handle}</p>}
          <p className="mt-2 text-sm text-muted-foreground">{m.city} · membro dal {m.memberSince} · famiglie preferite: {m.favouriteFamilies.join(', ')}</p>
          <p className="mt-3 max-w-xl">{m.bio}</p>
          <p className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
            {m.identityVerified && <span className="flex items-center gap-1"><BadgeCheck className="size-4 text-bronze" /> Identità verificata dal fornitore dei pagamenti</span>}
            <span className="flex items-center gap-1"><Clock className="size-4" /> Ultimo accesso: {m.lastSeen}</span>
          </p>
        </div>
        <div className="flex items-center gap-3 border border-border bg-card px-5 py-4">
          <LogoMark className="h-12 w-auto" />
          <div>
            <p className="eyebrow text-bronze">Venditore {level.level.toLowerCase()}</p>
            <p className="text-xs text-muted-foreground">{level.next ? `${level.salesToNext} vendite al livello ${level.next.level.toLowerCase()}` : 'Livello massimo'}</p>
          </div>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-2 border border-border sm:grid-cols-4">
        <Stat value={m.salesCompleted} label="Vendite concluse" />
        <Stat value={<span className="inline-flex items-center gap-1">{m.rating.toFixed(2).replace('.', ',')}<Star className="size-4 fill-current text-bronze" /></span>} label={`${m.reviewCount} valutazioni`} />
        <Stat value={m.verificationsPassed} label="Verifiche superate" />
        <Stat value={active.length} label="Annunci attivi" />
      </div>

      <ol className="mt-6 flex gap-2" aria-label="Livelli">
        {sellerLevels.map((l) => (
          <li key={l.level} className={cn('flex-1 border-t-2 pt-2 text-xs', l.level === level.level ? 'border-bronze text-foreground' : 'border-border text-muted-foreground')}>{l.level}</li>
        ))}
      </ol>

      {active.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-8 text-4xl">In vendita</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">{active.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
        </section>
      )}

      <section className="mt-16 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="mb-6 text-3xl">Valutazioni</h2>
          <ul className="space-y-5">
            {memberReviews.map((r) => (
              <li key={r.id} className="border-b border-border pb-5 text-sm">
                <p className="text-xs text-muted-foreground"><span className="text-bronze">{'★'.repeat(r.rating)}</span> {r.author}, {r.role} · {r.date.split('-').reverse().join('/')}</p>
                <p className="mt-1">{r.text}</p>
              </li>
            ))}
            {memberReviews.length === 0 && <li className="text-sm text-muted-foreground">Ancora nessuna valutazione.</li>}
          </ul>
        </div>
        <div>
          <h2 className="mb-6 text-3xl">Nel forum</h2>
          <ul className="space-y-3 text-sm">
            {posts.map((t) => <li key={t.id}><Link to="/forum/$threadId" params={{ threadId: t.id }} className="hover:text-bronze">{t.title}</Link></li>)}
            {posts.length === 0 && <li className="text-muted-foreground">Nessuna discussione.</li>}
          </ul>
        </div>
      </section>
    </div>
  )
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="border-r border-b border-border p-5 last:border-r-0 sm:border-b-0">
      <p className="font-display text-3xl">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}
