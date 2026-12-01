import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { Heart, Menu, Moon, Search, Sun, User } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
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
    description: 'Nel prototipo sei già entrato come Riccardo Siragusa. Sfogliare il sito non richiede la registrazione: serve per acquistare, vendere e scrivere nel forum.',
  })

/** Silver (light) or night blue (dark). Saved in the browser; applied before paint by the script in __root. */
const subscribeTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

export function ThemeToggle({ className }: { className?: string }) {
  // Re-applies the saved choice after hydration, in case anything reset the <html> classes.
  useEffect(() => {
    try {
      if (localStorage.getItem('sh-theme') === 'notte') document.documentElement.classList.add('dark')
    } catch {
      // Storage unavailable: stay on the default (silver).
    }
  }, [])
  const dark = useSyncExternalStore(subscribeTheme, () => document.documentElement.classList.contains('dark'), () => false)
  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('sh-theme', next ? 'notte' : 'argento')
    } catch {
      // Private mode: the choice simply isn't remembered.
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? 'Passa alla modalità argento' : 'Passa alla modalità notte'}
      className={cn('inline-flex h-9 items-center gap-2 rounded-full border border-border px-3 text-xs font-medium hover:border-foreground', className)}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      <span className="hidden lg:inline">{dark ? 'Argento' : 'Notte'}</span>
    </button>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={cn('inline-flex items-center gap-3', className)} aria-label="Scent House, home">
      <img src={imageUrl('logo-monogram-navy.png', 120)} alt="" className="h-9 w-auto dark:hidden" />
      <img src={imageUrl('logo-monogram.png', 120)} alt="" className="hidden h-9 w-auto dark:block" />
      <span className="font-logo text-lg tracking-[0.2em] sm:text-2xl sm:tracking-[0.28em]">Scent House</span>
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
      <div className="mx-auto flex max-w-content items-center gap-2 px-3 py-3 sm:gap-4 sm:px-6">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Apri menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80">
            <SheetHeader>
              <SheetTitle className="font-logo text-xl tracking-[0.25em]">Scent House</SheetTitle>
              <SheetDescription>La casa della profumeria di nicchia</SheetDescription>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4" aria-label="Menu mobile">
              <Link to="/" className="font-display border-b border-border py-3 text-xl font-semibold">Home</Link>
              {mainNav.map((l) => (
                <Link key={l.label} to={l.to} className="font-display border-b border-border py-3 text-xl font-semibold">
                  {l.label}
                </Link>
              ))}
              <Button variant="outline" className="mt-6 rounded-full" onClick={signIn}>Accedi · Registrati</Button>
            </nav>
          </SheetContent>
        </Sheet>

        <Wordmark className="shrink-0" />
        <HeaderSearch className="hidden flex-1 md:block lg:mx-6" />

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <Button variant="ghost" size="icon" className="hidden sm:inline-flex" asChild aria-label="Lista dei desideri">
            <Link to="/area-personale" search={{ sezione: 'desideri' }}><Heart /></Link>
          </Button>
          <Button variant="ghost" size="icon" asChild aria-label="Area personale">
            <Link to="/area-personale"><User /></Link>
          </Button>
          <Button variant="outline" size="sm" className="hidden rounded-full xl:inline-flex" onClick={signIn}>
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
                'shrink-0 border-b-2 px-3 py-3 text-[0.8rem] font-medium tracking-[0.08em] whitespace-nowrap uppercase transition-colors motion-reduce:transition-none',
                isActive(l.match) ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {l.label}
            </Link>
          ))}
          <Link to="/vendi" className="ml-auto hidden shrink-0 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold tracking-[0.08em] text-primary-foreground uppercase hover:bg-primary/90 lg:inline-block">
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
    <footer className="mt-24 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-content gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
        <div className="space-y-5">
          <img src={imageUrl('logo-full.png', 400)} alt="Scent House" className="h-24 w-auto dark:hidden" />
          <img src={imageUrl('logo-full-navy.png', 400)} alt="Scent House" className="hidden h-24 w-auto dark:block" />
          <p className="max-w-sm text-sm leading-relaxed opacity-75">
            La casa degli appassionati italiani di profumeria di nicchia: magazine, forum, database e un marketplace dove i flaconi
            cambiano casa con regole condivise.
          </p>
        </div>
        <FooterCol title="Scent House" links={[['News', '/news'], ['Forum', '/forum'], ['Database profumi', '/profumi'], ['Eventi', '/eventi']]} />
        <FooterCol title="Marketplace" links={[['Esplora', '/marketplace'], ['Richieste', '/richieste'], ['Vendi', '/vendi'], ['Schermate della tesi', '/schermate'], ['Crediti immagini', '/crediti']]} />
        <div>
          <p className="eyebrow mb-4 opacity-70">Newsletter</p>
          <NewsletterForm compact />
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="mx-auto max-w-content px-4 py-6 text-xs opacity-60 sm:px-6">
          © 2027–2029 Scent House · Prototipo di tesi, non commerciale · Foto dei flaconi dei rispettivi marchi (fonte Fragrantica) e di Wikimedia Commons · Prezzi di listino indicativi
        </p>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="eyebrow mb-4 opacity-70">{title}</p>
      <ul className="space-y-2.5 text-sm">
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} className="opacity-85 hover:opacity-100">{label}</a>
          </li>
        ))}
      </ul>
    </div>
  )
}
