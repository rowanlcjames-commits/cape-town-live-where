/**
 * ============================================================
 * SUMMER WIND EXPOSURE — EDIT ME
 * ============================================================
 *
 * How hard the summer south-easter ("Cape Doctor", Nov–Feb) hits each
 * suburb. Cape Town microclimates are dramatic: Bantry Bay and Fresnaye
 * are famously wind-free while Vredehoek, Table View and Kommetjie get
 * flattened on the same afternoon.
 *
 * ⚠️  These are PLACEHOLDER ESTIMATES from general local knowledge, not
 *     measured wind data. Rate 0–3:
 *   0 = sheltered — SE barely felt (lee of Lion's Head / deep valleys)
 *   1 = moderate — noticeable on strong days, liveable
 *   2 = windy — regular strong SE, plan your braais around it
 *   3 = wind-blasted — kite-surfer country; summer afternoons are wild
 */

export type WindExposure = 0 | 1 | 2 | 3

export const WIND_LABELS: Record<WindExposure, string> = {
  0: 'Sheltered',
  1: 'Moderate',
  2: 'Windy',
  3: 'Wind-blasted',
}

export const WIND_EXPOSURE: Record<string, WindExposure> = {
  // City Bowl — the bowl funnels the SE; Vredehoek is notorious.
  cbd: 2,
  gardens: 2,
  woodstock: 2,
  observatory: 2,
  'salt-river': 2,
  mowbray: 1,
  vredehoek: 3, // "the windiest suburb in town" — SE pours over the saddle
  oranjezicht: 2,
  tamboerskloof: 1,
  'bo-kaap': 1,

  // Atlantic Seaboard — Lion's Head shelters the strip from the SE.
  'sea-point': 1,
  'green-point': 2,
  'mouille-point': 2,
  'three-anchor-bay': 1,
  fresnaye: 0, // famously wind-free
  'bantry-bay': 0, // estate agents' favourite fact: ~wind-free
  clifton: 0,
  'camps-bay': 1,
  llandudno: 1,
  'hout-bay': 1,

  // Southern Suburbs — mountain lee, mostly gentle.
  rondebosch: 1,
  claremont: 1,
  newlands: 1,
  kenilworth: 1,
  wynberg: 1,
  plumstead: 1,
  bergvliet: 1,
  tokai: 1,
  constantia: 1,
  rosebank: 1,
  pinelands: 1,
  'diep-river': 1,
  meadowridge: 1,
  kirstenhof: 1,
  westlake: 1,
  lakeside: 2,

  // South Peninsula — False Bay coast takes the SE on the nose.
  muizenberg: 3,
  'marina-da-gama': 2,
  'st-james': 2,
  'kalk-bay': 2,
  'fish-hoek': 2,
  'sun-valley': 2,
  noordhoek: 2,
  kommetjie: 3, // windsurf/kite spot for a reason
  'simons-town': 2,
  scarborough: 3,

  // Northern Suburbs — open, rolling, steady SE.
  bellville: 2,
  durbanville: 2,
  brackenfell: 2,
  parow: 2,
  goodwood: 2,
  kraaifontein: 2,
  'kuils-river': 2,
  edgemead: 2,
  panorama: 2,
  bothasig: 2,
  plattekloof: 2,
  welgemoed: 2,
  'burgundy-estate': 2,

  // West Coast — the SE highway; this is why the kites are here.
  milnerton: 3,
  'table-view': 3,
  bloubergstrand: 3,
  parklands: 2,
  sunningdale: 2,
  'sunset-beach': 3,
  'big-bay': 3,
  melkbosstrand: 3,
  'century-city': 2,

  // Helderberg — strong SE gusts off the Hottentots-Holland.
  'somerset-west': 2,
  strand: 2,
  'gordons-bay': 2,

  // Stellenbosch — inland valley, mostly spared.
  'stellenbosch-central': 1,
  'die-boord': 1,
  welgevonden: 1,
}
