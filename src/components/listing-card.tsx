import { Link } from '@tanstack/react-router'
import { Archive, Droplet, Receipt, ShieldCheck } from 'lucide-react'
import { assessListing, formatEUR, imageUrl, mlLeft, sellerLevel, type ListingView } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

/** The Scent House monogram (SH with a bottle), from the brand logo. Also the verification seal. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <>
      <img src={imageUrl('logo-monogram-navy.png', 96)} alt="" aria-hidden className={cn('object-contain dark:hidden', className)} />
      <img src={imageUrl('logo-monogram.png', 96)} alt="" aria-hidden className={cn('hidden object-contain dark:inline-block', className)} />
    </>
  )
}

export function TrustBadge({ kind, className }: { kind: 'verified' | 'scheduled' | 'box' | 'receipt'; className?: string }) {
  const map = {
    verified: { icon: null, label: 'Sigillo Scent House', tone: 'text-foreground border-bronze/60' },
    scheduled: { icon: ShieldCheck, label: 'Verifica prevista', tone: 'text-bronze border-bronze/40' },
    box: { icon: Archive, label: 'Con scatola', tone: 'text-foreground/80 border-border' },
    receipt: { icon: Receipt, label: 'Con scontrino', tone: 'text-foreground/80 border-border' },
  } as const
  const { icon: Icon, label, tone } = map[kind]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border bg-background/90 px-2.5 py-1 text-[0.7rem] font-medium', tone, className)}>
      {Icon ? <Icon className="size-3.5" aria-hidden /> : <LogoMark className="h-4 w-3.5" />}
      {label}
    </span>
  )
}

export function FillMeter({ percent, sizeMl, className }: { percent: number; sizeMl?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-xs text-muted-foreground', className)}>
      <Droplet className="size-3.5" aria-hidden />
      <span className="relative h-1 w-14 overflow-hidden rounded-full bg-border" aria-hidden>
        <span className="absolute inset-y-0 left-0 bg-bronze" style={{ width: `${percent}%` }} />
      </span>
      <span>{sizeMl ? `≈ ${mlLeft(sizeMl, percent)} ml` : `${percent}%`}</span>
    </span>
  )
}

export function SellerLevelTag({ sales, className }: { sales: number; className?: string }) {
  const { level } = sellerLevel({ salesCompleted: sales })
  return (
    <span className={cn('text-[0.7rem] text-muted-foreground', level === 'Esperto' && 'text-bronze', className)}>
      Venditore {level.toLowerCase()}
    </span>
  )
}

export function ListingCard({ listing, priority = false }: { listing: ListingView; priority?: boolean }) {
  const { perfume } = listing
  const { automatic } = assessListing(listing)
  return (
    <Link
      to="/annunci/$listingId"
      params={{ listingId: listing.id }}
      className="group block focus-visible:outline-none"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-product">
        <img
          src={imageUrl(perfume.image, 375)}
          sizes="(min-width: 1024px) 25vw, 50vw"
          alt={`${perfume.brand} ${perfume.name}, flacone in vendita`}
          loading={priority ? 'eager' : 'lazy'}
          className="size-full p-[10%] transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none"
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {listing.verified ? <TrustBadge kind="verified" /> : automatic && <TrustBadge kind="scheduled" />}
        </div>
        <div className="absolute inset-0 ring-ring/60 ring-inset group-focus-visible:ring-2" />
      </div>
      <div className="mt-4 space-y-1.5 px-0.5">
        <p className="eyebrow text-muted-foreground">{perfume.brand}</p>
        <h3 className="font-display text-lg leading-tight">{perfume.name}</h3>
        <p className="text-xs text-muted-foreground">
          {perfume.concentration} · {perfume.sizeMl} ml · {listing.condition}
        </p>
        <div className="flex items-center justify-between pt-1">
          <span className="text-[0.95rem] font-medium">{formatEUR(listing.price)}</span>
          <FillMeter percent={listing.fillPercent} sizeMl={perfume.sizeMl} />
        </div>
        <p className="flex items-center justify-between">
          <SellerLevelTag sales={listing.seller.salesCompleted} />
          <span className="text-[0.7rem] text-muted-foreground">{listing.seller.handle}</span>
        </p>
      </div>
    </Link>
  )
}
