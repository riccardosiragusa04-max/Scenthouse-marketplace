import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { MessagesSquare, Plus, Send } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { currentMember, forumCategories, forumThreads, getCatalogueEntry, memberChat, type ChatMessage, type ForumCategory } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/forum/')({
  validateSearch: (s: Record<string, unknown>): { categoria?: ForumCategory } => ({
    categoria: forumCategories.find((x) => x === s.categoria),
  }),
  head: () => ({ meta: [{ title: 'Forum · Scent House' }] }),
  component: ForumPage,
})

/** The forum keeps questions and experiences over time; the chat is the live room for members (ch. 4.3). */
function ForumPage() {
  const { categoria } = Route.useSearch()
  const navigate = useNavigate({ from: '/forum/' })
  const threads = forumThreads.filter((t) => !categoria || t.category === categoria)

  return (
    <div className="mx-auto max-w-content px-4 pt-10 sm:px-6 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3 text-bronze">Community</p>
          <h1 className="text-5xl md:text-6xl xl:text-7xl">Forum</h1>
          <p className="mt-4 max-w-lg text-muted-foreground">Domande, risposte ed esperienze che restano nel tempo. Leggere è libero; per scrivere serve il profilo.</p>
        </div>
        <Button className="rounded-full" onClick={() => toast('Nuova discussione', { description: 'Prototipo: qui si apre l’editor della discussione.' })}><Plus /> Nuova discussione</Button>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Categorie">
            {[undefined, ...forumCategories].map((c) => (
              <button
                key={c ?? 'tutte'}
                role="tab"
                aria-selected={categoria === c}
                onClick={() => navigate({ search: c ? { categoria: c } : {}, replace: true })}
                className={cn('rounded-full border px-4 py-1.5 text-sm', categoria === c ? 'border-bronze text-foreground' : 'border-border text-muted-foreground hover:text-foreground')}
              >
                {c ?? 'Tutte'}
              </button>
            ))}
          </div>
          <ul className="divide-y divide-border border-y border-border">
            {threads.map((t) => {
              const p = t.catalogueId ? getCatalogueEntry(t.catalogueId) : undefined
              return (
                <li key={t.id}>
                  <Link to="/forum/$threadId" params={{ threadId: t.id }} className="grid gap-2 py-5 hover:text-bronze sm:grid-cols-[1fr_auto] sm:items-center">
                    <span>
                      <span className="eyebrow block text-muted-foreground">{t.category}{p ? ` · ${p.brand} ${p.name}` : ''}</span>
                      <span className="font-display text-2xl">{t.title}</span>
                      <span className="block text-xs text-muted-foreground">aperta da {t.author} · {t.createdAt}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><MessagesSquare className="size-4" /> {t.posts.length} · {t.lastActivity}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
        <MembersChat />
      </div>
    </div>
  )
}

function MembersChat() {
  const [msgs, setMsgs] = useState<ChatMessage[]>(memberChat)
  const [text, setText] = useState('')
  const me = currentMember().handle
  return (
    <aside id="chat" className="flex h-fit flex-col border border-border bg-card" aria-label="Chat dei membri">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <p className="font-display text-2xl">Chat dei membri</p>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="size-2 rounded-full bg-bronze" /> 23 online</span>
      </div>
      <ul className="space-y-4 px-5 py-4 text-sm" aria-live="polite">
        {msgs.map((m, i) => (
          <li key={i} className={cn('max-w-[85%]', m.author === me && 'ml-auto text-right')}>
            <p className="text-[0.7rem] text-muted-foreground">{m.author} · {m.time}</p>
            <p className={cn('mt-1 inline-block rounded-2xl px-3 py-2', m.author === me ? 'bg-primary text-primary-foreground' : 'bg-secondary')}>{m.text}</p>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          const now = new Date()
          setMsgs((xs) => [...xs, { author: me, time: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`, text: text.trim() }])
          setText('')
        }}
      >
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Scrivi ai membri" aria-label="Messaggio in chat" className="h-10 rounded-full bg-secondary" />
        <Button type="submit" size="icon" className="size-10 shrink-0 rounded-full" aria-label="Invia"><Send /></Button>
      </form>
    </aside>
  )
}
