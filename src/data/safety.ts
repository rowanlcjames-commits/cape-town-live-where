/**
 * ============================================================
 * RELATIVE SAFETY RATINGS — EDIT ME, AND READ THIS FIRST
 * ============================================================
 *
 * ⚠️  IMPORTANT CAVEATS — these are ROUGH, RELATIVE ESTIMATES:
 *  - Based on general reputation and patterns in published SAPS
 *    precinct statistics, NOT a per-suburb crime feed. SAPS precincts
 *    are much bigger than suburbs, so one precinct can contain both a
 *    quiet residential pocket and a high-crime area — the stats blur
 *    them together.
 *  - Crime in Cape Town is highly street-by-street and category-specific
 *    (property crime vs contact crime behave differently).
 *  - Ratings are relative to the suburbs in THIS app (already a
 *    selection of established residential areas), not to the city as
 *    a whole.
 *  - Do your own homework before signing a lease: official stats at
 *    https://www.saps.gov.za/services/crimestats.php and ask locals /
 *    neighbourhood watch groups.
 *
 * Scale 1–5 (relative): 5 = among the safest here, 4 = safe,
 * 3 = average for this list, 2 = elevated (mostly property/street
 * crime), 1 = high crime precinct.
 */

export type SafetyRating = 1 | 2 | 3 | 4 | 5

export const SAFETY_LABELS: Record<SafetyRating, string> = {
  5: 'Among the safest (relative)',
  4: 'Safe (relative)',
  3: 'Average for this list',
  2: 'Elevated crime',
  1: 'High-crime precinct',
}

export const SAFETY_RATING: Record<string, SafetyRating> = {
  // City Bowl — busy urban precincts; mostly property/street crime.
  cbd: 2, // Cape Town Central precinct: high theft/robbery volumes
  gardens: 3,
  woodstock: 2,
  observatory: 2,
  'salt-river': 2,
  mowbray: 2,
  vredehoek: 3,
  oranjezicht: 3,
  tamboerskloof: 3,
  'bo-kaap': 3,

  // Atlantic Seaboard — affluent, patrolled; tourist-targeted theft.
  'sea-point': 3,
  'green-point': 3,
  'mouille-point': 3,
  'three-anchor-bay': 3,
  fresnaye: 4,
  'bantry-bay': 4,
  clifton: 4,
  'camps-bay': 3,
  llandudno: 4,
  'hout-bay': 2, // precinct covers a wide mix; stats blur very different areas

  // Southern Suburbs
  rondebosch: 3,
  claremont: 3,
  newlands: 4,
  kenilworth: 3,
  wynberg: 2, // Wynberg precinct is busy; suburb pockets vary a lot
  plumstead: 3,
  bergvliet: 4,
  tokai: 4,
  constantia: 4,
  rosebank: 3,
  pinelands: 3,
  'diep-river': 3,
  meadowridge: 4,
  kirstenhof: 4,
  westlake: 3,
  lakeside: 3,

  // South Peninsula
  muizenberg: 2, // precinct mixes the village with wider areas
  'marina-da-gama': 3,
  'st-james': 3,
  'kalk-bay': 3,
  'fish-hoek': 4,
  'sun-valley': 3,
  noordhoek: 4,
  kommetjie: 4,
  'simons-town': 4,
  scarborough: 3, // low volumes but isolated

  // Northern Suburbs
  bellville: 2, // busy CBD-style precinct
  durbanville: 4,
  brackenfell: 3,
  parow: 2,
  goodwood: 2,
  kraaifontein: 1, // among the highest-volume precincts in the country
  'kuils-river': 2,
  edgemead: 3,
  panorama: 3,
  bothasig: 3,
  plattekloof: 4,
  welgemoed: 4,
  'burgundy-estate': 3,

  // West Coast
  milnerton: 2, // precinct includes high-volume areas
  'table-view': 3,
  bloubergstrand: 3,
  parklands: 2, // known for residential burglary pressure
  sunningdale: 3,
  'sunset-beach': 3,
  'big-bay': 3,
  melkbosstrand: 4,
  'century-city': 4, // managed precinct with private security

  // Helderberg
  'somerset-west': 3,
  strand: 2,
  'gordons-bay': 3,

  // Stellenbosch — student-targeted property crime.
  'stellenbosch-central': 3,
  'die-boord': 3,
  welgevonden: 3,
}
