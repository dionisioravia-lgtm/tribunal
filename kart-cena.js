// Mundo 3D da Corrida Caótica e do Carro Caótico. Os bonecos são os mesmos dos outros jogos (bonecos.bin).
import { THREE, cor, modelo, textura, FONTE, CABELOS } from './cena.js?v=10'
import { obstaculoEm, ponto, KART } from './kart-fisica.js?v=1'

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, Q = Math.PI / 2
const materiais = new Map()
const pintar = c => materiais.get(c) ?? materiais.set(c, new THREE.MeshLambertMaterial({ color: c })).get(c)
const aceso = c => materiais.get('luz' + c) ?? materiais.set('luz' + c, new THREE.MeshBasicMaterial({ color: c })).get('luz' + c)

// O que dá para trocar no carrinho. Só muda a cara: todos correm igual.
export const CORES = ['#e23b30', '#2f6fe0', '#38a84f', '#ffc21f', '#8b4fd0', '#ff7a2b', '#f06aa8', '#22b3b3', '#f4efe2', '#33333d']
export const PECAS = [
  ['Carroceria', ['🏎️ Clássico', '🚀 Foguete', '🛁 Banheira', '🌭 Cachorro-quente']],
  ['Cor do carrinho', CORES],
  ['Rodas', ['⚫ Normais', '🚜 Gigantes', '🍩 Rosquinhas']],
  ['Enfeite', ['🚫 Nenhum', '✈️ Aerofólio', '🚩 Bandeira', '💨 Escapamentos', '🍌 Banana']],
  ['Roupa do piloto', CORES]
]
export const visualOk = v => Array.isArray(v) && v.length === PECAS.length && v.every((n, i) => Number.isInteger(n) && n >= 0 && n < PECAS[i][1].length)
export const sortearVisual = () => PECAS.map(([, l]) => Math.floor(Math.random() * l.length))

const TEMAS = {
  parque: { ceu: '#8fd6ff', chao: '#78c850', rua: '#5b5b6b', guia: ['#e23b30', '#fff7ec'], muro: ['#e23b30', '#fff7ec'], tronco: '#8a5a34', copa: ['#3f9f45', '#57b84d', '#2f8a4d'], sol: 2.4 },
  praia: { ceu: '#7fd4f2', chao: '#f1d595', rua: '#6a5f63', guia: ['#22a7b8', '#fff7ec'], muro: ['#22a7b8', '#ffd24a'], tronco: '#a5753f', copa: ['#3fae5a', '#5cc06a', '#f0709a'], sol: 2.6 },
  noite: { ceu: '#2a2258', chao: '#4a3a7c', rua: '#3a3752', guia: ['#ff5fa8', '#55e0ff'], muro: ['#ff5fa8', '#55e0ff'], tronco: '#e8dcff', copa: ['#ff7ab8', '#7be0ff', '#ffd45a'], sol: 1.3 },
  mar: { ceu: '#9adcff', chao: '#2f9fd0', rua: '#7a6a72', guia: ['#ff8a2b', '#fff7ec'], muro: ['#ff8a2b', '#fff7ec'], tronco: '#8a5a34', copa: ['#3f9f45', '#57b84d'], sol: 2.4 }
}

const G = { cubo: new THREE.BoxGeometry(1, 1, 1), bola: new THREE.SphereGeometry(1, 20, 14), bolinha: new THREE.SphereGeometry(1, 11, 7), tronco: new THREE.CylinderGeometry(1, 1, 1, 9), disco: new THREE.CylinderGeometry(1, 1, 1, 20), prato: new THREE.CylinderGeometry(1, 1, 1, 64), cone: new THREE.ConeGeometry(1, 1, 20), placa: new THREE.PlaneGeometry(1, 1), argola: new THREE.TorusGeometry(1, 0.42, 12, 24), volante: new THREE.TorusGeometry(1, 0.16, 8, 20), capsula: new THREE.CapsuleGeometry(1, 2.4, 8, 18) }
function peca(pai, geo, material, [l, a, p], [x, y, z], giro) {
  const m = new THREE.Mesh(geo, material)
  m.scale.set(l, a, p)
  m.position.set(x, y, z)
  if (giro) m.rotation.set(...giro)
  m.castShadow = m.receiveShadow = true
  pai.add(m)
  return m
}
// Caixa de cantos redondos: os pontos da beirada são empurrados para uma bolinha de raio r.
const caixas = new Map()
function caixa(pai, material, [l, a, p], onde, raio = 0.08, giro) {
  const chave = [l, a, p, raio].join()
  if (!caixas.has(chave)) {
    const g = new THREE.BoxGeometry(1, 1, 1, 6, 6, 6), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3()
    const meio = [l / 2, a / 2, p / 2], r = Math.min(raio, ...meio)
    const lugar = (u, h) => { const k = Math.round((u + 0.5) * 6), s = k < 3 ? -1 : 1, n = Math.min(k, 6 - k); return n === 3 ? 0 : s * (h - r * [0, 0.42, 1][n]) }
    for (let i = 0; i < P.count; i++) {
      v.set(lugar(P.getX(i), meio[0]), lugar(P.getY(i), meio[1]), lugar(P.getZ(i), meio[2]))
      c.set(...['x', 'y', 'z'].map((e, k) => THREE.MathUtils.clamp(v[e], -(meio[k] - r), meio[k] - r)))
      v.sub(c).normalize()
      N.setXYZ(i, v.x, v.y, v.z)
      P.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r)
    }
    caixas.set(chave, g)
  }
  return peca(pai, caixas.get(chave), material, [1, 1, 1], onde, giro)
}
const grupo = (pai, onde = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...onde); pai?.add(g); return g }
function banana(pai, tamanho, onde, giro = [0, 0, 0]) {
  const g = grupo(pai, onde)
  g.rotation.set(...giro)
  g.scale.setScalar(tamanho)
  peca(g, bananaGeo, pintar('#ffd02e'), [1, 1, 1], [0, 0.5, 0], [0, 0, Math.PI + 0.35])
  for (const s of [-1, 1]) peca(g, G.bola, pintar('#5d4a24'), [0.1, 0.1, 0.1], [s * 0.47, 0.33, 0])
  return g
}
const bananaGeo = new THREE.TorusGeometry(0.5, 0.15, 10, 18, Math.PI - 0.7)

