import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { articleSections, articles, imageUrl, type ArticleSection } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/news/')({
  validateSearch: (s: Record<string, unknown>): { filone?: ArticleSection } => ({
    filone: articleSections.find((x) => x === s.filone),
  }),
  head: () => ({ meta: [{ title: 'News · Scent House' }] }),
  component: NewsPage,
})

/** The editorial part (ch. 4.3): four lines — olfactory culture, brands and people, trading culture, community. */
function NewsPage() {
  const { filone } = Route.useSearch()
  const navigate = useNavigate({ from: '/news/' })
  const list = articles.filter((a) => !filone || a.section === filone)
  const [lead, ...rest] = list

  return (
    <div className="mx-auto max-w-content px-4 pt-10 sm:px-6 md:pt-14">
      <p className="eyebrow mb-3 text-bronze">Magazine</p>
      <h1 className="text-5xl md:text-6xl xl:text-7xl">News e approfondimenti</h1>
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filoni">
        {[undefined, ...articleSections].map((sec) => (
          <button
            key={sec ?? 'tutti'}
            role="tab"
            aria-selected={filone === sec}
            onClick={() => navigate({ search: sec ? { filone: sec } : {}, replace: true })}
            className={cn('rounded-full border px-4 py-1.5 text-sm', filone === sec ? 'border-bronze text-foreground' : 'border-border text-muted-foreground hover:text-foreground')}
          >
            {sec ?? 'Tutti'}
          </button>
        ))}
      </div>

      {lead && (
        <Link to="/news/$articleId" params={{ articleId: lead.id }} className="group mt-10 grid gap-8 border-b border-border pb-12 md:grid-cols-[1.3fr_1fr] md:items-end">
          <img src={imageUrl(lead.image, 1200, 800)} alt="" className="aspect-[3/2] w-full object-cover" />
          <div>
            <p className="eyebrow text-bronze">{lead.section}</p>
            <h2 className="font-display mt-3 text-4xl leading-tight group-hover:text-bronze sm:text-5xl">{lead.title}</h2>
            <p className="mt-4 text-muted-foreground">{lead.excerpt}</p>
            <p className="mt-4 text-xs text-muted-foreground">{lead.author} · {lead.date} · {lead.minutes} min di lettura</p>
          </div>
        </Link>
      )}

      <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((a) => (
          <Link key={a.id} to="/news/$articleId" params={{ articleId: a.id }} className="group">
            <img src={imageUrl(a.image, 800, 560)} alt="" className="aspect-[10/7] w-full object-cover" loading="lazy" />
            <p className="eyebrow mt-4 text-bronze">{a.section}</p>
            <h3 className="font-display mt-2 text-2xl leading-tight group-hover:text-bronze">{a.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{a.excerpt}</p>
            <p className="mt-3 text-xs text-muted-foreground">{a.date} · {a.minutes} min</p>
          </Link>
        ))}
      </div>
      {list.length === 0 && <p className="mt-12 text-muted-foreground">Nessun articolo in questo filone, per ora.</p>}
    </div>
  )
}
