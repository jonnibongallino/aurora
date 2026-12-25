import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import Module from './vendor/manifold.js';
import { costruisci, stl } from './anello.js';
import { tremf } from './tremf.js';
const $ = i => document.getElementById(i), it = (n, d = 1) => n.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
const scena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 1, 500), rend = new THREE.WebGLRenderer({ antialias: true, alpha: true });
cam.up.set(0, 0, 1); cam.position.set(-27, -58, 30); $('scena').prepend(rend.domElement);
const ctrl = new OrbitControls(cam, rend.domElement); ctrl.target.set(0, 0, 7); ctrl.enablePan = false; ctrl.minDistance = 35; ctrl.maxDistance = 130;
scena.add(new THREE.HemisphereLight(0xffffff, 0x555555, 1.5));
for (const [x, y, z, f] of [[-40, -30, 50, 3], [50, 10, 30, 2]]) { const l = new THREE.DirectionalLight(0xffffff, f); l.position.set(x, y, z); scena.add(l); }
// modello nero: facce nere, spigoli chiari sottili per leggere i gradini
const corpo = { roughness: .55, flatShading: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };
const mat = [new THREE.MeshStandardMaterial({ color: 0x1d1d1d, ...corpo }), new THREE.MeshStandardMaterial({ color: 0x000000, ...corpo, roughness: 1 })];
const pezzo = new THREE.Mesh(new THREE.BufferGeometry(), mat), spigoli = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xa8a8a8 })); scena.add(pezzo, spigoli);
const disegna = () => rend.render(scena, cam); ctrl.addEventListener('change', disegna);
new ResizeObserver(([e]) => { const { width: w, height: h } = e.contentRect; rend.setPixelRatio(Math.min(devicePixelRatio, 2)); rend.setSize(w, h); cam.aspect = w / h; cam.fov = 2 * Math.atan(Math.tan(Math.PI / 11) * Math.max(1, 1.15 / cam.aspect)) * 180 / Math.PI; cam.updateProjectionMatrix(); disegna(); }).observe($('scena'));
let M, L, r, lettera = 'A', giro = 47, attesa;
function aggiorna() {
  try {
    r = costruisci(M, L[lettera], giro); const n = r.tri.length / 3, min = Math.min(...r.punti.map(p => p[1])) + .02, P = [], F = [];
    for (let i = 0; i < n; i++) { const t = [0, 1, 2].map(j => r.punti[r.tri[3 * i + j]]); (t.every(p => p[1] < min) ? F : P).push(...t.flat()); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.concat(F), 3)); g.computeVertexNormals(); g.addGroup(0, P.length / 3, 0); g.addGroup(P.length / 3, F.length / 3, 1);
    pezzo.geometry.dispose(); pezzo.geometry = g; spigoli.geometry.dispose(); spigoli.geometry = new THREE.EdgesGeometry(g, 20); disegna();
    $('taglia').textContent = it(giro - 40, giro % 1 ? 1 : 0); $('foro').textContent = `${it(r.foro)} mm`; $('ingombro').textContent = `${r.misure.map(x => it(x, 0)).join(' × ')} mm`; $('segno').textContent = lettera;
    history.replaceState(null, '', `#${lettera}-${giro}`);
    $('stato').textContent = 'Trascina per girare l’anello'; $('stl').disabled = $('mf').disabled = false;
  } catch (e) { console.error(e); $('stato').textContent = 'Questo anello non è riuscito: prova un’altra misura.'; $('stl').disabled = $('mf').disabled = true; }
}
const largo = () => { $('num').style.width = `${.8 * Math.max(2, $('num').value.replace(/\D/g, '').length) + ($('num').value.includes('.') ? .3 : 0)}em`; };
for (let i = 38; i <= 72; i++) { const t = document.createElement('i'); if (i % 5 === 0) t.className = 'l'; $('tacche').append(t); }
const presto = () => { $('stl').disabled = $('mf').disabled = true; clearTimeout(attesa); attesa = setTimeout(aggiorna, 60); };
function misura(v, da) { if (!Number.isFinite(v)) return; giro = Math.min(72, Math.max(38, Math.round(v * 2) / 2)); $('giro').value = giro; if (da !== 'num') $('num').value = giro; largo(); $('meno').disabled = giro <= 38; $('piu').disabled = giro >= 72; presto(); }
$('meno').onclick = () => misura(giro - .5); $('piu').onclick = () => misura(giro + .5);
$('giro').oninput = e => misura(+e.target.value); $('num').oninput = e => { const v = e.target.valueAsNumber; if (v >= 38 && v <= 72) misura(v, 'num'); }; $('num').onchange = e => misura(Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : giro);
const salva = (dati, est) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([dati], { type: est === 'stl' ? 'model/stl' : 'model/3mf' })); a.download = `anello ${lettera} - ${String(giro).replace('.', ',')} mm.${est}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
$('stl').onclick = () => salva(stl(r), 'stl'); $('mf').onclick = () => salva(tremf(r), '3mf');
[M, L] = await Promise.all([Module().then(m => (m.setup(), m)), fetch('lettere.json').then(x => x.json())]).catch(e => { $('stato').textContent = 'Non riesco a caricare il configuratore. Ricarica la pagina.'; throw e; });
const link = location.hash.match(/^#([A-Z])-(\d+(?:\.5)?)$/); if (link) { lettera = link[1]; misura(+link[2]); }
for (const c in L) { const b = document.createElement('button'); b.textContent = c; b.setAttribute('aria-label', `Lettera ${c}`); b.setAttribute('aria-pressed', c === lettera); b.onclick = () => { lettera = c; for (const x of $('lettere').children) x.setAttribute('aria-pressed', x === b); presto(); }; $('lettere').append(b); }
aggiorna();
