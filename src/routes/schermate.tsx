import { createFileRoute } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'

export const Route = createFileRoute('/schermate')({
  head: () => ({ meta: [{ title: 'Schermate della tesi · Scent House' }] }),
  component: ScreensIndex,
})

interface Screen {
  title: string
  href: string
  hint?: string
}

/** Every screen described in chapter 5 of the thesis, in order, with a direct link for screenshots. */
const chapters: { id: string; title: string; screens: Screen[] }[] = [
  {
    id: '5',
    title: 'La schermata iniziale',
    screens: [{ title: 'Home: sezioni, ricerca, invito a vendere, annunci recenti, richieste, contenuti editoriali', href: '/' }],
  },
  {
    id: '5.1',
    title: 'Il percorso di chi vende',
    screens: [
      { title: 'Diventare venditore: profilo, identità, controllo della redazione', href: '/area-personale', hint: 'Usa il menu «Stato dimostrativo» per mostrare ogni passaggio.' },
      { title: 'I limiti iniziali del venditore nuovo', href: '/area-personale', hint: 'Stato dimostrativo «Approvato».' },
      { title: 'Creare l’annuncio: dal guardaroba, dal codice a barre o a mano', href: '/vendi' },
      { title: 'Le quattro foto obbligatorie con le sagome', href: '/vendi?catalogo=tiziana-terenzi-kirke-100', hint: 'Passo 2. «Usa foto di esempio» riempie le quattro foto.' },
      { title: 'Stima dei millilitri e domande a scelta chiusa', href: '/vendi?catalogo=tiziana-terenzi-kirke-100', hint: 'Passo 3.' },
      { title: 'Prezzo con intervallo di riferimento e spiegazione', href: '/vendi?catalogo=tiziana-terenzi-kirke-100', hint: 'Passo 4.' },
      { title: 'Stato della revisione dell’annuncio', href: '/vendi?stato=revisione' },
      { title: 'Annuncio restituito dalla redazione con indicazioni', href: '/area-personale?sezione=annunci' },
      { title: 'Segnale «verifica prevista» su un annuncio', href: '/annunci/a1009' },
      { title: 'Ordine ricevuto: spedizione al punto di verifica, imballo, foto', href: '/ordini/SH-24790' },
      { title: 'Esito negativo: flacone non autentico', href: '/ordini/SH-24841' },
      { title: 'Esito negativo: autentico ma non conforme, sceglie l’acquirente', href: '/ordini/SH-24852' },
    ],
  },
  {
    id: '5.2',
    title: 'Il percorso di chi compra',
    screens: [
      { title: 'Il marketplace aperto a tutti, con richieste e contenuti editoriali', href: '/marketplace' },
      { title: 'Ricerca con i filtri: marchio, formato, livello, verifica, venditore, prezzo', href: '/cerca' },
      { title: 'La pagina dell’annuncio', href: '/annunci/a1001' },
      { title: 'Registrazione al momento dell’acquisto e riepilogo dei costi', href: '/annunci/a1003', hint: 'Premi «Acquista».' },
      { title: 'La linea del tempo dell’ordine con il punto di verifica', href: '/ordini/SH-24817' },
      { title: 'Consegna: 48 ore per confermare o contestare', href: '/ordini/SH-24833' },
      { title: 'Conferma e valutazione reciproca', href: '/ordini/SH-24602' },
      { title: 'Contestazione e confronto delle foto', href: '/ordini/SH-24760' },
    ],
  },
  {
    id: '5.3',
    title: 'Le altre funzioni dell’area personale',
    screens: [
      { title: 'Lista dei desideri con avviso via mail', href: '/area-personale?sezione=desideri' },
      { title: 'Richiesta pubblicata alla community', href: '/richieste' },
      { title: 'Guardaroba con il codice a barre', href: '/area-personale?sezione=guardaroba' },
    ],
  },
  {
    id: '4.3',
    title: 'La community',
    screens: [
      { title: 'News e approfondimenti', href: '/news' },
      { title: 'Forum e chat dei membri', href: '/forum' },
      { title: 'Database dei profumi dalla A alla Z', href: '/profumi' },
      { title: 'Profilo pubblico del venditore', href: '/membri/m2' },
      { title: 'Eventi', href: '/eventi' },
    ],
  },
]

function ScreensIndex() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 md:pt-14">
      <p className="eyebrow mb-3 text-bronze">Per la tesi</p>
      <h1 className="text-5xl sm:text-6xl">Schermate della tesi</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Ogni schermata descritta nel capitolo 5, nell’ordine del testo. I dati sono dimostrativi: login e pagamenti sono simulati.
      </p>
      <div className="mt-12 space-y-14">
        {chapters.map((c) => (
          <section key={c.id}>
            <h2 className="flex items-baseline gap-3 border-b border-border pb-3 text-3xl">
              <span className="font-display text-bronze">{c.id}</span> {c.title}
            </h2>
            <ol className="mt-2 divide-y divide-border">
              {c.screens.map((s, i) => (
                <li key={`${s.href}-${i}`}>
                  <a href={s.href} className="group flex items-start gap-4 py-4">
                    <span className="font-display w-6 shrink-0 text-lg text-muted-foreground">{i + 1}</span>
                    <span className="flex-1">
                      <span className="group-hover:text-bronze">{s.title}</span>
                      {s.hint && <span className="block text-xs text-muted-foreground">{s.hint}</span>}
                      <span className="block font-mono text-xs text-muted-foreground">{s.href}</span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-bronze" />
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
