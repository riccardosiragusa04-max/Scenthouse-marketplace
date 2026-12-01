import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { currentMember, getCatalogueEntry, getMemberByHandle, getThread, type ForumPost } from '@/lib/fixtures'

export const Route = createFileRoute('/forum/$threadId')({
  loader: ({ params }) => {
    const t = getThread(params.threadId)
    if (!t) throw notFound()
    return t
  },
  head: ({ loaderData }) => ({ meta: loaderData ? [{ title: `${loaderData.title} · Forum Scent House` }] : [] }),
  component: ThreadPage,
})

function ThreadPage() {
  const t = Route.useLoaderData()
  const [posts, setPosts] = useState<ForumPost[]>(t.posts)
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const perfume = t.catalogueId ? getCatalogueEntry(t.catalogueId) : undefined

  return (
    <div className="mx-auto max-w-reading px-4 pt-8 sm:px-6">
      <Link to="/forum" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="size-4" /> Forum</Link>
      <p className="eyebrow mt-8 text-bronze">{t.category}</p>
      <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">{t.title}</h1>
      {perfume && (
        <Link to="/profumi/$perfumeId" params={{ perfumeId: perfume.id }} className="mt-4 inline-block rounded-full border border-border px-3 py-1 text-sm hover:border-bronze">
          {perfume.brand} {perfume.name}
        </Link>
      )}

      <ol className="mt-10 space-y-6">
        {posts.map((p, i) => {
          const m = getMemberByHandle(p.author)
          return (
            <li key={i} className="border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="font-display grid size-9 place-items-center rounded-full bg-accent uppercase">{p.author[0]}</span>
                <div className="text-sm">
                  {m ? <Link to="/membri/$memberId" params={{ memberId: m.id }} className="font-medium hover:text-bronze">{p.author}</Link> : <span className="font-medium">{p.author}</span>}
                  <p className="text-xs text-muted-foreground">{p.date}{i === 0 ? ' · ha aperto la discussione' : ''}</p>
                </div>
              </div>
              <p className="mt-4 leading-relaxed">{p.text}</p>
            </li>
          )
        })}
      </ol>

      <form
        className="mt-8 space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (text.trim().length < 2) return setError('Scrivi una risposta prima di inviare.')
          setPosts((xs) => [...xs, { author: currentMember().handle, date: 'adesso', text: text.trim() }])
          setText('')
          setError(null)
        }}
      >
        <Textarea rows={4} value={text} onChange={(e) => { setText(e.target.value); setError(null) }} placeholder="Rispondi alla discussione" aria-label="Risposta" className="rounded-none" />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="rounded-full">Rispondi</Button>
      </form>
    </div>
  )
}
