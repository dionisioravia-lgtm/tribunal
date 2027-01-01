// Mundo 3D do Tabuleiro Caótico: a ilha com as casas e um desenhista só para todos os minijogos.
import { THREE, textura, FONTE } from './cena.js?v=15'
import { peca, caixa, grupo, pintar, aceso, G, nomeTex, pronta, forma } from './kart-cena.js?v=7'
import { CASAS, E, MINIS } from './tabuleiro-regras.js?v=1'
import { abrirPalco, espalhar, calmo } from './palco.js?v=1'
import { CORES, MANGA, fazerBoneco, roupaDe, retratos } from './briga-cena.js?v=3'
export { CORES, retratos }

const Q = Math.PI / 2, RH = 0.42, ALTO = 0.74, Y = new THREE.Vector3(0, 1, 0)
// Cores dos ladrilhos: 0 a 5 são as dos jogadores na ordem do Cor Certa; 8 em diante são chãos
const TOM = ['#e23b30', '#2f6fe0', '#38a84f', '#ffc21f', '#8b4fd0', '#ff7a2b', '#f06aa8', '#22b3b3', '#fff3dc', '#e8c48a', '#33313b', '#c8ecff'].map(c => new THREE.Color(c))
const CASA = [['#2f6fe0', '+3'], ['#e23b30', '−3'], ['#38a84f', '🍀'], ['#5a2a7a', '💀'], ['#ffc21f', '🎁'], ['#ff7a2b', '🧲'], ['#fff7ec', '🏁']]
const MARES = ['#2f9fd0', '#e0679a', '#7a5fd0', '#2fae9a', '#e8943a', '#4a78d8']
const CEUS = ['#9adcff', '#bfe6ff', '#ffd6ec', '#ffe2b4', '#c9b8ff', '#b8f0d0']

