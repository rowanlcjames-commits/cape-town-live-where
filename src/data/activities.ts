/**
 * ============================================================
 * LIFESTYLE / HOBBY DATA — EDIT ME
 * ============================================================
 *
 * ⚠️  Ratings are PLACEHOLDER ESTIMATES, like the rents. Adjust them to
 *     your own knowledge — that's the point of this file.
 *
 * Each suburb lists the activities that are meaningfully available from
 * there, rated 1–3:
 *   3 = on the doorstep and/or world-class (Kite Beach for Table View,
 *       Tokai MTB trails for Tokai, Surfers Corner for Muizenberg)
 *   2 = very good and close by (short drive, before/after work is easy)
 *   1 = available but a bit of a mission (possible, not a lifestyle perk)
 * An activity not listed = effectively not part of living there (0).
 *
 * The hobby score for a suburb = (sum of ratings for YOUR selected
 * activities) / (3 × number selected) → 0–1, where 1 means everything
 * you ticked is world-class on your doorstep.
 */

export const ACTIVITY_IDS = [
  'trailRunning',
  'hiking',
  'mtb',
  'roadCycling',
  'surfing',
  'kitesurfing',
  'paddling',
  'openWater',
  'climbing',
  'gym',
  'golf',
  'beach',
  'mall',
  'nightlife',
] as const

export type ActivityId = (typeof ACTIVITY_IDS)[number]

export const ACTIVITIES: Record<ActivityId, { label: string; emoji: string }> = {
  trailRunning: { label: 'Trail running', emoji: '🏃' },
  hiking: { label: 'Hiking', emoji: '🥾' },
  mtb: { label: 'Mountain biking', emoji: '🚵' },
  roadCycling: { label: 'Road cycling', emoji: '🚴' },
  surfing: { label: 'Surfing', emoji: '🏄' },
  kitesurfing: { label: 'Kitesurfing', emoji: '🪁' },
  paddling: { label: 'Surfski / paddling', emoji: '🛶' },
  openWater: { label: 'Open-water swimming', emoji: '🏊' },
  climbing: { label: 'Climbing / bouldering', emoji: '🧗' },
  gym: { label: 'Gyms / padel', emoji: '🏋️' },
  golf: { label: 'Golf', emoji: '⛳' },
  beach: { label: 'Beach', emoji: '🏖️' },
  mall: { label: 'Malls / movies', emoji: '🛍️' },
  nightlife: { label: 'Restaurants / nightlife', emoji: '🍸' },
}

export type ActivityRating = 1 | 2 | 3
export type SuburbActivities = Partial<Record<ActivityId, ActivityRating>>

