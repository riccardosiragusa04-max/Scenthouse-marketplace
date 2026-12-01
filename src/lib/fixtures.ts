/**
 * Stubbed data for the whole Scent House site (marketplace, magazine, forum, events).
 *
 * Every screen reads from this module only, so a later milestone can swap
 * these exports for Netlify Database queries without touching the UI.
 * Business rules follow the project document (chapters 4.4, 5 and 7): see PLAN.md.
 */

export type Concentration = 'Eau de Parfum' | 'Extrait de Parfum' | 'Eau de Toilette' | 'Eau de Cologne' | 'Parfum' | 'Olio profumato'
export type Family = 'Ambrato' | 'Legnoso' | 'Floreale' | 'Agrumato' | 'Cuoio' | 'Aromatico' | 'Gourmand' | 'Chypre' | 'Fruttato' | 'Muschiato'
export type Condition = 'Nuovo sigillato' | 'Come nuovo' | 'Ottimo' | 'Buono' | 'Segni d’uso'
export type Storage = 'Al buio, in scatola' | 'Armadio o cassetto' | 'Mensola, lontano dalla luce' | 'Esposto a luce o calore'

export interface CatalogueEntry {
  id: string
  brand: string
  name: string
  concentration: Concentration
  sizeMl: number
  year?: string
  family: Family
  notes: string[]
  /** Indicative list price for a full bottle, in euro. To be checked against the brand's price list. */
  retailPrice: number
  /** Product photo of the real bottle on white, in public/img/perfumes (source: Fragrantica, see /crediti). */
  image: string
  /** Fragrantica page of the perfume, "Brand/Name-id": source of the photo and of the notes. */
  src: string
  /** Recent launch, shown among the new arrivals on the home page. */
  isNew?: boolean
  /** Demo EAN used by the barcode scanner in the prototype: not the real code on the box. */
  ean?: string
}

export interface Member {
  id: string
  handle: string
  city: string
  memberSince: string
  /** Sales closed without a dispute: they drive the seller level. */
  salesCompleted: number
  rating: number
  reviewCount: number
  verificationsPassed: number
  identityVerified: boolean
  lastSeen: string
  bio: string
  /** Full name, shown on the profile when the member has chosen to show it. */
  name?: string
  favouriteFamilies: Family[]
}

export interface Listing {
  id: string
  catalogueId: string
  sellerId: string
  price: number
  fillPercent: number
  condition: Condition
  storage: Storage
  shipsFrom: string
  batchCode: string
  hasBox: boolean
  hasReceipt: boolean
  /** A Scent House specialist has checked this bottle and filed a verification report. */
  verified: boolean
  featured?: boolean
  listedAt: string
  description: string
}

export interface Review {
  id: string
  memberId: string
  author: string
  role: 'acquirente' | 'venditore'
  rating: number
  date: string
  text: string
}

/**
 * Editable from the admin dashboard in a later milestone — never hard-code these in UI.
 * Values from chapter 7 of the project document.
 */
export const platformSettings = {
  /** Seller commission on the sale price (ch. 7: 8%). */
  sellerCommissionPercent: 8,
  /** Buyer side (ch. 7: 0,70 € + 5%), shown as two lines (ch. 5.2): protection fee and service fee. */
  buyerProtectionPercent: 5,
  buyerServiceFee: 0.7,
  /** Physical verification is a flat price, not a percentage (ch. 7: 20 €). */
  verificationFee: 20,
  /** Risk factor "value": above this price a bottle counts as high value (ch. 3: «oltre i 150 euro»). */
  highValueThreshold: 150,
  /** Hours after delivery to confirm or open a dispute; then the payment is released automatically (ch. 5). */
  disputeWindowHours: 48,
  /** Insured shipping with the authorised carrier, one leg. */
  shippingFlat: 9.9,
  /** Only decants are excluded: partly used bottles are accepted. Guards against empty bottles. */
  minFillPercent: 10,
  minPhotos: 4,
}

// ——— Seller levels (ch. 4.4 and 5.1) ———

export type SellerLevel = 'Nuovo' | 'Affidabile' | 'Esperto'

/** Limits for each level. They loosen with every sale closed without disputes. */
export const sellerLevels: { level: SellerLevel; fromSales: number; maxListingPrice: number | null; maxActiveListings: number | null }[] = [
  { level: 'Nuovo', fromSales: 0, maxListingPrice: 150, maxActiveListings: 3 },
  { level: 'Affidabile', fromSales: 5, maxListingPrice: 300, maxActiveListings: 10 },
  { level: 'Esperto', fromSales: 10, maxListingPrice: null, maxActiveListings: null },
]

export function sellerLevel(m: Pick<Member, 'salesCompleted'>) {
  const current = [...sellerLevels].reverse().find((l) => m.salesCompleted >= l.fromSales)!
  const next = sellerLevels[sellerLevels.indexOf(current) + 1]
  return { ...current, next, salesToNext: next ? next.fromSales - m.salesCompleted : 0 }
}

// ——— Catalogue: the perfume database, ordered by brand ———

export const families: Family[] = ['Agrumato', 'Aromatico', 'Floreale', 'Fruttato', 'Chypre', 'Legnoso', 'Cuoio', 'Ambrato', 'Gourmand', 'Muschiato']
export const storageOptions: Storage[] = ['Al buio, in scatola', 'Armadio o cassetto', 'Mensola, lontano dalla luce', 'Esposto a luce o calore']

/** Brands the editorial team considers most counterfeited (viral on social media). Risk factor "brand". */
export const highRiskBrands = ['Maison Francis Kurkdjian', 'Xerjoff', 'Le Labo', 'Tiziana Terenzi', 'Creed', 'Parfums de Marly', 'Initio', 'Kilian', 'Tom Ford', 'Louis Vuitton']

type Raw = Omit<CatalogueEntry, 'image'>

