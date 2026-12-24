import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import Module from './vendor/manifold.js';
import { costruisci, stl, GIOCO } from './anello.js';
import { tremf } from './tremf.js';
const $ = i => document.getElementById(i), it = (n, d = 1) => n.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
const scena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 1, 500), rend = new THREE.WebGLRenderer({ antialias: true, alpha: true });
cam.up.set(0, 0, 1); cam.position.set(-26, -58, 34); $('scena').prepend(rend.domElement);
const ctrl = new OrbitControls(cam, rend.domElement); ctrl.target.set(0, 0, 7); ctrl.enablePan = false; ctrl.minDistance = 35; ctrl.maxDistance = 130;
scena.add(new THREE.HemisphereLight(0xffffff, 0xb9a9b9, 1.7)); const sole = new THREE.DirectionalLight(0xffffff, 2.2); sole.position.set(-30, -40, 60); scena.add(sole);
const mat = [new THREE.MeshStandardMaterial({ color: 0xc92a23, roughness: .65, flatShading: true }), new THREE.MeshStandardMaterial({ color: 0xfff3df, roughness: .8, flatShading: true })];
const pezzo = new THREE.Mesh(new THREE.BufferGeometry(), mat); scena.add(pezzo);
const disegna = () => rend.render(scena, cam); ctrl.addEventListener('change', disegna);
new ResizeObserver(([e]) => { const { width: w, height: h } = e.contentRect; rend.setPixelRatio(Math.min(devicePixelRatio, 2)); rend.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); disegna(); }).observe($('scena'));
let M, L, r, lettera = 'A', giro = 47, attesa;
function aggiorna() {
  try {
    r = costruisci(M, L[lettera], giro); const n = r.tri.length / 3, min = Math.min(...r.punti.map(p => p[1])) + .02, P = [], F = [];
    for (let i = 0; i < n; i++) { const t = [0, 1, 2].map(j => r.punti[r.tri[3 * i + j]]); (t.every(p => p[1] < min) ? F : P).push(...t.flat()); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.concat(F), 3)); g.computeVertexNormals(); g.addGroup(0, P.length / 3, 0); g.addGroup(P.length / 3, F.length / 3, 1);
    pezzo.geometry.dispose(); pezzo.geometry = g; disegna();
    $('dati').textContent = `Diametro del foro ${it(r.foro)} mm, con ${it(GIOCO)} mm di gioco. Taglia italiana ${it(giro - 40, giro % 1 ? 1 : 0)}. Ingombro ${r.misure.map(x => it(x)).join(' × ')} mm.`;
    $('stato').textContent = 'Trascina per girare l’anello'; $('stl').disabled = $('mf').disabled = false;
  } catch (e) { console.error(e); $('stato').textContent = 'Questo anello non è riuscito: prova un’altra misura.'; $('stl').disabled = $('mf').disabled = true; }
}
const presto = () => { $('stl').disabled = $('mf').disabled = true; clearTimeout(attesa); attesa = setTimeout(aggiorna, 60); };
function misura(v, da) { if (!Number.isFinite(v)) return; giro = Math.min(72, Math.max(38, Math.round(v * 2) / 2)); $('giro').value = giro; if (da !== 'num') $('num').value = giro; presto(); }
$('giro').oninput = e => misura(+e.target.value); $('num').oninput = e => { const v = e.target.valueAsNumber; if (v >= 38 && v <= 72) misura(v, 'num'); }; $('num').onchange = e => misura(Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : giro);
const salva = (dati, est) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([dati], { type: est === 'stl' ? 'model/stl' : 'model/3mf' })); a.download = `anello ${lettera} - ${String(giro).replace('.', ',')} mm.${est}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
$('stl').onclick = () => salva(stl(r), 'stl'); $('mf').onclick = () => salva(tremf(r), '3mf');
[M, L] = await Promise.all([Module().then(m => (m.setup(), m)), fetch('lettere.json').then(x => x.json())]).catch(e => { $('stato').textContent = 'Non riesco a caricare il configuratore. Ricarica la pagina.'; throw e; });
for (const c in L) { const b = document.createElement('button'); b.textContent = c; b.setAttribute('aria-pressed', c === lettera); b.onclick = () => { lettera = c; for (const x of $('lettere').children) x.setAttribute('aria-pressed', x === b); presto(); }; $('lettere').append(b); }
aggiorna();
