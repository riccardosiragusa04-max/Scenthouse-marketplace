import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { AlertTriangle, Camera, Check, ChevronLeft, Download, ImagePlus, Lock, PackageCheck, ShieldCheck, Star, Truck, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { LogoMark } from '@/components/listing-card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { checkoutBreakdown, formatEUR, getListing, getOrder, imageUrl, platformSettings, sellerCommission, viewListing, type Order, type ListingView } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/ordini/$orderId')({
  loader: ({ params }) => {
    const order = getOrder(params.orderId)
    if (!order) throw notFound()
    return { order, listing: viewListing(getListing(order.listingId)!) }
  },
  head: ({ params }) => ({ meta: [{ title: `Ordine ${params.orderId} · Scent House Marketplace` }] }),
  component: OrderPage,
})

const disputeReasons = ['Non conforme alla descrizione', 'Livello inferiore a quanto dichiarato', 'Flacone danneggiato', 'Sospetto falso']

function OrderPage() {
  const { order, listing } = Route.useLoaderData()
  const seller = order.side === 'vendita'

  return (
    <div className="mx-auto max-w-content px-4 pt-6 sm:px-6 md:pt-10">
      <Link to="/ordini" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> I miei ordini
      </Link>

      <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
        <div>
          <p className="eyebrow text-muted-foreground">
            {seller ? 'Vendita' : 'Acquisto'} · ordine {order.id} · {order.placedAt.split('-').reverse().join('/')}
          </p>
          <h1 className={cn('mt-2 text-5xl leading-tight sm:text-6xl', order.tone === 'problem' && 'text-destructive')}>{order.title}</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">{order.intro}</p>

          <Timeline order={order} />
          <StagePanel order={order} listing={listing} />
        </div>
        <Summary order={order} listing={listing} />
      </div>
    </div>
  )
}