function trofeu(pai) {
  const g = grupo(pai), ouro = new THREE.MeshLambertMaterial({ color: '#ffc21f', emissive: '#7a4a00' })
  peca(g, new THREE.LatheGeometry([[0, 0], [0.34, 0.02], [0.34, 0.14], [0.12, 0.2], [0.09, 0.45], [0.2, 0.55], [0.42, 0.85], [0.46, 1.15], [0.4, 1.15], [0.34, 0.85], [0, 0.66]].map(p => new THREE.Vector2(...p)), 28), ouro, [1, 1, 1], [0, 0, 0])
  for (const s of [-1, 1]) peca(g, new THREE.TorusGeometry(0.17, 0.05, 8, 18), ouro, [1, 1.3, 1], [s * 0.5, 0.92, 0])
  caixa(g, pintar('#7a3a2a'), [0.72, 0.2, 0.72], [0, -0.08, 0], 0.05)
  return g
}
const dadoTex = [1, 2, 3, 4, 5, 6].map(n => new THREE.MeshLambertMaterial({ map: textura(128, 128, c => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#e23b30'; const p = { 1: [[64, 64]], 2: [[34, 34], [94, 94]], 3: [[30, 30], [64, 64], [98, 98]], 4: [[34, 34], [94, 34], [34, 94], [94, 94]], 5: [[32, 32], [96, 32], [64, 64], [32, 96], [96, 96]], 6: [[34, 28], [94, 28], [34, 64], [94, 64], [34, 100], [94, 100]] }[n]; for (const [x, y] of p) { c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill() } }) }))
const FACE = [[0, -Q], [0, Q], [Q, 0], [-Q, 0], [0, 0], [0, Math.PI]] // giro que põe cada número de frente

// ---------- Coisas dos minijogos ----------
function fazerCoisa(e) {
  const g = grupo(), P = pintar
  if (e.t === E.moeda) { const k = grupo(g); peca(k, G.disco, new THREE.MeshLambertMaterial({ color: '#ffc21f', emissive: '#6a4200' }), [0.38, 0.09, 0.38], [0, 0, 0], [Q, 0, 0]); peca(k, G.disco, P('#ffe27a'), [0.26, 0.11, 0.26], [0, 0, 0], [Q, 0, 0]); k.scale.setScalar(e.r > 1 ? 1.7 : 1); g.mexe = (o, t) => { k.rotation.y = t * 3 + o.id } }
  if (e.t === E.bola) { const k = grupo(g); peca(k, G.bola, P('#8b4fd0'), [1, 1, 1], [0, 0, 0]); for (let i = 0; i < 4; i++) peca(k, G.argola, P(i % 2 ? '#ffc21f' : '#fff7ec'), [0.73, 0.73, 0.12], [0, 0, 0], [0, i * Q / 2, 0]); g.mexe = o => { k.rotation.x = o.a; k.scale.setScalar(o.r) } }
  if (e.t === E.peso) { const k = grupo(g); peca(k, new THREE.CylinderGeometry(0.55, 0.85, 1.1, 20), P('#4a4652'), [1, 1, 1], [0, 0.55, 0]); peca(k, G.argola, P('#8a8a98'), [0.24, 0.24, 0.2], [0, 1.25, 0]); caixa(k, P('#ffc21f'), [0.6, 0.34, 0.1], [0, 0.55, 0.72], 0.04, [-0.25, 0, 0]); const s = peca(g, G.disco, new THREE.MeshBasicMaterial({ color: '#3a1712', transparent: true, opacity: 0.4, depthWrite: false }), [1, 0.01, 1], [0, 0, 0]); s.castShadow = false; g.mexe = o => { k.scale.setScalar(o.r); k.rotation.y = o.a; const q = o.r * (0.35 + 0.55 * (1 - Math.min(1, o.y / 15))); s.position.y = 0.03 - g.position.y; s.scale.set(q, 0.01, q) } }
  if (e.t === E.barra) { const k = grupo(g); for (const s of [-1, 1]) { peca(k, MANGA, P('#fff7ec'), [0.24, e.r, 0.24], [s * e.r / 2, 0, 0], [0, 0, Q]); for (let i = 0.6; i < e.r; i += 1) peca(k, MANGA, P('#e23b30'), [0.245, 0.42, 0.245], [s * i, 0, 0], [0, 0, Q]); peca(k, G.bola, P('#ffc21f'), [0.33, 0.33, 0.33], [s * e.r, 0, 0]) } peca(g, MANGA, P('#ffc21f'), [0.62, 1.5, 0.62], [0, 0.3, 0]); peca(g, G.bola, P('#e23b30'), [0.5, 0.5, 0.5], [0, 1.15, 0]); g.mexe = o => { k.rotation.y = o.a } }
  if (e.t === E.parede) { const t = (x, l, h, c) => l > 0.05 && caixa(g, P(c), [l, h, 0.5], [x, h / 2, 0], 0.08); if (e.r) { const a = e.r / 2; t((-5.7 - e.x - a) / 2, 5.7 - a + e.x, 2.5, '#ff7a2b'); t((5.7 - e.x + a) / 2, 5.7 - a - e.x, 2.5, '#ff7a2b') } else t(-e.x, 11.4, 0.55, '#e23b30') }
  if (e.t === E.bomba) { const k = grupo(g); peca(k, G.bola, P('#33313b'), [0.36, 0.36, 0.36], [0, 0, 0]); peca(k, MANGA, P('#8a8a98'), [0.11, 0.12, 0.11], [0, 0.36, 0]); const f = peca(k, G.bola, aceso('#ffb02e'), [0.1, 0.1, 0.1], [0, 0.5, 0]); g.mexe = (o, t) => { const q = Math.max(0, Math.sin(t * (6 + 22 / (Math.max(0, o.a) + 0.6)))); k.scale.setScalar(1 + q * 0.25); f.scale.setScalar(0.08 + q * 0.07) } }
  if (e.t === E.coroa) { const ouro = new THREE.MeshLambertMaterial({ color: '#ffc21f', emissive: '#7a4a00' }); peca(g, new THREE.CylinderGeometry(0.34, 0.3, 0.22, 20), ouro, [1, 1, 1], [0, 0, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; peca(g, G.cone, ouro, [0.11, 0.3, 0.11], [Math.cos(a) * 0.28, 0.22, Math.sin(a) * 0.28]); peca(g, G.bola, P(i % 2 ? '#e23b30' : '#2f6fe0'), [0.055, 0.055, 0.055], [Math.cos(a) * 0.28, 0.4, Math.sin(a) * 0.28]) } g.scale.setScalar(1.25); g.mexe = (o, t) => { g.rotation.y = t * 1.5 } }
  if (e.t === E.buraco) { peca(g, G.disco, P('#7a4b2a'), [0.95, 0.1, 0.95], [0, 0, 0]); peca(g, G.disco, P('#2a1a18'), [0.76, 0.12, 0.76], [0, 0.005, 0]) }
  if (e.t === E.toupeira) { const c = ['#9a6a44', '#ffc21f', '#55505f'][e.a]; peca(g, G.capsula, P(c), [0.5, 0.3, 0.5], [0, 0.45, 0]); peca(g, G.bola, P('#f6d2b0'), [0.24, 0.17, 0.16], [0, 0.72, 0.42]); peca(g, G.bola, P('#f06a8a'), [0.1, 0.08, 0.08], [0, 0.8, 0.56]); for (const s of [-1, 1]) { peca(g, G.bola, P('#151517'), [0.06, 0.07, 0.05], [s * 0.19, 0.98, 0.4]); peca(g, G.bola, P('#f6d2b0'), [0.14, 0.1, 0.14], [s * 0.46, 0.5, 0.32]) } if (e.a === 2) { peca(g, MANGA, P('#8a8a98'), [0.1, 0.2, 0.1], [0, 1.3, 0]); peca(g, G.bola, aceso('#ff5a1f'), [0.12, 0.12, 0.12], [0, 1.46, 0]) } }
  if (e.t === E.galinha) { const k = grupo(g); peca(k, G.bola, P(e.r > 1 ? '#ffc21f' : '#ffffff'), [0.36, 0.34, 0.44], [0, 0.42, 0]); peca(k, G.bola, P(e.r > 1 ? '#ffc21f' : '#ffffff'), [0.2, 0.24, 0.2], [0, 0.78, 0.28]); peca(k, G.cone, P('#ff7a2b'), [0.08, 0.18, 0.08], [0, 0.76, 0.53], [Q, 0, 0]); for (let i = 0; i < 3; i++) peca(k, G.bola, P('#e23b30'), [0.06, 0.09, 0.08], [0, 1.03 - i * 0.03, 0.36 - i * 0.1]); peca(k, G.cone, P(e.r > 1 ? '#e8a21f' : '#e8e0d4'), [0.2, 0.36, 0.1], [0, 0.62, -0.42], [-0.7, 0, 0]); const pes = [-1, 1].map(s => { peca(k, G.bola, P('#151517'), [0.035, 0.04, 0.03], [s * 0.14, 0.84, 0.43]); return peca(k, MANGA, P('#ff7a2b'), [0.035, 0.2, 0.035], [s * 0.14, 0.1, 0]) }); g.mexe = (o, t) => { g.rotation.y = o.a; const q = t * 16 + o.id; k.position.y = Math.abs(Math.sin(q)) * 0.1; pes.forEach((p, i) => { p.position.z = Math.sin(q + i * Math.PI) * 0.12 }) } }
  if (e.t === E.tronco) { peca(g, MANGA, P('#9a6238'), [0.34, 11.4, 0.34], [0, 0, 0], [0, 0, Q]); for (const s of [-1, 1]) peca(g, MANGA, P('#e8c48a'), [0.28, 0.04, 0.28], [s * 5.71, 0, 0], [0, 0, Q]); for (let x = -4; x < 5; x += 2) peca(g, MANGA, P('#7a4b2a'), [0.35, 0.12, 0.35], [x, 0, 0], [0, 0, Q]) }
  if (e.t === E.caixa) { caixa(g, P('#2f6fe0'), [1.7, 1.1, 1.2], [0, 0.55, 0], 0.1); caixa(g, P('#ffc21f'), [0.3, 1.14, 1.24], [0, 0.55, 0], 0.05); const k = grupo(g, [0, 1.1, -0.6]); caixa(k, P('#3f83f5'), [1.8, 0.32, 1.3], [0, 0.14, 0.6], 0.1); caixa(k, P('#ffc21f'), [0.32, 0.36, 1.34], [0, 0.14, 0.6], 0.05); g.mexe = o => { k.rotation.x += ((o.a ? -1.9 : 0) - k.rotation.x) * 0.2 } }
  if (e.t === E.corda) { const n = 20, s = [...Array(n)].map((_, i) => peca(g, MANGA, P(i % 2 ? '#e23b30' : '#fff7ec'), [0.09, 1, 0.09], [0, 0, 0])), v = new THREE.Vector3(), w = new THREE.Vector3(), em = (u, a, o) => { const q = Math.sin(Math.PI * u) ** 0.4; return o.set((u - 0.5) * 11.6, 1.5 - 1.42 * q * Math.cos(a), 1.42 * q * Math.sin(a)) }; for (const x of [-6, 6]) { peca(g, MANGA, P('#ffc21f'), [0.16, 2, 0.16], [x, 0.6, 0]); peca(g, G.bola, P('#e23b30'), [0.28, 0.28, 0.28], [x, 1.6, 0]) } g.mexe = o => s.forEach((m, i) => { em(i / n, o.a, v); em((i + 1) / n, o.a, w); m.position.copy(v).add(w).multiplyScalar(0.5); w.sub(v); m.scale.y = w.length() * 1.06; m.quaternion.setFromUnitVectors(Y, w.normalize()) }) }
  if (e.t === E.balao) { const k = grupo(g), c = P(CORES[e.a % 8]); peca(k, G.bola, c, [1, 1.15, 1], [0, 1.15, 0]); peca(k, G.cone, c, [0.13, 0.16, 0.13], [0, 0.02, 0]); g.mexe = (o, t) => { const r = Math.min(1.4, o.r); k.visible = r < 1.39; k.scale.setScalar(r); k.rotation.z = Math.sin(t * 2 + o.a) * 0.05 } }
  if (e.t === E.farol) { caixa(g, P('#33313b'), [2, 5, 0.8], [0, 4.4, 0], 0.3); peca(g, MANGA, P('#55505f'), [0.3, 3, 0.3], [0, 0.6, -0.1]); const luz = ['#38e05a', '#ffc21f', '#ff3b2a'].map((c, i) => { const m = new THREE.MeshBasicMaterial({ color: c }); m.forte = new THREE.Color(c); m.fraca = new THREE.Color(c).multiplyScalar(0.16); peca(g, G.bola, m, [0.62, 0.62, 0.3], [0, 2.9 + i * 1.5, 0.4]); return m }); g.mexe = o => luz.forEach((m, i) => m.color.copy(i === o.a ? m.forte : m.fraca)) }
  return g
}

export function criarPalco(canvas) {
  const palco = abrirPalco(canvas, quadro), { cena, camera, sol, ceu, soltar } = palco
  let modo = 'sala', b = null, tempo = 0, mini = null, direto = false, painel = [0, 0], euId = null, tremor = 0, pronto = false, fila = []
  const fora = { quadro() {} }, cam = { x: 0, y: 0.8, z: 11, d: 12, a: 0.5 }

  // ---------- A ilha ----------
  const ilha = grupo(cena), casas = []
  let semente = 11
  const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647 }
  const mar = peca(ilha, G.placa, pintar('#2f9fd0'), [400, 400, 1], [0, -2.2, 0], [-Q, 0, 0]); mar.castShadow = false
  for (const [l, p, a, y, c] of [[18.6, 15.4, 1, -1.9, '#f1d595'], [17.6, 14.4, 1.4, -0.72, '#78c850']]) peca(ilha, G.prato, pintar(c), [l, a, p], [0, y, 0.8])
  const LAGOS = [[-4.3, 4.2, 3.3, 1.9], [4.3, -4.2, 3.3, 1.9]]
  for (const [x, z, l, p] of LAGOS) { peca(ilha, G.prato, pintar('#f1d595'), [l + 0.3, 0.05, p + 0.3], [x, -0.01, z]).castShadow = false; peca(ilha, G.prato, pintar('#45b6e0'), [l, 0.06, p], [x, 0, z]).castShadow = false }
  const trilhas = []
  CASAS.forEach((c, i) => c.prox.forEach(k => { const d = CASAS[k], dx = d.x - c.x, dz = d.z - c.z; trilhas.push([(c.x + d.x) / 2, 0.02, (c.z + d.z) / 2, Math.hypot(dx, dz), 0.06, 0.5, 0, -Math.atan2(dz, dx)]) }))
  espalhar(ilha, G.cubo, trilhas, ['#fff0c4'], false)
  const figuras = CASA.map(([c, s]) => new THREE.MeshLambertMaterial({ transparent: true, map: textura(128, 128, g => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${s.length > 2 || '+−'.includes(s[0]) ? 70 : 78}px ${FONTE}, sans-serif`; g.fillStyle = '#fff'; g.fillText(s, 64, 70) }) }))
  for (const c of CASAS) { const g = grupo(ilha, [c.x, 0, c.z]); peca(g, G.disco, pintar('#fff7ec'), [0.95, 0.16, 0.95], [0, 0.06, 0]); peca(g, G.disco, pintar(CASA[c.t][0]), [0.8, 0.2, 0.8], [0, 0.065, 0]); const f = peca(g, G.placa, figuras[c.t], [1.2, 1.2, 1], [0, 0.172, 0], [-Q, 0, 0]); f.castShadow = false; casas.push(g) }
  const livre = (x, z, r) => (x / 15.6) ** 2 + ((z - 0.8) / 12.4) ** 2 < 1 && !(Math.abs(x) < 6.5 && z > 9) && CASAS.every(c => Math.hypot(c.x - x, c.z - z) > r + 1) && LAGOS.every(([a, c, l, p]) => ((x - a) / (l + r)) ** 2 + ((z - c) / (p + r)) ** 2 > 1)
  const troncos = [], copas = [], moitas = [], flores = []
  for (let i = 0; i < 900 && copas.length < 34; i++) { const x = acaso() * 32 - 16, z = acaso() * 26 - 12, h = 0.55 + acaso() * 0.35; if (livre(x, z, 0.55) && CASAS.every(c => Math.abs(c.x - x) > 1.5 || z < c.z || z - c.z > 2.6) && copas.every(c => Math.hypot(c[0] - x, c[2] - z) > 1.5)) { troncos.push([x, h / 2, z, 0.14, h, 0.14]); copas.push([x, h + 0.4, z, 0.7, 0.8, 0.7, i, acaso() * 6]) } }
  for (let i = 0; i < 90; i++) { const x = acaso() * 32 - 16, z = acaso() * 26 - 12; if (livre(x, z, 0.1)) (i % 3 ? flores : moitas).push([x, i % 3 ? 0.1 : 0.12, z, i % 3 ? 0.12 : 0.45, i % 3 ? 0.12 : 0.36, i % 3 ? 0.12 : 0.45, i]) }
  espalhar(ilha, G.tronco, troncos, ['#8a5a34']); espalhar(ilha, forma('copa'), copas, ['#3f9f45', '#57b84d', '#2f8a4d', '#f0709a']); espalhar(ilha, forma('moita'), moitas, ['#3f9f45', '#57b84d']); espalhar(ilha, G.bolinha, flores, ['#ff5fa8', '#ffd24a', '#ffffff', '#b98aff'], false)
  const nuvens = []; for (let i = 0; i < 26; i++) nuvens.push([(acaso() - 0.5) * 150, 4 + acaso() * 14, -55 - acaso() * 25, 4 + acaso() * 4, 1.8, 2]); espalhar(ilha, G.bola, nuvens, ['#ffffff'], false)
  const taca = trofeu(ilha), brilho = peca(ilha, G.argola, new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.8 }), [1.1, 1.1, 0.07], [0, 0.14, 0], [Q, 0, 0]); brilho.castShadow = false
  const dados = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), dadoTex); m.castShadow = true; m.visible = false; ilha.add(m); return m })
  const podio = grupo(ilha, [0, 0, 11.2]); [[0, 1.1, '#ffc21f'], [-1.9, 0.7, '#c3cad6'], [1.9, 0.4, '#d98a4a']].forEach(([x, h, c], i) => { caixa(podio, pintar(c), [1.8, h, 1.5], [x, h / 2, 0], 0.1); const s = new THREE.Sprite(nomeTex(i + 1 + 'º')); s.scale.set(2.2, 0.41, 1); s.position.set(x, h / 2, 0.9); podio.add(s) })

  // ---------- Minijogo ----------
  const arena = grupo(cena), MAX = 130, blocos = new THREE.InstancedMesh(G.cubo, new THREE.MeshLambertMaterial(), MAX), disco = peca(arena, G.prato, pintar('#fff3dc'), [6, 0.6, 6], [0, -0.3, 0]), borda = peca(arena, G.prato, pintar('#ff7a2b'), [6, 0.5, 6], [0, -0.42, 0]), molde = new THREE.Object3D(), coisas = new Map(), placas = []
  for (let i = 0; i < MAX; i++) blocos.setColorAt(i, TOM[0])
  blocos.frustumCulled = false; blocos.castShadow = blocos.receiveShadow = true; arena.add(blocos)
  const fundo = peca(arena, G.placa, new THREE.MeshLambertMaterial(), [400, 400, 1], [0, -7, 0], [-Q, 0, 0]); fundo.castShadow = false
  const bolhas = []; for (let i = 0; i < 40; i++) bolhas.push([(acaso() - 0.5) * 90, -7 + acaso() * 2, -16 - acaso() * 50, 1.5 + acaso() * 2.5, 1.5 + acaso() * 2.5, 1.5 + acaso() * 2.5, i]); espalhar(arena, G.bola, bolhas, ['#ff8a5a', '#fff7ec', '#7fd0ff', '#ffd24a', '#b98aff', '#7ed98a'], false)
  arena.visible = false
  function desenharMini(m, dt, t) {
    const d = m.def, l = m.blocos ?? (m.blocos = d.blocos?.(m) ?? []), r = d.disco?.(m)
    disco.visible = borda.visible = !!r; if (r) { disco.scale.set(r, 0.6, r); borda.scale.set(r + 0.16, 0.5, r + 0.16) }
    for (let i = 0; i < MAX; i++) {
      const q = l[i]
      if (q) { const a = q[6] && !calmo ? Math.sin(t * 55 + i) * 0.04 : 0; molde.position.set(q[0] + a, q[1] - 0.3, q[2]); molde.scale.set(q[3], 0.6, q[4]); blocos.setColorAt(i, TOM[q[5]]) } else molde.scale.setScalar(0)
      molde.updateMatrix(); blocos.setMatrixAt(i, molde.matrix)
    }
    blocos.instanceMatrix.needsUpdate = blocos.instanceColor.needsUpdate = true
    const vistos = new Set(), k = direto ? 1 : Math.min(1, dt * 20)
    for (const e of m.e) {
      let g = coisas.get(e.id)
      if (!g) { g = fazerCoisa(e); g.position.set(e.x, e.y, e.z); arena.add(g); coisas.set(e.id, g) }
      vistos.add(e.id); g.position.x += (e.x - g.position.x) * k; g.position.y += (e.y - g.position.y) * k; g.position.z += (e.z - g.position.z) * k
      const s = g.sai ??= { ...e }; s.a += Math.abs(e.a - s.a) > 3 ? e.a - s.a : (e.a - s.a) * k; s.r += (e.r - s.r) * k; s.y = g.position.y
      g.mexe?.(e.t === E.barra || e.t === E.corda || e.t === E.bola ? s : { ...e, y: s.y, r: s.r }, t)
    }
    for (const [id, g] of coisas) if (!vistos.has(id)) { g.removeFromParent(); coisas.delete(id) }
    const textos = d.placas?.(m) ?? []
    for (let i = 0; i < 4; i++) {
      const q = textos[i]; let s = placas[i]
      if (s && s.diz !== q?.[2]) { s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); s = placas[i] = null }
      if (q && !s) { s = placas[i] = new THREE.Sprite(nomeTex(q[2])); s.diz = q[2]; s.scale.set(9, 1.69, 1); arena.add(s) }
      if (q) s.position.set(q[0], 1.9, q[1])
    }
  }

  // ---------- Os bonecos ----------
  const gentes = new Map(), V = () => new THREE.Vector3(), v1 = V(), v2 = V(), v3 = V(), dd = V(), lado = V(), costas = V(), base = new THREE.Matrix4(), q1 = new THREE.Quaternion()
  function gente(lista) {
    const jeito = l => [l.nome, l.cor, l.boneco].join('|')
    for (const [id, p] of gentes) { const l = lista.find(q => q.id === id); if (!l || jeito(l) !== p.jeito) { p.raiz.removeFromParent(); p.placa.material.map.dispose(); p.placa.material.dispose(); for (const m of p.b.tintas) m.dispose(); gentes.delete(id) } }
    for (const l of lista) if (!gentes.has(l.id)) {
      const raiz = grupo(cena), c = CORES[l.cor % 8], placa = new THREE.Sprite(nomeTex(l.nome)), anel = peca(raiz, G.argola, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 }), [0.5, 0.5, 0.04], [0, 0, 0], [Q, 0, 0])
      placa.scale.set(1.9, 0.356, 1); placa.renderOrder = 5; anel.castShadow = false; raiz.add(placa)
      const bo = fazerBoneco(raiz, roupaDe(l), l.boneco); bo.membros[2].tubo.visible = bo.membros[2].pata.visible = false
      gentes.set(l.id, { id: l.id, raiz, b: bo, placa, anel, jeito: jeito(l), cor: c, x: V(), ant: V(), vel: V(), dir: 0, anda: 0, chapeu: l.boneco[0] ? 0.38 : 0, volume: 0, fala: 0, novo: true })
    }
  }
  // a = { x, y, z, dir, gesto, zonzo, chaoY, some }: onde e como o boneco tem que estar agora
  function mexer(p, a, dt, t, i, seco) {
    p.raiz.visible = !a.some
    if (a.some) { p.novo = true; return }
    const B = p.b, k = p.novo || seco ? 1 : Math.min(1, dt * 15)
    p.x.lerp(v1.set(a.x, a.y, a.z), k); p.dir += Math.atan2(Math.sin(a.dir - p.dir), Math.cos(a.dir - p.dir)) * (p.novo ? 1 : Math.min(1, dt * 14))
    if (p.novo) p.ant.copy(p.x)
    p.vel.lerp(v1.copy(p.x).sub(p.ant).divideScalar(Math.max(dt, 0.004)), Math.min(1, dt * 12)); p.ant.copy(p.x)
    const anda = Math.hypot(p.vel.x, p.vel.z), ar = a.y > a.chaoY + 0.15, tonto = a.zonzo > 0, festa = a.gesto === 'festa', tomba = tonto ? Math.sin(t * 9) * 0.3 : 0
    if (anda > 0.6 && !ar) p.anda += anda * dt * 3.1
    const pula = anda > 0.6 && !ar ? Math.abs(Math.sin(p.anda)) * 0.07 : festa && !calmo ? Math.abs(Math.sin(t * 7 + i)) * 0.3 : 0, vira = q1.setFromEuler(new THREE.Euler(Math.min(0.3, anda * 0.035) + (a.gesto === 'triste' ? 0.3 : 0), p.dir, tomba, 'YXZ')), respira = calmo ? 1 : 1 + Math.sin(t * 4 + i) * 0.012
    B.corpo.position.set(p.x.x, p.x.y + RH + pula, p.x.z); B.corpo.quaternion.copy(vira); B.corpo.scale.set(respira, 2 - respira, respira)
    B.cabeca.position.copy(v1.set(0, ALTO + 0.17, 0).applyQuaternion(vira)).add(B.corpo.position); B.cabeca.quaternion.slerp(vira, p.novo ? 1 : Math.min(1, dt * 13))
    B.abertos.visible = !tonto; B.fechados.visible = tonto
    p.fala += (Math.min(1, p.volume * 9) - p.fala) * Math.min(1, dt * 16); B.boca.scale.y = 0.004 + Math.max(p.fala, festa || a.gesto === 'assopra' ? 0.7 : 0) * 0.045
    for (const m of B.membros.slice(0, 2)) {
      const r = v1.set(m.s * 0.33, 0.34, 0).applyQuaternion(vira).add(B.corpo.position), balanco = Math.sin(p.anda + (m.s > 0 ? Math.PI : 0)) * 0.24 * Math.min(1, anda / 4)
      let comp = 0.48, mola = 150; v3.set(m.s * 0.56, -0.08, 0.1 - balanco)
      if (ar) v3.set(m.s * 0.62, 0.62, 0.05)
      if (festa) v3.set(m.s * 0.42, 0.95 + Math.sin(t * 14 + m.s) * 0.08, 0.1)
      if (a.gesto === 'triste') v3.set(m.s * 0.14, 0.5, 0.42)
      if (a.gesto === 'dado') v3.set(m.s * 0.34, 0.98, 0.25)
      if (a.gesto === 'assopra') { v3.set(m.s * 0.13, 0.62, 0.5); mola = 500 }
      if (a.gesto === 'para') { v3.set(m.s * 0.1, 0.1, 0.7); mola = 500 }
      if (a.gesto === 'empurra') { v3.set(m.s * 0.2, 0.34, 1.05); comp = 1; mola = 700 }
      if (a.gesto === 'bate') { v3.set(m.s * 0.14, a.forca > 0.2 ? 0.9 : -0.1, 0.8); comp = 1; mola = 700 }
      v3.applyQuaternion(vira).add(B.corpo.position)
      if (p.novo || m.p.distanceToSquared(r) > 9) { m.p.copy(v3); m.v.set(0, 0, 0) }
      for (let n = 0, h = Math.min(dt, 0.05) / 2; n < 2; n++) { m.v.addScaledVector(v2.copy(v3).sub(m.p), mola * h); m.v.multiplyScalar(Math.exp(-15 * h)); m.p.addScaledVector(m.v, h) }
      dd.copy(m.p).sub(r); let c = dd.length() || 0.01
      if (c > comp) { m.p.copy(r).addScaledVector(dd, comp / c); dd.copy(m.p).sub(r); c = comp }
      m.tubo.position.copy(r).addScaledVector(dd, 0.5); m.tubo.quaternion.setFromUnitVectors(Y, dd.divideScalar(c)); m.tubo.scale.set(0.115, c, 0.115); m.ombro.position.copy(r); m.pata.position.copy(m.p)
      const pose = a.gesto === 'bate' ? 1 : festa || a.gesto === 'empurra' || a.gesto === 'dado' ? 2 : 0
      m.poses.forEach((g, n) => { g.visible = n === pose }); m.pata.scale.setScalar(a.gesto === 'empurra' || a.gesto === 'bate' ? 1.3 : 1)
      costas.set(m.s, 0.4, 0).applyQuaternion(vira); lado.crossVectors(dd, costas).normalize(); costas.crossVectors(lado, dd); m.pata.quaternion.setFromRotationMatrix(base.makeBasis(lado, dd, costas))
    }
    p.anel.visible = a.chaoY > -5; p.anel.position.set(p.x.x, a.chaoY + 0.05, p.x.z); p.anel.scale.set(...(p.id === euId ? [0.66, 0.66, 0.07] : [0.5, 0.5, 0.035]))
    p.placa.position.set(p.x.x, p.x.y + RH + ALTO + 0.9 + p.chapeu + pula, p.x.z)
    p.novo = false
  }

  // ---------- Onde cada um está no tabuleiro ----------
  const CHAO = 0.17
  function lugar(i) {
    const p = b.p[i], c = CASAS[p.casa]
    if (i === b.vez && b.passo !== 'inicio' && b.passo !== 'mini' && b.passo !== 'premio') {
      if (b.passo === 'anda' && b.rota.length > 1) { const q = Math.min(b.rota.length - 1.001, Math.max(0, tempo - 0.15) / 0.36), n = Math.floor(q), f = q - n, de = CASAS[b.rota[n]], ate = CASAS[b.rota[n + 1]]; return { x: de.x + (ate.x - de.x) * f, z: de.z + (ate.z - de.z) * f, y: CHAO + Math.sin(f * Math.PI) * 0.75, dir: Math.atan2(ate.x - de.x, ate.z - de.z), anda: true } }
      return { x: c.x, z: c.z, y: CHAO, dir: 0 }
    }
    const juntos = b.p.map((_, k) => k).filter(k => b.p[k].casa === p.casa && (k !== b.vez || b.passo === 'inicio' || b.passo === 'mini' || b.passo === 'premio')), n = juntos.indexOf(i), cheio = b.p[b.vez]?.casa === p.casa && !juntos.includes(b.vez)
    if (juntos.length === 1 && !cheio) return { x: c.x, z: c.z, y: CHAO, dir: 0 }
    const a = n / juntos.length * 6.283 + 0.5, r = cheio ? 1.15 : 0.72
    return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r, y: r > 0.95 ? 0 : CHAO, dir: 0 }
  }

  function quadro(dt, t, l, h) {
    fora.quadro(dt, t)
    const emMini = modo === 'mini' && mini
    ilha.visible = !emMini; arena.visible = !!emMini
    const tinta = emMini ? CEUS[mini.k % CEUS.length] : '#8fd6ff'
    if (quadro.ceu !== tinta) { quadro.ceu = tinta; cena.background = new THREE.Color(tinta); cena.fog = new THREE.Fog(tinta, 50, 130); ceu.intensity = 2; sol.intensity = 2.4 }
    for (const p of gentes.values()) p.usado = false
    const poe = (id, a, i, seco) => { const p = gentes.get(id); if (p) { p.usado = true; mexer(p, { chaoY: a.y, zonzo: 0, ...a }, dt, t, i, seco) } }
    let foco = [0, 0.8, 11, 12, 0.42], solta = 3.5
    const largura = d => Math.max(d, d * 1.25 / (l / h)) // tela em pé precisa de mais distância
    dados.forEach(d => { d.visible = false }); podio.visible = modo === 'tab' && b?.passo === 'fim'
    if (emMini) {
      fundo.material.color.set(MARES[mini.k % MARES.length])
      desenharMini(mini, dt, t)
      const d = mini.def
      mini.p.forEach((p, i) => {
        let y = -99; if (d.disco) y = Math.hypot(p.x, p.z) < d.disco(mini) + 0.15 ? 0 : -99; else for (const q of mini.blocos ?? []) if (Math.abs(p.x - q[0]) < q[3] / 2 + 0.16 && Math.abs(p.z - q[2]) < q[4] / 2 + 0.16) y = Math.max(y, q[1])
        poe(p.id, { x: p.x, y: p.y, z: p.z, dir: d.parado ? 0 : p.dir, chaoY: p.cai || y > p.y + 0.5 ? -99 : y, some: p.fora, zonzo: p.zonzo, forca: p.acao, gesto: mini.fim ? mini.fim[i] === 0 ? 'festa' : 'triste' : p.acao > 0 ? d.acao : p.chegou ? 'festa' : null }, i, direto)
      })
      const vivos = mini.p.filter(p => !p.fora), eu = vivos.find(p => p.id === euId), z = d.pista ? (eu ?? vivos[0] ?? { z: 0 }).z - 2.5 : 0
      foco = [0, d.parado || d.placas ? 1.5 : d.pista ? 1 : 0.5, z, Math.min(38, largura(d.parado ? 13 : d.pista ? 18 : 16.5)), d.pista ? 0.85 : 0.72]; solta = d.pista ? 6 : 4
    } else if (modo === 'tab' && b) {
      const o = ordem(b), p = b.p[b.vez]
      b.p.forEach((q, i) => {
        if (b.passo === 'fim') { const n = o.indexOf(i), y = [1.1, 0.7, 0.4][n] ?? 0; return poe(q.id, { x: n < 3 ? [0, -1.9, 1.9][n] : [-3.6, 3.6, -5][n - 3], y, z: 11.2, dir: 0, gesto: n ? n < 3 ? null : 'triste' : 'festa' }, i) }
        const a = lugar(i), eDaVez = i === b.vez
        const gesto = !eDaVez ? b.passo === 'premio' && b.rank[i]?.[0] === 0 ? 'festa' : null : ['vez', 'dado'].includes(b.passo) ? 'dado' : b.passo === 'trofeu' ? 'festa' : b.passo === 'casa' ? b.bom ? tempo < 1.6 ? 'festa' : null : 'triste' : null
        poe(q.id, { ...a, chaoY: a.anda ? CHAO : a.y, gesto }, i, a.anda)
      })
      const c = CASAS[b.trofeu], pega = b.passo === 'trofeu' ? Math.min(1, tempo / 0.7) : 0, q = lugar(b.vez)
      taca.position.set(c.x + (q.x - c.x) * pega, 0.25 + Math.sin(t * 2.5) * 0.08 + pega * 2, c.z - 1.25 * (1 - pega)); taca.rotation.y = t * 1.6; taca.scale.setScalar(pega ? 1.1 : 0.95); taca.visible = b.passo !== 'fim'; brilho.position.set(c.x, 0.16, c.z); brilho.visible = b.passo !== 'fim'; brilho.scale.set(1.1 + Math.sin(t * 4) * 0.07, 1.1 + Math.sin(t * 4) * 0.07, 0.07)
      if (['vez', 'dado'].includes(b.passo)) {
        const n = b.passo === 'dado' ? b.dado.length : b.usou === 1 ? 2 : 1, parou = b.passo === 'dado' && tempo > 0.9
        for (let i = 0; i < n; i++) { const d = dados[i]; d.visible = true; d.position.set(q.x + (i - (n - 1) / 2) * 1.05, CHAO + 2.75 + (p && gentes.get(p.id)?.chapeu ? 0.35 : 0) + (b.passo === 'dado' ? Math.abs(Math.sin(Math.min(1, tempo / 0.9) * Math.PI * 2)) * 0.5 : Math.sin(t * 3) * 0.06), q.z); if (parou) d.rotation.set(...FACE[b.dado[i] - 1], 0); else d.rotation.set(t * 9 + i, t * 11, 0) }
      }
      const geral = ['inicio', 'mini', 'bonus', 'premio'].includes(b.passo)
      foco = b.passo === 'fim' ? [0, 1.1, 11.6, largura(9.5), 0.3] : geral ? [0, 0, 1, Math.min(44, largura(24)), 0.8] : [q.x * 0.92, 1.9, q.z, largura(b.passo === 'garfo' ? 14 : b.passo === 'trofeu' ? 8 : 11), 0.58]
      if (b.passo === 'inicio' && tempo > 2.2) foco = [c.x, 0.8, c.z, 9, 0.5]
      if (b.passo === 'fim' && !calmo && Math.random() < dt * 14) soltar(3, (Math.random() - 0.5) * 7, 4.5, 11.2, CORES, 1.5, 0.13, 1.8)
      solta = 2.6
    } else {
      taca.position.set(3.1, 0.1, 9.6); taca.rotation.y = t; taca.visible = true; brilho.visible = false
      fila.forEach((id, i) => poe(id, { x: (i - (fila.length - 1) / 2) * 1.6, y: 0, z: 11.5, dir: 0 }, i))
      foco = [0, 0.9, 11.5, (l > 900 ? 1 : 1.4) * Math.max(8.5, 4.5 + fila.length * 1.6 * (l > 900 ? 1.3 : 1.4)), 0.24]
    }
    for (const p of gentes.values()) if (!p.usado) { p.raiz.visible = false; p.novo = true }
    const k = pronto ? Math.min(1, dt * solta) : 1; ['x', 'y', 'z', 'd', 'a'].forEach((n, i) => { cam[n] += (foco[i] - cam[n]) * k })
    tremor = Math.max(0, tremor - dt); const tx = calmo ? 0 : (Math.random() - 0.5) * tremor * 0.9
    camera.aspect = l / h
    if (modo === 'sala') camera.setViewOffset(l, h, -painel[0] / 2, painel[1] / 2, l, h); else camera.clearViewOffset()
    camera.position.set(cam.x + tx, cam.y + Math.sin(cam.a) * cam.d, cam.z + Math.cos(cam.a) * cam.d); camera.lookAt(cam.x + tx, cam.y, cam.z); camera.updateProjectionMatrix()
    sol.target.position.set(cam.x, 0, cam.z); sol.position.set(cam.x + 7, 20, cam.z + 8)
    pronto = true
  }
  const ordem = q => q.p.map((_, i) => i).sort((x, y) => q.p[y].trof - q.p[x].trof || q.p[y].moedas - q.p[x].moedas || x - y)

  return {
    fora, gente, soltar, foto: palco.foto,
    sala(ids) { fila = ids; if (modo !== 'sala') { modo = 'sala'; pronto = false } },
    tabuleiro(q, quanto) { if (modo !== 'tab') { modo = 'tab'; pronto = false; for (const p of gentes.values()) p.novo = true } b = q; tempo = quanto },
    mini(m, sou) { if (modo !== 'mini' || mini?.chave !== m.chave) { modo = 'mini'; pronto = false; for (const g of coisas.values()) g.removeFromParent(); coisas.clear(); for (const p of gentes.values()) p.novo = true } mini = m; direto = sou },
    onde(i) { return b && lugar(i) },
    eu(id) { euId = id },
    volume(id, n) { const p = gentes.get(id); if (p) p.volume = n },
    painel: (l, h) => { painel = [l, h] },
    tremer: n => { tremor = Math.max(tremor, n) }
  }
}