/** Keyed by suburb id from src/data/suburbs.ts. */
export const SUBURB_ACTIVITIES: Record<string, SuburbActivities> = {
  // ── City Bowl ──────────────────────────────────────────────
  cbd: { trailRunning: 2, hiking: 2, climbing: 2, gym: 3, mall: 2, nightlife: 3, beach: 1, paddling: 1, openWater: 1 },
  gardens: { trailRunning: 3, hiking: 3, climbing: 2, gym: 2, mall: 2, nightlife: 3, beach: 1 },
  woodstock: { climbing: 3, trailRunning: 2, hiking: 2, mtb: 1, gym: 2, mall: 2, nightlife: 3 },
  observatory: { climbing: 2, trailRunning: 2, hiking: 2, golf: 2, gym: 2, mall: 1, nightlife: 3, paddling: 1 },
  'salt-river': { climbing: 2, trailRunning: 1, hiking: 1, gym: 2, mall: 1, nightlife: 2 },
  mowbray: { golf: 3, trailRunning: 2, hiking: 2, roadCycling: 2, gym: 2, mall: 1, nightlife: 2 },
  vredehoek: { trailRunning: 3, hiking: 3, mtb: 2, climbing: 2, gym: 2, mall: 1, nightlife: 2 }, // Deer Park + Table Mountain on the doorstep
  oranjezicht: { trailRunning: 3, hiking: 3, mtb: 2, climbing: 2, gym: 2, mall: 1, nightlife: 2 },
  tamboerskloof: { trailRunning: 3, hiking: 3, climbing: 2, gym: 2, mall: 1, nightlife: 3 }, // Lion's Head / Signal Hill
  'bo-kaap': { trailRunning: 2, hiking: 2, gym: 2, mall: 1, nightlife: 2 },

  // ── Atlantic Seaboard ──────────────────────────────────────
  'sea-point': { openWater: 3, beach: 3, trailRunning: 2, hiking: 2, paddling: 2, gym: 3, mall: 2, nightlife: 3, surfing: 1, kitesurfing: 1 },
  'green-point': { golf: 3, beach: 2, openWater: 2, trailRunning: 2, hiking: 2, paddling: 2, gym: 3, mall: 3, nightlife: 3 },
  'mouille-point': { beach: 2, openWater: 2, trailRunning: 2, paddling: 2, golf: 2, gym: 2, mall: 3, nightlife: 3 },
  'three-anchor-bay': { paddling: 3, openWater: 2, beach: 2, trailRunning: 2, gym: 2, mall: 2, nightlife: 3 }, // classic surfski launch
  fresnaye: { hiking: 3, trailRunning: 3, beach: 2, openWater: 2, gym: 2, nightlife: 2 },
  'bantry-bay': { hiking: 3, trailRunning: 2, beach: 3, openWater: 2, gym: 2, nightlife: 2 },
  clifton: { beach: 3, openWater: 3, paddling: 2, hiking: 3, trailRunning: 2, surfing: 1, nightlife: 2 },
  'camps-bay': { beach: 3, hiking: 3, trailRunning: 3, surfing: 2, openWater: 2, gym: 2, nightlife: 3 }, // Pipe Track, Glen Beach
  llandudno: { surfing: 3, beach: 3, hiking: 3, trailRunning: 2, openWater: 2 },
  'hout-bay': { hiking: 3, trailRunning: 3, mtb: 2, beach: 2, paddling: 2, surfing: 2, openWater: 2, golf: 1, mall: 1, nightlife: 2 },

  // ── Southern Suburbs ───────────────────────────────────────
  rondebosch: { trailRunning: 3, hiking: 3, golf: 3, gym: 3, mall: 2, nightlife: 2, roadCycling: 2, mtb: 1, climbing: 1 },
  claremont: { trailRunning: 3, hiking: 3, gym: 3, mall: 3, nightlife: 3, golf: 2, roadCycling: 2, mtb: 1 },
  newlands: { trailRunning: 3, hiking: 3, mtb: 2, gym: 3, mall: 2, golf: 2, roadCycling: 2, climbing: 1 }, // Newlands Forest
  kenilworth: { gym: 2, mall: 2, trailRunning: 2, hiking: 2, golf: 2, nightlife: 2 },
  wynberg: { golf: 3, trailRunning: 2, hiking: 2, mall: 2, gym: 2, nightlife: 1 }, // Royal Cape nearby
  plumstead: { gym: 2, mall: 2, golf: 2, trailRunning: 2, hiking: 2 },
  bergvliet: { mtb: 3, trailRunning: 3, hiking: 2, golf: 2, mall: 2, gym: 2 }, // Tokai close
  tokai: { mtb: 3, trailRunning: 3, hiking: 3, roadCycling: 2, golf: 3, mall: 2, gym: 2 }, // Tokai plantation on the doorstep
  constantia: { hiking: 3, trailRunning: 3, mtb: 3, roadCycling: 2, golf: 3, gym: 2, mall: 2, nightlife: 2 }, // greenbelts
  rosebank: { trailRunning: 2, hiking: 2, golf: 2, gym: 2, mall: 2, nightlife: 2 },
  pinelands: { golf: 2, trailRunning: 2, roadCycling: 2, gym: 2, mall: 2, paddling: 1 },
  'diep-river': { gym: 2, mall: 2, golf: 2, trailRunning: 2, mtb: 2, hiking: 2 },
  meadowridge: { mtb: 2, trailRunning: 2, golf: 2, mall: 2, gym: 2, hiking: 2 },
  kirstenhof: { mtb: 3, trailRunning: 2, paddling: 2, golf: 2, mall: 2, hiking: 2 },
  westlake: { golf: 3, mtb: 3, trailRunning: 3, hiking: 3, gym: 2, mall: 2 }, // Westlake GC + Silvermine gate
  lakeside: { paddling: 3, trailRunning: 3, hiking: 3, mtb: 2, surfing: 2, kitesurfing: 2, beach: 2, mall: 2 }, // Zandvlei

  // ── South Peninsula / False Bay coast ──────────────────────
  muizenberg: { surfing: 3, kitesurfing: 3, paddling: 3, trailRunning: 3, hiking: 3, beach: 3, openWater: 2, gym: 2, nightlife: 2, mall: 1 }, // Surfers Corner, Sunrise Beach, Zandvlei, Muizenberg Peak
  'marina-da-gama': { paddling: 3, kitesurfing: 2, surfing: 2, beach: 2, trailRunning: 2, hiking: 2 }, // on Zandvlei
  'st-james': { openWater: 3, beach: 3, hiking: 3, trailRunning: 3, surfing: 2, nightlife: 2 }, // tidal pool
  'kalk-bay': { hiking: 3, climbing: 3, openWater: 3, trailRunning: 3, surfing: 2, nightlife: 3, beach: 2, paddling: 2 }, // Echo Valley crags, Dalebrook pool
  'fish-hoek': { paddling: 3, openWater: 3, beach: 3, hiking: 2, trailRunning: 2, kitesurfing: 1, mall: 2, gym: 2 }, // surfski mecca / Miller's Run
  'sun-valley': { mtb: 2, surfing: 2, golf: 2, mall: 2, gym: 2, hiking: 2, trailRunning: 2 },
  noordhoek: { beach: 3, trailRunning: 3, hiking: 3, mtb: 3, surfing: 2, roadCycling: 3, nightlife: 2, paddling: 1 }, // Long Beach, Chapman's Peak
  kommetjie: { surfing: 3, kitesurfing: 2, beach: 3, openWater: 2, trailRunning: 2, hiking: 2, paddling: 2 }, // Outer Kom, Long Beach
  'simons-town': { paddling: 3, openWater: 3, beach: 3, hiking: 3, trailRunning: 2, mtb: 2, nightlife: 2, surfing: 1 }, // Miller's Run, Boulders
  scarborough: { surfing: 3, beach: 3, kitesurfing: 2, hiking: 3, trailRunning: 2, openWater: 2 }, // Witsand next door

  // ── Northern Suburbs ───────────────────────────────────────
  bellville: { mall: 3, gym: 3, roadCycling: 2, mtb: 2, golf: 2, nightlife: 2, trailRunning: 1 },
  durbanville: { mtb: 3, roadCycling: 3, trailRunning: 2, golf: 3, mall: 2, gym: 2, nightlife: 2, hiking: 1 }, // Meerendal / Contermanskloof
  brackenfell: { mtb: 2, mall: 2, gym: 2, roadCycling: 2, golf: 1, trailRunning: 1 },
  parow: { mall: 2, gym: 2, golf: 2, trailRunning: 2, hiking: 2, roadCycling: 1 }, // Tygerberg NR close
  goodwood: { mall: 2, gym: 2, golf: 1, roadCycling: 1 },
  kraaifontein: { mtb: 2, mall: 1, gym: 1, roadCycling: 2 },
  'kuils-river': { golf: 2, mall: 2, gym: 2, mtb: 1 },
  edgemead: { gym: 2, mall: 2, roadCycling: 2, trailRunning: 2, golf: 1, mtb: 1 },
  panorama: { hiking: 2, trailRunning: 2, gym: 2, mall: 2, roadCycling: 2 }, // Tygerberg NR
  bothasig: { gym: 2, mall: 1, mtb: 1, roadCycling: 2 },
  plattekloof: { hiking: 2, trailRunning: 2, gym: 2, mall: 2, roadCycling: 2, golf: 1 },
  welgemoed: { trailRunning: 3, mtb: 2, golf: 3, hiking: 2, gym: 2, mall: 2 }, // Majik Forest
  'burgundy-estate': { golf: 2, gym: 1, mall: 1, roadCycling: 2, mtb: 1 },

  // ── West Coast ─────────────────────────────────────────────
  milnerton: { kitesurfing: 2, surfing: 2, golf: 3, paddling: 2, beach: 2, mall: 2, gym: 2, roadCycling: 2 },
  'table-view': { kitesurfing: 3, surfing: 2, beach: 3, mall: 2, gym: 2, roadCycling: 2, paddling: 2, openWater: 2 }, // Kite Beach
  bloubergstrand: { kitesurfing: 3, surfing: 2, beach: 3, openWater: 2, nightlife: 2, mall: 2, gym: 2 },
  parklands: { kitesurfing: 2, beach: 2, mall: 2, gym: 2 },
  sunningdale: { kitesurfing: 2, beach: 2, mall: 2, gym: 2, golf: 1 },
  'sunset-beach': { kitesurfing: 3, beach: 3, surfing: 2, paddling: 2, gym: 2, mall: 2 },
  'big-bay': { kitesurfing: 3, surfing: 3, beach: 3, openWater: 2, nightlife: 2, mall: 2 }, // world-tour kite venue
  melkbosstrand: { kitesurfing: 2, surfing: 2, beach: 3, paddling: 2, golf: 3, trailRunning: 2, mtb: 2 }, // Atlantic Beach GC
  'century-city': { mall: 3, gym: 3, nightlife: 2, paddling: 1, roadCycling: 1 }, // Canal Walk

  // ── Helderberg ─────────────────────────────────────────────
  'somerset-west': { hiking: 3, trailRunning: 3, golf: 3, mall: 3, mtb: 2, roadCycling: 2, gym: 2, nightlife: 2, beach: 1 }, // Helderberg NR, Erinvale
  strand: { beach: 3, openWater: 3, surfing: 2, kitesurfing: 2, paddling: 2, mall: 2, gym: 2, golf: 2 },
  'gordons-bay': { beach: 3, openWater: 3, roadCycling: 3, hiking: 3, paddling: 2, trailRunning: 2, nightlife: 2, golf: 1 }, // Clarence Drive, Kogelberg

  // ── Stellenbosch ───────────────────────────────────────────
  'stellenbosch-central': { mtb: 3, trailRunning: 3, hiking: 3, roadCycling: 3, climbing: 2, gym: 2, nightlife: 3, mall: 2, golf: 2 }, // Jonkershoek / Bottelary
  'die-boord': { mtb: 3, trailRunning: 3, hiking: 3, roadCycling: 3, golf: 3, gym: 2, nightlife: 2, mall: 2 },
  welgevonden: { mtb: 3, trailRunning: 2, roadCycling: 3, hiking: 2, gym: 2, nightlife: 2, mall: 2 },
}
