// O rio 3D da Boia Caótica, visto de cima e meio de lado. Bonecos e peças vêm do kart-cena.js (os mesmos de todos os jogos).
import { THREE, corDoTerno, textura, FONTE } from './cena.js?v=15'
import { peca, grupo, pintar, aceso, G, nomeTex, piloto, pronta, forma } from './kart-cena.js?v=7'
import { rioDe, lugar, ondeNoRio, coisaEm, ventoAgora, anguloDaBarra, VOO, assento, RAIO } from './boia-fisica.js?v=1'

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, Q = Math.PI / 2, MARGEM = 0.38
export const ROUPAS = ['#e23b30', '#2f6fe0', '#38a84f', '#8b4fd0']
export const GASES = ['#ffd42e', '#a45cff', '#7ed957', '#ff6fb0'] // cada um com a sua cor de pum
// [grama, barranco, água, copas]
const DIA = ['#7cc752', '#c99a5e', '#38b4dc', ['#3f9f45', '#57b84d', '#2f8a4d']]
const TEMAS = [DIA, ['#a5c95a', '#b8a58e', '#3aa9d0', ['#6f9f3a', '#8ab548', '#5c8a3a']], ['#f1d595', '#dcae6a', '#2cc0c8', ['#3fae5a', '#5cc06a', '#2f9a5a']], ['#5fb58a', '#8f7a6a', '#2f8fc8', ['#2f8f78', '#3ca58a', '#277a6a']], ['#8fce5a', '#c98f5a', '#48bce8', ['#e8a03a', '#f0bf4a', '#d9782f']], ['#5f9a48', '#7a5f42', '#4fa58a', ['#2f6f3a', '#3f8545', '#4f9a45']], ['#e0a868', '#b8683f', '#3aa9d0', ['#5f9a4a', '#74ad55', '#4f8a45']], ['#4a3a7c', '#33295c', '#3a5fc0', ['#ff7ab8', '#7be0ff', '#ffd45a']]]
const suaviza = (de, ate, k) => de + Math.atan2(Math.sin(ate - de), Math.cos(ate - de)) * k

