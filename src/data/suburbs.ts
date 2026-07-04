/**
 * ============================================================
 * SUBURB SEED DATA — EDIT ME
 * ============================================================
 *
 * ⚠️  avgRent2Bed values are PLACEHOLDER ESTIMATES (ZAR/month for an
 *     average 2-bedroom apartment, mid-2020s ballpark). Replace them
 *     with real figures from Property24 / Private Property / your own
 *     research before relying on this tool for a decision.
 *
 * center is the suburb centroid as [lng, lat].
 * corridor overrides the group's default congestion corridor
 * (see src/config/peakFactors.ts).
 */

import type { Suburb } from '../types'

export const SUBURBS: Suburb[] = [
  // ── City Bowl ──────────────────────────────────────────────
  { id: 'cbd', name: 'Cape Town CBD', group: 'CityBowl', avgRent2Bed: 18000, center: [18.4241, -33.9249] },
  { id: 'gardens', name: 'Gardens', group: 'CityBowl', avgRent2Bed: 17000, center: [18.4130, -33.9330] },
  { id: 'woodstock', name: 'Woodstock', group: 'CityBowl', avgRent2Bed: 13000, center: [18.4450, -33.9280] },
  { id: 'observatory', name: 'Observatory', group: 'CityBowl', avgRent2Bed: 12000, center: [18.4710, -33.9380] },
  { id: 'salt-river', name: 'Salt River', group: 'CityBowl', avgRent2Bed: 11000, center: [18.4650, -33.9270] },
  { id: 'mowbray', name: 'Mowbray', group: 'CityBowl', avgRent2Bed: 10500, center: [18.4740, -33.9470] },
  { id: 'vredehoek', name: 'Vredehoek', group: 'CityBowl', avgRent2Bed: 16000, center: [18.4210, -33.9430] },
  { id: 'oranjezicht', name: 'Oranjezicht', group: 'CityBowl', avgRent2Bed: 18000, center: [18.4120, -33.9400] },
  { id: 'tamboerskloof', name: 'Tamboerskloof', group: 'CityBowl', avgRent2Bed: 17500, center: [18.4040, -33.9320] },
  { id: 'bo-kaap', name: 'Bo-Kaap', group: 'CityBowl', avgRent2Bed: 14000, center: [18.4130, -33.9200] },

  // ── Atlantic Seaboard ──────────────────────────────────────
  { id: 'sea-point', name: 'Sea Point', group: 'AtlanticSeaboard', avgRent2Bed: 20000, center: [18.3850, -33.9210] },
  { id: 'green-point', name: 'Green Point', group: 'AtlanticSeaboard', avgRent2Bed: 21000, center: [18.4070, -33.9070] },
  { id: 'mouille-point', name: 'Mouille Point', group: 'AtlanticSeaboard', avgRent2Bed: 24000, center: [18.4050, -33.9000] },
  { id: 'three-anchor-bay', name: 'Three Anchor Bay', group: 'AtlanticSeaboard', avgRent2Bed: 19000, center: [18.3980, -33.9060] },
  { id: 'fresnaye', name: 'Fresnaye', group: 'AtlanticSeaboard', avgRent2Bed: 26000, center: [18.3940, -33.9190] },
  { id: 'bantry-bay', name: 'Bantry Bay', group: 'AtlanticSeaboard', avgRent2Bed: 28000, center: [18.3770, -33.9270] },
  { id: 'clifton', name: 'Clifton', group: 'AtlanticSeaboard', avgRent2Bed: 35000, center: [18.3770, -33.9350] },
  { id: 'camps-bay', name: 'Camps Bay', group: 'AtlanticSeaboard', avgRent2Bed: 30000, center: [18.3780, -33.9500] },
  { id: 'llandudno', name: 'Llandudno', group: 'AtlanticSeaboard', avgRent2Bed: 30000, center: [18.3420, -34.0080] },
  // Hout Bay commutes over Constantia Nek / Victoria Road — corridor override.
  { id: 'hout-bay', name: 'Hout Bay', group: 'AtlanticSeaboard', corridor: 'SOUTH_PENINSULA', avgRent2Bed: 16000, center: [18.3560, -34.0350] },

  // ── Southern Suburbs ───────────────────────────────────────
  { id: 'rondebosch', name: 'Rondebosch', group: 'Southern', avgRent2Bed: 15000, center: [18.4770, -33.9610] },
  { id: 'claremont', name: 'Claremont', group: 'Southern', avgRent2Bed: 15000, center: [18.4650, -33.9840] },
  { id: 'newlands', name: 'Newlands', group: 'Southern', avgRent2Bed: 17000, center: [18.4500, -33.9760] },
  { id: 'kenilworth', name: 'Kenilworth', group: 'Southern', avgRent2Bed: 13500, center: [18.4710, -33.9960] },
  { id: 'wynberg', name: 'Wynberg', group: 'Southern', avgRent2Bed: 11000, center: [18.4620, -34.0060] },
  { id: 'plumstead', name: 'Plumstead', group: 'Southern', avgRent2Bed: 11500, center: [18.4670, -34.0170] },
  { id: 'bergvliet', name: 'Bergvliet', group: 'Southern', avgRent2Bed: 13000, center: [18.4530, -34.0450] },
  { id: 'tokai', name: 'Tokai', group: 'Southern', avgRent2Bed: 14000, center: [18.4380, -34.0560] },
  { id: 'constantia', name: 'Constantia', group: 'Southern', avgRent2Bed: 22000, center: [18.4210, -34.0260] },
  { id: 'rosebank', name: 'Rosebank', group: 'Southern', avgRent2Bed: 12500, center: [18.4730, -33.9530] },
  { id: 'pinelands', name: 'Pinelands', group: 'Southern', avgRent2Bed: 13000, center: [18.5130, -33.9350] },
  { id: 'diep-river', name: 'Diep River', group: 'Southern', avgRent2Bed: 11500, center: [18.4580, -34.0250] },
  { id: 'meadowridge', name: 'Meadowridge', group: 'Southern', avgRent2Bed: 13500, center: [18.4440, -34.0380] },
  { id: 'kirstenhof', name: 'Kirstenhof', group: 'Southern', avgRent2Bed: 13000, center: [18.4470, -34.0740] },
  { id: 'westlake', name: 'Westlake', group: 'Southern', avgRent2Bed: 13000, center: [18.4390, -34.0760] },
  { id: 'lakeside', name: 'Lakeside', group: 'Southern', avgRent2Bed: 12500, center: [18.4560, -34.0830] },

  // ── South Peninsula / False Bay coast ──────────────────────
  { id: 'muizenberg', name: 'Muizenberg', group: 'SouthPeninsula', avgRent2Bed: 11000, center: [18.4870, -34.1050] },
  { id: 'marina-da-gama', name: 'Marina da Gama', group: 'SouthPeninsula', avgRent2Bed: 12500, center: [18.4730, -34.0930] },
  { id: 'st-james', name: 'St James', group: 'SouthPeninsula', avgRent2Bed: 13000, center: [18.4580, -34.1150] },
  { id: 'kalk-bay', name: 'Kalk Bay', group: 'SouthPeninsula', avgRent2Bed: 14500, center: [18.4490, -34.1280] },
  { id: 'fish-hoek', name: 'Fish Hoek', group: 'SouthPeninsula', avgRent2Bed: 11500, center: [18.4320, -34.1370] },
  { id: 'sun-valley', name: 'Sun Valley', group: 'SouthPeninsula', avgRent2Bed: 11500, center: [18.3940, -34.1230] },
  { id: 'noordhoek', name: 'Noordhoek', group: 'SouthPeninsula', avgRent2Bed: 17000, center: [18.3950, -34.1030] },
  { id: 'kommetjie', name: 'Kommetjie', group: 'SouthPeninsula', avgRent2Bed: 13500, center: [18.3280, -34.1380] },
  { id: 'simons-town', name: "Simon's Town", group: 'SouthPeninsula', avgRent2Bed: 12500, center: [18.4290, -34.1930] },
  { id: 'scarborough', name: 'Scarborough', group: 'SouthPeninsula', avgRent2Bed: 13000, center: [18.3730, -34.1990] },

  // ── Northern Suburbs ───────────────────────────────────────
  { id: 'bellville', name: 'Bellville', group: 'Northern', avgRent2Bed: 9500, center: [18.6290, -33.9000] },
  { id: 'durbanville', name: 'Durbanville', group: 'Northern', avgRent2Bed: 12500, center: [18.6500, -33.8300] },
  { id: 'brackenfell', name: 'Brackenfell', group: 'Northern', avgRent2Bed: 10000, center: [18.6960, -33.8750] },
  { id: 'parow', name: 'Parow', group: 'Northern', avgRent2Bed: 9000, center: [18.5970, -33.9000] },
  { id: 'goodwood', name: 'Goodwood', group: 'Northern', avgRent2Bed: 9500, center: [18.5460, -33.9050] },
  { id: 'kraaifontein', name: 'Kraaifontein', group: 'Northern', avgRent2Bed: 8000, center: [18.7200, -33.8500] },
  // Kuils River commutes via the R300, not the N1 — corridor override.
  { id: 'kuils-river', name: 'Kuils River', group: 'Northern', corridor: 'R300', avgRent2Bed: 9000, center: [18.6800, -33.9200] },
  { id: 'edgemead', name: 'Edgemead', group: 'Northern', avgRent2Bed: 12000, center: [18.5450, -33.8730] },
  { id: 'panorama', name: 'Panorama', group: 'Northern', avgRent2Bed: 12000, center: [18.5770, -33.8830] },
  { id: 'bothasig', name: 'Bothasig', group: 'Northern', avgRent2Bed: 11000, center: [18.5350, -33.8620] },
  { id: 'plattekloof', name: 'Plattekloof', group: 'Northern', avgRent2Bed: 14500, center: [18.5610, -33.8720] },
  { id: 'welgemoed', name: 'Welgemoed', group: 'Northern', avgRent2Bed: 15000, center: [18.6070, -33.8710] },
  { id: 'burgundy-estate', name: 'Burgundy Estate', group: 'Northern', avgRent2Bed: 11500, center: [18.5430, -33.8460] },

  // ── West Coast ─────────────────────────────────────────────
  { id: 'milnerton', name: 'Milnerton', group: 'WestCoast', avgRent2Bed: 12500, center: [18.4970, -33.8770] },
  { id: 'table-view', name: 'Table View', group: 'WestCoast', avgRent2Bed: 12000, center: [18.4900, -33.8230] },
  { id: 'bloubergstrand', name: 'Bloubergstrand', group: 'WestCoast', avgRent2Bed: 15000, center: [18.4630, -33.8080] },
  { id: 'parklands', name: 'Parklands', group: 'WestCoast', avgRent2Bed: 12000, center: [18.5060, -33.8100] },
  { id: 'sunningdale', name: 'Sunningdale', group: 'WestCoast', avgRent2Bed: 12500, center: [18.5000, -33.7940] },
  { id: 'sunset-beach', name: 'Sunset Beach', group: 'WestCoast', avgRent2Bed: 17000, center: [18.4820, -33.8580] },
  { id: 'big-bay', name: 'Big Bay', group: 'WestCoast', avgRent2Bed: 16000, center: [18.4570, -33.7940] },
  { id: 'melkbosstrand', name: 'Melkbosstrand', group: 'WestCoast', avgRent2Bed: 13000, center: [18.4420, -33.7260] },
  // Century City sits at an N1 interchange — corridor override.
  { id: 'century-city', name: 'Century City', group: 'WestCoast', corridor: 'N1_NORTHERN', avgRent2Bed: 15000, center: [18.5110, -33.8920] },

  // ── Helderberg ─────────────────────────────────────────────
  { id: 'somerset-west', name: 'Somerset West', group: 'Helderberg', avgRent2Bed: 12500, center: [18.8430, -34.0790] },
  { id: 'strand', name: 'Strand', group: 'Helderberg', avgRent2Bed: 10000, center: [18.8280, -34.1080] },
  { id: 'gordons-bay', name: "Gordon's Bay", group: 'Helderberg', avgRent2Bed: 11000, center: [18.8680, -34.1650] },

  // ── Stellenbosch ───────────────────────────────────────────
  { id: 'stellenbosch-central', name: 'Stellenbosch Central', group: 'Stellenbosch', avgRent2Bed: 13000, center: [18.8600, -33.9370] },
  { id: 'die-boord', name: 'Die Boord', group: 'Stellenbosch', avgRent2Bed: 14000, center: [18.8500, -33.9520] },
  { id: 'welgevonden', name: 'Welgevonden (Stellenbosch)', group: 'Stellenbosch', avgRent2Bed: 13500, center: [18.8560, -33.9130] },
]