const nomeTex = nome => new THREE.SpriteMaterial({ toneMapped: false, map: textura(512, 96, g => {
  g.font = `800 54px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 13
  g.strokeStyle = 'rgba(58,23,18,.9)'; g.strokeText(nome, 256, 50, 490)
  g.fillStyle = '#fff6ec'; g.fillText(nome, 256, 50, 490)
}) })

// Boneco sem pernas, com as luvas para a frente (o Ninho Caótico faz os próprios braços).
let pisoTerno
function piloto(pai, id, corRoupa, escala, [x, y, z], luvas = true) {
  const n = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7), tinta = () => new THREE.MeshLambertMaterial({ vertexColors: true })
  const tintas = { avental: tinta(), gravata: tinta(), cabelo: tinta() }, b = grupo(pai)
  tintas.avental.color.set(corRoupa)
  tintas.gravata.color.set('#ffcb2e')
  tintas.cabelo.color.copy(cor(CABELOS[(n >>> 7) % 5]))
  pisoTerno ??= new THREE.Box3().setFromObject(modelo('terno')).min.y
  b.scale.setScalar(escala)
  b.position.set(x, y - pisoTerno * escala, z)
  const cabeca = grupo(b, [0, 1.58, 0])
  cabeca.add(modelo('cabeca'), modelo('cabelo_' + (n >>> 4) % 3, tintas))
  for (const s of [-1, 1]) peca(cabeca, G.bola, pintar('#151517'), [0.032, 0.032, 0.032], [s * 0.075, 0.04, -0.18])
  const boca = peca(cabeca, G.bola, pintar('#6b2620'), [0.036, 0.004, 0.014], [0, -0.074, -0.186])
  b.add(modelo('terno', tintas))
  if (luvas) for (const s of [-1, 1]) { peca(b, G.bola, pintar('#fbf6ec'), [0.085, 0.08, 0.085], [s * 0.2, 0.93, -0.5]); peca(b, G.disco, tintas.avental, [0.07, 0.12, 0.07], [s * 0.23, 0.92, -0.39], [Q, 0, 0]).material = pintar(corRoupa) }
  return { id, b, cabeca, boca, volume: 0, tintas }
}

export { peca, caixa, grupo, pintar, aceso, G, nomeTex, piloto }

function rodas(pai, tipo, corAro, [bitola, frente, tras], base = 1) {
  const [r, l] = [[0.3, 0.26], [0.43, 0.32], [0.32, 0.2]][tipo]
  return [[-1, frente], [1, frente], [-1, tras], [1, tras]].map(([s, z], i) => {
    const eixo = grupo(pai, [s * bitola, r * base, z]), roda = grupo(eixo)
    if (tipo === 2) {
      peca(roda, G.argola, pintar('#d99a56'), [r * 0.7 * base, r * 0.7 * base, 0.3 * base], [0, 0, 0], [0, Q, 0])
      peca(roda, G.argola, pintar(corAro), [r * 0.7 * base, r * 0.7 * base, 0.24 * base], [s * 0.05 * base, 0, 0], [0, Q, 0])
    } else {
      peca(roda, G.disco, pintar('#26242c'), [r * base, l * base, r * base], [0, 0, 0], [0, 0, Q])
      peca(roda, G.disco, pintar(corAro), [r * 0.58 * base, l * base + 0.03, r * 0.58 * base], [0, 0, 0], [0, 0, Q])
      for (let k = 0; k < 3; k++) peca(roda, G.cubo, pintar('#fff7ec'), [l * base + 0.05, r * 0.95 * base, 0.07 * base], [0, 0, 0], [k * Math.PI / 3, 0, 0])
    }
    return { eixo, roda, r: r * base, frente: i < 2 }
  })
}
function fogo(pai, lugares, tamanho = 1) {
  const g = grupo(pai)
  for (const [x, y, z] of lugares) { peca(g, G.cone, aceso('#ff8a1f'), [0.15 * tamanho, 0.75 * tamanho, 0.15 * tamanho], [x, y, z + 0.36 * tamanho], [Q, 0, 0]); peca(g, G.cone, aceso('#fff2a0'), [0.08 * tamanho, 0.45 * tamanho, 0.08 * tamanho], [x, y, z + 0.24 * tamanho], [Q, 0, 0]) }
  g.traverse(o => { o.castShadow = false })
  g.visible = false
  return g
}

function montarKart(id, [corpo, c, tipoRoda, enfeite, roupa]) {
  const raiz = grupo(), casco = grupo(raiz), tinta = pintar(CORES[c]), escuro = pintar('#33313b'), creme = pintar('#fff7ec'), lata = pintar('#b9c0cc')
  const alto = [0, 0.13, 0.02][tipoRoda], k = grupo(casco, [0, alto, 0])
  caixa(k, escuro, [1, 0.14, 1.95], [0, 0.27, 0], 0.06)
  if (corpo === 0) {
    caixa(k, tinta, [0.72, 0.34, 0.95], [0, 0.46, -0.68], 0.16)
    caixa(k, creme, [0.24, 0.05, 0.9], [0, 0.63, -0.68], 0.02)
    for (const s of [-1, 1]) { caixa(k, tinta, [0.24, 0.32, 0.95], [s * 0.52, 0.44, 0.1], 0.1); peca(k, G.bola, aceso('#fff3b0'), [0.08, 0.08, 0.05], [s * 0.22, 0.48, -1.14]) }
    caixa(k, tinta, [0.95, 0.46, 0.42], [0, 0.5, 0.78], 0.14)
    caixa(k, escuro, [1.25, 0.12, 0.16], [0, 0.32, -1.12], 0.06)
  } else if (corpo === 1) {
    peca(k, G.disco, tinta, [0.4, 0.95, 0.4], [0, 0.52, -0.55], [Q, 0, 0])
    peca(k, G.cone, creme, [0.4, 0.6, 0.4], [0, 0.52, -1.32], [-Q, 0, 0])
    caixa(k, tinta, [0.86, 0.42, 0.75], [0, 0.48, 0.68], 0.18)
    for (const s of [-1, 1]) { caixa(k, creme, [0.07, 0.5, 0.5], [s * 0.5, 0.72, 0.78], 0.03, [-0.4, 0, -s * 0.35]); caixa(k, tinta, [0.18, 0.26, 0.9], [s * 0.45, 0.42, 0.05], 0.08) }
    peca(k, G.disco, lata, [0.24, 0.2, 0.24], [0, 0.5, 1.12], [Q, 0, 0])
  } else if (corpo === 2) {
    for (const s of [-1, 1]) { caixa(k, tinta, [0.14, 0.5, 1.95], [s * 0.53, 0.55, 0], 0.07); caixa(k, creme, [0.2, 0.09, 2.08], [s * 0.54, 0.82, 0], 0.045) }
    for (const z of [-0.97, 0.97]) { caixa(k, tinta, [1.1, 0.5, 0.14], [0, 0.55, z], 0.07); caixa(k, creme, [1.24, 0.09, 0.2], [0, 0.82, z], 0.045) }
    peca(k, G.disco, lata, [0.045, 0.34, 0.045], [0, 0.98, -0.95]); peca(k, G.disco, lata, [0.045, 0.24, 0.045], [0, 1.13, -0.85], [Q, 0, 0])
    for (const s of [-1, 1]) peca(k, G.bola, pintar(s < 0 ? '#3b7be0' : '#e23b30'), [0.075, 0.05, 0.075], [s * 0.2, 0.9, -0.97])
    for (const [x, z, r] of [[-0.3, -0.62, 0.17], [0.05, -0.7, 0.2], [0.32, -0.58, 0.16], [-0.36, 0.7, 0.17], [0.34, 0.72, 0.19], [0, 0.78, 0.2]]) peca(k, G.bola, pintar('#ffffff'), [r, r, r], [x, 0.8, z])
  } else {
    for (const s of [-1, 1]) peca(k, G.capsula, pintar('#e0a45a'), [0.27, 0.42, 0.3], [s * 0.42, 0.5, 0], [Q, 0, 0])
    peca(k, G.capsula, pintar('#c9472f'), [0.24, 0.55, 0.24], [0, 0.5, 0], [Q, 0, 0])
    for (let i = 0; i < 5; i++) caixa(k, tinta, [0.34, 0.07, 0.09], [0, 0.74, -1.12 + i * 0.16], 0.03, [0, i % 2 ? 0.6 : -0.6, 0])
    for (const s of [-1, 1]) peca(k, G.bola, pintar('#5fbf4a'), [0.1, 0.06, 0.85], [s * 0.22, 0.7, 0])
  }
  caixa(k, escuro, [0.62, 0.5, 0.14], [0, 0.72, 0.5], 0.07, [0.12, 0, 0])
  const volante = grupo(k, [0, 0.82, -0.3])
  volante.rotation.x = -0.5
  peca(volante, G.volante, escuro, [0.17, 0.17, 0.17], [0, 0, 0])
  if (enfeite === 1) { caixa(k, tinta, [1.3, 0.07, 0.34], [0, 1.18, 1], 0.03); for (const s of [-1, 1]) caixa(k, escuro, [0.07, 0.5, 0.2], [s * 0.42, 0.93, 0.98], 0.03) }
  if (enfeite === 2) { peca(k, G.disco, lata, [0.022, 1.5, 0.022], [0.42, 1.35, 0.92]); caixa(k, pintar('#ffc21f'), [0.03, 0.34, 0.6], [0.42, 1.9, 1.22], 0.01); caixa(k, tinta, [0.04, 0.12, 0.6], [0.42, 1.9, 1.22], 0.01) }
  if (enfeite === 3) for (const s of [-1, 1]) { peca(k, G.disco, lata, [0.09, 0.75, 0.09], [s * 0.36, 0.85, 1.02], [0.45, 0, 0]); peca(k, G.disco, escuro, [0.07, 0.02, 0.07], [s * 0.36, 1.19, 1.19], [0.45, 0, 0]) }
  if (enfeite === 4) banana(k, 0.75, [0, 0.78, 0.98], [0, 0, 0])
  const p = piloto(k, id, CORES[roupa], 0.66, [0, 0.36, 0.16])
  return { raiz, casco, rodas: rodas(raiz, tipoRoda, CORES[c], [0.62, -0.72, 0.68]), volante, gente: [p], fogo: fogo(k, [[-0.28, 0.42, 1], [0.28, 0.42, 1]]), alto: 1.75 }
}

// O carrão da equipe: até 4 bonecos dentro.
function montarCarro(gente) {
  const raiz = grupo(), k = grupo(raiz), tinta = pintar('#ff7a2b'), creme = pintar('#fff7ec'), escuro = pintar('#33313b'), lata = pintar('#b9c0cc')
  caixa(k, escuro, [1.9, 0.2, 3.7], [0, 0.4, 0], 0.08)
  caixa(k, tinta, [1.85, 0.46, 1.2], [0, 0.72, -1.3], 0.2)
  caixa(k, creme, [0.5, 0.05, 1.1], [0, 0.95, -1.3], 0.02)
  caixa(k, tinta, [1.85, 0.46, 0.55], [0, 0.72, 1.62], 0.18)
  for (const s of [-1, 1]) {
    caixa(k, tinta, [0.18, 0.46, 2.4], [s * 0.88, 0.7, 0.3], 0.08)
    caixa(k, creme, [0.05, 0.12, 2.2], [s * 0.97, 0.7, 0.3], 0.02)
    peca(k, G.bola, aceso('#fff3b0'), [0.17, 0.17, 0.09], [s * 0.6, 0.76, -1.9])
    peca(k, G.bola, aceso('#ff4b38'), [0.12, 0.1, 0.06], [s * 0.65, 0.78, 1.9])
    peca(k, G.disco, lata, [0.04, 0.75, 0.04], [s * 0.82, 1.2, -0.72], [0.25, 0, 0])
  }
  peca(k, G.placa, new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.25, side: THREE.DoubleSide }), [1.6, 0.6, 1], [0, 1.26, -0.7], [0.25, 0, 0]).castShadow = false
  caixa(k, lata, [1.7, 0.08, 0.08], [0, 1.56, -0.62], 0.03)
  caixa(k, escuro, [2, 0.2, 0.2], [0, 0.45, -1.92], 0.09)
  caixa(k, escuro, [2, 0.2, 0.2], [0, 0.45, 1.92], 0.09)
  for (const z of [0.42, 1.3]) for (const s of [-1, 1]) caixa(k, pintar('#7a4b2c'), [0.7, 0.62, 0.16], [s * 0.43, 0.95, z], 0.08)
  const volante = grupo(k, [-0.43, 1.12, -0.42])
  volante.rotation.x = -0.5
  peca(volante, G.volante, escuro, [0.2, 0.2, 0.2], [0, 0, 0])
  banana(k, 0.8, [0, 0.95, 1.72], [0, 0, 0])
  const dentro = gente.map(({ id }, i) => piloto(k, id, CORES[[1, 2, 4, 6][i]], 0.78, [i % 2 ? 0.43 : -0.43, 0.55, i < 2 ? 0.08 : 0.95]))
  return { raiz, casco: k, rodas: rodas(raiz, 0, '#ffc21f', [0.95, -1.2, 1.15], 1.45), volante, gente: dentro, fogo: fogo(k, [[-0.5, 0.45, 1.95], [0.5, 0.45, 1.95]], 1.4), alto: 2.5 }
}

export function criarPalco(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.15
  const cena = new THREE.Scene(), garagem = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, 0.1, 700)
  const iluminar = (onde, forca, meia) => {
    const ceu = new THREE.HemisphereLight('#fff8ec', '#b9a9b0', 2.1), sol = new THREE.DirectionalLight('#fff0d0', forca)
    sol.castShadow = true
    sol.shadow.mapSize.set(1536, 1536)
    sol.shadow.normalBias = 0.05
    sol.shadow.bias = -0.0005
    Object.assign(sol.shadow.camera, { left: -meia, right: meia, top: meia, bottom: -meia, near: 1, far: 120 })
    onde.add(ceu, sol, sol.target)
    return { ceu, sol }
  }
  const luz = iluminar(cena, 2.4, 42), luzG = iluminar(garagem, 2.4, 9)
  luzG.sol.position.set(4, 9, -7)

  // Garagem da sala: piso xadrez, parede com pneus e o seu carrinho no prato que gira
  garagem.background = new THREE.Color('#f58040')
  {
    const piso = textura(256, 256, g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 3 ? '#f3e3c3' : '#e6cfa2'; g.fillRect(i % 2 * 128, (i >> 1) * 128, 128, 128) } })
    piso.wrapS = piso.wrapT = THREE.RepeatWrapping
    piso.repeat.set(20, 20)
    peca(garagem, G.placa, new THREE.MeshLambertMaterial({ map: piso }), [60, 60, 1], [0, 0, 0], [-Q, 0, 0]).castShadow = false
    peca(garagem, G.cubo, pintar('#2c67b3'), [60, 9, 0.4], [0, 4.5, 11])
    for (let i = 0; i < 9; i++) peca(garagem, G.cubo, pintar('#3f7ecb'), [60, 0.12, 0.1], [0, 0.4 + i * 0.4, 10.75])
    for (const x of [-9, -4.6, 4.6, 9]) for (let i = 0; i < 4; i++) peca(garagem, G.argola, pintar(i % 2 ? '#fff7ec' : '#e23b30'), [0.5, 0.5, 0.5], [x, 0.22 + i * 0.42, 9.6], [Q, 0, 0])
    peca(garagem, G.placa, new THREE.MeshBasicMaterial({ map: textura(1024, 200, g => { g.fillStyle = '#ffc21f'; g.fillRect(0, 0, 1024, 200); for (let i = 0; i < 32; i++) for (const y of [0, 168]) { g.fillStyle = (i + (y ? 1 : 0)) % 2 ? '#fff' : '#33313b'; g.fillRect(i * 32, y, 32, 32) } g.fillStyle = '#542b1a'; g.font = `900 104px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OFICINA CAÓTICA', 512, 106) }) }), [10, 1.95, 1], [0, 4.3, 10.7], [0, Math.PI, 0]).castShadow = false
  }
  const prato = peca(garagem, G.prato, pintar('#33313b'), [1.9, 0.12, 1.9], [0, 0.06, 0])
  peca(garagem, G.prato, pintar('#ffc21f'), [1.75, 0.14, 1.75], [0, 0.06, 0])

  // ---------- Pista ----------
  let mundo = null, pista = null, moveis = [], caixinhas = [], tempoPista = 0
  function largarMundo() {
    mundo?.traverse(o => { if (o.userData.minha) { o.geometry.dispose(); [o.material].flat().forEach(m => { m.map?.dispose(); m.dispose() }) } o.isInstancedMesh && o.dispose() })
    mundo?.removeFromParent()
    for (const c of coisas.values()) c.removeFromParent()
    coisas.clear()
  }
  const minha = o => { o.userData.minha = true; return o }
  function montarPista(p) {
    largarMundo()
    pista = p
    mundo = grupo(cena)
    moveis = []
    const T = TEMAS[p.def.tema ?? 'mar'], abismo = !p.fechada, n = p.x.length
    cena.background = new THREE.Color(T.ceu)
    cena.fog = new THREE.Fog(T.ceu, 110, 420)
    luz.sol.intensity = T.sol
    luz.ceu.intensity = T.sol > 2 ? 2.1 : 1.7
    const solo = minha(peca(mundo, new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ color: T.chao }), [1, 1, 1], [0, abismo ? -9 : -0.06, 0], [-Q, 0, 0]))
    solo.castShadow = false

    // Asfalto: três faixas por metro (guia, rua, guia) e uma risca no meio; no percurso, também a lateral grossa
    const pos = [], cores = [], C = c => new THREE.Color(c).toArray(), rua = C(T.rua), ruaClara = C(T.rua).map(v => v * 1.12), guia = T.guia.map(C), risca = C('#fff3cf'), lado = C('#9a6a48')
    const quina = (i, lat, y) => [p.x[i] - p.tz[i] * lat, y, p.z[i] + p.tx[i] * lat]
    const quadra = (a, b, c, d, k) => { for (const q of [a, b, c, a, c, d]) { pos.push(...q); cores.push(...k) } }
    for (let i = 0; i < (p.fechada ? n : n - 1); i++) {
      const j = (i + 1) % n, s = i * p.L / p.n, a = p.larg[i] / 2, b = p.larg[j] / 2, g = guia[(i >> 1) % 2]
      if (abismo && p.def.buracos.some(([h, tam]) => s >= h && s < h + tam)) continue
      const faixa = (de, ate, y, k) => quadra(quina(i, de(a), y), quina(j, de(b), y), quina(j, ate(b), y), quina(i, ate(a), y), k)
      const xadrez = i < 3 || (abismo && i > n - 9 && i < n - 5)
      if (xadrez) for (let q = 0; q < 10; q++) faixa(w => -w + w * q / 5, w => -w + w * (q + 1) / 5, 0, (q + i) % 2 ? C('#ffffff') : C('#2a2830'))
      else {
        faixa(w => -w, w => -w + 0.7, 0.02, g)
        faixa(w => -w + 0.7, w => w - 0.7, 0, (i >> 3) % 2 ? rua : ruaClara)
        faixa(w => w - 0.7, w => w, 0.02, g)
        if (i % 6 < 3) faixa(() => -0.12, () => 0.12, 0.015, risca)
      }
      if (abismo) for (const l of [-1, 1]) {
        const q = [quina(i, l * a, 0.02), quina(j, l * b, 0.02), quina(j, l * b, -1), quina(i, l * a, -1)]
        quadra(...(l > 0 ? q : q.reverse()), lado)
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3))
    geo.computeVertexNormals()
    minha(peca(mundo, geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), [1, 1, 1], [0, 0, 0])).castShadow = false

    // Portal da largada (e o da chegada, no percurso)
    const portal = (s, texto, corFaixa) => {
      const q = ponto(p, s), g = grupo(mundo, [q.x, 0, q.z]), meia = p.larg[q.i] / 2 + 0.9
      g.rotation.y = q.dir
      for (const l of [-1, 1]) for (let i = 0; i < 6; i++) peca(g, G.disco, pintar(i % 2 ? '#fff7ec' : corFaixa), [0.3, 0.95, 0.3], [l * meia, 0.47 + i * 0.95 - (abismo ? 1 : 0), 0])
      const pano = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide, map: textura(1024, 160, c => { c.fillStyle = corFaixa; c.fillRect(0, 0, 1024, 160); for (let i = 0; i < 40; i++) for (const y of [0, 135]) { c.fillStyle = (i + (y ? 1 : 0)) % 2 ? '#fff' : '#2a2830'; c.fillRect(i * 26, y, 26, 26) } c.fillStyle = '#fff'; c.font = `900 92px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texto, 512, 86) }) })
      const m = minha(peca(g, new THREE.PlaneGeometry(1, 1), pano, [meia * 2 + 0.6, 1.5, 1], [0, 5.1 - (abismo ? 0.6 : 0), 0]))
      m.castShadow = false
    }
    portal(abismo ? 6 : 1, abismo ? 'BORA!' : 'LARGADA', '#d9402f')
    if (abismo) { portal(p.L - 6, 'CHEGADA', '#2e9a48'); for (const s of p.volta.slice(1)) for (const l of [-1, 1]) { const q = ponto(p, s, l * (p.larg[ponto(p, s).i] / 2 - 0.25)); peca(mundo, G.disco, pintar('#fff7ec'), [0.05, 1.5, 0.05], [q.x, 0.75, q.z]); peca(mundo, G.cone, pintar('#2e9a48'), [0.22, 0.5, 0.22], [q.x, 1.4, q.z]) } }

    // Muitas cópias da mesma peça de uma vez só
    const espalhar = (g, lista, tons, sombra = true) => {
      if (!lista.length) return
      const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), lista.length), o = new THREE.Object3D()
      lista.forEach(([x, y, z, l, a, prof, giro = 0, tom = 0], i) => { o.position.set(x, y, z); o.scale.set(l, a, prof); o.rotation.y = giro; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(tons[tom % tons.length])) })
      m.castShadow = sombra
      m.receiveShadow = true
      m.frustumCulled = false
      mundo.add(m)
    }
    let semente = 9
    const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647 }
    const livre = (x, z, folga) => p.x.every((q, i) => i % 3 || Math.hypot(q - x, p.z[i] - z) > p.larg[i] / 2 + folga)
    const minX = Math.min(...p.x) - 70, maxX = Math.max(...p.x) + 70, minZ = Math.min(...p.z) - 70, maxZ = Math.max(...p.z) + 70
    if (!abismo) {
      const pneus = []
      for (let i = 0; i < n; i += 2) for (const l of [-1, 1]) { const q = quina(i, l * (p.larg[i] / 2 + KART.muro + 0.9), 0); pneus.push([q[0], 0.45, q[2], 0.8, 0.9, 0.8, 0, i / 2 | 0]) }
      espalhar(G.disco, pneus, T.muro)
      const troncos = [], copas = [], pedras = []
      for (let t = 0; t < 900 && troncos.length < 170; t++) {
        const x = minX + acaso() * (maxX - minX), z = minZ + acaso() * (maxZ - minZ), h = 2.6 + acaso() * 2.4, tom = acaso() * 3 | 0
        if (!livre(x, z, KART.muro + 4.5)) continue
        troncos.push([x, h / 2, z, 0.3, h, 0.3])
        if (p.def.tema === 'praia') for (let i = 0; i < 5; i++) copas.push([x + Math.cos(i * 1.257) * 1.05, h + 0.05, z + Math.sin(i * 1.257) * 1.05, 1.35, 0.16, 0.42, -i * 1.257, tom % 2])
        else if (p.def.tema === 'noite') copas.push([x, h, z, 1.7, 0.95, 1.7, 0, tom])
        else copas.push([x, h + 0.7, z, 1.6, 1.7, 1.6, 0, tom], [x + 0.5, h + 1.9, z, 1.05, 1.1, 1.05, 0, tom + 1])
        if (t % 4 === 0) pedras.push([x + 3, 0.2, z + 2, 0.9, 0.6, 0.8])
      }
      espalhar(G.tronco, troncos, [T.tronco])
      espalhar(G.bolinha, copas, T.copa)
      espalhar(G.bolinha, pedras, [p.def.tema === 'praia' ? '#ffb3a0' : '#c9c4d4'])
    } else {
      const pilares = [], ilhas = [], troncos = [], copas = []
      for (let i = 6; i < n; i += 22) pilares.push([p.x[i], -5, p.z[i], 0.9, 8, 0.9])
      for (let t = 0; t < 500 && ilhas.length < 40; t++) {
        const x = minX + acaso() * (maxX - minX), z = minZ + acaso() * (maxZ - minZ), r = 4 + acaso() * 6
        if (!livre(x, z, r + 5)) continue
        ilhas.push([x, -9, z, r, 2.2, r])
        for (let i = 0; i < 3; i++) { const a = acaso() * 7, d = r * 0.5; troncos.push([x + Math.cos(a) * d, -5.8, z + Math.sin(a) * d, 0.28, 3.2, 0.28]); copas.push([x + Math.cos(a) * d, -3.6, z + Math.sin(a) * d, 1.6, 1.5, 1.6, 0, i]) }
      }
      espalhar(G.disco, pilares, ['#b98a5e'], false)
      espalhar(G.bolinha, ilhas, ['#f1d595', '#78c850'], false)
      espalhar(G.tronco, troncos, [T.tronco], false)
      espalhar(G.bolinha, copas, T.copa, false)
    }
    const nuvens = []
    for (let i = 0; i < 22; i++) { const x = minX - 80 + acaso() * (maxX - minX + 160), z = minZ - 80 + acaso() * (maxZ - minZ + 160), y = 42 + acaso() * 22; for (const [dx, r] of [[-5, 4], [0, 6], [6, 4.4]]) nuvens.push([x + dx, y, z, r, r * 0.55, r * 0.8]) }
    espalhar(G.bolinha, nuvens, [p.def.tema === 'noite' ? '#5a4c96' : '#ffffff'], false)

    // Setas de turbo, rampas e obstáculos
    const setas = new THREE.MeshBasicMaterial({ toneMapped: false, map: textura(128, 128, g => { g.fillStyle = '#ff7a1f'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fff3a0'; g.lineWidth = 17; g.lineJoin = 'round'; for (const y of [18, 54, 90]) { g.beginPath(); g.moveTo(22, y + 32); g.lineTo(64, y); g.lineTo(106, y + 32); g.stroke() } }) })
    for (const a of p.pads) {
      const q = ponto(p, a.s, a.lat), g = grupo(mundo, [q.x, 0, q.z]), largo = Math.min(a.meia, p.larg[q.i] / 2) * 2
      g.rotation.y = q.dir
      if (a.t === 'turbo') minha(peca(g, new THREE.PlaneGeometry(1, 1), setas, [largo, 2.8, 1], [0, 0.04, 0], [-Q, 0, 0])).castShadow = false
      else { peca(g, G.cubo, pintar('#ffc21f'), [largo, 0.16, 2.4], [0, 0.22, 0], [0.24, 0, 0]); for (let i = -1; i < 2; i++) peca(g, G.cubo, pintar('#d9402f'), [largo * 0.12, 0.03, 2.2], [i * largo * 0.3, 0.32, 0], [0.24, 0, 0]) }
    }
    for (const o of p.obst) {
      const g = grupo(mundo)
      if (o.vai) { peca(g, G.bola, pintar('#e23b30'), [o.r, o.r, o.r], [0, o.r, 0]); for (let i = 0; i < 5; i++) peca(g, G.cone, pintar('#3f9f45'), [0.16, 0.7, 0.16], [Math.cos(i * 1.257) * 0.35, o.r * 2, Math.sin(i * 1.257) * 0.35], [Math.sin(i * 1.257) * 1.2, 0, -Math.cos(i * 1.257) * 1.2]) } else {
        caixa(g, pintar('#d98a3d'), [1.6, 1.4, 1.6], [0, 0.7, 0], 0.06)
        for (const y of [0.12, 0.7, 1.28]) caixa(g, pintar('#a9642a'), [1.68, 0.16, 1.68], [0, y, 0], 0.03)
      }
      moveis.push({ o, g })
    }
    // Caixas de surpresa
    const face = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.92, emissive: '#5a3a10', map: textura(128, 128, g => { const f = g.createLinearGradient(0, 0, 128, 128); f.addColorStop(0, '#ffd24a'); f.addColorStop(1, '#ff7ab8'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118); g.fillStyle = '#fff'; g.font = `900 96px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 64, 72) }) })
    caixinhas = p.caixas.map((c, i) => { const m = peca(mundo, i ? G.cubo : new THREE.BoxGeometry(1, 1, 1), face, [1.15, 1.15, 1.15], [c.x, 1.05, c.z]); if (!i) minha(m); return m })
  }

  // ---------- Coisas jogadas na pista ----------
  const coisas = new Map()
  function coisa(id, tipo, x, z, giro = 0) {
    let g = coisas.get(id)
    if (!g) {
      g = grupo(cena)
      if (tipo === 'banana') banana(g, 1.1, [0, 0.08, 0])
      else { peca(g, G.bola, pintar('#e23b30'), [0.42, 0.4, 0.42], [0, 0.42, 0]); peca(g, G.cone, pintar('#3f9f45'), [0.2, 0.2, 0.2], [0, 0.86, 0]) }
      coisas.set(id, g)
    }
    g.position.set(x, 0, z)
    g.rotation.y = giro
  }
  function sumir(id) { coisas.get(id)?.removeFromParent(); coisas.delete(id) }

  // ---------- Pedacinhos: faísca, fumaça, respingo, confete ----------
  const MAX = 260, pedacos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), MAX), vivos = [], molde = new THREE.Object3D()
  pedacos.frustumCulled = false
  for (let i = 0; i < MAX; i++) pedacos.setColorAt(i, new THREE.Color('#fff'))
  cena.add(pedacos)
  function soltar(quantos, x, y, z, tons, forca = 3, tamanho = 0.12, vida = 0.5, peso = 9) {
    if (calmo) quantos = Math.ceil(quantos / 4)
    for (let i = 0; i < quantos; i++) {
      if (vivos.length >= MAX) vivos.shift()
      vivos.push({ x, y, z, vx: (Math.random() - 0.5) * forca * 2, vy: Math.random() * forca, vz: (Math.random() - 0.5) * forca * 2, vida, total: vida, tamanho: tamanho * (0.6 + Math.random() * 0.8), peso, cor: new THREE.Color(tons[Math.random() * tons.length | 0]) })
    }
  }

  // ---------- Carrinhos ----------
  const veiculos = new Map()
  function pôr(id, chave, montar, nomes) {
    let v = veiculos.get(id)
    if (v?.chave !== chave) {
      if (v) tirar(id)
      v = Object.assign(montar(), { id, chave, pose: { x: 0, y: 0, z: 0, dir: 0, v: 0, vol: 0, drift: 0, nivel: 0, turbo: 0, gira: 0, caindo: 0 }, quando: 0, visto: { x: 0, y: 0, z: 0, dir: 0 }, novo: true, placas: [] })
      veiculos.set(id, v)
      ;(naGaragem ? garagem : cena).add(v.raiz)
    }
    if (v.escrito !== nomes.join('|')) {
      v.escrito = nomes.join('|')
      for (const s of v.placas) { s.removeFromParent(); s.material.map.dispose(); s.material.dispose() }
      v.placas = nomes.map((n, i) => { const s = new THREE.Sprite(nomeTex(n)), g = v.gente[i]; s.scale.set(2, 0.375, 1); if (nomes.length > 1 || v.gente.length > 1) { g.b.add(s); s.position.set(0, 2.15 + (i > 1 ? 0.25 : 0), 0); s.scale.set(1.5, 0.28, 1) } else { v.raiz.add(s); s.position.y = v.alto + 0.35 } return s })
    }
    return v
  }
  function tirar(id) {
    const v = veiculos.get(id)
    if (!v) return
    for (const s of v.placas) { s.material.map.dispose(); s.material.dispose() }
    for (const g of v.gente) for (const t of Object.values(g.tintas)) t.dispose()
    v.raiz.removeFromParent()
    veiculos.delete(id)
  }

  let naGaragem = true, foco = null, ordem = [], cam = { dir: 0, x: 0, y: 3, z: 0, fov: 62 }, painel = [0, 0], tremor = 0, pronto = false
  function lugar(onde) { naGaragem = onde === 'garagem'; for (const v of veiculos.values()) { (naGaragem ? garagem : cena).add(v.raiz); v.novo = true } pronto = false }

  let soma = 0, quadros = 0, degrau = 0
  const fora = { quadro() {} }, relogio = new THREE.Clock(), tamanho = new THREE.Vector2(), mistura = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
  renderer.setAnimationLoop(() => {
    const bruto = relogio.getDelta(), dt = Math.min(bruto, 0.25), t = relogio.elapsedTime, l = canvas.clientWidth, h = canvas.clientHeight
    renderer.getSize(tamanho)
    if (tamanho.x !== l || tamanho.y !== h) renderer.setSize(l, h, false)
    fora.quadro(dt, t)
    // PC engasgando: baixa a qualidade sozinho, um degrau por vez
    if (bruto < 0.5 && !document.hidden) { soma += bruto; quadros++ }
    if (soma > 2.5) {
      if (soma / quadros > 0.027 && degrau < 3) {
        degrau++
        renderer.setPixelRatio(Math.min(devicePixelRatio, [2, 1, 1, 0.75][degrau]))
        if (degrau === 2) luz.sol.castShadow = luzG.sol.castShadow = false
      }
      soma = quadros = 0
    }

    let i = 0
    for (const [id, v] of veiculos) {
      const p = v.pose, e = v.visto
      if (naGaragem) {
        const meu = id === ordem[0] || veiculos.size === 1, n = meu ? 0 : ++i, col = Math.ceil(n / 2) * (n % 2 ? -1 : 1)
        v.raiz.position.set(meu ? 0 : col * 2.9, meu ? 0.13 : 0, meu ? 0 : 3.2 + Math.abs(col) * 0.5)
        v.raiz.rotation.set(0, meu ? (calmo ? 0.6 : t * 0.5) : -col * 0.12, 0)
        v.raiz.scale.setScalar(1)
        v.casco.rotation.set(0, 0, 0)
        v.casco.position.y = 0
        v.fogo.visible = false
        v.vira = 0
      } else {
        if (v.direto) Object.assign(e, { x: p.x, y: p.y, z: p.z, dir: p.dir })
        else { // carro dos outros: segue em frente até chegar a próxima notícia
          const passou = Math.min(0.35, (performance.now() - v.quando) / 1000), k = v.novo ? 1 : Math.min(1, dt * 12), ax = p.x - Math.sin(p.dir) * p.v * passou, az = p.z - Math.cos(p.dir) * p.v * passou
          if (Math.hypot(ax - e.x, az - e.z) > 12) v.novo = true
          e.x += (ax - e.x) * (v.novo ? 1 : k); e.z += (az - e.z) * (v.novo ? 1 : k); e.y += (p.y - e.y) * (v.novo ? 1 : Math.min(1, dt * 18)); e.dir = mistura(e.dir, p.dir, v.novo ? 1 : k)
        }
        v.novo = false
        v.vira = (v.vira ?? 0) + (p.vol - (v.vira ?? 0)) * Math.min(1, dt * 12)
        v.torto = (v.torto ?? 0) + (p.drift * 0.5 - (v.torto ?? 0)) * Math.min(1, dt * 8)
        v.raiz.position.set(e.x, e.y, e.z)
        v.raiz.rotation.set(p.caindo ? -p.caindo * 1.2 : e.y > 0.05 ? 0.1 : 0, e.dir + v.torto + (p.gira ? p.gira * 11 : 0), 0, 'YXZ')
        v.casco.rotation.z = v.vira * Math.min(1, Math.abs(p.v) / 14) * -0.07
        v.casco.position.y = Math.abs(p.v) > 1 && !calmo ? Math.abs(Math.sin(t * 22 + v.raiz.id)) * 0.025 : 0
        v.fogo.visible = p.turbo > 0
        if (p.turbo) v.fogo.scale.set(1, 1, 0.8 + Math.random() * 0.6)
        const sx = Math.sin(e.dir + v.torto), cx = Math.cos(e.dir + v.torto)
        if (p.drift && p.y < 0.1 && !p.caindo) for (const s of [-1, 1]) soltar(1, e.x + sx * 0.75 + cx * s * 0.6, 0.12, e.z + cx * 0.75 - sx * s * 0.6, [['#e8e2d6', '#d4cec4'], ['#4fb8ff', '#a8e0ff'], ['#ff9a2b', '#ffd24a'], ['#c45bff', '#ff8af0']][p.nivel], 2.2, p.nivel ? 0.11 : 0.16, 0.35)
        if (p.turbo && Math.random() < 0.5) soltar(1, e.x + sx, 0.4, e.z + cx, ['#ffb02e', '#fff0a0', '#ff7a2b'], 1.5, 0.13, 0.3, 0)
      }
      for (const r of v.rodas) { r.roda.rotation.x -= p.v * dt / r.r * (naGaragem ? 0 : 1); if (r.frente) r.eixo.rotation.y = v.vira * 0.42 }
      v.volante.rotation.z = v.vira * 0.9
      for (const g of v.gente) {
        g.fala = (g.fala ?? 0) + (Math.min(1, g.volume * 9) - (g.fala ?? 0)) * Math.min(1, dt * 16)
        g.boca.scale.y = 0.004 + g.fala * 0.04
        g.cabeca.rotation.y = v.vira * 0.35
        g.cabeca.rotation.z = v.vira * 0.12
        g.b.rotation.z = v.vira * Math.min(1, Math.abs(p.v) / 14) * 0.14
      }
      for (const s of v.placas) s.visible = naGaragem || (v.gente.length === 1 && !(id === foco && v.direto)) // no carro da equipe os nomes já estão nas teclas
    }

    tempoPista = fora.tempo?.() ?? t
    for (const { o, g } of moveis) { const q = obstaculoEm(pista, o, tempoPista); g.position.set(q.x, 0, q.z); if (o.vai) g.rotation.z = -Math.sin(tempoPista * Math.PI * 2 / o.seg) * 0.4 }
    caixinhas.forEach((m, k) => { m.rotation.set(t * 0.8, t * 1.2 + k, 0); m.position.y = 1.05 + Math.sin(t * 2.4 + k) * 0.1 })
    for (let k = 0; k < MAX; k++) {
      const a = vivos[k]
      if (a) {
        a.vida -= dt; a.vy -= a.peso * dt; a.x += a.vx * dt; a.y = Math.max(a.peso ? -9 : 0, a.y + a.vy * dt); a.z += a.vz * dt
        molde.position.set(a.x, a.y, a.z)
        molde.scale.setScalar(Math.max(0, a.tamanho * a.vida / a.total))
        pedacos.setColorAt(k, a.cor)
      } else molde.scale.setScalar(0)
      molde.updateMatrix()
      pedacos.setMatrixAt(k, molde.matrix)
    }
    for (let k = vivos.length - 1; k >= 0; k--) if (vivos[k].vida <= 0) vivos.splice(k, 1)
    pedacos.instanceMatrix.needsUpdate = pedacos.instanceColor.needsUpdate = true

    // ---------- Câmera ----------
    camera.aspect = l / h
    const v = veiculos.get(foco), deitada = l > h
    if (naGaragem) {
      // o painel cobre um pedaço da tela: o carrinho fica no meio do que sobra
      const grande = veiculos.values().next().value?.gente.length > 1, livreL = l - painel[0], livreH = h - painel[1]
      camera.setViewOffset(l, h, -painel[0] / 2, painel[1] / 2, l, h)
      const longe = (grande ? 8.6 : 5.6) * Math.max(1, h / Math.max(120, livreH) * 0.62, h / Math.max(200, livreL) * 0.72)
      camera.position.set(0, longe * 0.38, -longe)
      camera.lookAt(0, grande ? 1 : 0.85, 0)
      camera.fov = 42
      prato.visible = !grande
    } else {
      camera.clearViewOffset()
      if (v) {
        const e = v.visto, grande = v.gente.length > 1, atras = (grande ? 7.6 : 5.4) * (deitada ? 1 : 1.2), alto = (grande ? 4 : 2.7) * (deitada ? 1 : 1.25), k = pronto ? Math.min(1, dt * 5.5) : 1
        cam.dir = mistura(cam.dir, e.dir + v.pose.drift * 0.16, k)
        cam.y += (Math.max(0, e.y) * 0.6 - cam.y) * k
        const quer = Math.hypot(e.x - cam.x, e.z - cam.z) > 25 ? 1 : Math.min(1, dt * 30)
        cam.x += (e.x - cam.x) * quer
        cam.z += (e.z - cam.z) * quer
        cam.fov += ((v.pose.turbo ? 78 : 64) - cam.fov) * Math.min(1, dt * 5)
        camera.position.set(cam.x + Math.sin(cam.dir) * atras, cam.y + alto, cam.z + Math.cos(cam.dir) * atras)
        tremor = Math.max(0, tremor - dt)
        if (tremor && !calmo) { camera.position.x += (Math.random() - 0.5) * tremor * 0.7; camera.position.y += (Math.random() - 0.5) * tremor * 0.7 }
        camera.lookAt(cam.x - Math.sin(cam.dir) * 5, cam.y + 1, cam.z - Math.cos(cam.dir) * 5)
        camera.fov = deitada ? cam.fov : Math.min(95, cam.fov * 1.25)
        luz.sol.target.position.set(cam.x - Math.sin(cam.dir) * 16, 0, cam.z - Math.cos(cam.dir) * 16)
        luz.sol.position.copy(luz.sol.target.position).add({ x: 26, y: 48, z: 22 })
        pronto = true
      }
    }
    camera.updateProjectionMatrix()
    renderer.render(naGaragem ? garagem : cena, camera)
  })

  return {
    fora, montarPista, coisa, sumir, soltar, tirar, lugar,
    kart: (id, nome, visual) => pôr(id, visual.join(), () => montarKart(id, visual), [nome]),
    carro: gente => pôr('carro', gente.map(g => g.id).join(), () => montarCarro(gente), gente.map(g => g.nome)),
    ids: () => [...veiculos.keys()],
    ordem: lista => { ordem = lista },
    // direto = sou eu que faço a conta deste carro; os outros chegam pela rede e são suavizados
    pose(id, p, direto = false) { const v = veiculos.get(id); if (v) { v.pose = p; v.direto = direto; v.quando = performance.now() } },
    onde: id => veiculos.get(id)?.visto,
    seguir: id => { if (foco !== id) { foco = id; pronto = false } },
    foco: () => foco,
    caixaVisivel: (i, sim) => { if (caixinhas[i]) caixinhas[i].visible = sim },
    volume(id, n) { for (const v of veiculos.values()) for (const g of v.gente) if (g.id === id) g.volume = n },
    painel: (l, h) => { painel = [l, h] },
    tremer: n => { tremor = n },
    foto: () => { renderer.render(naGaragem ? garagem : cena, camera); return canvas.toDataURL('image/jpeg', 0.88) }
  }
}
