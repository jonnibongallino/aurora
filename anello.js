// Costruzione dell'anello-timbro "glifo". Misure in mm. Funziona nel browser e in Node.
// Z = asse del dito (il lato a z=0 poggia sul piatto), timbro verso -Y, lettera specchiata.
const SM = 0.5, T8 = Math.tan(Math.PI / 8);
export const GIOCO = 0.4;                                   // aria totale sul diametro
export const diametroForo = giro => giro / Math.PI + GIOCO;

const otta = (r, w) => {
  const k = r * T8, q = [[r, -k], [r, k], [k, r], [-k, r], [-r, k], [-r, -k], [-k, -r], [k, -r]];
  if (w) { q[6] = [Math.min(-k, w[0]), -r]; q[7] = [Math.max(k, w[1]), -r]; }
  return q;
};

export function costruisci(M, dati, giro) {
  const { Manifold, CrossSection } = M, vivi = [], u = o => (vivi.push(o), o);
  try {
    const RI = diametroForo(giro) / 2, RE = RI + 2, RZ = RE + 0.6, FR = RI + 5.02, s = RE / 9.68, seg = 128;
    const estr = (p, h, z = 0) => u(u(u(new CrossSection(p, 'EvenOdd')).extrude(h)).translate(0, 0, z));
    const cassa = (x0, x1, y0, y1, z0, z1) => u(u(Manifold.cube([x1 - x0, y1 - y0, z1 - z0])).translate(x0, y0, z0));
    const prisma = p => u(estr([p], 60, -30).rotate(90, 0, 90));        // profilo (y,z) lungo X
    const cil = (z0, z1, r0, r1) => u(u(Manifold.cylinder(z1 - z0, r0, r1, seg)).translate(0, 0, z0));
    // testa: quattro sagome annidate, dalla faccia che timbra alla piastra
    const prof = [[FR, 1], [FR - 0.6, 1], [FR - 1.1, 1], [FR - 1.6, 2.9]];
    const testa = u(Manifold.union(dati.strati.map((st, i) =>
      estr(st.map(c => c.map(([x, z]) => [-x, z])), prof[i][1], prof[i][0] - prof[i][1]))));
    const t = u(testa.rotate(90, 0, 0));
    // fascia ottagonale a gradini con zoccolo merlato
    const g = [[11, 4.8], [3.2, 4.8], [1.5, 6.5], [-1.4, 6.5], [-3.1, 8.2], [-5, 8.2], [-6.7, 9.9], [-11, 9.9]]
      .map(([y, z], i, a) => { const m = [1, 1, 2, 3, 3, 5, 5, 7][i]; return m === i ? [y * s, z] : [a[m][0] * s + (y - a[m][0]), z]; });
    const Y = RZ + 3, alto = g[7][1], w = [Math.max(-RE + 0.05, -dati.piede[1] + 0.45), Math.min(RE - 0.05, -dati.piede[0] - 0.45)];
    const a = u(estr([otta(RE, w)], 14, -1).intersect(prisma([[Y, -2], [-Y, -2], [-Y, alto], ...g.slice(1, -1).reverse(), [Y, 4.8]])));
    let b = u(estr([otta(RZ)], 14, -1.5).intersect(prisma([[Y, -3], [-Y, -3], [-Y, alto - 2], ...g.slice(1, -1).reverse().map(([y, z]) => [y - 0.6, z - 2]), [Y, 2.8]])));
    const tacche = [];
    for (const ang of [0, 45, 90, 135, 180]) for (const v of [-2.1, 2.1]) tacche.push(u(cassa(RE, RE + 2, v - 0.63, v + 0.63, -3, 12).rotate(0, 0, ang)));
    b = u(b.subtract(u(Manifold.union(tacche))));
    let r = u(Manifold.union([t, a, b]));
    const via = [cil(-5, 40, RI, RI), cassa(-60, 60, -60, 60, -6, 0), cil(-0.2, SM, RI + SM + 0.2, RI)];
    for (let i = 0; i < 7; i++) {
      const [ya, za] = g[i], [yb, zb] = g[i + 1];
      if (za === zb) via.push(u(cil(za - SM, za + 0.01, RI, RI + SM + 0.01).intersect(cassa(-60, 60, Math.max(yb, -(RI + 0.82)), Math.min(ya, RI + 0.82), za - 1, za + 1))));
    }
    r = u(r.subtract(u(Manifold.union(via))));
    const m = r.getMesh(), bb = r.boundingBox();
    const pezzi = u(r).decompose(); const corpi = pezzi.length; pezzi.forEach(p => p.delete());
    return { punti: Array.from({ length: m.numVert }, (_, i) => [0, 1, 2].map(k => m.vertProperties[i * m.numProp + k])), tri: new Uint32Array(m.triVerts), misure: [0, 1, 2].map(k => bb.max[k] - bb.min[k]), volume: r.volume(), corpi, foro: 2 * RI };
  } finally { new Set(vivi).forEach(o => { try { o.delete(); } catch {} }); }
}

export function stl({ punti, tri }) {
  const n = tri.length / 3, v = new DataView(new ArrayBuffer(84 + 50 * n)); v.setUint32(80, n, true);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) punti[tri[3 * i + j]].forEach((c, k) => v.setFloat32(84 + 50 * i + 12 + 12 * j + 4 * k, c, true));
  return new Uint8Array(v.buffer);
}
