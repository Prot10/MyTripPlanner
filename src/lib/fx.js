/* EUR→USD rate for fuel prices entered in €/L (frankfurter.dev, free, no key).
   Cached for 24h; a sensible constant covers the first render and offline use. */
const KEY = 'tripplanner.fx.eurusd'
let rate = 1.08
// Frankfurter first; the second URL returns the same shape and is only tried if the first fails.
const FX_URLS = [
  'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD',
  'https://allratestoday.com/api/compat/frankfurter/latest?base=EUR&symbols=USD',
]

try {
  const c = JSON.parse(localStorage.getItem(KEY) ?? 'null')
  if (c?.v > 0) rate = c.v
} catch { /* corrupt cache */ }

export function eurUsd() {
  return rate
}

export async function refreshFx() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (c?.v > 0 && Date.now() - c.t < 86_400_000) { rate = c.v; return rate }
    for (const url of FX_URLS) {
      try {
        const r = await fetch(url)
        const data = await r.json()
        if (data?.rates?.USD > 0) {
          rate = data.rates.USD
          localStorage.setItem(KEY, JSON.stringify({ v: rate, t: Date.now() }))
          break
        }
      } catch { /* try the next source */ }
    }
  } catch { /* corrupt cache: keep the default rate */ }
  return rate
}
