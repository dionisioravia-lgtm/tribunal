// Mundo 3D da Corrida Caótica e do Carro Caótico. Os bonecos são os mesmos dos outros jogos (bonecos.bin).
// As peças (pecas.bin) são modeladas no Blender pelo modelos.py.
import { THREE, cor, modelo, juntarModelos, textura, FONTE, enfeitarCabeca, bonecoDoId, corDoTerno, corpoDe } from './cena.js?v=15'
import { obstaculoEm, ponto, fechado, sopro, giroBarra, KART } from './kart-fisica.js?v=2'

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, Q = Math.PI / 2
const materiais = new Map()
const pintar = c => materiais.get(c) ?? materiais.set(c, new THREE.MeshLambertMaterial({ color: c })).get(c)
const tingir = c => materiais.get('t' + c) ?? materiais.set('t' + c, new THREE.MeshLambertMaterial({ color: c, vertexColors: true })).get('t' + c)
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
  deserto: { ceu: '#ffd9a0', chao: '#e9b06a', rua: '#7a5f58', guia: ['#d9622f', '#fff3d6'], muro: ['#d9622f', '#ffd24a'], tronco: '#4f9a4a', copa: ['#4f9a4a', '#5fae55'], sol: 2.7, pedra: '#d88a55' },
  neve: { ceu: '#cfeaff', chao: '#f2f8ff', rua: '#66708a', guia: ['#3f8fe0', '#ffffff'], muro: ['#3f8fe0', '#ffffff'], tronco: '#7a5a44', copa: ['#2f7f6a', '#ffffff'], sol: 2.2, pedra: '#c8d8ea' },
  doce: { ceu: '#ffd6ec', chao: '#a8e6c8', rua: '#8a5a4a', guia: ['#ff6fae', '#fff7ec'], muro: ['#ff6fae', '#fff7ec'], tronco: '#fff7ec', copa: ['#ff6fae', '#ffc21f', '#7fd0ff', '#b98aff'], sol: 2.4, pedra: '#ffb3d6' },
  vulcao: { ceu: '#5a2530', chao: '#3c2b33', rua: '#57474f', guia: ['#ff7a1f', '#ffd45a'], muro: ['#2a2026', '#ff7a1f'], tronco: '#2a2026', copa: ['#ff7a1f', '#ffb02e'], sol: 1.7, pedra: '#5a4650' },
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
await juntarModelos('./pecas.bin?v=2')
// Peça do Blender: corTinta pinta a parte que a pessoa escolhe
function pronta(pai, nome, corTinta, onde = [0, 0, 0], tamanho = 1, giro = [0, 0, 0]) {
  const m = corTinta && tingir(corTinta), g = modelo(nome, { tinta: m, avental: m, aviso: m })
  g.position.set(...onde)
  g.rotation.set(...giro)
  g.scale.set(...[tamanho, tamanho, tamanho].flat().slice(0, 3))
  pai?.add(g)
  return g
}
const forma = nome => modelo(nome).children[0].geometry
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
const nomeTex = nome => new THREE.SpriteMaterial({ toneMapped: false, map: textura(512, 96, g => {
  g.font = `800 54px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 13
  g.strokeStyle = 'rgba(58,23,18,.9)'; g.strokeText(nome, 256, 50, 490)
  g.fillStyle = '#fff6ec'; g.fillText(nome, 256, 50, 490)
}) })

// jeito = o personagem da pessoa (vestiario.js). Boneco sem pernas, com os braços de maos.py: volante, cartas ou borda (o Ninho Caótico faz os próprios braços).
let pisoTerno
function piloto(pai, id, corRoupa, escala, [x, y, z], luvas = 'volante', jeito = bonecoDoId(id)) {
  const tinta = () => new THREE.MeshLambertMaterial({ vertexColors: true })
  const tintas = { avental: tinta(), gravata: tinta(), cabelo: tinta() }, b = grupo(pai)
  tintas.avental.color.set(corRoupa)
  tintas.gravata.color.set('#ffcb2e')
  pisoTerno ??= new THREE.Box3().setFromObject(modelo('terno')).min.y
  b.scale.setScalar(escala)
  b.position.set(x, y - pisoTerno * escala, z)
  const cabeca = grupo(b, [0, 1.58, 0])
  cabeca.add(modelo('cabeca'))
  enfeitarCabeca(cabeca, tintas, jeito)
  for (const s of [-1, 1]) peca(cabeca, G.bola, pintar('#151517'), [0.032, 0.032, 0.032], [s * 0.075, 0.04, -0.18])
  const boca = peca(cabeca, G.bola, pintar('#6b2620'), [0.036, 0.004, 0.014], [0, -0.074, -0.186])
  b.add(corpoDe(jeito, tintas))
  if (luvas) for (const s of [-1, 1]) pronta(b, 'braco_' + luvas, corRoupa, [0, 0, 0], [s, 1, 1])
  return { id, b, cabeca, boca, volume: 0, tintas }
}

export { peca, caixa, grupo, pintar, tingir, aceso, G, nomeTex, piloto, pronta, forma }

function rodas(pai, tipo, corAro, [bitola, frente, tras], base = 1) {
  const [r, l] = [[0.3, 0.26], [0.43, 0.32], [0.32, 0.2]][tipo]
  return [[-1, frente], [1, frente], [-1, tras], [1, tras]].map(([s, z], i) => {
    const eixo = grupo(pai, [s * bitola, r * base, z]), roda = grupo(eixo)
    if (tipo === 2) pronta(roda, 'rosca', corAro, [0, 0, 0], [0.3 * base, r * base, r * base], [0, s < 0 ? Math.PI : 0, 0])
    else pronta(roda, 'roda', corAro, [0, 0, 0], [l * base, r * base, r * base])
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

function montarKart(id, [corpo, c, tipoRoda, enfeite, roupa], jeito) {
  const raiz = grupo(), casco = grupo(raiz), alto = [0, 0.13, 0.02][tipoRoda], k = grupo(casco, [0, alto, 0])
  pronta(k, 'corpo_' + corpo, CORES[c])
  const volante = grupo(k, [0, 0.72, -0.3])
  volante.rotation.x = -0.5
  pronta(volante, 'volante', null, [0, 0, 0], 0.17)
  if (enfeite === 4) pronta(k, 'banana', null, [0, 0.82, 0.98], 0.85)
  else if (enfeite) pronta(k, 'enfeite_' + enfeite, CORES[c])
  const p = piloto(k, id, CORES[roupa], 0.66, [0, 0.36, 0.16], 'volante', jeito)
  return { raiz, casco, rodas: rodas(raiz, tipoRoda, CORES[c], [0.62, -0.72, 0.68]), volante, gente: [p], fogo: fogo(k, [[-0.28, 0.42, 1], [0.28, 0.42, 1]]), alto: 1.75 }
}

// O carrão da equipe: até 4 bonecos dentro.
function montarCarro(gente) {
  const raiz = grupo(), k = grupo(raiz)
  pronta(k, 'carrao', '#ff7a2b')
  peca(k, G.placa, new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }), [1.6, 0.56, 1], [0, 1.27, -0.69], [0.25, 0, 0]).castShadow = false
  const volante = grupo(k, [-0.43, 0.95, -0.45])
  volante.rotation.x = -0.5
  pronta(volante, 'volante', null, [0, 0, 0], 0.2)
  pronta(k, 'banana', null, [0, 0.95, 1.74], 0.9)
  const dentro = gente.map(({ id, boneco }, i) => piloto(k, id, boneco?.[2] ? corDoTerno(boneco[2]) : CORES[[1, 2, 4, 6][i]], 0.78, [i % 2 ? 0.43 : -0.43, 0.55, i < 2 ? 0.08 : 0.95], 'volante', boneco))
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
  let mundo = null, pista = null, moveis = [], portoes = [], barras = [], sopros = [], caixinhas = [], tempoPista = 0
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
    moveis = []; portoes = []; barras = []; sopros = []
    const T = TEMAS[p.def.tema ?? 'mar'], abismo = !p.fechada, n = p.x.length
    cena.background = new THREE.Color(T.ceu)
    cena.fog = new THREE.Fog(T.ceu, 110, 420)
    luz.sol.intensity = T.sol
    luz.ceu.intensity = T.sol > 2 ? 2.1 : 1.7
    const solo = minha(peca(mundo, new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ color: T.chao }), [1, 1, 1], [0, abismo ? -9 : -0.06, 0], [-Q, 0, 0]))
    solo.castShadow = false

    // Asfalto: três faixas por metro (guia, rua, guia) e uma risca no meio; no percurso, também a lateral grossa
    const pos = [], cores = [], C = c => new THREE.Color(c).toArray(), rua = C(T.rua), ruaClara = C(T.rua).map(v => v * 1.12), guia = T.guia.map(C), risca = C('#fff3cf'), gelado = [C('#bfeaff'), C('#dff6ff')], lado = C('#9a6a48')
    const quina = (i, lat, y) => [p.x[i] - p.tz[i] * lat, y, p.z[i] + p.tx[i] * lat]
    const quadra = (a, b, c, d, k) => { for (const q of [a, b, c, a, c, d]) { pos.push(...q); cores.push(...k) } }
    for (let i = 0; i < (p.fechada ? n : n - 1); i++) {
      const j = (i + 1) % n, s = i * p.L / p.n, a = p.larg[i] / 2, b = p.larg[j] / 2, g = guia[(i >> 1) % 2]
      if (abismo && p.buracos.some(([h, tam]) => s >= h && s < h + tam)) continue
      const faixa = (de, ate, y, k) => quadra(quina(i, de(a), y), quina(j, de(b), y), quina(j, ate(b), y), quina(i, ate(a), y), k)
      const xadrez = i < 3 || (abismo && i > n - 9 && i < n - 5)
      if (xadrez) for (let q = 0; q < 10; q++) faixa(w => -w + w * q / 5, w => -w + w * (q + 1) / 5, 0, (q + i) % 2 ? C('#ffffff') : C('#2a2830'))
      else {
        faixa(w => -w, w => -w + 0.7, 0.02, g)
        faixa(w => -w + 0.7, w => w - 0.7, 0, p.gelos.some(q => s >= q.s && s < q.s + q.tam) ? gelado[(i >> 1) % 2] : (i >> 3) % 2 ? rua : ruaClara)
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
      const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: !!g.attributes.color }), lista.length), o = new THREE.Object3D()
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
      const troncos = [], copas = [], pedras = [], montes = []
      for (let t = 0; t < 1500 && troncos.length < 260; t++) {
        const x = minX + acaso() * (maxX - minX), z = minZ + acaso() * (maxZ - minZ), h = 2.6 + acaso() * 2.4, tom = acaso() * 3 | 0
        if (!livre(x, z, KART.muro + 4.5)) continue
        const tema = p.def.tema
        if (t % 4 === 0) pedras.push([x + 3, 0.2, z + 2, 0.9, 0.6, 0.8])
        if (tema === 'vulcao') { // vulcõezinhos com lava na ponta
          const r = 1.4 + acaso() * 2.6
          montes.push([x, r * 0.9, z, r * 1.25, r * 1.8, r * 1.25]); copas.push([x, r * 1.55, z, r * 0.42, r * 0.62, r * 0.42, 0, tom]); troncos.push([x, 0, z, 0.1, 0.1, 0.1])
          continue
        }
        if (tema === 'deserto') { copas.push([x, h * 0.42, z, 0.42, h * 0.24, 0.42, 0, tom], [x - 0.7, h * 0.5, z, 0.24, h * 0.1, 0.24, 0, tom], [x + 0.7, h * 0.62, z, 0.24, h * 0.1, 0.24, 0, tom]); troncos.push([x, h * 0.46, z, 0.75, 0.22, 0.2]); continue }
        troncos.push([x, h / 2, z, tema === 'doce' ? 0.14 : 0.3, h, tema === 'doce' ? 0.14 : 0.3])
        if (tema === 'neve') { for (const [y, r, q] of [[0, 1.7, 0], [1.1, 1.35, 0], [2.1, 0.95, 1]]) copas.push([x, h * 0.55 + y, z, r, 1.9, r, 0, q]); continue }
        if (tema === 'doce') { copas.push([x, h + 0.6, z, 1.15, 1.15, 0.5, acaso() * 3, acaso() * 4 | 0]); continue }
        if (p.def.tema === 'praia') for (let i = 0; i < 5; i++) copas.push([x + Math.cos(i * 1.257) * 1.05, h + 0.05, z + Math.sin(i * 1.257) * 1.05, 1.35, 1.2, 1.2, -i * 1.257, tom % 2])
        else if (p.def.tema === 'noite') copas.push([x, h, z, 1.7, 0.95, 1.7, 0, tom])
        else copas.push([x, h + 0.7, z, 1.6, 1.7, 1.6, 0, tom], [x + 0.5, h + 1.9, z, 1.05, 1.1, 1.05, 0, tom + 1])
      }
      espalhar(G.tronco, troncos, [T.tronco])
      espalhar({ deserto: G.capsula, neve: G.cone, doce: G.bola, vulcao: G.bolinha }[p.def.tema] ?? forma({ praia: 'palma', noite: 'cogumelo' }[p.def.tema] ?? 'copa'), copas, T.copa)
      espalhar(G.cone, montes, ['#4a353f', '#5a404a'])
      espalhar(forma('pedra'), pedras, [T.pedra ?? (p.def.tema === 'praia' ? '#ffb3a0' : '#c9c4d4')])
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
      espalhar(forma('copa'), copas, T.copa, false)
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
      if (o.vai) pronta(g, 'tomate', null, [0, o.r * 0.86, 0], o.r)
      else pronta(g, 'caixote')
      moveis.push({ o, g })
    }
    for (const o of p.portas) { // portão: sobe para abrir, e a luz avisa
      const q = ponto(p, o.s), g = grupo(mundo, [q.x, 0, q.z]), meia = p.larg[q.i] / 2
      g.rotation.y = q.dir
      for (const l of [-1, 1]) { peca(g, G.disco, pintar('#33313b'), [0.28, 3.6, 0.28], [l * (meia + 0.2), 1.3, 0]); peca(g, G.bola, pintar('#ffc21f'), [0.36, 0.36, 0.36], [l * (meia + 0.2), 3.2, 0]) }
      const folha = grupo(g), n = Math.round(meia * 2 / 0.9), luzes = [-1, 1].map(l => peca(g, G.bola, new THREE.MeshBasicMaterial({ color: '#ff3b2a' }), [0.24, 0.24, 0.24], [l * (meia + 0.2), 2.6, 0.3]))
      for (let i = 0; i < n; i++) caixa(folha, pintar(i % 2 ? '#fff7ec' : '#d9402f'), [meia * 2 / n, 1.5, 0.35], [-meia + (i + 0.5) * meia * 2 / n, 0.85, 0], 0.08)
      portoes.push({ o, folha, luzes, abre: 0 })
    }
    for (const o of p.barras) { // barra que gira em volta do poste
      const q = ponto(p, o.s), g = grupo(mundo, [q.x, 0, q.z])
      peca(g, G.disco, pintar('#33313b'), [0.5, 1.5, 0.5], [0, 0.75, 0]); peca(g, G.bola, pintar('#ffc21f'), [0.5, 0.4, 0.5], [0, 1.55, 0])
      const braco = grupo(g, [0, 0.8, 0])
      for (let i = -3; i < 3; i++) { const m = peca(braco, G.disco, pintar(i % 2 ? '#fff7ec' : '#8b4fd0'), [0.32, o.meia / 3, 0.32], [(i + 0.5) * o.meia / 3, 0, 0]); m.rotation.z = Q }
      for (const l of [-1, 1]) peca(braco, G.bola, pintar('#8b4fd0'), [0.42, 0.42, 0.42], [l * o.meia, 0, 0])
      barras.push({ o, braco, dir: q.dir })
    }
    for (const o of p.ventos) { // ventilador na beirada e riscos de vento
      const q = ponto(p, o.s + o.tam / 2), lado = -Math.sign(o.forca), g = grupo(mundo, [q.x, 0, q.z]), m = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false }), meia = p.larg[q.i] / 2
      g.rotation.y = q.dir
      peca(g, G.disco, pintar('#33313b'), [0.25, 4, 0.25], [lado * (meia + 1.6), 0.4, 0])
      peca(g, G.volante, pintar('#2f6fe0'), [1.6, 1.6, 2.4], [lado * (meia + 1.4), 2.6, 0], [0, Q, 0])
      const pas = grupo(g, [lado * (meia + 1.4), 2.6, 0])
      for (let i = 0; i < 4; i++) { const pa = grupo(pas); pa.rotation.x = i * Q; caixa(pa, pintar('#fff7ec'), [0.12, 1.2, 0.5], [0, 0.65, 0], 0.05) }
      const riscos = [...Array(14)].map(() => { const r = { m: peca(g, G.cubo, m, [1.6, 0.05, 0.07], [0, 0, 0]), x: (acaso() - 0.5) * 2 * meia, y: 0.4 + acaso() * 2, z: (acaso() - 0.5) * o.tam }; r.m.castShadow = false; return r })
      sopros.push({ o, m, pas, riscos, meia, lado })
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
      if (tipo === 'banana') pronta(g, 'casca', null, [0, 0, 0], 1.25)
      else if (tipo === 'melancia') { peca(g, G.bola, pintar('#2e9a48'), [0.62, 0.55, 0.62], [0, 0.6, 0]); for (let i = 0; i < 5; i++) peca(g, G.argola, pintar('#1f6b33'), [0.445, 0.4, 0.1], [0, 0.6, 0], [0, i * 0.63, 0]) }
      else pronta(g, 'tomate', null, [0, 0.38, 0], 0.44)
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
        v.fogo.visible = p.turbo > 0 || p.foguete > 0
        const grande = p.foguete ? 2.2 : 1, quer = p.lento ? 0.6 : p.foguete ? 1.25 : 1
        v.fogo.scale.set(grande, grande, (0.8 + Math.random() * 0.6) * grande)
        v.tam = (v.tam ?? 1) + (quer - (v.tam ?? 1)) * Math.min(1, dt * 8)
        v.raiz.scale.setScalar(v.tam)
        if (p.estrela || p.foguete) soltar(1, e.x + (Math.random() - 0.5) * 1.6, 0.3 + Math.random() * 1.3, e.z + (Math.random() - 0.5) * 1.6, p.foguete ? ['#ffb02e', '#ff7a2b', '#d4cec4'] : ['#ff5f5f', '#ffe14a', '#5fe08a', '#5fb8ff', '#d07aff'], 1, 0.13, p.foguete ? 0.15 : 0.45, 0)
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
    for (const q of portoes) { const f = fechado(q.o, tempoPista); q.abre += ((f ? 0 : 1) - q.abre) * Math.min(1, dt * 14); q.folha.position.y = q.abre * 2.3; for (const l of q.luzes) l.material.color.set(f ? '#ff3b2a' : '#3fe06a') }
    for (const q of barras) q.braco.rotation.y = q.dir + giroBarra(q.o, tempoPista)
    for (const q of sopros) { const f = sopro(q.o, tempoPista); q.m.opacity = f * 0.75; q.pas.rotation.x += dt * (2 + f * 22); for (const r of q.riscos) { r.x -= q.lado * (1 + f * 13) * dt; if (Math.abs(r.x) > q.meia) r.x = q.lado * q.meia; r.m.position.set(r.x, r.y, r.z) } }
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
    kart: (id, nome, visual, jeito) => pôr(id, visual + '|' + jeito, () => montarKart(id, visual, jeito), [nome]),
    carro: gente => pôr('carro', gente.map(g => g.id + g.boneco).join(), () => montarCarro(gente), gente.map(g => g.nome)),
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
