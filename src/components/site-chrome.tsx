import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { Heart, Menu, Search, User } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { NewsletterForm } from '@/components/newsletter'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { imageUrl } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

/** The main sections of the site (ch. 5): always visible at the top. */
const mainNav = [
  { label: 'Marketplace', to: '/marketplace', match: ['/marketplace', '/cerca', '/annunci', '/vendi', '/ordini', '/richieste'] },
  { label: 'News', to: '/news', match: ['/news'] },
  { label: 'Forum', to: '/forum', match: ['/forum'] },
  { label: 'Database profumi', to: '/profumi', match: ['/profumi'] },
  { label: 'Eventi', to: '/eventi', match: ['/eventi'] },
  { label: 'Area personale', to: '/area-personale', match: ['/area-personale', '/membri'] },
] as const

const signIn = () =>
  toast('Accesso e registrazione', {
    description: 'Nel prototipo sei già entrato come iris.nera. Sfogliare il sito non richiede la registrazione: serve per acquistare, vendere e scrivere nel forum.',
  })

export function Wordmark({ className = '', size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
  return (
    <Link to="/" className={cn('inline-flex items-center gap-3', className)} aria-label="Scent House, home">
      <img src={imageUrl('logo-monogram.png', 120)} alt="" className={size === 'lg' ? 'h-14 w-auto' : 'h-9 w-auto sm:h-10'} />
      <span className={cn('font-display uppercase', size === 'lg' ? 'text-3xl tracking-[0.28em]' : 'text-lg tracking-[0.18em] sm:text-2xl sm:tracking-[0.28em]')}>Scent House</span>
    </Link>
  )
}

function HeaderSearch({ className }: { className?: string }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  return (
    <form
      role="search"
      className={cn('relative', className)}
      onSubmit={(e) => {
        e.preventDefault()
        navigate({ to: '/cerca', search: q.trim() ? { q: q.trim() } : {} })
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Cerca un profumo per nome o marchio"
        aria-label="Cerca un profumo per nome o marchio"
        className="h-10 rounded-full border-border bg-secondary pl-10 text-sm"
      />
    </form>
  )
}

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isActive = (match: readonly string[]) => match.some((m) => pathname === m || pathname.startsWith(`${m}/`))

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex max-w-content items-center gap-4 px-4 py-3 sm:px-6">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Apri menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80">
            <SheetHeader>
              <SheetTitle className="font-display text-xl tracking-[0.25em] uppercase">Scent House</SheetTitle>
              <SheetDescription>La casa della profumeria di nicchia</SheetDescription>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4" aria-label="Menu mobile">
              <Link to="/" className="font-display border-b border-border py-3 text-2xl">Home</Link>
              {mainNav.map((l) => (
                <Link key={l.label} to={l.to} className="font-display border-b border-border py-3 text-2xl">
                  {l.label}
                </Link>
              ))}
              <Button variant="outline" className="mt-6 rounded-none" onClick={signIn}>Accedi · Registrati</Button>
            </nav>
          </SheetContent>
        </Sheet>

        <Wordmark className="shrink-0" />
        <HeaderSearch className="hidden flex-1 md:block lg:mx-6" />

        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" className="hidden sm:inline-flex" asChild aria-label="Lista dei desideri">
            <Link to="/area-personale" search={{ sezione: 'desideri' }}><Heart /></Link>
          </Button>
          <Button variant="ghost" size="icon" asChild aria-label="Area personale">
            <Link to="/area-personale"><User /></Link>
          </Button>
          <Button variant="outline" size="sm" className="ml-1 hidden rounded-full sm:inline-flex" onClick={signIn}>
            Accedi · Registrati
          </Button>
        </div>
      </div>

      {/* Sections always visible, as in ch. 5: editorial, forum, marketplace, personal area */}
      <nav aria-label="Sezioni" className="border-t border-border">
        <div className="mx-auto flex max-w-content items-center gap-1 overflow-x-auto px-4 sm:px-6 [scrollbar-width:none]">
          {mainNav.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              aria-current={isActive(l.match) ? 'page' : undefined}
              className={cn(
                'shrink-0 border-b-2 px-3 py-3 text-sm whitespace-nowrap transition-colors motion-reduce:transition-none',
                isActive(l.match) ? 'border-bronze text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {l.label}
            </Link>
          ))}
          <Link to="/vendi" className="ml-auto hidden shrink-0 rounded-full bg-primary px-4 py-1.5 text-sm text-primary-foreground hover:bg-primary/90 sm:inline-block">
            Vendi un flacone
          </Link>
        </div>
      </nav>
      <div className="border-t border-border px-4 py-2 md:hidden">
        <HeaderSearch />
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-card">
      <div className="mx-auto grid max-w-content gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
        <div className="space-y-4">
          <Wordmark />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            La casa degli appassionati italiani di profumeria di nicchia: magazine, forum, database e un marketplace dove i flaconi
            cambiano casa con regole condivise.
          </p>
        </div>
        <FooterCol title="Scent House" links={[['News', '/news'], ['Forum', '/forum'], ['Database profumi', '/profumi'], ['Eventi', '/eventi']]} />
        <FooterCol title="Marketplace" links={[['Esplora', '/marketplace'], ['Richieste', '/richieste'], ['Vendi', '/vendi'], ['Schermate della tesi', '/schermate']]} />
        <div>
          <p className="eyebrow mb-4 text-muted-foreground">Newsletter</p>
          <NewsletterForm compact />
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-content px-4 py-6 text-xs text-muted-foreground sm:px-6">
          © 2026 Scent House · Prototipo di tesi · Vendita tra privati · Pagamenti gestiti da un fornitore autorizzato · Prezzi di listino indicativi
        </p>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="eyebrow mb-4 text-muted-foreground">{title}</p>
      <ul className="space-y-2.5 text-sm">
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} className="hover:text-bronze">{label}</a>
          </li>
        ))}
      </ul>
    </div>
  )
}