/** Notes come from the brands' pyramids as listed on Fragrantica; prices are indicative list prices. */
const rawCatalogue: Raw[] = [
  { id: 'adp-colonia-100', brand: 'Acqua di Parma', name: 'Colonia', concentration: 'Eau de Cologne', sizeMl: 100, family: 'Agrumato', notes: ['Bergamotto', 'Lavanda', 'Rosa', 'Vetiver'], retailPrice: 150, src: 'Acqua-di-Parma/Acqua-di-Parma-Colonia-1681' },
  { id: 'adp-colonia-intensa-100', brand: 'Acqua di Parma', name: 'Colonia Intensa', concentration: 'Eau de Cologne', sizeMl: 100, family: 'Aromatico', notes: ['Bergamotto', 'Cardamomo', 'Cuoio', 'Muschio'], retailPrice: 165, src: 'Acqua-di-Parma/Colonia-Intensa-1684' },
  { id: 'adp-fico-di-amalfi-75', brand: 'Acqua di Parma', name: 'Blu Mediterraneo Fico di Amalfi', concentration: 'Eau de Toilette', sizeMl: 75, family: 'Agrumato', notes: ['Fico', 'Pompelmo', 'Cedro', 'Limone'], retailPrice: 120, src: 'Acqua-di-Parma/Acqua-di-Parma-Blu-Mediterraneo-Fico-di-Amalfi-1687' },
  { id: 'amouage-interlude-man-100', brand: 'Amouage', name: 'Interlude Man', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Incenso', 'Oud', 'Origano', 'Ambra'], retailPrice: 320, src: 'Amouage/Interlude-Man-15294', ean: '0701666410096' },
  { id: 'amouage-jubilation-xxv-100', brand: 'Amouage', name: 'Jubilation XXV', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Incenso', 'Mirra', 'Labdano', 'Frutti rossi'], retailPrice: 340, src: 'Amouage/Jubilation-XXV-Man-2366' },
  { id: 'amouage-reflection-man-100', brand: 'Amouage', name: 'Reflection Man', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Floreale', notes: ['Rosmarino', 'Pepe rosa', 'Gelsomino', 'Neroli', 'Iris'], retailPrice: 320, src: 'Amouage/Reflection-Man-920' },
  { id: 'bdk-gris-charnel-100', brand: 'BDK Parfums', name: 'Gris Charnel', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Legnoso', notes: ['Fico', 'Tè nero', 'Iris', 'Sandalo'], retailPrice: 210, src: 'BDK-Parfums/Gris-Charnel-57038' },
  { id: 'bdk-rouge-smoking-100', brand: 'BDK Parfums', name: 'Rouge Smoking', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Gourmand', notes: ['Ciliegia', 'Vaniglia', 'Mandorla', 'Legni'], retailPrice: 210, src: 'BDK-Parfums/Rouge-Smoking-51468' },
  { id: 'bjork-faluroed-50', brand: 'Björk & Berries', name: 'Faluröd', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Legnoso', notes: ['Pepe nero', 'Accordo metallico', 'Quercia', 'Incenso', 'Mirra', 'Cedro'], retailPrice: 120, src: 'Bjork-and-Berries/Faluroed-107324', isNew: true },
  { id: 'bjork-ros-50', brand: 'Björk & Berries', name: 'Ros', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Floreale', notes: ['Magnolia', 'Lavanda', 'Fresia rosa', 'Iris', 'Muschio'], retailPrice: 120, src: 'Bjork-and-Berries/Ros-115107', isNew: true },
  { id: 'bjork-fjallsjo-50', brand: 'Björk & Berries', name: 'Fjällsjö', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Muschiato', notes: ['Fiore di cotone', 'Fresia', 'Ninfea', 'Muschio', 'Ambra'], retailPrice: 120, src: 'Bjork-and-Berries/Fjaellsjoe-62378' },
  { id: 'byredo-bal-dafrique-100', brand: 'Byredo', name: 'Bal d’Afrique', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Agrumato', notes: ['Bergamotto', 'Calendula', 'Violetta', 'Vetiver'], retailPrice: 270, src: 'Byredo/Bal-d-Afrique-6458' },
  { id: 'byredo-gypsy-water-100', brand: 'Byredo', name: 'Gypsy Water', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Legnoso', notes: ['Bergamotto', 'Pino', 'Incenso', 'Vaniglia'], retailPrice: 270, src: 'Byredo/Gypsy-Water-3575', ean: '7340032806052' },
  { id: 'byredo-mojave-ghost-100', brand: 'Byredo', name: 'Mojave Ghost', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Floreale', notes: ['Ambretta', 'Magnolia', 'Sandalo', 'Ambra'], retailPrice: 270, src: 'Byredo/Mojave-Ghost-27040' },
  { id: 'creed-aventus-100', brand: 'Creed', name: 'Aventus', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Chypre', notes: ['Ananas', 'Ribes nero', 'Betulla', 'Muschio'], retailPrice: 360, src: 'Creed/Aventus-9828' },
  { id: 'creed-green-irish-tweed-100', brand: 'Creed', name: 'Green Irish Tweed', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Aromatico', notes: ['Verbena', 'Iris', 'Violetta', 'Sandalo'], retailPrice: 320, src: 'Creed/Green-Irish-Tweed-474' },
  { id: 'creed-silver-mountain-water-100', brand: 'Creed', name: 'Silver Mountain Water', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Agrumato', notes: ['Bergamotto', 'Tè verde', 'Ribes nero', 'Muschio'], retailPrice: 320, src: 'Creed/Silver-Mountain-Water-472' },
  { id: 'diptyque-do-son-100', brand: 'Diptyque', name: 'Do Son', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Floreale', notes: ['Tuberosa', 'Rosa', 'Note marine', 'Muschio'], retailPrice: 150, src: 'Diptyque/Do-Son-Eau-de-Toilette-6501' },
  { id: 'diptyque-philosykos-100', brand: 'Diptyque', name: 'Philosykos', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Legnoso', notes: ['Fico', 'Foglie di fico', 'Cocco', 'Cedro'], retailPrice: 150, src: 'Diptyque/Philosykos-Eau-de-Toilette-72040' },
  { id: 'diptyque-tam-dao-100', brand: 'Diptyque', name: 'Tam Dao', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Legnoso', notes: ['Sandalo', 'Cipresso', 'Cedro', 'Ambra'], retailPrice: 150, src: 'Diptyque/Tam-Dao-Eau-de-Toilette-3956' },
  { id: 'essential-bois-imperial-100', brand: 'Essential Parfums', name: 'Bois Impérial', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Legnoso', notes: ['Basilico', 'Pepe rosa', 'Vetiver', 'Patchouli'], retailPrice: 135, src: 'Essential-Parfums/Bois-Imperial-64338' },
  { id: 'essential-the-musc-100', brand: 'Essential Parfums', name: 'The Musc', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Muschiato', notes: ['Muschio', 'Cera d’api', 'Lavanda', 'Sandalo', 'Zenzero'], retailPrice: 135, src: 'Essential-Parfums/The-Musc-50790' },
  { id: 'ex-nihilo-fleur-narcotique-100', brand: 'Ex Nihilo', name: 'Fleur Narcotique', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Floreale', notes: ['Litchi', 'Peonia', 'Gelsomino', 'Muschio'], retailPrice: 290, src: 'Ex-Nihilo/Fleur-Narcotique-27571' },
  { id: 'ex-nihilo-lust-in-paradise-100', brand: 'Ex Nihilo', name: 'Lust in Paradise', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Floreale', notes: ['Pepe rosa', 'Peonia', 'Litchi', 'Muschio', 'Ambra'], retailPrice: 290, src: 'Ex-Nihilo/Lust-in-Paradise-53588' },
  { id: 'malle-carnal-flower-100', brand: 'Frédéric Malle', name: 'Carnal Flower', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Floreale', notes: ['Tuberosa', 'Eucalipto', 'Gelsomino', 'Muschio'], retailPrice: 420, src: 'Frederic-Malle-Editions-de-Parfums/Carnal-Flower-1024' },
  { id: 'malle-musc-ravageur-100', brand: 'Frédéric Malle', name: 'Musc Ravageur', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Bergamotto', 'Cannella', 'Vaniglia', 'Muschio'], retailPrice: 340, src: 'Frederic-Malle-Editions-de-Parfums/Musc-Ravageur-1801' },
  { id: 'malle-portrait-100', brand: 'Frédéric Malle', name: 'Portrait of a Lady', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Chypre', notes: ['Rosa turca', 'Patchouli', 'Incenso', 'Ribes nero'], retailPrice: 395, src: 'Frederic-Malle-Editions-de-Parfums/Portrait-of-a-Lady-10464', ean: '3700135000315' },
  { id: 'giardini-bianco-latte-100', brand: 'Giardini di Toscana', name: 'Bianco Latte', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Gourmand', notes: ['Latte', 'Caramello', 'Miele', 'Vaniglia'], retailPrice: 150, src: 'Giardini-Di-Toscana/Bianco-Latte-64757' },
  { id: 'giardini-oro-e-miele-100', brand: 'Giardini di Toscana', name: 'Oro e Miele', concentration: 'Eau de Parfum', sizeMl: 100, year: '2026', family: 'Gourmand', notes: ['Fiori di mandorlo', 'Eliotropio', 'Rosa', 'Miele', 'Vaniglia', 'Cocco'], retailPrice: 155, src: 'Giardini-Di-Toscana/Oro-e-Miele-128151', isNew: true },
  { id: 'gleam-golden-star-50', brand: 'Gleam', name: 'Saffron Addiction (Golden Star)', concentration: 'Extrait de Parfum', sizeMl: 50, family: 'Cuoio', notes: ['Zafferano', 'Oud', 'Cuoio', 'Ambra', 'Patchouli'], retailPrice: 130, src: 'Gleam-Perfume/Golden-Star-81357' },
  { id: 'gleam-vanilla-crush-50', brand: 'Gleam', name: 'Vanilla Crush', concentration: 'Extrait de Parfum', sizeMl: 50, family: 'Gourmand', notes: ['Fiori di pero', 'Vaniglia', 'Iris', 'Zucchero filato', 'Muschio bianco'], retailPrice: 130, src: 'Gleam-Perfume/Vanilla-Crush-81355' },
  { id: 'gleam-espresso-please-50', brand: 'Gleam', name: 'Espresso Please', concentration: 'Extrait de Parfum', sizeMl: 50, family: 'Gourmand', notes: ['Caffè', 'Nocciola', 'Cioccolato fondente', 'Fava tonka'], retailPrice: 130, src: 'Gleam-Perfume/Espresso-Please-81353' },
  { id: 'initio-oud-for-greatness-90', brand: 'Initio', name: 'Oud for Greatness', concentration: 'Eau de Parfum', sizeMl: 90, family: 'Legnoso', notes: ['Oud', 'Zafferano', 'Noce moscata', 'Lavanda'], retailPrice: 300, src: 'Initio-Parfums-Prives/Oud-for-Greatness-53641' },
  { id: 'initio-side-effect-90', brand: 'Initio', name: 'Side Effect', concentration: 'Eau de Parfum', sizeMl: 90, family: 'Gourmand', notes: ['Rum', 'Tabacco', 'Vaniglia', 'Cannella'], retailPrice: 300, src: 'Initio-Parfums-Prives/Side-Effect-42260' },
  { id: 'initio-rehab-90', brand: 'Initio', name: 'Rehab', concentration: 'Eau de Parfum', sizeMl: 90, family: 'Aromatico', notes: ['Lavanda', 'Bergamotto', 'Vetiver', 'Sandalo', 'Muschio'], retailPrice: 300, src: 'Initio-Parfums-Prives/Rehab-50351' },
  { id: 'jhag-not-a-perfume-100', brand: 'Juliette Has a Gun', name: 'Not a Perfume', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Muschiato', notes: ['Ambroxan'], retailPrice: 115, src: 'Juliette-Has-A-Gun/Not-A-Perfume-10296' },
  { id: 'jhag-musc-invisible-100', brand: 'Juliette Has a Gun', name: 'Musc Invisible', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Muschiato', notes: ['Gelsomino', 'Fiore di cotone', 'Muschio bianco'], retailPrice: 115, src: 'Juliette-Has-A-Gun/Musc-Invisible-62377' },
  { id: 'kilian-angels-share-50', brand: 'Kilian', name: 'Angels’ Share', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Gourmand', notes: ['Cognac', 'Cannella', 'Fava tonka', 'Vaniglia'], retailPrice: 275, src: 'By-Kilian/Angels-Share-62615' },
  { id: 'kilian-black-phantom-50', brand: 'Kilian', name: 'Black Phantom', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Gourmand', notes: ['Rum', 'Caffè', 'Zucchero', 'Mandorla'], retailPrice: 275, src: 'By-Kilian/Black-Phantom-43632' },
  { id: 'kilian-love-dont-be-shy-50', brand: 'Kilian', name: 'Love, Don’t Be Shy', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Gourmand', notes: ['Neroli', 'Fiori d’arancio', 'Marshmallow', 'Vaniglia'], retailPrice: 275, src: 'By-Kilian/Love-Don-t-Be-Shy-4322' },
  { id: 'artisan-dzing-100', brand: 'L’Artisan Parfumeur', name: 'Dzing!', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Cuoio', notes: ['Zafferano', 'Cuoio', 'Vaniglia', 'Legni'], retailPrice: 160, src: 'L-Artisan-Parfumeur/Dzing-1953' },
  { id: 'artisan-passage-denfer-100', brand: 'L’Artisan Parfumeur', name: 'Passage d’Enfer', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Ambrato', notes: ['Incenso', 'Giglio', 'Legni', 'Muschio'], retailPrice: 140, src: 'L-Artisan-Parfumeur/Passage-d-Enfer-4572' },
  { id: 'artisan-mure-et-musc-100', brand: 'L’Artisan Parfumeur', name: 'Mûre et Musc', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Fruttato', notes: ['Basilico', 'Limone', 'Mora', 'Frutti rossi', 'Muschio'], retailPrice: 140, src: 'L-Artisan-Parfumeur/Mure-et-Musc-1049' },
  { id: 'lelabo-another-13-100', brand: 'Le Labo', name: 'Another 13', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Muschiato', notes: ['Ambretta', 'Ambroxan', 'Muschio', 'Gelsomino'], retailPrice: 300, src: 'Le-Labo/Another-13-10131' },
  { id: 'lelabo-rose-31-100', brand: 'Le Labo', name: 'Rose 31', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Floreale', notes: ['Rosa', 'Cumino', 'Cedro', 'Oud'], retailPrice: 300, src: 'Le-Labo/Rose-31-3678' },
  { id: 'lelabo-santal33-100', brand: 'Le Labo', name: 'Santal 33', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Legnoso', notes: ['Sandalo', 'Cardamomo', 'Iris', 'Cuoio'], retailPrice: 300, src: 'Le-Labo/Santal-33-12201', ean: '0842185109372' },
  { id: 'crivelli-oud-maracuja-50', brand: 'Maison Crivelli', name: 'Oud Maracujá', concentration: 'Extrait de Parfum', sizeMl: 50, family: 'Cuoio', notes: ['Frutto della passione', 'Zafferano', 'Rosa turca', 'Oud', 'Cuoio', 'Vaniglia'], retailPrice: 215, src: 'Maison-Crivelli/Oud-Maracuja-83842' },
  { id: 'crivelli-hibiscus-mahajad-100', brand: 'Maison Crivelli', name: 'Hibiscus Mahajád', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Floreale', notes: ['Ibisco', 'Rosa damascena', 'Ribes nero', 'Cuoio', 'Vaniglia'], retailPrice: 230, src: 'Maison-Crivelli/Hibiscus-Mahajad-69069' },
  { id: 'crivelli-cuir-infrarouge-50', brand: 'Maison Crivelli', name: 'Cuir InfraRouge', concentration: 'Extrait de Parfum', sizeMl: 50, family: 'Cuoio', notes: ['Lampone', 'Cannella', 'Iris', 'Osmanto', 'Cuoio', 'Oud'], retailPrice: 215, src: 'Maison-Crivelli/Cuir-InfraRouge-96781', isNew: true },
  { id: 'mfk-aqua-universalis-70', brand: 'Maison Francis Kurkdjian', name: 'Aqua Universalis', concentration: 'Eau de Toilette', sizeMl: 70, family: 'Agrumato', notes: ['Bergamotto', 'Limone', 'Mughetto', 'Muschio'], retailPrice: 205, src: 'Maison-Francis-Kurkdjian/Aqua-Universalis-6804' },
  { id: 'mfk-br540-extrait-70', brand: 'Maison Francis Kurkdjian', name: 'Baccarat Rouge 540 Extrait', concentration: 'Extrait de Parfum', sizeMl: 70, family: 'Ambrato', notes: ['Zafferano', 'Mandorla amara', 'Ambra', 'Cedro'], retailPrice: 385, src: 'Maison-Francis-Kurkdjian/Baccarat-Rouge-540-Extrait-de-Parfum-46066', ean: '3700559603123' },
  { id: 'mfk-grand-soir-70', brand: 'Maison Francis Kurkdjian', name: 'Grand Soir', concentration: 'Eau de Parfum', sizeMl: 70, family: 'Ambrato', notes: ['Ambra', 'Benzoino', 'Vaniglia', 'Fava tonka'], retailPrice: 245, src: 'Maison-Francis-Kurkdjian/Grand-Soir-40816' },
  { id: 'mancera-cedrat-boise-120', brand: 'Mancera', name: 'Cedrat Boisé', concentration: 'Eau de Parfum', sizeMl: 120, family: 'Agrumato', notes: ['Cedro', 'Limone', 'Ribes nero', 'Legni'], retailPrice: 165, src: 'Mancera/Cedrat-Boise-15211' },
  { id: 'mancera-red-tobacco-120', brand: 'Mancera', name: 'Red Tobacco', concentration: 'Eau de Parfum', sizeMl: 120, family: 'Ambrato', notes: ['Tabacco', 'Cannella', 'Incenso', 'Vaniglia'], retailPrice: 175, src: 'Mancera/Red-Tobacco-46663' },
  { id: 'mancera-roses-vanille-120', brand: 'Mancera', name: 'Roses Vanille', concentration: 'Eau de Parfum', sizeMl: 120, family: 'Gourmand', notes: ['Rosa', 'Vaniglia', 'Zucchero', 'Limone'], retailPrice: 165, src: 'Mancera/Roses-Vanille-15210', ean: '3760265190027' },
  { id: 'memo-african-leather-75', brand: 'Memo Paris', name: 'African Leather', concentration: 'Eau de Parfum', sizeMl: 75, family: 'Cuoio', notes: ['Cuoio', 'Cardamomo', 'Zafferano', 'Patchouli'], retailPrice: 270, src: 'Memo-Paris/African-Leather-31383' },
  { id: 'memo-irish-leather-75', brand: 'Memo Paris', name: 'Irish Leather', concentration: 'Eau de Parfum', sizeMl: 75, family: 'Cuoio', notes: ['Ginepro', 'Mate', 'Cuoio', 'Fava tonka'], retailPrice: 270, src: 'Memo-Paris/Irish-Leather-18393' },
  { id: 'nishane-ani-50', brand: 'Nishane', name: 'Ani', concentration: 'Extrait de Parfum', sizeMl: 50, family: 'Ambrato', notes: ['Zenzero', 'Cardamomo', 'Vaniglia', 'Bergamotto'], retailPrice: 210, src: 'Nishane/Ani-54785' },
  { id: 'nishane-hacivat-100', brand: 'Nishane', name: 'Hacivat', concentration: 'Extrait de Parfum', sizeMl: 50, family: 'Chypre', notes: ['Ananas', 'Bergamotto', 'Muschio di quercia', 'Patchouli'], retailPrice: 210, src: 'Nishane/Hacivat-44174', ean: '8681008055081' },
  { id: 'nishane-wulong-cha-50', brand: 'Nishane', name: 'Wulong Cha', concentration: 'Extrait de Parfum', sizeMl: 50, family: 'Aromatico', notes: ['Tè oolong', 'Bergamotto', 'Fico', 'Muschio'], retailPrice: 190, src: 'Nishane/Wulong-Cha-30567' },
  { id: 'orto-parisi-brutus-50', brand: 'Orto Parisi', name: 'Brutus', concentration: 'Parfum', sizeMl: 50, family: 'Aromatico', notes: ['Bergamotto', 'Lavanda', 'Geranio', 'Patchouli', 'Muschio'], retailPrice: 210, src: 'Orto-Parisi/Brutus-24194' },
  { id: 'orto-parisi-megamare-50', brand: 'Orto Parisi', name: 'Megamare', concentration: 'Parfum', sizeMl: 50, family: 'Aromatico', notes: ['Alga', 'Accordo marino', 'Ambra grigia'], retailPrice: 220, src: 'Orto-Parisi/Megamare-53471' },
  { id: 'orto-parisi-terroni-50', brand: 'Orto Parisi', name: 'Terroni', concentration: 'Parfum', sizeMl: 50, family: 'Legnoso', notes: ['Terra', 'Ambra grigia', 'Cuoio', 'Cedro'], retailPrice: 210, src: 'Orto-Parisi/Terroni-45475', ean: '8058774090014' },
  { id: 'pdm-delina-75', brand: 'Parfums de Marly', name: 'Delina', concentration: 'Eau de Parfum', sizeMl: 75, family: 'Floreale', notes: ['Rosa turca', 'Litchi', 'Rabarbaro', 'Vaniglia'], retailPrice: 300, src: 'Parfums-de-Marly/Delina-43871' },
  { id: 'pdm-herod-125', brand: 'Parfums de Marly', name: 'Herod', concentration: 'Eau de Parfum', sizeMl: 125, family: 'Ambrato', notes: ['Tabacco', 'Cannella', 'Vaniglia', 'Pepe'], retailPrice: 300, src: 'Parfums-de-Marly/Herod-16939' },
  { id: 'pdm-layton-125', brand: 'Parfums de Marly', name: 'Layton', concentration: 'Eau de Parfum', sizeMl: 125, family: 'Ambrato', notes: ['Mela', 'Lavanda', 'Cardamomo', 'Vaniglia'], retailPrice: 300, src: 'Parfums-de-Marly/Layton-39314' },
  { id: 'penhaligons-halfeti-100', brand: 'Penhaligon’s', name: 'Halfeti', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Zafferano', 'Rosa', 'Oud', 'Cuoio'], retailPrice: 270, src: 'Penhaligon-s/Halfeti-31396' },
  { id: 'penhaligons-luna-100', brand: 'Penhaligon’s', name: 'Luna', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Agrumato', notes: ['Limone', 'Arancia amara', 'Rosa', 'Ginepro', 'Muschio'], retailPrice: 190, src: 'Penhaligon-s/Luna-38351' },
  { id: 'penhaligons-lord-george-75', brand: 'Penhaligon’s', name: 'The Tragedy of Lord George', concentration: 'Eau de Parfum', sizeMl: 75, family: 'Ambrato', notes: ['Brandy', 'Fava tonka', 'Vetiver', 'Legni'], retailPrice: 270, src: 'Penhaligon-s/The-Tragedy-of-Lord-George-40716' },
  { id: 'profumum-acqua-sale-100', brand: 'Profumum Roma', name: 'Acqua di Sale', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Aromatico', notes: ['Alga', 'Mirto', 'Salvia', 'Accordo marino'], retailPrice: 230, src: 'Profumum-Roma/Acqua-di-Sale-3886', ean: '8032865620012' },
  { id: 'profumum-ambra-aurea-100', brand: 'Profumum Roma', name: 'Ambra Aurea', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Ambra', 'Incenso', 'Mirra'], retailPrice: 230, src: 'Profumum-Roma/Ambra-Aurea-6968' },
  { id: 'profumum-olibanum-100', brand: 'Profumum Roma', name: 'Olibanum', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Incenso', 'Mirra', 'Sandalo', 'Fiori d’arancio'], retailPrice: 230, src: 'Profumum-Roma/Olibanum-4447' },
  { id: 'lutens-ambre-sultan-50', brand: 'Serge Lutens', name: 'Ambre Sultan', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Ambrato', notes: ['Ambra', 'Origano', 'Mirto', 'Patchouli'], retailPrice: 160, src: 'Serge-Lutens/Ambre-Sultan-2760' },
  { id: 'lutens-chergui-50', brand: 'Serge Lutens', name: 'Chergui', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Ambrato', notes: ['Tabacco', 'Miele', 'Fieno', 'Incenso'], retailPrice: 160, src: 'Serge-Lutens/Chergui-2762', ean: '3700358123358' },
  { id: 'lutens-la-fille-de-berlin-50', brand: 'Serge Lutens', name: 'La Fille de Berlin', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Floreale', notes: ['Rosa', 'Pepe', 'Geranio', 'Muschio'], retailPrice: 160, src: 'Serge-Lutens/La-Fille-de-Berlin-17162' },
  { id: 'sospiro-accento-100', brand: 'Sospiro', name: 'Accento', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Fruttato', notes: ['Ananas', 'Giacinto', 'Pepe rosa', 'Iris', 'Muschio'], retailPrice: 240, src: 'Sospiro-Perfumes/Accento-13816' },
  { id: 'sospiro-erba-pura-100', brand: 'Sospiro', name: 'Erba Pura', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Fruttato', notes: ['Arancia', 'Limone', 'Frutta', 'Muschio bianco'], retailPrice: 240, src: 'Sospiro-Perfumes/Erba-Pura-18652' },
  { id: 'tiziana-terenzi-andromeda-100', brand: 'Tiziana Terenzi', name: 'Andromeda', concentration: 'Extrait de Parfum', sizeMl: 100, family: 'Floreale', notes: ['Ylang-ylang', 'Bergamotto', 'Pesca', 'Giglio', 'Rosa damascena'], retailPrice: 245, src: 'Tiziana-Terenzi/Andromeda-30623' },
  { id: 'tiziana-terenzi-kirke-100', brand: 'Tiziana Terenzi', name: 'Kirkè', concentration: 'Extrait de Parfum', sizeMl: 100, family: 'Fruttato', notes: ['Frutto della passione', 'Pesca', 'Mughetto', 'Muschio'], retailPrice: 245, src: 'Tiziana-Terenzi/Kirke-32172', ean: '8016741832512' },
  { id: 'tiziana-terenzi-orion-100', brand: 'Tiziana Terenzi', name: 'Orion', concentration: 'Extrait de Parfum', sizeMl: 100, family: 'Fruttato', notes: ['Ananas', 'Mela', 'Ribes rosso', 'Betulla', 'Patchouli'], retailPrice: 245, src: 'Tiziana-Terenzi/Orion-32170' },
  { id: 'unifrom-dawn-10', brand: 'Unifrom', name: 'Dawn', concentration: 'Olio profumato', sizeMl: 10, family: 'Aromatico', notes: ['Cannella', 'Pepe di Sichuan', 'Mate', 'Cedro', 'Muschio bianco'], retailPrice: 55, src: 'Unifrom/Dawn-83856' },
  { id: 'unifrom-limbo-10', brand: 'Unifrom', name: 'Limbo', concentration: 'Olio profumato', sizeMl: 10, family: 'Legnoso', notes: ['Rabarbaro', 'Fieno', 'Ylang-ylang', 'Sandalo', 'Mirra'], retailPrice: 55, src: 'Unifrom/Limbo-63015' },
  { id: 'unifrom-cassis-10', brand: 'Unifrom', name: 'Cassis', concentration: 'Olio profumato', sizeMl: 10, family: 'Fruttato', notes: ['Cocco', 'Prugna', 'Fico', 'Cedro', 'Sandalo'], retailPrice: 55, src: 'Unifrom/Cassis-63016' },
  { id: 'unique-beverly-hills-100', brand: 'Unique’e Luxury', name: 'Beverly Hills Exclusive', concentration: 'Extrait de Parfum', sizeMl: 100, family: 'Gourmand', notes: ['Bergamotto', 'Cardamomo', 'Miele', 'Tabacco', 'Fava tonka'], retailPrice: 200, src: 'Unique-e-Luxury/Beverly-Hills-Exclusive-66081' },
  { id: 'unique-kutay-100', brand: 'Unique’e Luxury', name: 'Kutay', concentration: 'Extrait de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Whiskey', 'Davana', 'Oud', 'Caramello', 'Tabacco'], retailPrice: 200, src: 'Unique-e-Luxury/Kutay-58008' },
  { id: 'vilhelm-dear-polly-100', brand: 'Vilhelm Parfumerie', name: 'Dear Polly', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Aromatico', notes: ['Bergamotto', 'Mela', 'Tè nero', 'Ambra', 'Muschio di quercia'], retailPrice: 265, src: 'Vilhelm-Parfumerie/Dear-Polly-30928' },
  { id: 'vilhelm-mango-skin-100', brand: 'Vilhelm Parfumerie', name: 'Mango Skin', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Fruttato', notes: ['Mango', 'Ribes nero', 'Muschio'], retailPrice: 265, src: 'Vilhelm-Parfumerie/Mango-Skin-49305' },
  { id: 'xerjoff-alexandria-ii-100', brand: 'Xerjoff', name: 'Alexandria II', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Oud', 'Rosa', 'Lavanda', 'Cannella'], retailPrice: 420, src: 'Xerjoff/Alexandria-II-17786' },
  { id: 'xerjoff-naxos-100', brand: 'Xerjoff', name: 'Naxos', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Gourmand', notes: ['Miele', 'Tabacco', 'Lavanda', 'Vaniglia'], retailPrice: 265, src: 'Xerjoff/XJ-1861-Naxos-30529', ean: '8033488155612' },
  { id: 'xerjoff-torino21-100', brand: 'Xerjoff', name: 'Torino21', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Aromatico', notes: ['Menta', 'Basilico', 'Limone', 'Lavanda'], retailPrice: 230, src: 'Xerjoff/Torino21-70424' },
  { id: 'zoologist-bat-60', brand: 'Zoologist', name: 'Bat', concentration: 'Eau de Parfum', sizeMl: 60, family: 'Fruttato', notes: ['Fico', 'Banana', 'Terra', 'Muschio'], retailPrice: 165, src: 'Zoologist-Perfumes/Bat-34606' },
  { id: 'zoologist-bee-60', brand: 'Zoologist', name: 'Bee', concentration: 'Eau de Parfum', sizeMl: 60, family: 'Gourmand', notes: ['Miele', 'Cera d’api', 'Fiori d’arancio', 'Vaniglia'], retailPrice: 165, src: 'Zoologist-Perfumes/Bee-58140' },
  { id: 'zoologist-hummingbird-60', brand: 'Zoologist', name: 'Hummingbird', concentration: 'Eau de Parfum', sizeMl: 60, family: 'Floreale', notes: ['Caprifoglio', 'Lillà', 'Miele', 'Pera'], retailPrice: 165, src: 'Zoologist-Perfumes/Hummingbird-32601' },
  { id: 'bois1920-agrumi-amari-100', brand: 'Bois 1920', name: 'Agrumi Amari di Sicilia', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Agrumato', notes: ['Pompelmo', 'Arancia', 'Mandarino', 'Lime', 'Petitgrain', 'Muschio'], retailPrice: 135, src: 'Bois-1920/Agrumi-Amari-di-Sicilia-4185' },
  { id: 'bois1920-real-patchouly-100', brand: 'Bois 1920', name: 'Real Patchouly', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Legnoso', notes: ['Cedro', 'Patchouli', 'Sandalo', 'Timo', 'Ambra', 'Tabacco'], retailPrice: 160, src: 'Bois-1920/Real-Patchouly-4180' },
  { id: 'bois1920-sushi-imperiale-100', brand: 'Bois 1920', name: 'Sushi Imperiale', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Agrumato', notes: ['Mandarino', 'Limone', 'Bergamotto', 'Cannella', 'Noce moscata', 'Rosa'], retailPrice: 160, src: 'Bois-1920/Sushi-Imperiale-4179' },
  { id: 'labolf-kashnoir-100', brand: 'Laboratorio Olfattivo', name: 'Kashnoir', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Limone', 'Lavanda', 'Fiori d’arancio', 'Coriandolo', 'Rosa', 'Benzoino'], retailPrice: 145, src: 'Laboratorio-Olfattivo/Kashnoir-21812' },
  { id: 'labolf-patchouliful-100', brand: 'Laboratorio Olfattivo', name: 'Patchouliful', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Legnoso', notes: ['Cannella', 'Chiodi di garofano', 'Patchouli', 'Frangipane', 'Iris', 'Labdano'], retailPrice: 145, src: 'Laboratorio-Olfattivo/Patchouliful-27995' },
  { id: 'labolf-vanagloria-100', brand: 'Laboratorio Olfattivo', name: 'Vanagloria', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Zafferano', 'Ananas', 'Incenso', 'Fava tonka', 'Vaniglia Bourbon', 'Muschio'], retailPrice: 155, src: 'Laboratorio-Olfattivo/Vanagloria-66238' },
  { id: 'lv-afternoon-swim-100', brand: 'Louis Vuitton', name: 'Afternoon Swim', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Agrumato', notes: ['Arancia di Sicilia', 'Bergamotto', 'Mandarino', 'Ambra grigia', 'Zenzero'], retailPrice: 320, src: 'Louis-Vuitton/Afternoon-Swim-53947' },
  { id: 'lv-imagination-100', brand: 'Louis Vuitton', name: 'Imagination', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Agrumato', notes: ['Cedro', 'Bergamotto', 'Arancia', 'Neroli', 'Zenzero', 'Tè nero'], retailPrice: 320, src: 'Louis-Vuitton/Imagination-67370' },
  { id: 'lv-ombre-nomade-100', brand: 'Louis Vuitton', name: 'Ombre Nomade', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Oud', 'Rosa', 'Lampone', 'Zafferano', 'Benzoino', 'Betulla'], retailPrice: 430, src: 'Louis-Vuitton/Ombre-Nomade-49755' },
  { id: 'margiela-by-the-fireplace-100', brand: 'Maison Margiela', name: 'Replica By the Fireplace', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Legnoso', notes: ['Chiodi di garofano', 'Pepe rosa', 'Fiori d’arancio', 'Castagna', 'Guaiaco', 'Vaniglia'], retailPrice: 150, src: 'Maison-Martin-Margiela/By-the-Fireplace-31623' },
  { id: 'margiela-jazz-club-100', brand: 'Maison Margiela', name: 'Replica Jazz Club', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Ambrato', notes: ['Pepe rosa', 'Neroli', 'Limone', 'Rum', 'Vetiver', 'Foglia di tabacco'], retailPrice: 150, src: 'Maison-Martin-Margiela/Jazz-Club-20541' },
  { id: 'margiela-lazy-sunday-100', brand: 'Maison Margiela', name: 'Replica Lazy Sunday Morning', concentration: 'Eau de Toilette', sizeMl: 100, family: 'Muschiato', notes: ['Aldeidi', 'Mughetto', 'Pera', 'Rosa', 'Iris', 'Muschio bianco'], retailPrice: 150, src: 'Maison-Martin-Margiela/Lazy-Sunday-Morning-20542' },
  { id: 'masque-lattesa-100', brand: 'Masque Milano', name: 'L’Attesa', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Floreale', notes: ['Champagne', 'Bergamotto', 'Neroli', 'Iris', 'Ylang-ylang', 'Tuberosa'], retailPrice: 245, src: 'Masque-Milano/L-Attesa-36698' },
  { id: 'masque-montecristo-100', brand: 'Masque Milano', name: 'Montecristo', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Cuoio', notes: ['Ambretta', 'Rum', 'Tabacco', 'Semi di sedano', 'Labdano', 'Benzoino'], retailPrice: 245, src: 'Masque-Milano/Montecristo-20503' },
  { id: 'masque-russian-tea-100', brand: 'Masque Milano', name: 'Russian Tea', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Cuoio', notes: ['Tè nero', 'Cuoio', 'Menta', 'Betulla', 'Incenso', 'Lampone'], retailPrice: 245, src: 'Masque-Milano/Russian-Tea-28499' },
  { id: 'montale-arabians-tonka-100', brand: 'Montale', name: 'Arabians Tonka', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Zafferano', 'Bergamotto', 'Oud', 'Rosa bulgara', 'Fava tonka', 'Ambra'], retailPrice: 140, src: 'Montale/Arabians-Tonka-57384' },
  { id: 'montale-black-aoud-100', brand: 'Montale', name: 'Black Aoud', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Legnoso', notes: ['Rosa', 'Oud', 'Patchouli', 'Muschio', 'Labdano', 'Mandarino'], retailPrice: 140, src: 'Montale/Black-Aoud-1142' },
  { id: 'montale-intense-cafe-100', brand: 'Montale', name: 'Intense Cafe', concentration: 'Eau de Parfum', sizeMl: 100, family: 'Gourmand', notes: ['Note floreali', 'Rosa', 'Caffè', 'Vaniglia', 'Muschio bianco', 'Ambra'], retailPrice: 140, src: 'Montale/Intense-Cafe-18021' },
  { id: 'nasomatto-baraonda-30', brand: 'Nasomatto', name: 'Baraonda', concentration: 'Extrait de Parfum', sizeMl: 30, family: 'Legnoso', notes: ['Whisky', 'Note legnose', 'Ambretta', 'Rosa', 'Ambroxan', 'Muschio'], retailPrice: 160, src: 'Nasomatto/Baraonda-40200' },
  { id: 'nasomatto-black-afgano-30', brand: 'Nasomatto', name: 'Black Afgano', concentration: 'Extrait de Parfum', sizeMl: 30, family: 'Legnoso', notes: ['Cannabis', 'Note verdi', 'Davana', 'Zafferano', 'Resine', 'Legni'], retailPrice: 160, src: 'Nasomatto/Black-Afgano-6472' },
  { id: 'nasomatto-pardon-30', brand: 'Nasomatto', name: 'Pardon', concentration: 'Extrait de Parfum', sizeMl: 30, family: 'Gourmand', notes: ['Magnolia', 'Cioccolato fondente', 'Fava tonka', 'Cannella', 'Oud', 'Sandalo'], retailPrice: 160, src: 'Nasomatto/Pardon-12130' },
  { id: 'ormonde-champaca-50', brand: 'Ormonde Jayne', name: 'Champaca', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Floreale', notes: ['Bambù', 'Neroli', 'Pepe rosa', 'Champaca', 'Fresia', 'Riso', 'Tè verde'], retailPrice: 170, src: 'Ormonde-Jayne/Champaca-4927' },
  { id: 'ormonde-man-50', brand: 'Ormonde Jayne', name: 'Ormonde Man', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Legnoso', notes: ['Cardamomo', 'Pepe rosa', 'Ginepro', 'Bergamotto', 'Coriandolo', 'Oud'], retailPrice: 170, src: 'Ormonde-Jayne/Ormonde-Man-4931' },
  { id: 'ormonde-taif-50', brand: 'Ormonde Jayne', name: 'Ta’if', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Floreale', notes: ['Pepe rosa', 'Dattero', 'Zafferano', 'Rosa di Ta’if', 'Fresia', 'Gelsomino'], retailPrice: 170, src: 'Ormonde-Jayne/Ta-if-4922' },
  { id: 'roja-elysium-cologne-100', brand: 'Roja Parfums', name: 'Elysium Pour Homme Parfum Cologne', concentration: 'Parfum', sizeMl: 100, family: 'Agrumato', notes: ['Pompelmo', 'Limone', 'Bergamotto', 'Lime', 'Timo', 'Galbano'], retailPrice: 395, src: 'Roja-Dove/Elysium-Pour-Homme-Parfum-Cologne-46296' },
  { id: 'roja-enigma-100', brand: 'Roja Parfums', name: 'Enigma Pour Homme', concentration: 'Parfum', sizeMl: 100, family: 'Ambrato', notes: ['Pepe nero', 'Bergamotto', 'Neroli', 'Cognac', 'Tabacco', 'Zenzero'], retailPrice: 395, src: 'Roja-Dove/Enigma-Pour-Homme-20559' },
  { id: 'tomford-lost-cherry-50', brand: 'Tom Ford', name: 'Lost Cherry', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Gourmand', notes: ['Mandorla amara', 'Ciliegia nera', 'Liquore di ciliegia', 'Prugna', 'Rosa turca', 'Gelsomino'], retailPrice: 290, src: 'Tom-Ford/Lost-Cherry-51411' },
  { id: 'tomford-oud-wood-50', brand: 'Tom Ford', name: 'Oud Wood', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Legnoso', notes: ['Oud', 'Palissandro', 'Cardamomo', 'Sandalo', 'Pepe di Sichuan', 'Vaniglia'], retailPrice: 270, src: 'Tom-Ford/Oud-Wood-1826' },
  { id: 'tomford-tobacco-vanille-50', brand: 'Tom Ford', name: 'Tobacco Vanille', concentration: 'Eau de Parfum', sizeMl: 50, family: 'Gourmand', notes: ['Foglia di tabacco', 'Spezie', 'Vaniglia', 'Cacao', 'Fava tonka', 'Frutta secca'], retailPrice: 270, src: 'Tom-Ford/Tobacco-Vanille-1825' },
]

const fragranticaId = (src: string) => src.split('-').pop()!

export const catalogue: CatalogueEntry[] = rawCatalogue.map((c) => ({ ...c, image: `perfumes/${fragranticaId(c.src)}.jpg` }))

/** Source page of the photo, for the credits. */
export const photoSource = (c: Pick<CatalogueEntry, 'src'>) => `https://www.fragrantica.com/perfume/${c.src}.html`

/** Brand used for sorting and grouping the database ("L’Artisan" sorts under A, like on a shelf). */
export const sortKey = (brand: string) => brand.replace(/^(L’|L'|The )/, '').toLowerCase()


export const members: Member[] = [
  { id: 'm1', handle: 'giulia.iris', city: 'Milano', memberSince: '2027', salesCompleted: 34, rating: 4.9, reviewCount: 31, verificationsPassed: 12, identityVerified: true, lastSeen: 'oggi', bio: 'Collezionista di chypre e iris. Vendo quello che ho in doppio.', favouriteFamilies: ['Chypre', 'Floreale'] },
  { id: 'm2', handle: 'nasodiroma', city: 'Roma', memberSince: '2027', salesCompleted: 78, rating: 4.95, reviewCount: 70, verificationsPassed: 29, identityVerified: true, lastSeen: 'oggi', bio: 'Nella community dal primo giorno, nel 2027. Spedisco con cura maniacale.', favouriteFamilies: ['Ambrato', 'Cuoio'] },
  { id: 'm3', handle: 'vetiver_e_sale', city: 'Genova', memberSince: '2028', salesCompleted: 11, rating: 4.8, reviewCount: 10, verificationsPassed: 4, identityVerified: true, lastSeen: 'ieri', bio: 'Profumi marini e legnosi, possibilmente fuori dal coro.', favouriteFamilies: ['Legnoso', 'Aromatico'] },
  { id: 'm4', handle: 'ambraoud.to', city: 'Torino', memberSince: '2027', salesCompleted: 52, rating: 4.85, reviewCount: 47, verificationsPassed: 18, identityVerified: true, lastSeen: '2 giorni fa', bio: 'Oud, resine e vecchi batch. Rispondo sempre entro sera.', favouriteFamilies: ['Ambrato', 'Legnoso'] },
  { id: 'm5', handle: 'fiordinotte', city: 'Firenze', memberSince: '2028', salesCompleted: 6, rating: 5, reviewCount: 6, verificationsPassed: 2, identityVerified: true, lastSeen: 'oggi', bio: 'Tuberose e fiori bianchi. Sto alleggerendo la collezione.', favouriteFamilies: ['Floreale', 'Gourmand'] },
  { id: 'm6', handle: 'riccardo.siragusa', name: 'Riccardo Siragusa', city: 'Bologna', memberSince: '2027', salesCompleted: 1, rating: 5, reviewCount: 1, verificationsPassed: 1, identityVerified: true, lastSeen: 'oggi', bio: 'Fondatore di Scent House. Legni scuri, spezie e qualche gourmand ben fatto.', favouriteFamilies: ['Legnoso', 'Cuoio'] },
  { id: 'm7', handle: 'leone.ambrato', city: 'Napoli', memberSince: '2028', salesCompleted: 14, rating: 4.85, reviewCount: 13, verificationsPassed: 5, identityVerified: true, lastSeen: 'oggi', bio: 'Ambre, tabacchi e tutto ciò che sa d’inverno.', favouriteFamilies: ['Ambrato', 'Gourmand'] },
  { id: 'm8', handle: 'muschio.bianco', city: 'Palermo', memberSince: '2029', salesCompleted: 2, rating: 5, reviewCount: 2, verificationsPassed: 1, identityVerified: true, lastSeen: 'ieri', bio: 'Arrivato da poco: sto rifacendo il guardaroba da zero.', favouriteFamilies: ['Muschiato', 'Agrumato'] },
  { id: 'm9', handle: 'oudmilano', city: 'Milano', memberSince: '2027', salesCompleted: 41, rating: 4.9, reviewCount: 38, verificationsPassed: 22, identityVerified: true, lastSeen: 'oggi', bio: 'Collezionista di oud e di flaconi rari. Tutto con scatola e scontrino.', favouriteFamilies: ['Legnoso', 'Ambrato'] },
  { id: 'm10', handle: 'cedro_e_te', city: 'Venezia', memberSince: '2028', salesCompleted: 8, rating: 4.75, reviewCount: 8, verificationsPassed: 3, identityVerified: true, lastSeen: '3 giorni fa', bio: 'Legni chiari, tè e note verdi.', favouriteFamilies: ['Legnoso', 'Aromatico'] },
]

/** The signed-in member in the prototype. A new seller, so limits and automatic checks are visible. */
export const currentMemberId = 'm6'

export const listings: Listing[] = [
  { id: 'a1001', catalogueId: 'mfk-br540-extrait-70', sellerId: 'm2', price: 289, fillPercent: 90, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Roma', batchCode: '2E01', hasBox: true, hasReceipt: true, verified: true, featured: true, listedAt: '2029-11-29', description: 'Acquistato in boutique a Parigi nel 2025. Usato poche volte in occasioni serali. Tappo e atomizzatore perfetti.' },
  { id: 'a1002', catalogueId: 'malle-portrait-100', sellerId: 'm1', price: 265, fillPercent: 75, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Milano', batchCode: 'L83A', hasBox: true, hasReceipt: false, verified: true, featured: true, listedAt: '2029-11-28', description: 'Un classico che ho amato molto, ma ne ho un secondo flacone. Lieve segno sul lato del tappo, visibile in foto.' },
  { id: 'a1003', catalogueId: 'xerjoff-naxos-100', sellerId: 'm4', price: 175, fillPercent: 85, condition: 'Come nuovo', storage: 'Al buio, in scatola', shipsFrom: 'Torino', batchCode: 'NX2301', hasBox: true, hasReceipt: true, verified: false, featured: true, listedAt: '2029-11-30', description: 'Batch 2023. Cedo perché in inverno preferisco profumi più secchi.' },
  { id: 'a1004', catalogueId: 'lelabo-santal33-100', sellerId: 'm3', price: 160, fillPercent: 70, condition: 'Buono', storage: 'Mensola, lontano dalla luce', shipsFrom: 'Genova', batchCode: '31JUL24', hasBox: false, hasReceipt: false, verified: false, listedAt: '2029-11-30', description: 'Etichetta stampata con data di produzione luglio 2024. Qualche graffio sul vetro alla base.' },
  { id: 'a1005', catalogueId: 'amouage-interlude-man-100', sellerId: 'm2', price: 210, fillPercent: 80, condition: 'Ottimo', storage: 'Armadio o cassetto', shipsFrom: 'Roma', batchCode: 'A19K', hasBox: true, hasReceipt: false, verified: true, listedAt: '2029-11-27', description: 'Versione con tappo in resina nera. Proiezione potente, una spruzzata basta.' },
  { id: 'a1006', catalogueId: 'profumum-acqua-sale-100', sellerId: 'm5', price: 120, fillPercent: 65, condition: 'Buono', storage: 'Mensola, lontano dalla luce', shipsFrom: 'Firenze', batchCode: 'PR0422', hasBox: false, hasReceipt: true, verified: false, listedAt: '2029-11-29', description: 'Perfetto per l’estate. Allego scontrino della profumeria di Firenze.' },
  { id: 'a1007', catalogueId: 'orto-parisi-terroni-50', sellerId: 'm4', price: 140, fillPercent: 100, condition: 'Nuovo sigillato', storage: 'Al buio, in scatola', shipsFrom: 'Torino', batchCode: 'OP-T-118', hasBox: true, hasReceipt: true, verified: false, listedAt: '2029-11-30', description: 'Ancora nel cellophane: regalo doppio.' },
  { id: 'a1008', catalogueId: 'lutens-chergui-50', sellerId: 'm1', price: 330, fillPercent: 60, condition: 'Segni d’uso', storage: 'Armadio o cassetto', shipsFrom: 'Milano', batchCode: 'B08C', hasBox: true, hasReceipt: false, verified: true, featured: true, listedAt: '2029-11-26', description: 'Bell jar della prima formulazione, 2008. Pezzo da collezione, fuori produzione.' },
  { id: 'a1009', catalogueId: 'tiziana-terenzi-kirke-100', sellerId: 'm6', price: 145, fillPercent: 80, condition: 'Ottimo', storage: 'Armadio o cassetto', shipsFrom: 'Bologna', batchCode: 'TT15K', hasBox: false, hasReceipt: false, verified: false, listedAt: '2029-11-28', description: 'Fruttato e luminoso, firma inconfondibile. Senza scatola.' },
  { id: 'a1010', catalogueId: 'nishane-hacivat-100', sellerId: 'm3', price: 125, fillPercent: 85, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Genova', batchCode: 'NH2210', hasBox: true, hasReceipt: false, verified: true, listedAt: '2029-11-25', description: 'Extrait 50 ml. Cedo per fare spazio nella collezione.' },
  { id: 'a1011', catalogueId: 'mfk-br540-extrait-70', sellerId: 'm5', price: 240, fillPercent: 70, condition: 'Buono', storage: 'Armadio o cassetto', shipsFrom: 'Firenze', batchCode: '1F12', hasBox: false, hasReceipt: false, verified: false, listedAt: '2029-11-24', description: 'Senza scatola. Codice lotto leggibile alla base.' },
  { id: 'a1012', catalogueId: 'byredo-gypsy-water-100', sellerId: 'm2', price: 135, fillPercent: 55, condition: 'Buono', storage: 'Mensola, lontano dalla luce', shipsFrom: 'Roma', batchCode: '9C21', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-23', description: 'Poco più di metà flacone, prezzo adeguato al livello.' },
  { id: 'a1013', catalogueId: 'creed-aventus-100', sellerId: 'm2', price: 255, fillPercent: 85, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Roma', batchCode: 'A4223J01', hasBox: true, hasReceipt: true, verified: true, featured: true, listedAt: '2029-11-30', description: 'Batch 2023, fruttato e affumicato al punto giusto. Scontrino della boutique incluso.' },
  { id: 'a1014', catalogueId: 'pdm-layton-125', sellerId: 'm4', price: 195, fillPercent: 80, condition: 'Ottimo', storage: 'Armadio o cassetto', shipsFrom: 'Torino', batchCode: '3A01', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-29', description: 'Lo indossavo solo d’inverno. Erogatore perfetto.' },
  { id: 'a1015', catalogueId: 'pdm-delina-75', sellerId: 'm1', price: 190, fillPercent: 75, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Milano', batchCode: '2B11', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-27', description: 'Rosa e litchi, molto femminile. Scatola in ottime condizioni.' },
  { id: 'a1016', catalogueId: 'kilian-angels-share-50', sellerId: 'm5', price: 160, fillPercent: 70, condition: 'Buono', storage: 'Armadio o cassetto', shipsFrom: 'Firenze', batchCode: 'K2210', hasBox: false, hasReceipt: false, verified: false, listedAt: '2029-11-30', description: 'Senza la scatola-cofanetto, solo flacone e tappo.' },
  { id: 'a1017', catalogueId: 'diptyque-philosykos-100', sellerId: 'm3', price: 85, fillPercent: 60, condition: 'Buono', storage: 'Mensola, lontano dalla luce', shipsFrom: 'Genova', batchCode: '4F03', hasBox: false, hasReceipt: false, verified: false, listedAt: '2029-11-26', description: 'Fico verde, perfetto per la primavera.' },
  { id: 'a1018', catalogueId: 'initio-side-effect-90', sellerId: 'm4', price: 210, fillPercent: 90, condition: 'Come nuovo', storage: 'Al buio, in scatola', shipsFrom: 'Torino', batchCode: 'IN0922', hasBox: true, hasReceipt: true, verified: false, listedAt: '2029-11-28', description: 'Provato poche volte, troppo dolce per me.' },
  { id: 'a1019', catalogueId: 'memo-irish-leather-75', sellerId: 'm2', price: 170, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Roma', batchCode: 'M1L21', hasBox: true, hasReceipt: false, verified: true, listedAt: '2029-11-22', description: 'Cuoio verde e ginepro, un capolavoro irlandese.' },
  { id: 'a1020', catalogueId: 'zoologist-bee-60', sellerId: 'm6', price: 95, fillPercent: 75, condition: 'Ottimo', storage: 'Armadio o cassetto', shipsFrom: 'Bologna', batchCode: 'ZB24', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-30', description: 'Miele e cera d’api, avvolgente. Cedo per cambiare stagione.' },
  { id: 'a1021', catalogueId: 'tomford-tobacco-vanille-50', sellerId: 'm9', price: 165, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Milano', batchCode: 'A71', hasBox: true, hasReceipt: true, verified: true, featured: true, listedAt: '2029-11-30', description: 'Private Blend 50 ml, scatola e scontrino della boutique di via Montenapoleone.' },
  { id: 'a1022', catalogueId: 'tomford-oud-wood-50', sellerId: 'm7', price: 150, fillPercent: 70, condition: 'Buono', storage: 'Armadio o cassetto', shipsFrom: 'Napoli', batchCode: 'B42', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-29', description: 'Oud morbido e da ufficio. Qualche segno sul tappo magnetico.' },
  { id: 'a1023', catalogueId: 'tomford-lost-cherry-50', sellerId: 'm5', price: 175, fillPercent: 85, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Firenze', batchCode: 'C19', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-28', description: 'Troppo dolce per me d’estate, perfetto per chi ama le ciliegie al liquore.' },
  { id: 'a1024', catalogueId: 'margiela-by-the-fireplace-100', sellerId: 'm10', price: 80, fillPercent: 75, condition: 'Buono', storage: 'Mensola, lontano dalla luce', shipsFrom: 'Venezia', batchCode: '2KA1', hasBox: false, hasReceipt: false, verified: false, listedAt: '2029-11-30', description: 'Castagne arrostite e legna: l’inverno in un flacone.' },
  { id: 'a1025', catalogueId: 'margiela-jazz-club-100', sellerId: 'm3', price: 75, fillPercent: 65, condition: 'Buono', storage: 'Armadio o cassetto', shipsFrom: 'Genova', batchCode: '1HB3', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-27', description: 'Rum e tabacco, ottimo per le serate. Etichetta in perfetto stato.' },
  { id: 'a1026', catalogueId: 'margiela-lazy-sunday-100', sellerId: 'm8', price: 70, fillPercent: 90, condition: 'Come nuovo', storage: 'Al buio, in scatola', shipsFrom: 'Palermo', batchCode: '3MC2', hasBox: true, hasReceipt: true, verified: false, listedAt: '2029-11-29', description: 'Usato due volte, regalo non azzeccato. Scontrino incluso.' },
  { id: 'a1027', catalogueId: 'nasomatto-black-afgano-30', sellerId: 'm4', price: 105, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Torino', batchCode: 'NBA19', hasBox: true, hasReceipt: false, verified: true, listedAt: '2029-11-26', description: 'Extrait potentissimo, basta una goccia. Tappo in legno intatto.' },
  { id: 'a1028', catalogueId: 'nasomatto-baraonda-30', sellerId: 'm9', price: 110, fillPercent: 85, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Milano', batchCode: 'NBR22', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-25', description: 'Whisky e legni, molto originale.' },
  { id: 'a1029', catalogueId: 'montale-intense-cafe-100', sellerId: 'm7', price: 70, fillPercent: 70, condition: 'Buono', storage: 'Armadio o cassetto', shipsFrom: 'Napoli', batchCode: 'MIC20', hasBox: false, hasReceipt: false, verified: false, listedAt: '2029-11-30', description: 'Caffè e rosa, proiezione enorme.' },
  { id: 'a1030', catalogueId: 'montale-arabians-tonka-100', sellerId: 'm2', price: 85, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Roma', batchCode: 'MAT21', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-24', description: 'Zafferano, oud e tonka: dolce e scuro.' },
  { id: 'a1031', catalogueId: 'masque-russian-tea-100', sellerId: 'm1', price: 150, fillPercent: 75, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Milano', batchCode: 'RT18', hasBox: true, hasReceipt: false, verified: true, listedAt: '2029-11-28', description: 'Tè nero affumicato e cuoio: uno dei miei preferiti italiani.' },
  { id: 'a1032', catalogueId: 'masque-lattesa-100', sellerId: 'm5', price: 140, fillPercent: 70, condition: 'Ottimo', storage: 'Armadio o cassetto', shipsFrom: 'Firenze', batchCode: 'LA20', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-23', description: 'Iris e champagne, delicatissimo.' },
  { id: 'a1033', catalogueId: 'bois1920-real-patchouly-100', sellerId: 'm10', price: 90, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Venezia', batchCode: 'B1920RP', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-29', description: 'Patchouli pulito, per niente hippie.' },
  { id: 'a1034', catalogueId: 'labolf-vanagloria-100', sellerId: 'm8', price: 95, fillPercent: 75, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Palermo', batchCode: 'LOV21', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-30', description: 'Incenso e vaniglia, italiano e sottovalutato.' },
  { id: 'a1035', catalogueId: 'lv-ombre-nomade-100', sellerId: 'm9', price: 290, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Milano', batchCode: 'LV1A21', hasBox: true, hasReceipt: true, verified: true, featured: true, listedAt: '2029-11-27', description: 'Oud e lampone, con scatola e sacchetto originali.' },
  { id: 'a1036', catalogueId: 'lv-imagination-100', sellerId: 'm2', price: 220, fillPercent: 75, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Roma', batchCode: 'LV2B22', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-26', description: 'Agrumi e tè nero, eleganza assoluta.' },
  { id: 'a1037', catalogueId: 'roja-enigma-100', sellerId: 'm4', price: 230, fillPercent: 70, condition: 'Buono', storage: 'Armadio o cassetto', shipsFrom: 'Torino', batchCode: 'RJE17', hasBox: true, hasReceipt: false, verified: true, listedAt: '2029-11-22', description: 'Cognac e tabacco. Flacone pesante, qualche graffio sul fondo.' },
  { id: 'a1038', catalogueId: 'ormonde-taif-50', sellerId: 'm1', price: 110, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Milano', batchCode: 'OJT19', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-25', description: 'Rosa e datteri, un classico inglese.' },
  { id: 'a1039', catalogueId: 'pdm-herod-125', sellerId: 'm7', price: 185, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Napoli', batchCode: '2C11', hasBox: true, hasReceipt: true, verified: false, listedAt: '2029-11-28', description: 'Tabacco e cannella, il fratello serale di Layton.' },
  { id: 'a1040', catalogueId: 'byredo-mojave-ghost-100', sellerId: 'm10', price: 150, fillPercent: 75, condition: 'Ottimo', storage: 'Mensola, lontano dalla luce', shipsFrom: 'Venezia', batchCode: 'MG22', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-27', description: 'Ambretta e magnolia, pulitissimo.' },
  { id: 'a1041', catalogueId: 'crivelli-hibiscus-mahajad-100', sellerId: 'm5', price: 150, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Firenze', batchCode: 'MCH21', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-29', description: 'Ibisco, rosa e un tocco di cuoio.' },
  { id: 'a1042', catalogueId: 'xerjoff-alexandria-ii-100', sellerId: 'm9', price: 280, fillPercent: 75, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Milano', batchCode: 'XJA20', hasBox: true, hasReceipt: true, verified: true, listedAt: '2029-11-24', description: 'Con cofanetto in legno. Verificato dagli specialisti.' },
  { id: 'a1043', catalogueId: 'amouage-jubilation-xxv-100', sellerId: 'm4', price: 220, fillPercent: 70, condition: 'Buono', storage: 'Armadio o cassetto', shipsFrom: 'Torino', batchCode: 'AJ18', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-21', description: 'Batch 2018, più resinoso delle versioni recenti.' },
  { id: 'a1044', catalogueId: 'essential-bois-imperial-100', sellerId: 'm8', price: 75, fillPercent: 80, condition: 'Ottimo', storage: 'Armadio o cassetto', shipsFrom: 'Palermo', batchCode: 'EBI22', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-28', description: 'Vetiver e basilico, perfetto tutto l’anno.' },
  { id: 'a1045', catalogueId: 'malle-carnal-flower-100', sellerId: 'm1', price: 260, fillPercent: 70, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Milano', batchCode: 'FMC19', hasBox: true, hasReceipt: false, verified: true, listedAt: '2029-11-20', description: 'La tuberosa per eccellenza.' },
  { id: 'a1046', catalogueId: 'mfk-grand-soir-70', sellerId: 'm2', price: 150, fillPercent: 80, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Roma', batchCode: 'GS20', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-29', description: 'Ambra calda e vaniglia, per le serate d’inverno.' },
  { id: 'a1047', catalogueId: 'unique-kutay-100', sellerId: 'm7', price: 130, fillPercent: 85, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Napoli', batchCode: 'UQK20', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-30', description: 'Whisky, oud e caramello: dolce e potente.' },
  { id: 'a1048', catalogueId: 'gleam-espresso-please-50', sellerId: 'm10', price: 80, fillPercent: 90, condition: 'Come nuovo', storage: 'Al buio, in scatola', shipsFrom: 'Venezia', batchCode: 'GEP23', hasBox: true, hasReceipt: true, verified: false, listedAt: '2029-11-30', description: 'Caffè e nocciola, appena provato.' },
  { id: 'a1049', catalogueId: 'penhaligons-halfeti-100', sellerId: 'm3', price: 165, fillPercent: 75, condition: 'Ottimo', storage: 'Al buio, in scatola', shipsFrom: 'Genova', batchCode: 'PH19', hasBox: true, hasReceipt: false, verified: false, listedAt: '2029-11-25', description: 'Rosa, zafferano e oud: elegante e scuro.' },
  { id: 'a1050', catalogueId: 'sospiro-erba-pura-100', sellerId: 'm8', price: 140, fillPercent: 70, condition: 'Buono', storage: 'Armadio o cassetto', shipsFrom: 'Palermo', batchCode: 'SEP21', hasBox: false, hasReceipt: false, verified: false, listedAt: '2029-11-27', description: 'Frutta e muschio, solare. Senza scatola.' },
]

export const reviews: Review[] = [
  { id: 'r1', memberId: 'm2', author: 'giulia.iris', role: 'acquirente', rating: 5, date: '2029-10-21', text: 'Flacone esattamente come descritto, livello perfino superiore alle foto. Imballo impeccabile.' },
  { id: 'r2', memberId: 'm2', author: 'fiordinotte', role: 'acquirente', rating: 5, date: '2029-09-30', text: 'Venditore gentile e preciso. Verifica Scent House superata, spedizione rapida.' },
  { id: 'r3', memberId: 'm1', author: 'ambraoud.to', role: 'acquirente', rating: 5, date: '2029-10-11', text: 'Tutto perfetto, scatola in ottime condizioni.' },
  { id: 'r4', memberId: 'm4', author: 'nasodiroma', role: 'acquirente', rating: 4, date: '2029-10-02', text: 'Ottimo profumo, spedizione un giorno più lenta del previsto.' },
  { id: 'r5', memberId: 'm3', author: 'giulia.iris', role: 'venditore', rating: 5, date: '2029-08-14', text: 'Acquirente puntuale, ha confermato la ricezione subito.' },
  { id: 'r6', memberId: 'm5', author: 'vetiver_e_sale', role: 'acquirente', rating: 5, date: '2029-10-18', text: 'Comunicazione chiara, flacone ben protetto.' },
  { id: 'r7', memberId: 'm6', author: 'ambraoud.to', role: 'acquirente', rating: 5, date: '2029-10-12', text: 'Prima vendita e già impeccabile: foto chiare e flacone identico.' },
  { id: 'r8', memberId: 'm1', author: 'riccardo.siragusa', role: 'acquirente', rating: 5, date: '2029-11-20', text: 'Gentilissima, ha risposto a ogni domanda sul batch.' },
  { id: 'r9', memberId: 'm4', author: 'vetiver_e_sale', role: 'acquirente', rating: 5, date: '2029-11-08', text: 'Pacco a prova di bomba, livello identico alle foto.' },
]

// ——— Helpers ———

export const getCatalogueEntry = (id: string) => catalogue.find((c) => c.id === id)
export const getCatalogueByEan = (ean: string) => catalogue.find((c) => c.ean && c.ean === ean.replace(/\D/g, ''))
export const getMember = (id: string) => members.find((m) => m.id === id)
export const getMemberByHandle = (handle: string) => members.find((m) => m.handle === handle)
export const getListing = (id: string) => listings.find((l) => l.id === id)
export const currentMember = () => getMember(currentMemberId)!

export interface ListingView extends Listing {
  perfume: CatalogueEntry
  seller: Member
}

export function viewListing(l: Listing): ListingView {
  return { ...l, perfume: getCatalogueEntry(l.catalogueId)!, seller: getMember(l.sellerId)! }
}

export const allListings = (): ListingView[] => listings.map(viewListing)
export const recentListings = (n: number) => [...allListings()].sort((a, b) => b.listedAt.localeCompare(a.listedAt)).slice(0, n)

export const brands = Array.from(new Set(catalogue.map((c) => c.brand))).sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
export const allNotes = Array.from(new Set(catalogue.flatMap((c) => c.notes))).sort()
export const sizes = Array.from(new Set(catalogue.map((c) => c.sizeMl))).sort((a, b) => a - b)

export const mlLeft = (sizeMl: number, fillPercent: number) => Math.round((sizeMl * fillPercent) / 100)

// ——— Risk-based verification (ch. 4.4) ———

export type RiskFactor = 'valore' | 'marchio' | 'venditore'

/**
 * Verification is automatic when the risk is high. Risk combines three factors:
 * the value of the bottle, the brand (some are counterfeited more) and the seller level
 * (new sellers are checked more often). Two factors out of three trigger the check.
 * Below that, the buyer can still request it and pays for it.
 */
export function verificationAssessment(input: { price: number; brand: string; sellerSales: number }) {
  const factors: { key: RiskFactor; label: string }[] = []
  if (input.price > platformSettings.highValueThreshold) factors.push({ key: 'valore', label: `valore oltre ${formatEUR(platformSettings.highValueThreshold)}` })
  if (highRiskBrands.includes(input.brand)) factors.push({ key: 'marchio', label: 'marchio tra i più contraffatti' })
  if (sellerLevel({ salesCompleted: input.sellerSales }).level === 'Nuovo') factors.push({ key: 'venditore', label: 'venditore nuovo' })
  return { automatic: factors.length >= 2, factors }
}

export const assessListing = (l: ListingView) =>
  verificationAssessment({ price: l.price, brand: l.perfume.brand, sellerSales: l.seller.salesCompleted })

// ——— Fees (ch. 7) ———

const round2 = (n: number) => Math.round(n * 100) / 100

export const buyerProtectionFee = (price: number) => round2((price * platformSettings.buyerProtectionPercent) / 100)

export const sellerCommission = (price: number) => round2((price * platformSettings.sellerCommissionPercent) / 100)

/** Every line the buyer sees before paying, kept separate on purpose (ch. 5.2). */
export function checkoutBreakdown(price: number, withVerification: boolean) {
  const s = platformSettings
  const protection = buyerProtectionFee(price)
  const service = s.buyerServiceFee
  const verification = withVerification ? s.verificationFee : 0
  return { price, shipping: s.shippingFlat, protection, service, verification, total: round2(price + s.shippingFlat + protection + service + verification) }
}

// ——— Price reference (ch. 4.4 and 5.1) ———

/**
 * A range, not a single figure. Starts from the editorial research (new price minus 20–40%,
 * as interviewed sellers do) scaled to the liquid left, and blends in closed sales as they accumulate.
 */
export function priceReference(catalogueId: string, fillPercent: number) {
  const entry = getCatalogueEntry(catalogueId)
  if (!entry) return null
  const fill = Math.max(0, Math.min(100, fillPercent)) / 100
  const editorialLow = entry.retailPrice * 0.6 * fill
  const editorialHigh = entry.retailPrice * 0.8 * fill
  const similar = listings.filter((l) => l.catalogueId === catalogueId)
  const marketPerFull = similar.length ? similar.reduce((sum, l) => sum + l.price / (l.fillPercent / 100), 0) / similar.length : null
  // Weight of platform data grows with the number of exchanges, capped at 70%.
  const weight = Math.min(similar.length * 0.15, 0.7)
  const blend = (editorial: number, spread: number) =>
    marketPerFull ? editorial * (1 - weight) + marketPerFull * fill * spread * weight : editorial
  const low = Math.round(blend(editorialLow, 0.9))
  const high = Math.round(blend(editorialHigh, 1.1))
  return { retail: entry.retailPrice, low, high, mid: Math.round((low + high) / 2), sampleSize: similar.length, platformWeight: Math.round(weight * 100) }
}

export const formatEUR = (n: number) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n)

/**
 * Image CDN URL. Product photos (perfumes/…) are never cropped: they keep the bottle whole on white,
 * and the page shows them with object-fit: contain (see styles.css).
 */
export const imageUrl = (file: string, w: number, h?: number) =>
  file.startsWith('perfumes/')
    ? `/.netlify/images?url=/img/${file}&w=${w}&fm=webp&q=82`
    : `/.netlify/images?url=/img/${file}&w=${w}${h ? `&h=${h}&fit=cover` : ''}&fm=webp&q=78`

/** First catalogue photo of a list of ids, for editorial content. */
export const imageOf = (catalogueId: string) => getCatalogueEntry(catalogueId)?.image ?? 'perfumes/9828.jpg'

// ——— Orders: one demo order for every state described in chapter 5 ———

export type OrderStepState = 'done' | 'current' | 'upcoming' | 'failed'
export interface OrderStep {
  label: string
  detail: string
  date?: string
  state: OrderStepState
  tracking?: string
}

export type OrderStage =
  | 'in_verifica' // bottle at the verification point
  | 'da_spedire' // seller side: label ready, packaging guidance
  | 'consegnato' // buyer has 48 hours to confirm or dispute
  | 'falso' // verification failed: not authentic
  | 'non_conforme' // authentic, but not as described: buyer chooses
  | 'contestato' // dispute open, photos compared
  | 'completato' // confirmed, both parties rate

export interface Order {
  id: string
  listingId: string
  side: 'acquisto' | 'vendita'
  counterpart: string
  placedAt: string
  /** 'automatica' when the risk rule triggered it, 'richiesta' when the buyer asked for it. */
  verification: 'automatica' | 'richiesta' | null
  stage: OrderStage
  title: string
  intro: string
  status: string
  tone: 'progress' | 'done' | 'action' | 'problem'
  steps: OrderStep[]
}

const paid = (date: string): OrderStep => ({ label: 'Pagamento trattenuto', detail: 'Il fornitore dei pagamenti custodisce la somma fino alla chiusura dell’ordine.', date, state: 'done' })

export const orders: Order[] = [
  {
    id: 'SH-24817', listingId: 'a1008', side: 'acquisto', counterpart: 'giulia.iris', placedAt: '2029-11-26', verification: 'richiesta', stage: 'in_verifica',
    title: 'In verifica dagli specialisti', status: 'In verifica dagli specialisti', tone: 'progress',
    intro: 'Il flacone è al punto di verifica. Riceverai qui la scheda del controllo; se tutto corrisponde all’annuncio parte verso di te con il sigillo Scent House.',
    steps: [
      paid('26 nov'),
      { label: 'Spedito al punto di verifica', detail: 'Venditore → specialisti Scent House, Milano. Etichetta generata dal servizio, assicurazione inclusa.', date: '27 nov', state: 'done', tracking: 'Poste 0583 2211 9087' },
      { label: 'Verifica dello specialista', detail: 'Autenticità, livello del liquido e condizioni rispetto all’annuncio.', date: '29 nov', state: 'current' },
      { label: 'Spedito a te', detail: 'Lo specialista fotografa il flacone imballato e lo inoltra con il sigillo Scent House.', state: 'upcoming' },
      { label: 'Consegna e 48 ore per decidere', detail: 'Confermi la ricezione o apri una contestazione. Senza azioni, il pagamento si sblocca da solo.', state: 'upcoming' },
    ],
  },
  {
    id: 'SH-24790', listingId: 'a1009', side: 'vendita', counterpart: 'nasodiroma', placedAt: '2029-11-30', verification: 'automatica', stage: 'da_spedire',
    title: 'Hai venduto un flacone', status: 'Da spedire al punto di verifica', tone: 'action',
    intro: 'nasodiroma ha comprato il tuo Kirkè. La verifica è prevista: spediscilo agli specialisti con l’etichetta già pronta. Non anticipi nulla.',
    steps: [
      { label: 'Ordine confermato', detail: 'Il pagamento dell’acquirente è trattenuto dal fornitore dei pagamenti.', date: '30 nov', state: 'done' },
      { label: 'Spedisci al punto di verifica', detail: 'Etichetta dell’operatore autorizzato, assicurazione inclusa. Carica le foto del flacone imballato.', state: 'current' },
      { label: 'Verifica dello specialista', detail: 'Autenticità, livello e condizioni. La scheda resta legata all’annuncio.', state: 'upcoming' },
      { label: 'Inoltro all’acquirente', detail: 'Le foto dell’invio sono scattate dagli specialisti.', state: 'upcoming' },
      { label: 'Pagamento rilasciato', detail: 'Alla conferma dell’acquirente, o 48 ore dopo la consegna senza contestazioni. Poi il tuo livello sale.', state: 'upcoming' },
    ],
  },
  {
    id: 'SH-24833', listingId: 'a1019', side: 'acquisto', counterpart: 'nasodiroma', placedAt: '2029-11-22', verification: null, stage: 'consegnato',
    title: 'Consegnato: hai 48 ore per decidere', status: 'Consegnato · conferma entro 48 ore', tone: 'action',
    intro: 'Il pacco è arrivato oggi alle 10:12. Aprilo, controlla il flacone e scegli: confermi la ricezione oppure apri una contestazione con le foto dell’apertura.',
    steps: [
      paid('22 nov'),
      { label: 'Spedito a te', detail: 'Venditore → Bologna. Il venditore ha caricato le foto del flacone imballato.', date: '24 nov', state: 'done', tracking: 'Poste 0583 9921 4410' },
      { label: 'Consegnato', detail: 'Ritirato al punto di consegna.', date: 'oggi, 10:12', state: 'done' },
      { label: 'Conferma o contesta', detail: 'Restano 46 ore. Senza azioni, il pagamento si sblocca da solo.', state: 'current' },
    ],
  },
  {
    id: 'SH-24841', listingId: 'a1013', side: 'acquisto', counterpart: 'nasodiroma', placedAt: '2029-11-18', verification: 'automatica', stage: 'falso',
    title: 'Verifica non superata: ordine annullato', status: 'Annullato · rimborso totale', tone: 'problem',
    intro: 'Gli specialisti hanno stabilito che il flacone non è autentico. L’ordine è annullato prima della consegna e ti rimborsiamo tutto, verifica compresa.',
    steps: [
      paid('18 nov'),
      { label: 'Spedito al punto di verifica', detail: 'Venditore → specialisti Scent House, Milano.', date: '19 nov', state: 'done', tracking: 'Poste 0583 1180 2231' },
      { label: 'Verifica: non autentico', detail: 'Codice di lotto non coerente con il marchio, tappo più leggero dell’originale, liquido di colore diverso.', date: '21 nov', state: 'failed' },
      { label: 'Rimborso totale', detail: 'Prezzo, spedizione, protezione, commissione e verifica tornano sul tuo metodo di pagamento.', date: '21 nov', state: 'done' },
    ],
  },
  {
    id: 'SH-24852', listingId: 'a1014', side: 'acquisto', counterpart: 'ambraoud.to', placedAt: '2029-11-20', verification: 'richiesta', stage: 'non_conforme',
    title: 'Autentico, ma diverso dall’annuncio', status: 'Scegli: accetti o annulli', tone: 'action',
    intro: 'Il flacone è autentico, ma la scheda del controllo registra un livello più basso di quello dichiarato. Decidi tu se accettarlo com’è o annullare con rimborso integrale.',
    steps: [
      paid('20 nov'),
      { label: 'Spedito al punto di verifica', detail: 'Venditore → specialisti Scent House, Milano.', date: '21 nov', state: 'done', tracking: 'Poste 0583 7712 0034' },
      { label: 'Verifica: non conforme', detail: 'Autentico. Livello misurato 65% contro l’80% dichiarato.', date: '24 nov', state: 'failed' },
      { label: 'La tua scelta', detail: 'Accetti il flacone com’è oppure annulli: il flacone torna al venditore a sue spese.', state: 'current' },
    ],
  },
  {
    id: 'SH-24760', listingId: 'a1016', side: 'acquisto', counterpart: 'fiordinotte', placedAt: '2029-11-10', verification: null, stage: 'contestato',
    title: 'Contestazione aperta', status: 'Contestazione in esame', tone: 'problem',
    intro: 'Hai segnalato un livello più basso del dichiarato. Il pagamento resta bloccato mentre la piattaforma confronta le foto dell’annuncio, della spedizione e della consegna.',
    steps: [
      paid('10 nov'),
      { label: 'Spedito a te', detail: 'Venditore → Bologna, con foto dell’imballo.', date: '11 nov', state: 'done', tracking: 'Poste 0583 4410 7765' },
      { label: 'Consegnato', detail: 'Ritirato al punto di consegna.', date: '13 nov', state: 'done' },
      { label: 'Contestazione aperta', detail: 'Motivo: livello inferiore a quanto dichiarato. 3 foto dell’apertura caricate.', date: '13 nov', state: 'done' },
      { label: 'Esame della piattaforma', detail: 'Un esperto confronta le tre serie di foto e decide sul rimborso.', state: 'current' },
    ],
  },
  {
    id: 'SH-24602', listingId: 'a1010', side: 'acquisto', counterpart: 'vetiver_e_sale', placedAt: '2029-10-21', verification: null, stage: 'completato',
    title: 'Ordine completato', status: 'Completato · lascia una valutazione', tone: 'action',
    intro: 'Hai confermato la ricezione: il pagamento è andato al venditore e la vendita è registrata nella sua storia. Lasciate una valutazione a vicenda.',
    steps: [
      paid('21 ott'),
      { label: 'Spedito a te', detail: 'Venditore → Bologna.', date: '22 ott', state: 'done', tracking: 'Poste 0583 3321 0921' },
      { label: 'Consegnato', detail: 'Ritirato al punto di consegna.', date: '24 ott', state: 'done' },
      { label: 'Ricezione confermata', detail: 'Il pagamento è stato rilasciato al venditore.', date: '24 ott', state: 'done' },
      { label: 'Valutazioni', detail: 'Acquirente e venditore si valutano a vicenda.', state: 'current' },
    ],
  },
  {
    id: 'SH-24411', listingId: 'a1006', side: 'vendita', counterpart: 'ambraoud.to', placedAt: '2029-10-09', verification: null, stage: 'completato',
    title: 'Vendita conclusa', status: 'Pagamento rilasciato', tone: 'done',
    intro: 'L’acquirente ha confermato la ricezione e il pagamento è stato rilasciato. La vendita è entrata nella tua storia di venditore.',
    steps: [
      { label: 'Ordine confermato', detail: 'Pagamento trattenuto.', date: '9 ott', state: 'done' },
      { label: 'Spedito', detail: 'Con foto dell’imballo.', date: '10 ott', state: 'done', tracking: 'Poste 0583 1002 3388' },
      { label: 'Consegnato e confermato', detail: 'Confermato dall’acquirente.', date: '12 ott', state: 'done' },
      { label: 'Pagamento rilasciato', detail: 'Accreditato sul tuo conto.', date: '12 ott', state: 'done' },
    ],
  },
]

export const getOrder = (id: string) => orders.find((o) => o.id === id)

// ——— Personal area (ch. 5.1 and 5.3) ———

export type MyListingStatus = 'in_revisione' | 'da_correggere' | 'pubblicato' | 'venduto'

export interface MyListing {
  id: string
  catalogueId: string
  price: number
  fillPercent: number
  status: MyListingStatus
  submittedAt: string
  /** Precise feedback from the editorial team when the listing is returned. */
  editorialNote?: string
  listingId?: string
}

export const myListings: MyListing[] = [
  { id: 'd-301', catalogueId: 'byredo-gypsy-water-100', price: 120, fillPercent: 60, status: 'da_correggere', submittedAt: '29 nov 2029', editorialNote: 'La foto del codice di lotto è sfocata: rifalla da vicino, con luce laterale.' },
  { id: 'd-302', catalogueId: 'profumum-acqua-sale-100', price: 110, fillPercent: 70, status: 'in_revisione', submittedAt: '30 nov 2029' },
  { id: 'd-298', catalogueId: 'tiziana-terenzi-kirke-100', price: 145, fillPercent: 80, status: 'venduto', submittedAt: '27 nov 2029', listingId: 'a1009' },
  { id: 'd-305', catalogueId: 'zoologist-bee-60', price: 95, fillPercent: 75, status: 'pubblicato', submittedAt: '29 nov 2029', listingId: 'a1020' },
]

export interface WishlistItem {
  catalogueId: string
  maxPrice?: number
  minFill?: number
  alert: boolean
}

export const wishlist: WishlistItem[] = [
  { catalogueId: 'lutens-chergui-50', maxPrice: 300, alert: true },
  { catalogueId: 'malle-portrait-100', minFill: 70, alert: true },
  { catalogueId: 'creed-aventus-100', maxPrice: 260, alert: true },
  { catalogueId: 'mancera-roses-vanille-120', alert: false },
]

export interface WardrobeItem {
  catalogueId: string
  addedVia: 'codice a barre' | 'manuale'
  fillPercent: number
}

export const wardrobe: WardrobeItem[] = [
  { catalogueId: 'bjork-faluroed-50', addedVia: 'codice a barre', fillPercent: 85 },
  { catalogueId: 'unique-beverly-hills-100', addedVia: 'codice a barre', fillPercent: 70 },
  { catalogueId: 'gleam-golden-star-50', addedVia: 'codice a barre', fillPercent: 90 },
  { catalogueId: 'unifrom-dawn-10', addedVia: 'manuale', fillPercent: 60 },
  { catalogueId: 'crivelli-oud-maracuja-50', addedVia: 'codice a barre', fillPercent: 75 },
]

// ——— Community requests (ch. 4.4 and 5.3) ———

export interface CommunityRequest {
  id: string
  author: string
  /** Catalogue entry when it exists; free text for rare or discontinued bottles. */
  catalogueId?: string
  title: string
  detail: string
  maxPrice?: number
  createdAt: string
  responses: number
}

export const communityRequests: CommunityRequest[] = [
  { id: 'q1', author: 'vetiver_e_sale', title: 'Serge Lutens Chergui, bell jar', catalogueId: 'lutens-chergui-50', detail: 'Cerco la prima formulazione, anche al 50%. Va bene senza scatola.', maxPrice: 300, createdAt: '30 nov 2029', responses: 2 },
  { id: 'q2', author: 'giulia.iris', title: 'L’Artisan Parfumeur Dzing! (vecchia versione)', catalogueId: 'artisan-dzing-100', detail: 'Il flacone pre-2015, quello con l’etichetta crema. Qualsiasi livello sopra il 40%.', createdAt: '29 nov 2029', responses: 0 },
  { id: 'q3', author: 'fiordinotte', title: 'Frédéric Malle Carnal Flower', catalogueId: 'malle-carnal-flower-100', detail: 'Almeno 70%, preferibilmente con scatola.', maxPrice: 300, createdAt: '27 nov 2029', responses: 1 },
  { id: 'q4', author: 'ambraoud.to', title: 'Amouage Jubilation XXV, vecchio batch', catalogueId: 'amouage-jubilation-xxv-100', detail: 'Batch precedenti al 2019. Pago la verifica io.', maxPrice: 260, createdAt: '25 nov 2029', responses: 3 },
]

// ——— Magazine (ch. 4.3: four editorial lines) ———

export type ArticleSection = 'Cultura olfattiva' | 'Brand e persone' | 'Cultura dello scambio' | 'Community'
export const articleSections: ArticleSection[] = ['Cultura olfattiva', 'Brand e persone', 'Cultura dello scambio', 'Community']

export interface Article {
  id: string
  section: ArticleSection
  title: string
  excerpt: string
  author: string
  date: string
  minutes: number
  catalogueIds: string[]
  image: string
  body: string[]
}

export const articles: Article[] = [
  {
    id: 'come-leggere-un-codice-di-lotto', section: 'Cultura dello scambio', title: 'Come leggere un codice di lotto', author: 'Redazione Scent House', date: '28 nov 2029', minutes: 6, image: 'news/laboratorio.jpg',
    excerpt: 'Dove si trova, che cosa dice sull’anno di produzione e perché è la prima foto che chiediamo a chi vende.', catalogueIds: ['lelabo-santal33-100', 'creed-aventus-100'],
    body: [
      'Il codice di lotto è una breve sequenza di lettere e numeri stampata o incisa sul fondo del flacone, sulla confezione o su entrambi. Serve al marchio per risalire alla produzione: in quale stabilimento, in che periodo, con quali materie prime.',
      'Ogni casa usa un sistema proprio. Alcune stampano la data in chiaro, come Le Labo con il giorno, il mese e l’anno di produzione; altre usano codici da decifrare, dove una lettera indica l’anno e un numero il mese.',
      'Per chi compra usato, il lotto è il primo elemento di coerenza: deve essere uguale sul flacone e sulla scatola, leggibile, e compatibile con il formato e la confezione in vendita in quel periodo. Per questo è la prima delle quattro foto obbligatorie, e la redazione restituisce gli annunci in cui non si legge.',
    ],
  },
  {
    id: 'baccarat-rouge-540-il-piu-copiato', section: 'Cultura olfattiva', title: 'Baccarat Rouge 540, perché è il più copiato', author: 'Redazione Scent House', date: '25 nov 2029', minutes: 5, image: 'news/contraffazione.jpg',
    excerpt: 'Il successo sui social, i falsi in circolazione e i dettagli del flacone che li tradiscono.', catalogueIds: ['mfk-br540-extrait-70'],
    body: [
      'Pochi profumi hanno attraversato i social come Baccarat Rouge 540: zafferano, ambra e un accordo legnoso-zuccherino riconoscibile a metri di distanza. Più un profumo è desiderato, più circolano copie.',
      'Le contraffazioni migliori imitano bene la scatola, ma raramente il peso del tappo, la qualità della stampa sul vetro e la coerenza del lotto. È per questo che i marchi più copiati sono uno dei tre fattori che fanno scattare la verifica automatica.',
    ],
  },
  {
    id: 'il-prezzo-giusto-di-un-flacone-usato', section: 'Cultura dello scambio', title: 'Il prezzo giusto di un flacone usato', author: 'Redazione Scent House', date: '22 nov 2029', minutes: 4, image: 'news/collezione.jpg',
    excerpt: 'Livello, scatola, conservazione: come si costruisce l’intervallo che ti proponiamo quando vendi.', catalogueIds: [],
    body: [
      'Chi vende abitualmente toglie dal prezzo del nuovo tra il 20 e il 40 per cento, poi ragiona sul liquido rimasto. È lo stesso punto di partenza del riferimento che proponiamo.',
      'Con il tempo, gli scambi conclusi sulla piattaforma pesano sempre di più: il riferimento diventa più fedele man mano che le vendite si accumulano.',
    ],
  },
  {
    id: 'naso-a-naso-con-un-profumiere-indipendente', section: 'Brand e persone', title: 'Naso a naso: tre domande a un profumiere indipendente', author: 'Redazione Scent House', date: '18 nov 2029', minutes: 7, image: 'news/organo.jpg',
    excerpt: 'Come nasce una fragranza in un piccolo laboratorio, e perché la nicchia italiana è così vivace.', catalogueIds: ['orto-parisi-terroni-50', 'profumum-acqua-sale-100'],
    body: [
      'Nei piccoli laboratori una fragranza può richiedere anni di prove. Le materie prime si scelgono una per una, spesso direttamente dai produttori.',
      'L’Italia ha una tradizione di profumeria artistica che negli ultimi anni ha trovato un pubblico nuovo, anche grazie ai social.',
    ],
  },
  {
    id: 'le-famiglie-olfattive-spiegate-semplici', section: 'Cultura olfattiva', title: 'Le famiglie olfattive, spiegate semplici', author: 'Redazione Scent House', date: '14 nov 2029', minutes: 8, image: 'news/olibano.jpg',
    excerpt: 'Agrumati, chypre, ambrati, gourmand: una mappa per orientarsi prima di comprare al buio.', catalogueIds: ['nishane-hacivat-100', 'malle-portrait-100'],
    body: [
      'Le famiglie olfattive sono un modo per raggruppare profumi che condividono un’ossatura. Un chypre si regge su bergamotto, muschio di quercia e patchouli; un ambrato su resine calde e vaniglia.',
      'Conoscere la propria famiglia preferita aiuta a esplorare con meno rischi: è uno dei filtri della ricerca del marketplace.',
    ],
  },
  {
    id: 'la-collezione-di-nasodiroma', section: 'Community', title: 'La collezione di nasodiroma', author: 'nasodiroma', date: '10 nov 2029', minutes: 5, image: 'news/profumeria.jpg',
    excerpt: 'Settanta flaconi, tre regole di conservazione e il profumo che non venderà mai.', catalogueIds: ['amouage-interlude-man-100'],
    body: [
      'Conservo tutto al buio, in scatola, lontano da sbalzi di temperatura. È la prima domanda che faccio quando compro usato.',
      'Il profumo che non venderò mai? Interlude Man: è stato il primo flacone di nicchia che ho comprato.',
    ],
  },
]

export const getArticle = (id: string) => articles.find((a) => a.id === id)

// ——— Forum and members’ chat (ch. 4.3) ———

export type ForumCategory = 'Consigli' | 'Batch e autenticità' | 'Collezioni' | 'Scambio'
export const forumCategories: ForumCategory[] = ['Consigli', 'Batch e autenticità', 'Collezioni', 'Scambio']

export interface ForumPost {
  author: string
  date: string
  text: string
}

export interface ForumThread {
  id: string
  category: ForumCategory
  title: string
  author: string
  createdAt: string
  lastActivity: string
  catalogueId?: string
  posts: ForumPost[]
}

export const forumThreads: ForumThread[] = [
  {
    id: 'aventus-batch-migliori', category: 'Batch e autenticità', title: 'Aventus: i batch sono davvero così diversi?', author: 'ambraoud.to', createdAt: '29 nov 2029', lastActivity: '2 ore fa', catalogueId: 'creed-aventus-100',
    posts: [
      { author: 'ambraoud.to', date: '29 nov', text: 'Ho due flaconi di anni diversi e uno è molto più affumicato. È normale o devo preoccuparmi?' },
      { author: 'nasodiroma', date: '29 nov', text: 'Normale: le materie prime naturali cambiano da raccolto a raccolto. Controlla che il lotto sia coerente su flacone e scatola.' },
      { author: 'giulia.iris', date: '30 nov', text: 'Se hai dubbi, nel marketplace puoi chiedere la verifica: sugli Aventus scatta quasi sempre da sola.' },
    ],
  },
  {
    id: 'primo-profumo-di-nicchia', category: 'Consigli', title: 'Primo profumo di nicchia: da dove partire?', author: 'riccardo.siragusa', createdAt: '28 nov 2029', lastActivity: 'ieri',
    posts: [
      { author: 'riccardo.siragusa', date: '28 nov', text: 'Mi piacciono i fruttati luminosi ma non troppo dolci. Budget sui 150 €.' },
      { author: 'fiordinotte', date: '28 nov', text: 'Prova Erba Pura di Sospiro o Mango Skin di Vilhelm. Meglio ancora: compra un usato al 70% e risparmi.' },
    ],
  },
  {
    id: 'come-conservate-i-flaconi', category: 'Collezioni', title: 'Come conservate i vostri flaconi?', author: 'vetiver_e_sale', createdAt: '25 nov 2029', lastActivity: '3 giorni fa',
    posts: [
      { author: 'vetiver_e_sale', date: '25 nov', text: 'Armadio, cassetti, vetrina? Io ho perso un flacone in bagno per l’umidità.' },
      { author: 'nasodiroma', date: '25 nov', text: 'Buio, scatola, temperatura costante. Mai in bagno.' },
    ],
  },
  {
    id: 'spedire-profumi-in-sicurezza', category: 'Scambio', title: 'Spedire profumi: come imballate?', author: 'giulia.iris', createdAt: '20 nov 2029', lastActivity: 'una settimana fa',
    posts: [
      { author: 'giulia.iris', date: '20 nov', text: 'Con il marketplace l’etichetta è già pronta, ma l’imballo resta a noi. Doppia scatola e pluriball?' },
      { author: 'ambraoud.to', date: '21 nov', text: 'Doppia scatola, tappo fissato con nastro e riempitivo su tutti i lati. E le foto prima di chiudere.' },
    ],
  },
]

export const getThread = (id: string) => forumThreads.find((t) => t.id === id)

export interface ChatMessage {
  author: string
  time: string
  text: string
}

export const memberChat: ChatMessage[] = [
  { author: 'nasodiroma', time: '18:02', text: 'Qualcuno è stato all’evento di degustazione a Milano?' },
  { author: 'giulia.iris', time: '18:05', text: 'Io! Abbinamento cocktail e chypre, da rifare.' },
  { author: 'vetiver_e_sale', time: '18:11', text: 'Avete visto il nuovo Aventus in vendita? Ha già il sigillo.' },
  { author: 'fiordinotte', time: '18:14', text: 'Visto, ma l’avviso mi è arrivato via mail troppo tardi' },
]

// ——— Events (ch. 4.5) ———

export interface ScentEvent {
  id: string
  title: string
  format: 'Degustazione' | 'Workshop' | 'Percorso olfattivo' | 'Incontro con il marchio' | 'Incontro della community'
  /** ISO date (YYYY-MM-DD), used by the calendar. */
  day: string
  date: string
  time: string
  city: string
  venue: string
  price: number
  seats: number
  seatsLeft: number
  /** Members with the membership get early access to tickets. */
  memberPresale: boolean
  description: string
  /** Bottles presented at the event (catalogue ids): their photos illustrate it. */
  catalogueIds: string[]
}

export const events: ScentEvent[] = [
  { id: 'cocktail-e-chypre-milano', title: 'Cocktail e chypre', format: 'Degustazione', day: '2029-12-13', date: '13 dic 2029', time: '19:00', city: 'Milano', venue: 'Bar partner in zona Brera', price: 35, seats: 24, seatsLeft: 6, memberPresale: true, description: 'Quattro cocktail abbinati a quattro chypre del catalogo, guidati da un bartender e da un nostro specialista.', catalogueIds: ['malle-portrait-100', 'creed-aventus-100', 'nishane-hacivat-100'] },
  { id: 'maison-crivelli-milano', title: 'Le Extrait di Maison Crivelli', format: 'Incontro con il marchio', day: '2029-12-17', date: '17 dic 2029', time: '18:30', city: 'Milano', venue: 'Showroom partner, Porta Venezia', price: 20, seats: 30, seatsLeft: 11, memberPresale: true, description: 'La maison racconta Oud Maracujá e Cuir InfraRouge: dalle materie prime alla concentrazione del 32%.', catalogueIds: ['crivelli-oud-maracuja-50', 'crivelli-cuir-infrarouge-50', 'crivelli-hibiscus-mahajad-100'] },
  { id: 'scambio-dal-vivo-bologna', title: 'Scambio dal vivo', format: 'Incontro della community', day: '2030-01-09', date: '9 gen 2030', time: '16:00', city: 'Bologna', venue: 'Libreria partner, centro', price: 0, seats: 40, seatsLeft: 22, memberPresale: false, description: 'Porta un flacone del tuo guardaroba, annusa quelli degli altri e impara a leggere un codice di lotto con gli specialisti.', catalogueIds: ['bjork-faluroed-50', 'unique-beverly-hills-100', 'unifrom-dawn-10'] },
  { id: 'crea-il-tuo-profumo-roma', title: 'Crea il tuo profumo', format: 'Workshop', day: '2030-01-18', date: '18 gen 2030', time: '15:00', city: 'Roma', venue: 'Laboratorio di profumeria artigianale', price: 90, seats: 12, seatsLeft: 12, memberPresale: true, description: 'Con un profumiere, componi una fragranza da 30 ml partendo da teste, cuori e fondi.', catalogueIds: ['profumum-olibanum-100', 'profumum-acqua-sale-100'] },
  { id: 'gourmand-napoli', title: 'Miele, vaniglia e caffè', format: 'Degustazione', day: '2030-01-30', date: '30 gen 2030', time: '19:00', city: 'Napoli', venue: 'Pasticceria partner, Chiaia', price: 30, seats: 20, seatsLeft: 20, memberPresale: true, description: 'Tre profumi gourmand abbinati a tre dolci: Oro e Miele, Espresso Please e Bee.', catalogueIds: ['giardini-oro-e-miele-100', 'gleam-espresso-please-50', 'zoologist-bee-60'] },
  { id: 'percorso-resine-torino', title: 'Viaggio tra le resine', format: 'Percorso olfattivo', day: '2030-02-08', date: '8 feb 2030', time: '18:30', city: 'Torino', venue: 'Spazio partner, centro', price: 25, seats: 30, seatsLeft: 30, memberPresale: false, description: 'Incenso, mirra, labdano e benzoino: dalla materia prima al flacone, con le blotter in mano.', catalogueIds: ['profumum-ambra-aurea-100', 'amouage-interlude-man-100', 'artisan-passage-denfer-100'] },
]

// ——— Newsletter (ch. 4.3 and 6) ———

export const newsletterTopics = ['Novità dal magazine', 'Avvisi del marketplace', 'Eventi in anteprima'] as const

// ——— Credits of the editorial photos (Wikimedia Commons) ———

export const newsPhotoCredits = [
  { file: 'news/laboratorio.jpg', title: 'Fragonard perfume lab, Eze', author: 'BrokenSphere', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Fragonard_perfume_lab,_Eze_1.JPG' },
  { file: 'news/contraffazione.jpg', title: 'Sequestro di merce contraffatta', author: 'U.S. Department of Homeland Security', license: 'Pubblico dominio', url: 'https://commons.wikimedia.org/wiki/File:ICE_HSI_Agents_Seize_More_Than_$500,000_Worth_of_Counterfeit_Goods_at_Flea_Market_(14794084057).jpg' },
  { file: 'news/collezione.jpg', title: 'Acqua di Parma Boutique Barberia, Milano', author: 'Ank Kumar', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:2014_-_Acqua_Di_Parma_Boutique_Barberia,_Milan,_Italy_(_Ank_Kumar_)_02.jpg' },
  { file: 'news/organo.jpg', title: 'Perfume organ', author: 'Mx. Granger', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Perfume_Organ.jpg' },
  { file: 'news/olibano.jpg', title: 'Olibanum resin', author: 'Peter Presslein', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Olibanum_resin.jpg' },
  { file: 'news/profumeria.jpg', title: 'Perfume bottles at a store in Ooty', author: 'Krishna Chaitanya Velaga', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Perfume_bottles_at_a_store_in_Ooty.jpg' },
]
