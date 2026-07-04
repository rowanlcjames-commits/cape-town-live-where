/**
 * Tiny in-memory cache for ORS results, keyed by work-pin position.
 *
 * The pin key is rounded to ~4 decimal places (≈11 m), so micro-drags of
 * the marker reuse the cached matrix/isochrones instead of re-hitting the
 * ORS free tier.
 */

export function pinKey(lng: number, lat: number): string {
  return `${lng.toFixed(4)},${lat.toFixed(4)}`
}

export class PinCache<T> {
  private map = new Map<string, T>()
  /** Keep the cache bounded so long sessions don't grow memory forever. */
  private readonly maxEntries = 50

  get(lng: number, lat: number): T | undefined {
    return this.map.get(pinKey(lng, lat))
  }

  set(lng: number, lat: number, value: T): void {
    if (this.map.size >= this.maxEntries) {
      const oldest = this.map.keys().next().value
      if (oldest !== undefined) this.map.delete(oldest)
    }
    this.map.set(pinKey(lng, lat), value)
  }
}