const listras = (cor, n, larg, comp) => { // risquinhos de água que se repetem sem emenda
  const t = textura(128, 256, g => { g.fillStyle = cor; for (let i = 0; i < n; i++) { const x = (i * 47) % 116, y = (i * 83) % 256; for (const d of [0, -256]) { g.beginPath(); g.roundRect(x, y + d, larg, comp, larg / 2); g.fill() } } })
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

export function criarPalco(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.15
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.5, 200)
  const sol = new THREE.DirectionalLight('#fff0d0', 2.4)
  sol.castShadow = true
  sol.shadow.mapSize.set(1024, 1024)
  sol.shadow.normalBias = 0.04
  Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 })
  cena.add(new THREE.HemisphereLight('#fff8ec', '#a9b0a0', 2), sol, sol.target)

  const ondas = listras('rgba(255,255,255,.34)', 9, 7, 34), espuma = listras('rgba(255,255,255,.8)', 15, 6, 90)
  const espiral = textura(256, 256, g => { g.lineCap = 'round'; for (let b = 0; b < 4; b++) { g.strokeStyle = b % 2 ? 'rgba(255,255,255,.85)' : 'rgba(20,70,130,.6)'; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = b * Q + i / 60 * 4.4, r = 8 + i / 60 * 112; g.lineWidth = 11; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r) } g.stroke() } })
  const faixa = textura(512, 96, g => { for (let x = 0; x < 16; x++) for (let y = 0; y < 3; y++) { g.fillStyle = (x + y) % 2 ? '#2b2932' : '#fff7ec'; g.fillRect(x * 32, y * 32, 32, 32) } g.font = `900 66px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = '#542b1a'; g.strokeText('CHEGADA', 256, 53); g.fillStyle = '#ffc21f'; g.fillText('CHEGADA', 256, 53) })

  const chevron = textura(128, 128, g => { g.lineCap = g.lineJoin = 'round'; for (const [cor, l] of [['#1f7a35', 30], ['#b8f34a', 17]]) { g.strokeStyle = cor; g.lineWidth = l; for (const y of [26, 62, 98]) { g.beginPath(); g.moveTo(24, y + 16); g.lineTo(64, y - 8); g.lineTo(104, y + 16); g.stroke() } } })
  const roxo = pintar('#7a3fc0'), ponta = pintar('#ffd24a')
  function espinheiro(pai, comp, lados) { // um rolo deitado em x, com pontas para os lados pedidos (1 = -z)
    peca(pai, G.disco, roxo, [0.24, comp, 0.24], [0, 0.28, 0], [0, 0, Q])
    for (const s of [-1, 1]) peca(pai, G.disco, ponta, [0.27, 0.12, 0.27], [s * comp / 2, 0.28, 0], [0, 0, Q])
    const n = Math.max(2, Math.round(comp / 0.55))
    for (let i = 0; i < n; i++) for (const s of lados) peca(pai, G.cone, ponta, [0.13, 0.36, 0.13], [(i + 0.5) / n * comp - comp / 2, 0.3, -s * 0.36], [-s * Q, 0, 0])
  }

  // ---------- Fase ----------
  let fase = null, mundo = null, bichos = [], latas = [], giros = [], sopros = [], portoes = [], descartar = [], barras = []
  // Uma fita que acompanha o rio. lados(ponto) devolve os dois cantos [x, y, z] de cada fatia.
  function fita(lista, lados, material, sombra = true) {
    const p = [], uv = [], ix = []
    lista.forEach((q, i) => { const [a, b, u = 1] = lados(q, i); p.push(...a, ...b); uv.push(0, i / 16, u, i / 16); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2) })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals()
    const m = new THREE.Mesh(g, material)
    m.receiveShadow = sombra
    mundo.add(m); descartar.push(g, material)
    return m
  }
  function montarFase(f, n = 0) {
    if (fase === f) return
    fase = f
    mundo?.traverse(o => { if (o.isInstancedMesh) o.dispose() })
    mundo?.removeFromParent()
    for (const d of descartar) d.dispose()
    descartar = []; bichos = []; latas = []; barras = []; giros = []; sopros = []; portoes = []
    mundo = grupo(cena)
    const [grama, barro, agua, folhas] = TEMAS[n % TEMAS.length], { r, L } = rioDe(f), escuro = n === 7
    const ceu = escuro ? '#2a2258' : n === 6 ? '#ffd9a0' : '#9adcff'
    cena.background = new THREE.Color(ceu); cena.fog = new THREE.Fog(ceu, 28, 74)
    sol.intensity = escuro ? 1.5 : 2.4
    const canto = ([x, z, l, d], lat, y) => [x + Math.cos(d) * lat, y, z - Math.sin(d) * lat]
    const dupla = op => ({ side: THREE.DoubleSide, ...op })
    const a1 = r[0], a2 = r.at(-1)
    fita(r, q => [canto(q, -q[2] / 2 - 0.1, 0), canto(q, q[2] / 2 + 0.1, 0)], new THREE.MeshLambertMaterial(dupla({ color: agua })))
    const brilho = fita(r, q => [canto(q, -q[2] / 2, 0.012), canto(q, q[2] / 2, 0.012), 2], new THREE.MeshBasicMaterial(dupla({ map: ondas, transparent: true, depthWrite: false })), false)
    brilho.renderOrder = 1
    for (const s of [-1, 1]) {
      const beira = q => canto(q, s * q[2] / 2, MARGEM)
      fita(r, q => { const b = beira(q); return [b, [s * 75, MARGEM, b[2]]] }, new THREE.MeshLambertMaterial(dupla({ color: grama })))
      fita(r, q => [canto(q, s * q[2] / 2, MARGEM), canto(q, s * (q[2] / 2 - 0.28), -0.1)], new THREE.MeshLambertMaterial(dupla({ color: barro })))
      fita(r, q => [canto(q, s * (q[2] / 2 - 0.2), 0.02), canto(q, s * (q[2] / 2 - 0.42), 0.02)], new THREE.MeshBasicMaterial(dupla({ color: '#fff', transparent: true, opacity: 0.55 })), false)
    }
    for (const [q, s] of [[a1, 1], [a2, -1]]) { // terra atrás da largada e depois da chegada
      const e = canto(q, -q[2] / 2, MARGEM), d = canto(q, q[2] / 2, MARGEM), P = [[-75, MARGEM, e[2]], e, d, [75, MARGEM, d[2]]]
      fita(P, p => [p, [p[0], MARGEM, q[1] + s * 45]], new THREE.MeshLambertMaterial(dupla({ color: grama })))
      fita([e, d], p => [p, [p[0], -0.1, p[2] - s * 0.25]], new THREE.MeshLambertMaterial(dupla({ color: barro })))
    }
    const espalhar = (g, lista, tons, sombra = true) => {
      if (!lista.length) return
      const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: !!g.attributes.color }), lista.length), o = new THREE.Object3D()
      lista.forEach(([x, y, z, l, a, p, t = 0, giro = 0], i) => { o.position.set(x, y, z); o.scale.set(l, a, p); o.rotation.y = giro; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(tons[t % tons.length])) })
      m.receiveShadow = true; m.castShadow = sombra; m.frustumCulled = false
      mundo.add(m)
    }
    // ---------- Margens ----------
    let semente = 11 + n
    const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647 }
    const troncos = [], copas = [], moitas = [], flores = [], palmas = [], pedras = []
    const livre = (x, z, folga) => { const o = ondeNoRio(f, x, z), c = r[o.i]; return Math.hypot(x - c[0], z - c[1]) > c[2] / 2 + folga }
    for (let s = -14; s < L + 26; s += 1.7) for (const lado of [-1, 1]) {
      const q = lugar(f, Math.max(0, Math.min(L, s))), fora = s < 0 ? -s : s > L ? L - s : 0, perto = acaso() < 0.35
      const x = q.x + lado * (q.larg / 2 + (perto ? 0.9 : 2.2) + acaso() * (perto ? 1 : 13)), z = q.z + fora, t = acaso() * 9 | 0
      if (!livre(x, z, perto ? 0.6 : 1.9)) continue
      if (perto) { if (t % 3) flores.push([x, MARGEM + 0.05, z, 0.19, 0.19, 0.19, t, t]); else moitas.push([x, MARGEM + 0.3, z, 0.55, 0.5, 0.55, t, t]); continue }
      const h = 1.5 + acaso() * 1.3
      if (n === 2) { troncos.push([x, MARGEM + h / 2, z, 0.18, h, 0.18]); for (let i = 0; i < 5; i++) palmas.push([x + Math.cos(i * 1.257) * 0.95, MARGEM + h + 0.05, z + Math.sin(i * 1.257) * 0.95, 1.2, 1.1, 1.1, t, -i * 1.257]) }
      else if (escuro) { troncos.push([x, MARGEM + h / 2, z, 0.24, h, 0.24]); palmas.push([x, MARGEM + h, z, 1.4, 0.9, 1.4, t]) }
      else { troncos.push([x, MARGEM + h / 2, z, 0.26, h, 0.26]); copas.push([x, MARGEM + h + 0.6, z, 1.4, 1.5, 1.4, t], [x + 0.4, MARGEM + h + 1.6, z, 0.9, 0.95, 0.9, t + 1]) }
    }
    espalhar(G.tronco, troncos, [escuro ? '#e8dcff' : n === 2 ? '#a5753f' : '#8a5a34'])
    espalhar(forma('copa'), copas, folhas); espalhar(forma(escuro ? 'cogumelo' : 'palma'), palmas, folhas)
    espalhar(forma('moita'), moitas, folhas); espalhar(forma('flor'), flores, ['#ffffff', '#ffe27a', '#ff9ac4'], false)

    // ---------- Coisas no rio ----------
    for (const a of f.pedras ?? []) {
      if (a[3]) { const g = grupo(mundo); pronta(g, 'barril', null, [0, 0, 0], a[2] * 0.95); bichos.push({ a, g, tipo: 'barril' }); continue }
      const c = lugar(f, a[0], a[1])
      pedras.push([c.x, 0.1, c.z, a[2] * 1.08, a[2] * 0.95, a[2] * 1.08, 0, a[0]], [c.x + a[2] * 0.7, 0, c.z + a[2] * 0.6, a[2] * 0.35, 0.25, a[2] * 0.35, 0, a[1]])
    }
    espalhar(forma('pedra'), pedras, ['#c3c6d4'])
    for (const [nome, l] of [['ourico', f.espinhos], ['jacare', f.jacares]]) for (const a of l ?? []) { const g = grupo(mundo); pronta(g, nome, null, [0, 0, 0], nome === 'ourico' ? a[2] * 1.2 : 0.72); bichos.push({ a, g, tipo: nome, vira: null }) }
    for (const { a, g } of bichos) peca(g, G.argola, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.5 }), [a[2] * 0.85, a[2] * 0.85, 0.02], [0, 0.03, 0], [Q, 0, 0]).castShadow = false
    for (const [s, lat, raio] of f.redemoinhos ?? []) { const c = lugar(f, s, lat), m = peca(mundo, G.placa, new THREE.MeshBasicMaterial({ map: espiral, transparent: true, depthWrite: false }), [raio * 1.9, raio * 1.9, 1], [c.x, 0.03, c.z], [-Q, 0, 0]); m.castShadow = m.receiveShadow = false; m.renderOrder = 2; giros.push(m) }
    for (const [de, ate] of f.corredeiras ?? []) fita(r.slice(de * 2, ate * 2 + 1), q => [canto(q, -q[2] / 2 + 0.4, 0.025), canto(q, q[2] / 2 - 0.4, 0.025), 2.5], new THREE.MeshBasicMaterial(dupla({ map: espuma, transparent: true, depthWrite: false })), false).renderOrder = 2
    for (const [de, ate, lado] of f.cercas ?? []) for (let s = de; s < ate; s++) { const q = lugar(f, s + 0.5), c = lugar(f, s + 0.5, lado * (q.larg / 2 - 0.15)), g = grupo(mundo, [c.x, 0, c.z]); g.rotation.y = c.dir + lado * Q; espinheiro(g, 1.06, [1]) }
    for (const [s, lat, meio, seg] of f.barras ?? []) { const c = lugar(f, s, lat), g = grupo(mundo, [c.x, 0, c.z]); espinheiro(g, meio * 2, [-1, 1]); peca(g, G.disco, pintar('#fff7ec'), [0.36, 0.7, 0.36], [0, 0.3, 0]); peca(g, G.bola, pintar('#e23b30'), [0.3, 0.3, 0.3], [0, 0.72, 0]); barras.push({ g, seg }) }
    for (const [s, lat] of f.setas ?? []) { const c = lugar(f, s, lat), g = grupo(mundo, [c.x, 0.05, c.z]); g.rotation.y = c.dir; const m = peca(g, G.placa, new THREE.MeshBasicMaterial({ map: chevron, transparent: true, depthWrite: false }), [2.8, 2.8, 1], [0, 0, 0], [-Q, 0, 0]); m.castShadow = m.receiveShadow = false; m.renderOrder = 3 }
    for (const [s, tam] of f.saltos ?? []) {
      const ini = Math.round((s + 1.4) * 2), fim = Math.round((s + tam - 1.6) * 2), ilha = r.slice(ini, fim + 1)
      fita(ilha, q => [canto(q, -q[2] / 2 - 0.1, MARGEM + 0.02), canto(q, q[2] / 2 + 0.1, MARGEM + 0.02)], new THREE.MeshLambertMaterial(dupla({ color: barro })))
      for (const q of [ilha[0], ilha.at(-1)]) fita([[-1], [1]], ([u]) => [canto(q, u * q[2] / 2, MARGEM + 0.02), canto(q, u * q[2] / 2, -0.2)], new THREE.MeshLambertMaterial(dupla({ color: barro })))
      for (let i = 0; i < 7; i++) { const k = ilha[2 + i * 5 % (ilha.length - 4)], p = canto(k, (i / 6 - 0.5) * (k[2] - 2), MARGEM + 0.1); moitas.push([p[0], p[1] + 0.1, p[2], 0.4, 0.36, 0.4, i, i]) }
      const c = lugar(f, s + 0.6), g = grupo(mundo, [c.x, 0.34, c.z]), t = grupo(g); g.rotation.y = c.dir; t.rotation.x = 0.36
      peca(t, G.cubo, pintar('#c98a4a'), [c.larg - 0.3, 0.12, 2.4], [0, 0, 0])
      for (let i = -1; i <= 1; i++) { const m = peca(t, G.placa, new THREE.MeshBasicMaterial({ map: chevron, transparent: true, depthWrite: false }), [2, 2, 1], [i * c.larg * 0.3, 0.07, 0], [-Q, 0, 0]); m.castShadow = m.receiveShadow = false }
    }
    for (const v of f.ventos ?? []) {
      const m = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false })
      sopros.push({ v, m, riscos: [...Array(18)].map((_, i) => { const p = peca(mundo, G.cubo, m, [1.5, 0.03, 0.07], [0, 0.7 + (i % 5) * 0.35, 0]); p.castShadow = false; return { p, s: v[0] + acaso() * (v[1] - v[0]), lat: (acaso() - 0.5) * 9 } }) })
    }
    ;(f.feijoes ?? []).forEach(([s, lat]) => { const c = lugar(f, s, lat), g = grupo(mundo, [c.x, 0, c.z]), lata = pronta(g, 'feijao', null, [0, 0.15, 0], 0.85); peca(g, G.argola, pintar('#ffc21f'), [0.42, 0.42, 0.42], [0, 0.06, 0], [Q, 0, 0]); latas.push({ g, lata }) })
    for (const s of f.pontos.slice(1)) {
      const cor = new THREE.MeshLambertMaterial({ color: '#ffc21f' })
      descartar.push(cor)
      for (const lado of [-1, 1]) { const q = lugar(f, s), c = lugar(f, s, lado * (q.larg / 2 - 0.35)); peca(mundo, G.disco, pintar('#fff7ec'), [0.08, 1.9, 0.08], [c.x, 0.9, c.z]); peca(mundo, G.bola, cor, [0.3, 0.3, 0.3], [c.x, 1.95, c.z]); peca(mundo, G.argola, cor, [0.3, 0.3, 0.3], [c.x, 0.05, c.z], [Q, 0, 0]) }
      portoes.push(cor)
    }
    const fim = lugar(f, L - 1), arco = grupo(mundo, [fim.x, 0, fim.z]), m = fim.larg / 2 - 0.1
    arco.rotation.y = fim.dir
    for (const s of [-1, 1]) { peca(arco, G.disco, pintar('#e23b30'), [0.18, 4.2, 0.18], [s * m, 2.1, 0]); peca(arco, G.bola, pintar('#ffc21f'), [0.34, 0.34, 0.34], [s * m, 4.3, 0]) }
    peca(arco, G.cubo, new THREE.MeshLambertMaterial({ map: faixa }), [m * 2, 1.15, 0.12], [0, 3.5, 0])
    pronto = false
  }

  // ---------- Fumacinha, respingo e confete ----------
  const MAX = 220, pedacos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ emissive: '#555555' }), MAX), vivos = [], molde = new THREE.Object3D()
  pedacos.frustumCulled = false
  for (let i = 0; i < MAX; i++) pedacos.setColorAt(i, new THREE.Color('#fff'))
  cena.add(pedacos)
  const nova = a => { if (vivos.length >= MAX) vivos.shift(); vivos.push({ peso: 9, total: a.vida, ...a, cor: new THREE.Color(a.cor) }) }
  function soltar(quantos, x, y, z, tons, forca = 3, tamanho = 0.12, vida = 0.6) {
    if (calmo) quantos = Math.ceil(quantos / 4)
    for (let i = 0; i < quantos; i++) nova({ x, y, z, vx: (Math.random() - 0.5) * forca * 2, vy: Math.random() * forca * 1.3, vz: (Math.random() - 0.5) * forca * 2, vida, tamanho: tamanho * (0.6 + Math.random() * 0.8), cor: tons[Math.random() * tons.length | 0] })
  }

  // ---------- Boia e gente ----------
  const boia = grupo(cena), bolha = pronta(boia, 'boia'), pessoas = new Map()
  const tonto = new THREE.SpriteMaterial({ map: textura(96, 96, g => { g.font = '72px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('😵', 48, 52) }), toneMapped: false })
  function gente(lista) { // [{ id, nome, boneco }], na ordem dos lugares da boia
    const jeitoDe = ({ id, nome, boneco }, i) => [nome, boneco, boneco?.[2] ? corDoTerno(boneco[2]) : ROUPAS[i % 4]].join('|')
    for (const [id, p] of pessoas) { const i = lista.findIndex(l => l.id === id); if (i < 0 || jeitoDe(lista[i], i) !== p.jeito) { p.raiz.removeFromParent(); p.nome.material.map.dispose(); p.nome.material.dispose(); for (const t of Object.values(p.b.tintas)) t.dispose(); pessoas.delete(id) } }
    lista.forEach((l, i) => {
      let p = pessoas.get(l.id)
      if (!p) {
        const raiz = grupo(boia), corpo = grupo(raiz), b = piloto(corpo, l.id, l.boneco?.[2] ? corDoTerno(l.boneco[2]) : ROUPAS[i % 4], 0.82, [0, 0, 0], 'borda', l.boneco), nome = new THREE.Sprite(nomeTex(l.nome)), zonzo = new THREE.Sprite(tonto)
        nome.scale.set(1.7, 0.319, 1); nome.position.y = 2.12; zonzo.scale.setScalar(0.7); zonzo.position.y = 2.6
        raiz.add(nome, zonzo)
        pessoas.set(l.id, p = { raiz, corpo, b, nome, zonzo, jeito: jeitoDe(l, i), dir: 0, volume: 0, fala: 0, solta: 0, sopro: 0 })
      }
      const [x, z] = assento(i, lista.length)
      p.raiz.position.set(x, 0.36, z); p.gas = GASES[i % 4]
    })
  }

  let est = null, v = { x: 0, z: 0, a: 0 }, pronto = false, sala = true, painel = [0, 0], tremor = 0, cam = { x: 0, z: 0, longe: 12, dir: 0 }, rastro = 0
  const fora = { quadro() {} }, relogio = new THREE.Clock(), tamanho = new THREE.Vector2(), ponto = new THREE.Vector3()
  let soma = 0, quadros = 0, degrau = 0
  renderer.setAnimationLoop(() => {
    const bruto = relogio.getDelta(), dt = Math.min(bruto, 0.25), t = relogio.elapsedTime, l = canvas.clientWidth, h = canvas.clientHeight
    renderer.getSize(tamanho)
    if (tamanho.x !== l || tamanho.y !== h) renderer.setSize(l, h, false)
    fora.quadro(dt, t)
    // PC engasgando: baixa a qualidade sozinho, um degrau por vez
    if (bruto < 0.5 && !document.hidden) { soma += bruto; quadros++ }
    if (soma > 2.5) { if (soma / quadros > 0.027 && degrau < 3) { degrau++; renderer.setPixelRatio(Math.min(devicePixelRatio, [2, 1, 1, 0.75][degrau])); if (degrau === 2) sol.castShadow = false } soma = quadros = 0 }
    if (!fase || !est) return

    const k = pronto ? Math.min(1, dt * (est.direto ? 40 : 14)) : 1, furada = est.espera > 0, q = furada ? 1 - est.espera / 1.9 : 0, vel = Math.hypot(est.vx, est.vz)
    v.x += (est.x - v.x) * k; v.z += (est.z - v.z) * k; v.a += (est.a - v.a) * k
    ondas.offset.y = -t * 0.07; espuma.offset.y = -t * 0.5
    const u = est.ar > 0 ? 1 - est.ar / VOO : 0, alto = 4 * u * (1 - u) * 2.3 + (est.ar > 0 ? 0.3 : 0)
    boia.position.set(v.x, (calmo ? 0 : Math.sin(t * 2.1) * 0.05) - q * 0.25 + alto, v.z)
    boia.rotation.set(calmo ? 0 : Math.sin(t * 1.7) * 0.025, v.a, calmo ? 0 : Math.cos(t * 1.4) * 0.025)
    bolha.rotation.y = furada && !calmo ? q * 16 : 0 // furou: gira murchando
    bolha.scale.set(1 - q * 0.35, 1 - q * 0.75, 1 - q * 0.35)
    if (furada && Math.random() < dt * 30) nova({ x: v.x, y: 0.3, z: v.z, vx: (Math.random() - 0.5) * 5, vy: 2, vz: (Math.random() - 0.5) * 5, vida: 0.5, tamanho: 0.16, cor: '#ffffff' })
    est.g.forEach(g => {
      const p = pessoas.get(g.id)
      if (!p) return
      p.dir = suaviza(p.dir, g.dir, pronto ? Math.min(1, dt * (est.direto ? 30 : 16)) : 1)
      p.raiz.rotation.y = p.dir
      p.solta += ((g.solta ? 1 : 0) - p.solta) * Math.min(1, dt * 12)
      const treme = calmo ? 0 : p.solta * 0.035
      p.corpo.position.set((Math.random() - 0.5) * treme, (est.venceu && !calmo ? Math.abs(Math.sin(t * 8 + p.raiz.position.x)) * 0.4 : 0) + 4 * q * (1 - q) * (calmo ? 0.4 : 2), (Math.random() - 0.5) * treme + q * 2.6)
      p.corpo.rotation.set(-0.12 - p.solta * 0.3, furada && !calmo ? q * 9 : 0, g.susto && !calmo ? Math.sin(t * 9) * 0.16 : 0)
      const s = 1 + (1 - p.solta) * g.gas * 0.1
      p.corpo.scale.set(s, 1, s) // barriga cheia de gás
      p.fala += (Math.min(1, p.volume * 9) - p.fala) * Math.min(1, dt * 16)
      p.b.boca.scale.y = 0.004 + Math.max(p.fala, p.solta * 0.6) * 0.04
      p.b.cabeca.rotation.x = -0.1
      p.zonzo.visible = g.susto > 0
      p.sopro += dt * (g.solta ? 26 : 0) * (calmo ? 0.3 : 1)
      while (p.sopro > 1) {
        p.sopro--
        p.corpo.localToWorld(ponto.set(0, 0.28, 0.4))
        const a = v.a + p.dir + (Math.random() - 0.5) * 0.5, f = 2.6 + Math.random() * 2
        nova({ x: ponto.x, y: ponto.y, z: ponto.z, vx: Math.sin(a) * f, vy: 0.5 + Math.random() * 0.5, vz: Math.cos(a) * f, vida: 0.9, tamanho: 0.2 + Math.random() * 0.15, peso: 0, cor: p.gas })
      }
    })
    rastro += vel * dt * (calmo || furada ? 0 : 5)
    while (rastro > 1) { rastro--; if (est.ar > 0) continue; const a = Math.random() * 7; nova({ x: v.x + Math.cos(a) * RAIO, y: 0.05, z: v.z + Math.sin(a) * RAIO, vx: 0, vy: 0.5, vz: 0, vida: 0.5, tamanho: 0.1, peso: 2, cor: '#ffffff' }) }

    for (const b of bichos) {
      const c = coisaEm(fase, b.a, est.t), onda = calmo ? 0 : Math.sin(t * 2 + b.a[0]) * 0.07
      b.g.position.set(c.x, onda, c.z)
      if (b.tipo === 'ourico') { b.g.children[0].position.y = 0.3; b.g.children[0].rotation.y = Math.sin(t * 0.8 + b.a[0]) * 0.5 + Math.PI }
      else {
        const ida = Math.cos(est.t / b.a[4] * Math.PI * 2), quer = c.dir - Math.sign(ida) * Q
        if (b.tipo === 'jacare') b.g.children[0].rotation.y = b.vira = b.vira === null ? quer : suaviza(b.vira, quer, Math.min(1, dt * 4)) + (calmo ? 0 : Math.sin(t * 5) * 0.004)
        else { b.g.rotation.y = c.dir + Q; b.g.children[0].rotation.x = Math.sin(est.t / b.a[4] * Math.PI * 2) * b.a[3] / b.a[2] }
      }
    }
    for (const { g, seg } of barras) g.rotation.y = anguloDaBarra(seg, est.t)
    for (const m of giros) m.rotation.z += dt * 2.4
    latas.forEach(({ g, lata }, i) => { g.visible = !(est.comidos & 1 << i); lata.rotation.y = t * 1.4; g.position.y = calmo ? 0 : Math.sin(t * 2.4 + i) * 0.08 })
    for (const s of sopros) {
      const forca = ventoAgora(s.v, est.t), w = Math.sign(s.v[2])
      s.m.opacity = Math.min(0.7, Math.abs(forca) * 0.6)
      for (const r of s.riscos) { r.lat += (forca * 5 + w * 0.5) * dt; if (Math.abs(r.lat) > 5) r.lat = -w * 5; const c = lugar(fase, r.s, r.lat); r.p.position.x = c.x; r.p.position.z = c.z; r.p.rotation.y = c.dir }
    }
    portoes.forEach((m, i) => { m.color.set(est.ck > i ? '#38a84f' : '#ffc21f') })

    for (let i = 0; i < MAX; i++) {
      const a = vivos[i]
      if (a) {
        a.vida -= dt; a.vy -= a.peso * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt
        const u = a.vida / a.total
        if (!a.peso) { a.vx *= 1 - dt * 3; a.vz *= 1 - dt * 3 }
        molde.position.set(a.x, a.y, a.z); molde.scale.setScalar(Math.max(0, a.tamanho * (a.peso ? u : Math.sin(Math.min(1, 1.15 - u) * Math.PI) * 1.5))); pedacos.setColorAt(i, a.cor)
      } else molde.scale.setScalar(0)
      molde.updateMatrix(); pedacos.setMatrixAt(i, molde.matrix)
    }
    for (let i = vivos.length - 1; i >= 0; i--) if (vivos[i].vida <= 0) vivos.splice(i, 1)
    pedacos.instanceMatrix.needsUpdate = pedacos.instanceColor.needsUpdate = true

    // ---------- Câmera: baixa, atrás da boia, olhando rio abaixo ----------
    const adiante = lugar(fase, est.i / 2 + 7), aqui = lugar(fase, est.i / 2), querLonge = sala ? 8 : l > h ? 9.6 : 13, kc = pronto ? Math.min(1, dt * 3.5) : 1
    const rumo = sala ? 0 : Math.atan2(-(adiante.x - aqui.x), -(adiante.z - aqui.z))
    cam.dir = pronto ? suaviza(cam.dir, rumo, Math.min(1, dt * 1.8)) : rumo
    cam.x += (v.x - cam.x) * Math.min(1, kc * 2); cam.z += (v.z - cam.z) * Math.min(1, kc * 2); cam.longe += (querLonge - cam.longe) * kc
    tremor = Math.max(0, tremor - dt)
    const tx = tremor && !calmo ? (Math.random() - 0.5) * tremor * 0.5 : 0
    camera.aspect = l / h
    if (sala) camera.setViewOffset(l, h, -painel[0] / 2, painel[1] / 2, l, h); else camera.clearViewOffset()
    const sx = Math.sin(cam.dir), cz = Math.cos(cam.dir), tras = cam.longe * (sala ? 0.83 : 0.86), frente = sala ? 0 : 3.4
    camera.position.set(cam.x + sx * tras + tx, cam.longe * (sala ? 0.55 : 0.66), cam.z + cz * tras)
    camera.lookAt(cam.x - sx * frente + tx, 0.8, cam.z - cz * frente)
    camera.updateProjectionMatrix()
    sol.target.position.set(cam.x, 0, cam.z - 2)
    sol.position.set(cam.x + 7, 18, cam.z + 5)
    pronto = true
    renderer.render(cena, camera)
  })

  return {
    fora, montarFase, gente, soltar,
    // s = estado das contas; direto = sou eu que faço a conta
    estado(s, direto = false) { if (est && Math.hypot(est.x - s.x, est.z - s.z) > 4) pronto = false; est = Object.assign(Object.create(null), s, { direto }) },
    sala(sim) { sala = sim; pronto = false },
    volume(id, n) { const p = pessoas.get(id); if (p) p.volume = n },
    rumo: () => cam.dir, // para onde a câmera olha: W é sempre para a frente na tela
    painel: (l, h) => { painel = [l, h] },
    tremer: n => { tremor = n },
    foto: () => { renderer.render(cena, camera); return canvas.toDataURL('image/jpeg', 0.9) }
  }
}
