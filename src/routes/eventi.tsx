import { createFileRoute } from '@tanstack/react-router'
import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { events, formatEUR, imageUrl } from '@/lib/fixtures'

export const Route = createFileRoute('/eventi')({
  head: () => ({ meta: [{ title: 'Eventi · Scent House' }] }),
  component: EventsPage,
})

/** Live events (ch. 4.5): limited seats, paid, reserved to registered members with early access for the membership. */
function EventsPage() {
  return (
    <div className="mx-auto max-w-content px-4 pt-10 sm:px-6 md:pt-14">
      <p className="eyebrow mb-3 text-bronze">Dal vivo</p>
      <h1 className="text-5xl sm:text-7xl">Eventi</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Il profumo si capisce sulla pelle. Degustazioni, percorsi olfattivi e workshop a numero chiuso, riservati ai membri registrati; chi ha la
        membership compra i biglietti in anticipo.
      </p>

      <ul className="mt-12 space-y-6">
        {events.map((e) => (
          <li key={e.id} className="grid gap-6 border border-border bg-card p-5 md:grid-cols-[16rem_1fr_auto] md:items-center">
            <img src={imageUrl(e.image, 640, 440)} alt="" className="aspect-[16/11] w-full object-cover" loading="lazy" />
            <div>
              <p className="eyebrow text-bronze">{e.format}</p>
              <h2 className="font-display mt-2 text-3xl">{e.title}</h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">{e.description}</p>
              <p className="mt-4 flex flex-wrap gap-4 text-sm">
                <span className="flex items-center gap-1.5"><CalendarDays className="size-4 text-bronze" />{e.date}, {e.time}</span>
                <span className="flex items-center gap-1.5"><MapPin className="size-4 text-bronze" />{e.city} · {e.venue}</span>
              </p>
            </div>
            <div className="space-y-3 md:w-48 md:text-right">
              <p className="font-display text-3xl">{formatEUR(e.price)}</p>
              <p className="text-xs text-muted-foreground">{e.seatsLeft} posti su {e.seats}</p>
              {e.memberPresale && <p className="text-xs text-bronze">Prelazione per la membership</p>}
              <Button className="w-full rounded-full" onClick={() => toast('Posto riservato', { description: `${e.title}, ${e.date}. Prototipo: il pagamento del biglietto non è attivo.` })}>
                <Ticket /> Prenota
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
