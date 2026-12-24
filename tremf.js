// 3MF minimo: uno zip senza compressione con tre file.
const T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zip(file) {
  const e = new TextEncoder(), pezzi = [], indice = []; let pos = 0;
  for (const [nome, testo] of file) {
    const n = e.encode(nome), d = e.encode(testo), c = crc(d);
    const testa = (firma, lun, extra) => { const b = new Uint8Array(lun + n.length), v = new DataView(b.buffer), o = extra ? 2 : 0; v.setUint32(0, firma, true); if (extra) v.setUint16(4, 20, true); v.setUint16(4 + o, 20, true); v.setUint16(12 + o, 0x5a21, true); v.setUint32(14 + o, c, true); v.setUint32(18 + o, d.length, true); v.setUint32(22 + o, d.length, true); v.setUint16(26 + o, n.length, true); if (extra) v.setUint32(42, pos, true); b.set(n, lun); return b; };
    const l = testa(0x04034b50, 30, false); indice.push(testa(0x02014b50, 46, true)); pezzi.push(l, d); pos += l.length + d.length;
  }
  const dim = indice.reduce((a, b) => a + b.length, 0), f = new DataView(new ArrayBuffer(22));
  f.setUint32(0, 0x06054b50, true); f.setUint16(8, file.length, true); f.setUint16(10, file.length, true); f.setUint32(12, dim, true); f.setUint32(16, pos, true);
  const tutti = [...pezzi, ...indice, new Uint8Array(f.buffer)], out = new Uint8Array(tutti.reduce((a, b) => a + b.length, 0)); let p = 0; for (const b of tutti) { out.set(b, p); p += b.length; } return out;
}
export function tremf({ punti, tri }) {
  const v = punti.map(p => `<vertex x="${p[0].toFixed(5)}" y="${p[1].toFixed(5)}" z="${p[2].toFixed(5)}"/>`).join(''); let t = '';
  for (let i = 0; i < tri.length; i += 3) t += `<triangle v1="${tri[i]}" v2="${tri[i + 1]}" v3="${tri[i + 2]}"/>`;
  const x = '<?xml version="1.0" encoding="UTF-8"?>';
  return zip([['[Content_Types].xml', x + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'],
    ['_rels/.rels', x + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="r0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'],
    ['3D/3dmodel.model', x + `<model unit="millimeter" xml:lang="it" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><object id="1" type="model"><mesh><vertices>${v}</vertices><triangles>${t}</triangles></mesh></object></resources><build><item objectid="1"/></build></model>`]]);
}
