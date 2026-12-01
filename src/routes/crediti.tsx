import { createFileRoute } from '@tanstack/react-router'
import { brands, catalogue, imageUrl, photoSource } from '@/lib/fixtures'

export const Route = createFileRoute('/crediti')({
  head: () => ({ meta: [{ title: 'Crediti immagini · Scent House' }] }),
  component: CreditsPage,
})

/** Sources of every product photo used in the prototype (didactic, non-commercial use). */
function CreditsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 md:pt-14">
      <p className="eyebrow mb-3 text-muted-foreground">Note legali</p>
      <h1 className="text-5xl sm:text-6xl">Crediti immagini</h1>
      <div className="mt-6 max-w-2xl space-y-3 text-muted-foreground">
        <p>
          Questo sito è un prototipo realizzato per una tesi, senza scopo commerciale e non indicizzato dai motori di ricerca. Le fotografie dei
          flaconi appartengono ai rispettivi marchi e sono riprodotte a scopo didattico e di ricerca, citandone la fonte.
        </p>
        <p>Le immagini provengono dalle schede dei profumi su Fragrantica, elencate qui sotto. Il logo Scent House è dell’autore della tesi.</p>
      </div>

      <div className="mt-12 space-y-10">
        {brands.map((b) => (
          <section key={b}>
            <h2 className="border-b border-border pb-2 text-lg font-bold uppercase">{b}</h2>
            <ul className="mt-3 space-y-2">
              {catalogue.filter((c) => c.brand === b).map((c) => (
                <li key={c.id} className="flex items-center gap-3 text-sm">
                  <img src={imageUrl(c.image, 80)} alt="" className="h-12 w-9 shrink-0 border border-border" loading="lazy" />
                  <span className="flex-1">{c.name}</span>
                  <a href={photoSource(c)} target="_blank" rel="noreferrer noopener" className="truncate text-xs text-muted-foreground underline underline-offset-4">
                    Fragrantica
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
