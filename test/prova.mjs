// Tutte le lettere su piu' misure: un solo corpo, maglia chiusa, foro giusto.
import { readFileSync } from 'node:fs'; import Module from '../vendor/manifold.js'; import { costruisci, diametroForo } from '../anello.js';
const M = await Module(); M.setup(); const L = JSON.parse(readFileSync(new URL('../lettere.json', import.meta.url))); let ko = 0, n = 0;
for (const giro of [38, 42, 47, 54, 62, 72]) for (const ch in L) {
  n++; try {
    const r = costruisci(M, L[ch], giro), e = new Map();
    for (let i = 0; i < r.tri.length; i += 3) for (let j = 0; j < 3; j++) { const a = r.tri[i + j], b = r.tri[i + (j + 1) % 3]; e.set(a + '_' + b, (e.get(a + '_' + b) || 0) + 1); }
    let aperti = 0; for (const [k] of e) { const [a, b] = k.split('_'); if (e.get(k) !== e.get(b + '_' + a)) aperti++; }
    const min = Math.min(...r.punti.map(p => Math.hypot(p[0], p[1]))) * 2, z = Math.min(...r.punti.map(p => p[2]));
    const male = r.corpi !== 1 || aperti || Math.abs(min - diametroForo(giro)) > 0.03 || Math.abs(z) > 1e-4;
    if (male) { ko++; console.log('NO', ch, giro, { corpi: r.corpi, aperti, min, z }); }
    if (giro === 47 && 'AHQZ'.includes(ch) || ch === 'A') console.log(ch, giro, r.misure.map(x => x.toFixed(2)).join(' x '), 'vol', r.volume.toFixed(0), 'foro', min.toFixed(2));
  } catch (x) { ko++; console.log('ERRORE', ch, giro, x.message || x); }
}
console.log(`${n - ko}/${n} anelli validi`); process.exit(ko ? 1 : 0);
