import { createFileRoute } from '@tanstack/react-router'
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Ticket } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { events, formatEUR, getCatalogueEntry, imageUrl, type ScentEvent } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/eventi')({
  head: () => ({ meta: [{ title: 'Eventi · Scent House' }] }),
  component: EventsPage,
})

const monthNames = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre']
const weekDays = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
const pad = (n: number) => String(n).padStart(2, '0')

/** Live events (ch. 4.5): a monthly calendar, then the list. Limited seats, reserved to members. */
function EventsPage() {
  const first = events[0].day
  const [month, setMonth] = useState({ y: +first.slice(0, 4), m: +first.slice(5, 7) - 1 })
  const [selected, setSelected] = useState<string>(first)

  const daysInMonth = new Date(month.y, month.m + 1, 0).getDate()
  const offset = (new Date(month.y, month.m, 1).getDay() + 6) % 7 // Monday first
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  const iso = (d: number) => `${month.y}-${pad(month.m + 1)}-${pad(d)}`
  const byDay = (day: string) => events.filter((e) => e.day === day)
  const shift = (delta: number) => setMonth(({ y, m }) => ({ y: m + delta < 0 ? y - 1 : m + delta > 11 ? y + 1 : y, m: (m + delta + 12) % 12 }))
  const inMonth = events.filter((e) => e.day.startsWith(`${month.y}-${pad(month.m + 1)}`))
  const selectedEvents = byDay(selected)

  return (
    <div className="mx-auto max-w-content px-4 pt-10 sm:px-6 md:pt-14">
      <p className="eyebrow mb-3 text-muted-foreground">Dal vivo</p>
      <h1 className="text-5xl md:text-6xl xl:text-7xl">Eventi</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Il profumo si capisce sulla pelle. Degustazioni, incontri con i marchi, percorsi olfattivi e workshop a numero chiuso, riservati ai membri
        registrati; chi ha la membership compra i biglietti in anticipo.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        {/* Calendar */}
        <section aria-label="Calendario" className="border border-border bg-card p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <button onClick={() => shift(-1)} aria-label="Mese precedente" className="grid size-9 place-items-center rounded-full border border-border hover:border-foreground"><ChevronLeft className="size-4" /></button>
            <h2 className="text-xl font-extrabold tracking-tight uppercase">{monthNames[month.m]} {month.y}</h2>
            <button onClick={() => shift(1)} aria-label="Mese successivo" className="grid size-9 place-items-center rounded-full border border-border hover:border-foreground"><ChevronRight className="size-4" /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {weekDays.map((d) => <div key={d} className="eyebrow pb-2 text-muted-foreground">{d}</div>)}
            {cells.map((d, i) => {
              if (d === null) return <div key={`e${i}`} />
              const day = iso(d)
              const has = byDay(day)
              const isSel = selected === day
              return (
                <button
                  key={day}
                  onClick={() => setSelected(day)}
                  aria-label={`${d} ${monthNames[month.m]}${has.length ? `, ${has.length} evento` : ''}`}
                  aria-pressed={isSel}
                  className={cn(
                    'relative flex aspect-square flex-col items-center justify-center rounded-md text-sm transition-colors',
                    has.length ? 'font-bold' : 'text-muted-foreground',
                    isSel ? 'bg-foreground text-background' : 'hover:bg-secondary',
                  )}
                >
                  {d}
                  {has.length > 0 && <span className={cn('absolute bottom-1.5 size-1.5 rounded-full', isSel ? 'bg-background' : 'bg-foreground')} />}
                </button>
              )
            })}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{inMonth.length} {inMonth.length === 1 ? 'evento' : 'eventi'} questo mese. I giorni con il punto hanno un evento.</p>
        </section>

        {/* Selected day */}
        <section aria-live="polite">
          <p className="eyebrow mb-3 text-muted-foreground">
            {new Date(selected).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          {selectedEvents.length ? (
            selectedEvents.map((e) => <EventDetail key={e.id} e={e} />)
          ) : (
            <p className="border border-dashed border-border p-6 text-sm text-muted-foreground">Nessun evento in questo giorno. Scegli un giorno con il punto.</p>
          )}
        </section>
      </div>

      <h2 className="mt-20 mb-6 text-3xl font-bold uppercase">Tutti i prossimi eventi</h2>
      <ul className="divide-y divide-border border-y border-border">
        {events.map((e) => (
          <li key={e.id}>
            <button
              onClick={() => {
                setMonth({ y: +e.day.slice(0, 4), m: +e.day.slice(5, 7) - 1 })
                setSelected(e.day)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="grid w-full grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-4 text-left hover:bg-secondary/60"
            >
              <span className="text-center">
                <span className="font-display block text-3xl leading-none font-extrabold">{+e.day.slice(8)}</span>
                <span className="eyebrow text-muted-foreground">{monthNames[+e.day.slice(5, 7) - 1].slice(0, 3)}</span>
              </span>
              <span>
                <span className="eyebrow block text-muted-foreground">{e.format} · {e.city}</span>
                <span className="font-display text-lg font-bold">{e.title}</span>
              </span>
              <span className="text-sm">{e.price ? formatEUR(e.price) : 'Gratuito'}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function EventDetail({ e }: { e: ScentEvent }) {
  const bottles = e.catalogueIds.map(getCatalogueEntry).filter((c) => c !== undefined)
  return (
    <article className="border border-border bg-card p-5">
      <p className="eyebrow text-muted-foreground">{e.format}</p>
      <h3 className="font-display mt-2 text-2xl font-extrabold uppercase">{e.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{e.description}</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {bottles.map((c) => <img key={c.id} src={imageUrl(c.image, 240)} alt={`${c.brand} ${c.name}`} title={`${c.brand} ${c.name}`} className="aspect-[3/4] w-full border border-border" loading="lazy" />)}
      </div>
      <p className="mt-4 flex flex-wrap gap-4 text-sm">
        <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{e.date}, {e.time}</span>
        <span className="flex items-center gap-1.5"><MapPin className="size-4" />{e.city} · {e.venue}</span>
      </p>
      <div className="mt-5 flex items-center justify-between gap-4 border-t border-border pt-4">
        <div>
          <p className="font-display text-2xl font-bold">{e.price ? formatEUR(e.price) : 'Gratuito'}</p>
          <p className="text-xs text-muted-foreground">{e.seatsLeft} posti su {e.seats}{e.memberPresale ? ' · prelazione per la membership' : ''}</p>
        </div>
        <Button className="rounded-full" onClick={() => toast('Posto riservato', { description: `${e.title}, ${e.date}. Prototipo: il pagamento del biglietto non è attivo.` })}>
          <Ticket /> Prenota
        </Button>
      </div>
    </article>
  )
}
