// A tiny deterministic PRNG (mulberry32). The same seed must always produce
// the same star field, the same hint offsets and the same screenshot staging,
// in Node and in the browser alike.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh generator for one named stream, so streams never disturb each other. */
export function streamRng(seed, stream) {
  let hash = seed >>> 0;
  for (let i = 0; i < stream.length; i += 1) {
    hash = Math.imul(hash ^ stream.charCodeAt(i), 2654435761) >>> 0;
  }
  return makeRng(hash);
}

export function range(rng, low, high) {
  return low + rng() * (high - low);
}

export function pick(rng, items) {
  return items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
}
