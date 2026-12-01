import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { newsletterTopics } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

/**
 * Newsletter sign-up with explicit, specific consent and double opt-in (ch. 6, GDPR).
 * Prototype: nothing is sent; the confirmation step is shown on screen.
 */
export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState('')
  const [topics, setTopics] = useState<string[]>(['Novità dal magazine'])
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <div className="space-y-1 text-sm" role="status">
        <p className="font-medium">Controlla la tua casella.</p>
        <p className="text-muted-foreground">Ti abbiamo scritto a {email}: l’iscrizione vale solo dopo che confermi dal link nella mail.</p>
      </div>
    )
  }

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Inserisci un indirizzo email valido.')
        if (!consent) return setError('Serve il tuo consenso per inviarti la newsletter.')
        setError(null)
        setSent(true)
      }}
    >
      <div className="flex gap-2">
        <Input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(null) }} placeholder="nome@email.it" aria-label="Email" className="h-10 rounded-full bg-secondary" />
        <Button type="submit" className="h-10 rounded-full">Iscriviti</Button>
      </div>
      {!compact && (
        <div className="flex flex-wrap gap-2" aria-label="Argomenti">
          {newsletterTopics.map((t) => {
            const on = topics.includes(t)
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setTopics((xs) => (on ? xs.filter((x) => x !== t) : [...xs, t]))}
                className={cn('rounded-full border px-3 py-1 text-xs', on ? 'border-bronze text-foreground' : 'border-border text-muted-foreground')}
              >
                {t}
              </button>
            )
          })}
        </div>
      )}
      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <Checkbox checked={consent} onCheckedChange={(c) => { setConsent(c === true); setError(null) }} className="mt-0.5" />
        <span>Acconsento a ricevere la newsletter. Gli avvisi sugli ordini restano separati dalle comunicazioni promozionali.</span>
      </label>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </form>
  )
}
