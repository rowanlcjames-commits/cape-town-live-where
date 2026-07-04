/**
 * ============================================================
 * SCHOOLS — EDIT ME
 * ============================================================
 *
 * A curated list of well-known / sought-after schools, shown as pins on
 * the map when the Schools overlay is on. It is NOT exhaustive — it's
 * the shortlist that tends to drive "where should we live" decisions.
 * Add your own: one line per school.
 *
 * ⚠️  Coordinates are approximate (good enough for suburb-level
 *     decisions). type: public = government/Model C, private = independent.
 *     Public-school admission is NOT guaranteed by proximity, but living
 *     close by helps in practice — verify each school's admission policy.
 */

export interface School {
  name: string
  type: 'public' | 'private'
  phase: 'primary' | 'high' | 'combined'
  /** [lng, lat] — approximate campus location. */
  coords: [number, number]
}

export const SCHOOLS: School[] = [
  // ── Southern Suburbs (the classic school belt) ─────────────
  { name: 'Westerford High', type: 'public', phase: 'high', coords: [18.4700, -33.9680] },
  { name: "Rondebosch Boys' High", type: 'public', phase: 'high', coords: [18.4790, -33.9670] },
  { name: "Rustenburg Girls' High", type: 'public', phase: 'high', coords: [18.4740, -33.9630] },
  { name: 'SACS', type: 'public', phase: 'high', coords: [18.4560, -33.9710] },
  { name: "Wynberg Boys' High", type: 'public', phase: 'high', coords: [18.4700, -33.9990] },
  { name: "Wynberg Girls' High", type: 'public', phase: 'high', coords: [18.4660, -34.0040] },
  { name: 'Bergvliet High', type: 'public', phase: 'high', coords: [18.4530, -34.0430] },
  { name: 'Grove Primary', type: 'public', phase: 'primary', coords: [18.4650, -33.9800] },
  { name: 'Bishops (Diocesan College)', type: 'private', phase: 'combined', coords: [18.4690, -33.9550] },
  { name: 'Herschel Girls', type: 'private', phase: 'combined', coords: [18.4620, -33.9760] },
  { name: "St George's Grammar", type: 'private', phase: 'combined', coords: [18.4730, -33.9500] },
  { name: 'Springfield Convent', type: 'private', phase: 'combined', coords: [18.4560, -34.0010] },
  { name: 'Reddam House Constantia', type: 'private', phase: 'combined', coords: [18.4420, -34.0530] },

  // ── City Bowl / Atlantic Seaboard ──────────────────────────
  { name: "St Cyprian's", type: 'private', phase: 'combined', coords: [18.4120, -33.9420] },
  { name: 'Herzlia High', type: 'private', phase: 'combined', coords: [18.4170, -33.9360] },
  { name: 'German International School', type: 'private', phase: 'combined', coords: [18.4090, -33.9290] },
  { name: 'Camps Bay High', type: 'public', phase: 'high', coords: [18.3800, -33.9530] },
  { name: 'Reddam House Atlantic Seaboard', type: 'private', phase: 'combined', coords: [18.4080, -33.9090] },

  // ── South Peninsula ────────────────────────────────────────
  { name: 'Fish Hoek High', type: 'public', phase: 'high', coords: [18.4300, -34.1310] },

  // ── West Coast / Blouberg ──────────────────────────────────
  { name: 'Table View High', type: 'public', phase: 'high', coords: [18.4940, -33.8270] },
  { name: 'Milnerton High', type: 'public', phase: 'high', coords: [18.4960, -33.8770] },
  { name: 'Elkanah House', type: 'private', phase: 'combined', coords: [18.4960, -33.7990] },
  { name: 'Parklands College', type: 'private', phase: 'combined', coords: [18.5090, -33.8010] },
  { name: 'Curro Century City', type: 'private', phase: 'combined', coords: [18.5090, -33.8890] },

  // ── Northern Suburbs ───────────────────────────────────────
  { name: 'Edgemead High', type: 'public', phase: 'high', coords: [18.5450, -33.8770] },
  { name: 'Fairmont High', type: 'public', phase: 'high', coords: [18.6300, -33.8440] },
  { name: 'Durbanville High', type: 'public', phase: 'high', coords: [18.6490, -33.8330] },
  { name: 'D.F. Malan High', type: 'public', phase: 'high', coords: [18.6220, -33.8890] },
  { name: 'Reddam House Durbanville', type: 'private', phase: 'combined', coords: [18.6560, -33.8240] },
  { name: 'Curro Durbanville', type: 'private', phase: 'combined', coords: [18.6450, -33.8150] },

  // ── Helderberg ─────────────────────────────────────────────
  { name: 'Parel Vallei High', type: 'public', phase: 'high', coords: [18.8720, -34.0690] },
  { name: 'Hottentots-Holland High', type: 'public', phase: 'high', coords: [18.8430, -34.0740] },
  { name: 'Somerset College', type: 'private', phase: 'combined', coords: [18.8770, -34.0440] },

  // ── Stellenbosch ───────────────────────────────────────────
  { name: 'Paul Roos Gymnasium', type: 'public', phase: 'high', coords: [18.8570, -33.9420] },
  { name: "Rhenish Girls' High", type: 'public', phase: 'high', coords: [18.8570, -33.9350] },
  { name: "Bloemhof Girls' High", type: 'public', phase: 'high', coords: [18.8600, -33.9450] },
]
