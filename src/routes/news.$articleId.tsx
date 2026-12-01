import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import { ListingCard } from '@/components/listing-card'
import { allListings, getArticle, getCatalogueEntry, imageUrl } from '@/lib/fixtures'

export const Route = createFileRoute('/news/$articleId')({
  loader: ({ params }) => {
    const a = getArticle(params.articleId)
    if (!a) throw notFound()
    return a
  },
  head: ({ loaderData }) => ({ meta: loaderData ? [{ title: `${loaderData.title} · Scent House` }, { name: 'description', content: loaderData.excerpt }] : [] }),
  component: ArticlePage,
})

function ArticlePage() {
  const a = Route.useLoaderData()
  const perfumes = a.catalogueIds.map(getCatalogueEntry).filter((p) => p !== undefined)
  const forSale = allListings().filter((l) => a.catalogueIds.includes(l.catalogueId)).slice(0, 4)

  return (
    <article className="mx-auto max-w-content px-4 pt-8 sm:px-6">
      <Link to="/news" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="size-4" /> News</Link>
      <header className="mx-auto mt-8 max-w-reading text-center">
        <p className="eyebrow text-bronze">{a.section}</p>
        <h1 className="mt-4 text-5xl leading-tight sm:text-6xl">{a.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{a.excerpt}</p>
        <p className="mt-4 text-xs text-muted-foreground">{a.author} · {a.date} · {a.minutes} min di lettura</p>
      </header>
      <img src={imageUrl(a.image, 1600, 800)} alt="" className="mt-10 aspect-[2/1] w-full object-cover" />
      <div className="mx-auto mt-10 max-w-reading space-y-6 text-lg leading-relaxed">
        {a.body.map((p, i) => <p key={i}>{p}</p>)}
      </div>

      {perfumes.length > 0 && (
        <aside className="mx-auto mt-12 max-w-reading border-t border-border pt-6">
          <p className="eyebrow mb-3 text-muted-foreground">Profumi citati</p>
          <ul className="flex flex-wrap gap-2">
            {perfumes.map((p) => (
              <li key={p.id}>
                <Link to="/profumi/$perfumeId" params={{ perfumeId: p.id }} className="inline-block rounded-full border border-border px-3 py-1 text-sm hover:border-bronze">
                  {p.brand} {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}

      {forSale.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 text-4xl">In vendita nel marketplace</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {forSale.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        </section>
      )}
    </article>
  )
}
