// Graphics levels. `slow` is the average frame time (ms) at which Auto drops to the next level.
export const levels = {
  high: { ratio: 1.5, phoneRatio: 1.25, samples: 4, shadow: 2048, every: 1, grass: 120000, reach: 48, cards: 1, flying: 160, post: true, fps: 0, slow: 25 },
  medium: { ratio: 1, phoneRatio: 1.1, samples: 2, shadow: 1024, every: 2, grass: 60000, reach: 42, cards: 0.75, flying: 80, post: true, fps: 0, slow: 34 },
  low: { ratio: 0.8, phoneRatio: 1, samples: 0, shadow: 0, every: 1, grass: 28000, reach: 34, cards: 0.6, flying: 30, post: false, fps: 30, slow: 40 },
};
export const nextDown = { high: 'medium', medium: 'low' };

// First guess from the graphics chip's name; null means there is no graphics chip at all.
// ponytail: name matching goes stale, but Auto corrects a wrong guess within seconds.
export function guess(gpu = '', { phone = false, memory = 8 } = {}) {
  if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(gpu)) return null;
  if (memory <= 3 || /vega 3\b|hd graphics|powervr|adreno \(tm\) [1-5]\d\d|adreno \(tm\) 6[0-3]\d|mali-(t|4|g3|g5)/i.test(gpu)) return 'low';
  if (phone) return 'medium';
  if (/geforce (mx|gt |[89]\d\dm)/i.test(gpu)) return 'medium';
  return /nvidia|geforce|radeon(\(tm\))? (rx|pro)|apple|arc/i.test(gpu) ? 'high' : 'medium';
}

// The visitor's own choice; storage can be blocked, so never let it throw.
export const saved = () => { try { const q = localStorage.getItem('quality'); return levels[q] ? q : 'auto'; } catch { return 'auto'; } };
export const save = (q) => { try { localStorage.setItem('quality', q); } catch { /* choice lasts for this visit */ } };
