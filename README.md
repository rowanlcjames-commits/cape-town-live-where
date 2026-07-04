# Cape Town Live-Where 🗺️

A single-page map app for people choosing where to live in Cape Town. It colour-grades
every suburb by the trade-off between **estimated peak-hour drive time to your work**
and **average 2-bedroom apartment rent**, so you can see at a glance where you get the
best value for your priorities.

Built with React + Vite + TypeScript, MapLibre GL JS, Turf.js, an
[OpenFreeMap](https://openfreemap.org) basemap (no key) and the
[OpenRouteService](https://openrouteservice.org) free tier (one free key).
Deploys as a fully static site — no backend.

## Quick start

### 1. Get a free OpenRouteService key

1. Sign up at <https://openrouteservice.org/dev/#/signup> (free, no card).
2. On the dashboard, create a token — the default free plan is plenty
   (the app makes ~1–2 requests per work-location change).

### 2. Configure and run

```bash
cp .env.example .env      # then paste your key into VITE_ORS_API_KEY
npm install
npm run dev               # → http://localhost:5173
```

Without a key the app still renders the **Rent** layer; commute features show a
friendly banner telling you how to add the key.

### 3. Use it

1. **Set your work location** — search an address (autocomplete is biased to Cape
   Town) or click "📍 Drop pin on map" and click anywhere. The pin is draggable;
   clicking empty map (outside suburbs) also moves it. **Couples:** click
   *"+ Add a second work location"* for a second (blue) pin — each suburb is then
   scored by the longest of the two peak commutes (or the average, your choice),
   and popups show the per-person breakdown.
2. **Pick a peak scenario** — Morning inbound, Evening outbound, or Off-peak.
3. **Slide your priority** between *Cheaper rent* and *Shorter commute*.
4. Optionally set a **max rent** and/or **max commute** — suburbs that fail are
   dimmed, not hidden.
5. **Tick your hobbies** (trail running, surfing, kitesurfing, climbing, golf,
   malls, nightlife…) under *Lifestyle & hobbies*. Each suburb is scored by how
   well it covers *your* activities (rated 1–3 per suburb in
   [`src/data/activities.ts`](src/data/activities.ts)), and a second slider
   controls how much that blends into the combined score.
6. Toggle map layers: **Combined / Travel time / Rent / Lifestyle / Wind / Safety /
   Parks**, plus optional overlays: **travel-time bands** (isochrone rings) and
   **Schools** (well-known public schools in blue, private in purple — curated list
   in `src/data/schools.ts`). The Parks layer colours suburbs by parks + playgrounds
   per km², counted from real OpenStreetMap data (`npm run fetch-parks` to refresh). Hover a suburb for a quick
   tooltip (including its activities); click it for the full breakdown (rent,
   free-flow vs peak minutes, corridor factor, wind, safety, activity list, scores).

   The **Wind** layer shows estimated exposure to the summer south-easter — Cape
   Town's microclimates are dramatic (Bantry Bay is near wind-free while Vredehoek
   and Table View get flattened). The **Safety** layer shows rough *relative*
   ratings based on SAPS precinct patterns; precincts are far larger than suburbs,
   so treat it as a starting point and check
   [saps.gov.za crime stats](https://www.saps.gov.za/services/crimestats.php)
   before deciding.

## How the traffic estimate works — and its limits

Open-source routing has **no live or historical traffic data**. The app therefore
estimates peak travel time as:

```
peakMinutes = freeFlowMinutes × peakFactor
```

- `freeFlowMinutes` comes from one ORS **Matrix API** call
  (`/v2/matrix/driving-car`): your work pin → every suburb centroid.
- `peakFactor` is a hand-tuned congestion multiplier per **corridor**
  (N1, N2, R300, M3, R27, Stellenbosch, City Bowl), defined with comments in
  [`src/config/peakFactors.ts`](src/config/peakFactors.ts). Morning uses the seeded
  factors (e.g. N1 = 1.7×, N2 Helderberg = 1.8×), Evening uses ~0.9× of the morning
  factor, Off-peak uses 1.0× (free flow).

**Limitations to keep in mind:**

- Factors are typical-day guesses, not measurements. A crash on the N1 or load-shedding
  robots can easily double them. Edit the factors to match your lived experience.
- The multiplier applies to the whole trip, but real congestion is concentrated on
  specific bottlenecks; short trips that avoid highways are over-penalised slightly.
- Direction matters more than this model captures: it assumes your commute follows the
  peak direction (inbound AM / outbound PM). A reverse commute will be faster than shown.
- Isochrone bands are drawn at free-flow thresholds (15/30/45/60 min); the legend shows
  the approximate peak-equivalent using the average factor.

Rents in [`src/data/suburbs.ts`](src/data/suburbs.ts) are **placeholder estimates**
(ZAR/month, average 2-bed). Refine them from Property24 / Private Property before
making real decisions.

## Everything tunable lives in three files

| File | What's in it |
| --- | --- |
| `src/config/peakFactors.ts` | Corridor congestion multipliers + scenario scaling |
| `src/config/display.ts` | Colour ramp, isochrone thresholds/colours, opacities, debounce, map defaults |
| `src/data/suburbs.ts` | Suburb list: rents, centroids, groups, corridor overrides |
| `src/data/activities.ts` | Per-suburb activity ratings (1–3) behind the Lifestyle score |
| `src/data/wind.ts` | Summer south-easter exposure per suburb (0–3) |
| `src/data/safety.ts` | Relative safety ratings (1–5) — read the caveats in the file header |
| `src/data/schools.ts` | Curated well-known schools shown by the Schools overlay |
| `src/data/parks.json` | OSM park/playground counts per suburb (regenerate: `npm run fetch-parks`) |

## Suburb boundaries

Boundary polygons are bundled in `src/data/suburbBoundaries.json`, sourced from
OpenStreetMap (Overpass, `place=suburb|town` in greater Cape Town). Suburbs missing
from OSM use hand-drawn approximate shapes in `src/data/manualBoundaries.json`
(edit them visually at geojson.io); anything missing from both falls back to a
~2 km circle around the centroid. To refresh from OSM:

```bash
npm run fetch-boundaries
```

(Or download the Overpass result manually and run
`node scripts/fetch-boundaries.mjs path/to/dump.json`.)

## ORS free-tier etiquette (built in)

- **One matrix request** covers all ~75 suburbs (1 source × N destinations).
- Pin movement is **debounced (600 ms)** and results are **cached per pin position**
  (~11 m grid), so dragging doesn't spam the API.
- Isochrones are only fetched while the bands overlay is enabled, and cached the same way.
- Rate-limit (HTTP 429) and bad-key (401/403) responses surface as clear banners.

## Deploy (static)

`npm run build` produces a static `dist/` — host it anywhere:

- **Vercel / Netlify**: import the repo, framework "Vite", build `npm run build`,
  output `dist`. Add `VITE_ORS_API_KEY` as an environment variable in the project
  settings (it is baked into the bundle at build time).
- **GitHub Pages**: set `base` in `vite.config.ts` to `'/<repo-name>/'`, build, and
  publish `dist` (e.g. with `actions/deploy-pages`). Add the key as a repo secret and
  pass it to the build step.

> Note: any key shipped in a static bundle is visible to visitors. ORS free keys are
> rate-limited per key and free, so the usual practice is to accept this or restrict
> the key's domains in the ORS dashboard.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server on <http://localhost:5173> |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run fetch-boundaries` | Refresh suburb polygons from OpenStreetMap |

## Data & attribution

- Basemap: © [OpenFreeMap](https://openfreemap.org) · © OpenMapTiles ·
  © OpenStreetMap contributors
- Boundaries: © OpenStreetMap contributors (ODbL)
- Routing/geocoding: © [openrouteservice](https://openrouteservice.org) / HeiGIT
- Rent figures: placeholder estimates — replace with your own research