function Timeline({ order }: { order: Order }) {
  return (
    <ol className="mt-12">
      {order.steps.map((step, i) => (
        <li key={step.label} className="relative grid grid-cols-[2rem_1fr] gap-4 pb-10 last:pb-0">
          {i < order.steps.length - 1 && (
            <span className={cn('absolute top-7 left-[0.95rem] h-[calc(100%-1.75rem)] w-px', step.state === 'done' ? 'bg-foreground' : 'bg-border')} aria-hidden />
          )}
          <span
            className={cn(
              'relative z-10 mt-1 grid size-8 place-items-center rounded-full border text-xs',
              step.state === 'done' && 'border-foreground bg-foreground text-background',
              step.state === 'current' && 'border-bronze bg-background text-bronze',
              step.state === 'upcoming' && 'border-border bg-background text-muted-foreground',
              step.state === 'failed' && 'border-destructive bg-destructive text-destructive-foreground',
            )}
          >
            {step.state === 'current' && <span className="absolute inset-0 animate-ping rounded-full border border-bronze/50 motion-reduce:animate-none" />}
            {step.state === 'failed' ? <X className="size-4" /> : <span className="font-display text-sm">{i + 1}</span>}
          </span>
          <div>
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 className={cn('text-2xl', step.state === 'upcoming' && 'text-muted-foreground', step.state === 'failed' && 'text-destructive')}>{step.label}</h2>
              {step.date && <span className="text-xs text-muted-foreground">{step.date}</span>}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{step.detail}</p>
            {step.tracking && (
              <p className="mt-2 inline-flex items-center gap-2 bg-secondary px-3 py-1.5 font-mono text-xs">
                <Truck className="size-3.5" /> {step.tracking}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

function StagePanel({ order, listing }: { order: Order; listing: ListingView }) {
  switch (order.stage) {
    case 'in_verifica':
      return <InVerification listing={listing} />
    case 'da_spedire':
      return <SellerShipping order={order} />
    case 'consegnato':
      return <Delivered order={order} />
    case 'falso':
      return <NotAuthentic order={order} listing={listing} />
    case 'non_conforme':
      return <NotConforming listing={listing} />
    case 'contestato':
      return <DisputeReview listing={listing} />
    case 'completato':
      return order.side === 'acquisto' ? <RateCounterpart order={order} /> : null
  }
}

function Panel({ title, children, tone }: { title: string; children: React.ReactNode; tone?: 'problem' }) {
  return (
    <section className={cn('mt-14 border bg-card p-6', tone === 'problem' ? 'border-destructive/60' : 'border-border')}>
      <h2 className="text-3xl">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function InVerification({ listing }: { listing: ListingView }) {
  return (
    <>
      <Panel title="Controlli in corso">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {[
            ['Codice di lotto coerente con il marchio', true],
            ['Confezione, vetro, tappo ed erogatore', true],
            ['Colore e limpidezza del liquido', false],
            [`Livello dichiarato (${listing.fillPercent}%)`, false],
          ].map(([label, ok]) => (
            <li key={label as string} className="flex items-center gap-2">
              <span className={cn('size-1.5 rounded-full', ok ? 'bg-bronze' : 'bg-border')} />
              <span className={ok ? '' : 'text-muted-foreground'}>{label}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <section className="mt-10">
        <h2 className="text-3xl">Se la verifica non va a buon fine</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Outcome title="Il flacone non è autentico" to="SH-24841">
            L’ordine viene annullato e ricevi il rimborso di tutto, verifica compresa. Il flacone non torna al venditore, che viene sospeso.
          </Outcome>
          <Outcome title="È autentico ma diverso dall’annuncio" to="SH-24852">
            La scheda registra la differenza e scegli tu: lo accetti com’è, oppure annulli con rimborso integrale.
          </Outcome>
        </div>
      </section>
    </>
  )
}

function Outcome({ title, children, to }: { title: string; children: React.ReactNode; to: string }) {
  return (
    <Link to="/ordini/$orderId" params={{ orderId: to }} className="block border border-border p-5 hover:border-bronze">
      <p className="font-medium">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</p>
      <p className="mt-3 text-xs text-bronze">Vedi un esempio</p>
    </Link>
  )
}

/** Seller side (ch. 5.1): label to the verification point, packaging rules, photos of the packed bottle. */
function SellerShipping({ order }: { order: Order }) {
  const [photos, setPhotos] = useState<string[]>([])
  const toVerification = order.verification !== null
  return (
    <Panel title={toVerification ? 'Spedisci al punto di verifica' : 'Spedisci all’acquirente'}>
      <div className="grid gap-6 md:grid-cols-[1fr_14rem]">
        <ol className="space-y-4 text-sm">
          <li className="flex gap-3"><PackageCheck className="mt-0.5 size-4 shrink-0 text-bronze" /><span><span className="font-medium">Non scegli tu il corriere.</span> <span className="text-muted-foreground">I profumi sono merce pericolosa: spedisce un operatore autorizzato, con assicurazione compresa e tracciamento obbligatorio.</span></span></li>
          <li className="flex gap-3"><Check className="mt-0.5 size-4 shrink-0 text-bronze" /><span><span className="font-medium">Imballo richiesto.</span> <span className="text-muted-foreground">Tappo fissato con nastro, flacone nel pluriball, scatola rigida con riempitivo su tutti i lati. Niente scatole di recupero ammaccate.</span></span></li>
          <li className="flex gap-3"><Camera className="mt-0.5 size-4 shrink-0 text-bronze" /><span><span className="font-medium">Foto prima di chiudere.</span> <span className="text-muted-foreground">Carica le foto del flacone imballato: servono in caso di contestazione.</span></span></li>
          <li className="flex gap-3"><Lock className="mt-0.5 size-4 shrink-0 text-bronze" /><span><span className="font-medium">Quando vieni pagato.</span> <span className="text-muted-foreground">Alla conferma dell’acquirente, o {platformSettings.disputeWindowHours} ore dopo la consegna senza contestazioni. Non anticipi nulla: la verifica la paga l’acquirente.</span></span></li>
        </ol>
        <div className="border border-dashed border-border p-4 text-center">
          <p className="eyebrow text-muted-foreground">Etichetta</p>
          <p className="font-display mt-2 text-xl">{toVerification ? 'Punto di verifica Scent House, Milano' : 'Acquirente'}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">Poste 0583 6620 1109</p>
          <Button size="sm" className="mt-4 w-full rounded-full" onClick={() => toast('Etichetta scaricata', { description: 'Prototipo: il PDF arriverà con l’integrazione del corriere.' })}><Download /> Scarica etichetta</Button>
        </div>
      </div>
      <div className="mt-6">
        <p className="mb-2 text-sm font-medium">Foto del flacone imballato <span className="text-muted-foreground">({photos.length})</span></p>
        <PhotoStrip photos={photos} setPhotos={setPhotos} />
      </div>
    </Panel>
  )
}

/** Buyer side after delivery (ch. 5.2): 48 hours to confirm or open a dispute from the same screen. */
function Delivered({ order }: { order: Order }) {
  const [confirmed, setConfirmed] = useState(false)
  if (confirmed) return <RateCounterpart order={order} justConfirmed />
  return (
    <Panel title="Il flacone corrisponde all’annuncio?">
      <div className="flex items-center gap-4">
        <div className="font-display text-5xl">46:00</div>
        <p className="text-sm text-muted-foreground">ore rimaste per decidere. Senza azioni, il pagamento si sblocca da solo e va al venditore.</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button size="lg" className="rounded-full" onClick={() => setConfirmed(true)}><Check /> Confermo la ricezione</Button>
        <DisputeDialog />
      </div>
    </Panel>
  )
}

function RateCounterpart({ order, justConfirmed = false }: { order: Order; justConfirmed?: boolean }) {
  const [stars, setStars] = useState(0)
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  return (
    <Panel title={sent ? 'Grazie per la valutazione' : `Valuta ${order.counterpart}`}>
      {justConfirmed && !sent && <p className="mb-4 text-sm text-muted-foreground">Ricezione confermata: il pagamento è stato rilasciato e la vendita entra nella storia del venditore. Anche lui ti valuterà.</p>}
      {sent ? (
        <p className="text-sm text-muted-foreground">La tua valutazione è visibile sul profilo di {order.counterpart}.</p>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!stars) return setError('Scegli da una a cinque stelle.')
            setSent(true)
          }}
        >
          <div className="flex gap-1" role="radiogroup" aria-label="Stelle">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} stelle`} onClick={() => { setStars(n); setError(null) }}>
                <Star className={cn('size-7', n <= stars ? 'fill-current text-bronze' : 'text-muted-foreground')} />
              </button>
            ))}
          </div>
          <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Com’è andata? Flacone, imballo, comunicazione" aria-label="Commento" className="rounded-none" />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="rounded-full">Pubblica valutazione</Button>
        </form>
      )}
    </Panel>
  )
}

function NotAuthentic({ order, listing }: { order: Order; listing: ListingView }) {
  const b = checkoutBreakdown(listing.price, order.verification !== null)
  return (
    <Panel title="Che cosa succede ora" tone="problem">
      <div className="grid gap-6 md:grid-cols-2">
        <ul className="space-y-3 text-sm">
          <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-bronze" /> Ricevi il rimborso di tutto quello che hai pagato: {formatEUR(b.total)}, verifica compresa.</li>
          <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-bronze" /> Il flacone non torna al venditore, perché potrebbe rimetterlo in vendita: resta alla piattaforma.</li>
          <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-bronze" /> L’account del venditore è sospeso in attesa dell’esame della redazione, che lo chiude in caso di recidiva o intenzione evidente.</li>
        </ul>
        <div className="border border-border p-4 text-sm">
          <p className="eyebrow mb-3 text-muted-foreground">Scheda del controllo</p>
          <ul className="space-y-1.5">
            <li className="flex justify-between"><span>Codice di lotto</span><span className="text-destructive">Non coerente</span></li>
            <li className="flex justify-between"><span>Tappo ed erogatore</span><span className="text-destructive">Peso diverso</span></li>
            <li className="flex justify-between"><span>Colore del liquido</span><span className="text-destructive">Non conforme</span></li>
            <li className="flex justify-between"><span>Confezione</span><span>Stampa sfocata</span></li>
          </ul>
        </div>
      </div>
    </Panel>
  )
}

function NotConforming({ listing }: { listing: ListingView }) {
  const [choice, setChoice] = useState<'accetta' | 'annulla' | null>(null)
  if (choice)
    return (
      <Panel title={choice === 'accetta' ? 'Hai accettato il flacone' : 'Ordine annullato'}>
        <p className="text-sm text-muted-foreground">
          {choice === 'accetta'
            ? 'Lo specialista lo inoltra a te con il sigillo e la scheda che registra la differenza.'
            : 'Ricevi il rimborso integrale. Il flacone torna al venditore con lo stesso operatore e a sue spese, e il suo livello scende.'}
        </p>
      </Panel>
    )
  return (
    <Panel title="Scheda del controllo">
      <div className="grid gap-4 text-sm sm:grid-cols-3">
        <Measure label="Autenticità" value="Confermata" />
        <Measure label="Livello dichiarato" value={`${listing.fillPercent}%`} />
        <Measure label="Livello misurato" value="65%" bad />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button size="lg" className="rounded-full" onClick={() => setChoice('accetta')}>Lo accetto com’è</Button>
        <Button size="lg" variant="outline" className="rounded-full" onClick={() => setChoice('annulla')}>Annullo con rimborso integrale</Button>
      </div>
    </Panel>
  )
}

function Measure({ label, value, bad }: { label: string; value: string; bad?: boolean }) {
  return (
    <div className="border border-border p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('font-display mt-1 text-3xl', bad && 'text-destructive')}>{value}</p>
    </div>
  )
}

/** The platform compares listing, shipping and delivery photos (ch. 4.4 and 5.2). */
function DisputeReview({ listing }: { listing: ListingView }) {
  const sets = [
    { title: 'Foto dell’annuncio', by: 'venditore', pos: '70% 55%' },
    { title: 'Foto della spedizione', by: 'venditore, prima di chiudere', pos: '40% 50%' },
    { title: 'Foto della consegna', by: 'tu, all’apertura', pos: '60% 65%' },
  ]
  return (
    <Panel title="Confronto delle foto">
      <div className="grid gap-4 sm:grid-cols-3">
        {sets.map((s) => (
          <figure key={s.title}>
            <div className="aspect-square overflow-hidden bg-secondary">
              <img src={imageUrl(listing.perfume.image, 400, 400)} alt="" className="size-full scale-150 object-cover" style={{ objectPosition: s.pos, transformOrigin: s.pos }} />
            </div>
            <figcaption className="mt-2 text-sm"><span className="font-medium">{s.title}</span><span className="block text-xs text-muted-foreground">{s.by}</span></figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-5 flex gap-2 text-sm text-muted-foreground"><Lock className="mt-0.5 size-4 shrink-0" /> Il pagamento resta bloccato. Riceverai la decisione qui e via mail.</p>
    </Panel>
  )
}

function Summary({ order, listing }: { order: Order; listing: ListingView }) {
  const b = checkoutBreakdown(listing.price, order.verification !== null)
  const seller = order.side === 'vendita'
  return (
    <aside className="h-fit space-y-6 lg:sticky lg:top-40">
      <Link to="/annunci/$listingId" params={{ listingId: listing.id }} className="flex gap-4">
        <img src={imageUrl(listing.perfume.image, 200, 250)} alt="" className="h-28 w-[5.5rem] object-cover" />
        <div>
          <p className="eyebrow text-muted-foreground">{listing.perfume.brand}</p>
          <p className="font-display text-2xl leading-tight">{listing.perfume.name}</p>
          <p className="text-xs text-muted-foreground">{listing.perfume.sizeMl} ml · {listing.fillPercent}% · {seller ? `a ${order.counterpart}` : `da ${order.counterpart}`}</p>
        </div>
      </Link>
      <div className="bg-secondary p-5">
        {seller ? (
          <dl className="space-y-2 text-sm">
            <Row label="Prezzo di vendita" value={formatEUR(listing.price)} />
            <Row label={`Commissione (${platformSettings.sellerCommissionPercent}%)`} value={`− ${formatEUR(sellerCommission(listing.price))}`} />
            <Row label="Verifica e spedizioni" value="Pagate dall’acquirente" />
            <Separator className="my-3" />
            <div className="flex justify-between font-medium"><dt>Riceverai</dt><dd>{formatEUR(listing.price - sellerCommission(listing.price))}</dd></div>
          </dl>
        ) : (
          <dl className="space-y-2 text-sm">
            <Row label="Prezzo del flacone" value={formatEUR(b.price)} />
            <Row label="Spedizione assicurata" value={formatEUR(b.shipping)} />
            <Row label={`Tariffa di protezione (${platformSettings.buyerProtectionPercent}%)`} value={formatEUR(b.protection)} />
            <Row label="Commissione di servizio" value={formatEUR(b.service)} />
            {order.verification && <Row label={order.verification === 'richiesta' ? 'Verifica richiesta da te' : 'Verifica prevista'} value={formatEUR(b.verification)} />}
            <Separator className="my-3" />
            <div className="flex justify-between font-medium"><dt>{order.stage === 'falso' ? 'Rimborsato' : 'Totale pagato'}</dt><dd>{formatEUR(b.total)}</dd></div>
          </dl>
        )}
      </div>
      <div className="space-y-4 text-sm">
        <p className="flex gap-3"><Lock className="mt-0.5 size-4 shrink-0 text-bronze" /><span><span className="font-medium">Somma trattenuta.</span> <span className="text-muted-foreground">La custodisce il fornitore dei pagamenti fino alla chiusura dell’ordine.</span></span></p>
        {order.verification && (
          <p className="flex gap-3"><LogoMark className="h-5 w-4 shrink-0" /><span><span className="font-medium">Chi verifica risponde dell’esito.</span> <span className="text-muted-foreground">Se un flacone con il sigillo risulta falso, Scent House rimborsa.</span></span></p>
        )}
        {!order.verification && (
          <p className="flex gap-3"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-bronze" /><span className="text-muted-foreground">Senza verifica: resta la tutela delle 48 ore e della contestazione.</span></p>
        )}
      </div>
    </aside>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4 text-muted-foreground"><dt>{label}</dt><dd className="shrink-0 text-foreground">{value}</dd></div>
}

function PhotoStrip({ photos, setPhotos }: { photos: string[]; setPhotos: React.Dispatch<React.SetStateAction<string[]>> }) {
  return (
    <div className="flex flex-wrap gap-2">
      {photos.map((p, i) => (
        <div key={p} className="relative size-16">
          <img src={p} alt={`Foto ${i + 1}`} className="size-full object-cover" />
          <button type="button" aria-label={`Rimuovi foto ${i + 1}`} onClick={() => setPhotos((x) => x.filter((y) => y !== p))} className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-background shadow">
            <X className="size-3" />
          </button>
        </div>
      ))}
      <label className="grid size-16 cursor-pointer place-items-center border border-dashed border-border text-muted-foreground hover:bg-secondary">
        <ImagePlus className="size-4" />
        <input type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Aggiungi foto" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhotos((x) => [...x, URL.createObjectURL(f)]) }} />
      </label>
    </div>
  )
}

function DisputeDialog() {
  const [photos, setPhotos] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" variant="outline" className="rounded-full"><AlertTriangle /> Apri una contestazione</Button>
      </DialogTrigger>
      <DialogContent className="rounded-none sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium">Apri una contestazione</DialogTitle>
          <DialogDescription>
            Il pagamento resta bloccato. La piattaforma confronta le foto dell’annuncio, quelle della spedizione e le tue, e decide sul rimborso.
          </DialogDescription>
        </DialogHeader>
        <RadioGroup defaultValue={disputeReasons[1]} className="space-y-1">
          {disputeReasons.map((r) => (
            <Label key={r} className="flex items-center gap-3 font-normal"><RadioGroupItem value={r} />{r}</Label>
          ))}
        </RadioGroup>
        <Textarea rows={3} placeholder="Descrivi cosa non va" aria-label="Descrizione del problema" className="rounded-none" />
        <div>
          <p className="mb-2 text-sm font-medium">Foto dell’apertura del pacco</p>
          <PhotoStrip photos={photos} setPhotos={(v) => { setPhotos(v); setError(null) }} />
          {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button asChild className="rounded-full" onClick={(e) => { if (!photos.length) { e.preventDefault(); setError('Carica almeno una foto dell’apertura.') } }}>
            <Link to="/ordini/$orderId" params={{ orderId: 'SH-24760' }}>Invia contestazione</Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
