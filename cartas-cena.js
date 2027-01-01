// A mesa 3D das Cartas Caóticas. Os bonecos são os mesmos dos outros jogos (kart-cena.js).
import { THREE, FONTE, corDoTerno } from './cena.js?v=13'
import { peca, caixa, grupo, pintar, aceso, G, nomeTex, piloto, CORES as ROUPAS } from './kart-cena.js?v=6'
import { corDe, valorDe, PULA, INVERTE, MAIS2, CORINGA, MAIS4 } from './cartas-regras.js?v=1'

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, Q = Math.PI / 2
export const TONS = ['#e8432f', '#ffbf1f', '#3aa84a', '#4a6fe8']
const FRUTA = ['🍅', '🍌', '🥬', '🫐'] // o desenho no canto ajuda quem não separa bem as cores
const TINTA = '#542b1a'

// ---------- Desenho das cartas ----------
const redondo = (g, x, y, l, a, r) => { g.beginPath(); g.roundRect(x, y, l, a, r) }
function seta(g, x, y, r, de, ate) { // arco com ponta
  g.beginPath(); g.arc(x, y, r, de, ate); g.stroke()
  const px = x + Math.cos(ate) * r, py = y + Math.sin(ate) * r
  g.save(); g.translate(px, py); g.rotate(ate + Q); g.beginPath(); g.moveTo(r * 0.5, 0); g.lineTo(-r * 0.15, -r * 0.42); g.lineTo(-r * 0.15, r * 0.42); g.fill(); g.restore()
}
function simbolo(g, v, x, y, t) {
  g.save()
  g.lineWidth = t * 0.15; g.lineCap = 'round'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'
  if (v === PULA) { g.beginPath(); g.arc(x, y, t * 0.36, 0, 7); g.moveTo(x - t * 0.25, y + t * 0.25); g.lineTo(x + t * 0.25, y - t * 0.25); g.stroke() }
  else if (v === INVERTE) { seta(g, x, y, t * 0.34, 0.35, Math.PI * 0.8); seta(g, x, y, t * 0.34, 0.35 + Math.PI, Math.PI * 1.8) }
  else { g.font = `900 ${t}px ${FONTE}`; g.fillText(v === MAIS2 ? '+2' : v === MAIS4 ? '+4' : String(v), x, y + t * 0.06); if (v === 6 || v === 9) g.fillRect(x - t * 0.26, y + t * 0.42, t * 0.52, t * 0.07) }
  g.restore()
}
const prontas = new Map()
export function imagemDaCarta(c) { // c = -1: as costas
  if (prontas.has(c)) return prontas.get(c)
  const k = document.createElement('canvas'), g = k.getContext('2d'), L = k.width = 200, A = k.height = 300, v = valorDe(c), coringa = corDe(c) === 4
  g.fillStyle = TINTA; redondo(g, 0, 0, L, A, 30); g.fill()
  g.fillStyle = '#fff9ea'; redondo(g, 6, 6, L - 12, A - 12, 25); g.fill()
  const fundo = c < 0 ? '#8b4fd0' : coringa ? '#3a2a4a' : TONS[corDe(c)]
  g.save(); redondo(g, 17, 17, L - 34, A - 34, 17); g.clip()
  g.fillStyle = fundo; g.fillRect(0, 0, L, A)
  g.fillStyle = 'rgba(255,255,255,.13)'
  for (let i = -3; i < 5; i++) { g.beginPath(); g.moveTo(i * 60, A); g.lineTo(i * 60 + 30, A); g.lineTo(i * 60 + 190, 0); g.lineTo(i * 60 + 160, 0); g.fill() }
  g.restore()
  // miolo: uma mancha de molho
  const mancha = (r, cor) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, d = r * (1 + 0.09 * Math.sin(a * 8)); g.lineTo(L / 2 + Math.cos(a) * d, A / 2 + Math.sin(a) * d * 1.12) } g.fill() }
  mancha(75, TINTA); mancha(68, '#fff9ea')
  if (c < 0) { g.save(); g.translate(L / 2, A / 2); g.rotate(-0.2); g.fillStyle = TINTA; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 33px ${FONTE}`; g.fillText('CARTAS', 0, -14); g.font = `900 24px ${FONTE}`; g.fillText('CAÓTICAS', 0, 16); g.restore() }
  else {
    if (coringa) { TONS.forEach((t, i) => { g.fillStyle = t; g.beginPath(); g.moveTo(L / 2, A / 2); g.arc(L / 2, A / 2, 56, i * Q - Q, i * Q); g.fill() }); if (v === MAIS4) { g.fillStyle = '#fff9ea'; g.beginPath(); g.arc(L / 2, A / 2, 37, 0, 7); g.fill() } }
    g.fillStyle = g.strokeStyle = coringa ? TINTA : fundo
    if (v !== CORINGA) { if (!coringa) { g.lineWidth = 9; g.strokeStyle = TINTA; } simbolo(Object.assign(g, { strokeStyle: g.fillStyle }), v, L / 2, A / 2, coringa ? 50 : v > 9 ? 80 : 104) }
    g.fillStyle = g.strokeStyle = '#fff9ea'
    for (const s of [0, 1]) {
      g.save(); g.translate(L / 2, A / 2); g.rotate(s * Math.PI); g.translate(-L / 2, -A / 2)
      if (v !== CORINGA) simbolo(g, v, 45, 46, 40)
      if (!coringa) { g.font = '27px sans-serif'; g.textAlign = 'center'; g.fillText(FRUTA[corDe(c)], L - 42, 54) }
      g.restore()
    }
  }
  prontas.set(c, k)
  return k
}

export function criarPalco(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.15
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60)
  cena.background = new THREE.Color('#33265e')
  const luz = new THREE.SpotLight('#ffe2b0', 120, 0, 0.95, 0.5)
  luz.position.set(0, 7.5, 0.6)
  luz.castShadow = true
  luz.shadow.mapSize.set(1024, 1024)
  luz.shadow.normalBias = 0.03
  const frente = new THREE.DirectionalLight('#fff0dc', 1.1)
  frente.position.set(1, 3, 6)
  cena.add(new THREE.HemisphereLight('#efe6ff', '#8a5a6a', 1.5), luz, luz.target, frente)

  // ---------- Salinha ----------
  const TAMPO = 1.02, RAIO = 1.75
  peca(cena, G.prato, pintar('#a8683a'), [14, 0.1, 14], [0, -0.05, 0])
  peca(cena, G.prato, pintar('#d9402f'), [3.5, 0.02, 3.5], [0, 0.01, 0]); peca(cena, G.prato, pintar('#ffcb5a'), [3.25, 0.02, 3.25], [0, 0.015, 0]); peca(cena, G.prato, pintar('#d9402f'), [3.05, 0.02, 3.05], [0, 0.02, 0])
  for (let i = 0; i < 24; i++) { // parede de madeira em volta
    const a = i / 24 * Math.PI * 2
    if (Math.cos(a) > 0.3) continue // do lado da câmera fica aberto
    const t = caixa(cena, pintar(i % 2 ? '#5a3f8a' : '#654797'), [1.86, 4.6, 0.2], [Math.sin(a) * 7, 2.2, Math.cos(a) * 7], 0.05); t.rotation.y = a
    const r = caixa(cena, pintar('#3a2a5e'), [1.9, 0.4, 0.3], [Math.sin(a) * 6.95, 0.2, Math.cos(a) * 6.95], 0.05); r.rotation.y = a
  }
  const lampadas = []
  for (let f = 0; f < 4; f++) for (let i = 0; i <= 9; i++) { // varal de luzinhas
    const a = f * Q + i / 10 * Q
    if (Math.cos(a) > 0.3) continue
    const h = 4.2 - Math.sin(i / 9 * Math.PI) * 0.75
    const m = peca(cena, G.bolinha, aceso(TONS[(f + i) % 4]), [0.1, 0.13, 0.1], [Math.sin(a) * 6.4, h, Math.cos(a) * 6.4]); m.castShadow = false; lampadas.push(m)
  }
  for (let i = 0; i < 4; i++) { // quadros de naipe
    const a = Math.PI + (i - 1.5) * 0.62, q = grupo(cena, [Math.sin(a) * 6.75, 2.45, Math.cos(a) * 6.75]); q.rotation.y = a + Math.PI
    caixa(q, pintar('#ffcb5a'), [1.3, 1.8, 0.1], [0, 0, 0], 0.05)
    const t = new THREE.CanvasTexture(imagemDaCarta(i * 20 + [7, 11, 12, 10][i])); t.colorSpace = THREE.SRGBColorSpace
    peca(q, G.placa, new THREE.MeshLambertMaterial({ map: t, transparent: true }), [1.08, 1.6, 1], [0, 0, 0.06])
  }
  const feltro = peca(cena, G.prato, pintar('#2f8a5a'), [RAIO, 0.1, RAIO], [0, TAMPO - 0.05, 0])
  feltro.castShadow = true
  const borda = peca(cena, new THREE.TorusGeometry(RAIO, 0.11, 12, 64), pintar('#8a4f28'), [1, 1, 1], [0, TAMPO - 0.03, 0], [Q, 0, 0])
  borda.castShadow = true
  peca(cena, G.disco, pintar('#6b3d22'), [0.26, 1, 0.26], [0, 0.5, 0]); peca(cena, G.disco, pintar('#8a4f28'), [0.85, 0.12, 0.85], [0, 0.06, 0])
  // setas que rodam no sentido do jogo e anel da cor que vale
  const roda = grupo(cena, [0, TAMPO + 0.006, 0]), corVale = new THREE.MeshBasicMaterial({ color: '#fff' })
  for (let i = 0; i < 3; i++) {
    const s = grupo(roda); s.rotation.y = i * Math.PI * 2 / 3
    const arco = peca(s, new THREE.RingGeometry(0.96, 1.04, 24, 1, 0, 1.35), corVale, [1, 1, 1], [0, 0, 0], [-Q, 0, 0]), forma = new THREE.Shape([[0, 0.15], [0.26, 0], [0, -0.15]].map(p => new THREE.Vector2(...p)))
    const ponta = peca(s, new THREE.ShapeGeometry(forma), corVale, [1, 1, 1], [Math.cos(1.33), 0.001, -Math.sin(1.33)], [-Q, 0, 1.33 + Q])
    for (const m of [arco, ponta]) m.castShadow = m.receiveShadow = false
  }

  // ---------- Cartas ----------
  const naipes = new Map(), LC = 0.3, AC = 0.45, folha = new THREE.PlaneGeometry(1, 1)
  const rosto = c => naipes.get(c) ?? naipes.set(c, (() => { const t = new THREE.CanvasTexture(imagemDaCarta(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5 }) })()).get(c)
  function carta(pai, c) { // frente para +z, costas para -z
    const g = grupo(pai)
    const f = peca(g, folha, rosto(c), [LC, AC, 1], [0, 0, 0.001]), t = peca(g, folha, rosto(-1), [LC, AC, 1], [0, 0, -0.001], [0, Math.PI, 0])
    f.receiveShadow = t.receiveShadow = false
    return g
  }
  const monte = grupo(cena, [-0.42, TAMPO, 0]), pilha = grupo(cena, [0.3, TAMPO, 0])
  let alturaMonte = null, mesaVista = [], voando = []
  function arrumarMonte(q) {
    const n = Math.max(0, Math.min(14, Math.ceil(q / 6)))
    if (n === alturaMonte) return
    alturaMonte = n
    monte.clear()
    for (let i = 0; i < n; i++) { const k = carta(monte, -1); k.rotation.set(Q, 0, (i % 3 - 1) * 0.04); k.position.y = 0.008 + i * 0.014 }
  }
  const torto = i => Math.sin(i * 12.9898) * 0.5
  function arrumarPilha(mesa) {
    const ver = mesa.slice(-7), ini = mesa.length - ver.length
    pilha.clear()
    ver.forEach((c, i) => { const k = carta(pilha, c); k.rotation.set(-Q, 0, torto(ini + i)); k.position.set(torto(ini + i + 7) * 0.08, 0.008 + i * 0.008, torto(ini + i + 13) * 0.08) })
    mesaVista = mesa
  }

  // ---------- Gente ----------
  const pessoas = new Map()
  let eu = null, sala = true, painel = [0, 0], vez = null, sentido = 1, tremor = 0
  function lugarDe(i, n, comigo) { // 0 = eu, perto da câmera; o próximo fica à minha esquerda
    if (!comigo) return -i / n * Math.PI * 2 + Math.PI
    return i === 0 ? 0 : n === 2 ? Math.PI : -(1.02 + (i - 1) / (n - 2) * (Math.PI * 2 - 2.04))
  }
  const corDaPessoa = (id, boneco) => boneco?.[2] ? corDoTerno(boneco[2]) : ROUPAS[[...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) % 9]
  function soltar(p) { p.raiz.removeFromParent(); p.placa.material.map.dispose(); p.placa.material.dispose(); for (const t of Object.values(p.b.tintas)) t.dispose() }
  // lista: [{ id, nome, boneco, cartas }], na ordem da mesa. meu = meu id, quando estou jogando.
  function gente(lista, meu) {
    const i0 = lista.findIndex(p => p.id === meu), n = lista.length
    eu = i0 < 0 ? null : meu
    for (const [id, p] of pessoas) if (!lista.some(l => l.id === id)) { soltar(p); pessoas.delete(id) }
    lista.forEach((l, i) => {
      const jeito = [l.nome, l.boneco, l.cartas].join('|')
      let p = pessoas.get(l.id)
      if (p && p.jeito !== jeito) {
        if (p.quem === l.nome + '|' + l.boneco) { p.placa.material.map.dispose(); p.placa.material.dispose(); p.placa.material = nomeTex(etiqueta(l)); arrumarLeque(p, l.cartas); p.jeito = jeito } else { soltar(p); p = null }
      }
      if (!p) {
        const raiz = grupo(cena), banco = grupo(raiz), b = piloto(raiz, l.id, corDaPessoa(l.id, l.boneco), 0.86, [0, 0.42, 0], 'cartas', l.boneco), placa = new THREE.Sprite(nomeTex(etiqueta(l)))
        peca(banco, G.disco, pintar('#d9402f'), [0.4, 0.1, 0.4], [0, 0.4, 0]); peca(banco, G.disco, pintar('#d8dae2'), [0.06, 0.36, 0.06], [0, 0.18, 0]); peca(banco, G.disco, pintar('#d8dae2'), [0.3, 0.04, 0.3], [0, 0.02, 0])
        placa.scale.set(1.7, 0.319, 1); placa.position.y = 2.42; raiz.add(placa)
        p = { raiz, b, placa, leque: grupo(raiz, [0, 1.32, -0.58]), quem: l.nome + '|' + l.boneco, jeito, volume: 0, fala: 0, pulo: 0, fase: i }
        arrumarLeque(p, l.cartas)
        pessoas.set(l.id, p)
      }
      p.ang = lugarDe(i0 < 0 ? i : (i - i0 + n) % n, n, i0 >= 0)
      p.raiz.position.set(Math.sin(p.ang) * 2.5, 0, Math.cos(p.ang) * 2.5)
      p.raiz.rotation.y = p.ang
      p.raiz.visible = l.id !== eu
    })
  }
  const etiqueta = l => l.nome + (l.cartas === undefined ? '' : `  ·  ${l.cartas}`)
  function arrumarLeque(p, q = 0) {
    p.leque.clear()
    const n = Math.min(q, 14), abre = Math.min(0.17, 1.5 / Math.max(1, n))
    for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * abre, k = carta(p.leque, -1); k.position.set(-Math.sin(a) * -0.55, Math.cos(a) * 0.55 - 0.55, -0.004 * i); k.rotation.z = -a }
    p.leque.rotation.x = -0.18
  }
  // ---------- Cartas voando ----------
  function voar(c, de, para, atraso, fim) { if (calmo) return fim?.(); const g = carta(cena, c); g.visible = false; voando.push({ g, de, para, t: -atraso, fim }) }
  const maoDe = id => { const p = pessoas.get(id); return id === eu || !p ? new THREE.Vector3(0, 1, 2.9) : new THREE.Vector3(Math.sin(p.ang) * 1.8, 1.45, Math.cos(p.ang) * 1.8) }
  const noMonte = new THREE.Vector3(-0.42, TAMPO + 0.2, 0), naPilha = new THREE.Vector3(0.3, TAMPO + 0.08, 0)

  // ---------- Confete ----------
  const MAX = 160, papel = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }), MAX), vivos = [], molde = new THREE.Object3D()
  papel.frustumCulled = false
  for (let i = 0; i < MAX; i++) papel.setColorAt(i, new THREE.Color('#fff'))
  cena.add(papel)
  function confete(quantos, onde, tons = TONS, forca = 3) {
    if (calmo) quantos /= 5
    for (let i = 0; i < quantos; i++) { if (vivos.length >= MAX) vivos.shift(); vivos.push({ x: onde.x, y: onde.y, z: onde.z, vx: (Math.random() - 0.5) * forca, vy: Math.random() * forca * 1.3, vz: (Math.random() - 0.5) * forca, vida: 1.6, r: Math.random() * 6, cor: new THREE.Color(tons[Math.random() * tons.length | 0]) }) }
  }

  const fora = { quadro() {} }, relogio = new THREE.Clock(), tamanho = new THREE.Vector2(), cam = new THREE.Vector3(0, 4, 5), alvo = new THREE.Vector3()
  let soma = 0, quadros = 0, degrau = 0, pronto = false
  renderer.setAnimationLoop(() => {
    const bruto = relogio.getDelta(), dt = Math.min(bruto, 0.1), t = relogio.elapsedTime, l = canvas.clientWidth, h = canvas.clientHeight
    renderer.getSize(tamanho)
    if (tamanho.x !== l || tamanho.y !== h) renderer.setSize(l, h, false)
    fora.quadro(dt, t)
    if (bruto < 0.5 && !document.hidden) { soma += bruto; quadros++ }
    if (soma > 2.5) { if (soma / quadros > 0.027 && degrau < 3) { degrau++; renderer.setPixelRatio(Math.min(devicePixelRatio, [2, 1, 1, 0.75][degrau])); if (degrau === 2) luz.castShadow = false } soma = quadros = 0 }
    for (const [id, p] of pessoas) {
      p.fala += (Math.min(1, p.volume * 9) - p.fala) * Math.min(1, dt * 16)
      p.b.boca.scale.y = 0.004 + p.fala * 0.04
      const minha = id === vez
      p.pulo = Math.max(0, p.pulo - dt)
      p.raiz.position.y = calmo ? 0 : Math.abs(Math.sin(p.pulo * 12)) * p.pulo * 0.25
      p.b.cabeca.rotation.set(minha ? 0.16 : 0.02, Math.sin(t * 0.7 + p.fase * 2) * 0.16, minha && !calmo ? Math.sin(t * 5) * 0.07 : 0)
      p.leque.position.y = 1.32 + (minha && !calmo ? Math.sin(t * 5) * 0.03 : 0)
      const s = minha ? 1.16 + Math.sin(t * 5) * 0.05 : 1
      p.placa.scale.set(1.7 * s, 0.319 * s, 1)
      p.placa.material.color.set(minha ? '#ffe14a' : '#ffffff')
    }
    roda.visible = !sala
    roda.scale.set(1, 1, sentido)
    roda.rotation.y += dt * 0.5 * sentido
    lampadas.forEach((m, i) => m.scale.setScalar(0.1 + (calmo ? 0 : Math.sin(t * 2.5 + i * 1.7) * 0.018)))
    for (let i = voando.length - 1; i >= 0; i--) {
      const v = voando[i], k = Math.min(1, (v.t += dt) / 0.38)
      if (k < 0) continue
      const s = 1 - (1 - k) ** 2
      v.g.visible = true
      v.g.position.copy(v.de).lerp(v.para, s); v.g.position.y += Math.sin(k * Math.PI) * 0.45
      v.g.rotation.set(-Q * s, 0, (1 - s) * 5)
      if (k === 1) { v.g.removeFromParent(); voando.splice(i, 1); v.fim?.() }
    }
    for (let i = 0; i < MAX; i++) {
      const a = vivos[i]
      if (a) { a.vida -= dt; a.vy -= 4 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; molde.position.set(a.x, a.y, a.z); molde.rotation.set(a.r + t * 4, a.r * 2 + t * 3, 0); molde.scale.setScalar(Math.max(0, Math.min(0.09, a.vida * 0.2))); papel.setColorAt(i, a.cor) } else molde.scale.setScalar(0)
      molde.updateMatrix(); papel.setMatrixAt(i, molde.matrix)
    }
    for (let i = vivos.length - 1; i >= 0; i--) if (vivos[i].vida <= 0) vivos.splice(i, 1)
    papel.instanceMatrix.needsUpdate = papel.instanceColor.needsUpdate = true

    // ---------- Câmera: do meu lugar; na sala, de frente para a turma ----------
    const em = l < h, larg = l - painel[0]
    camera.aspect = l / h
    if (sala) camera.setViewOffset(l, h, -painel[0] / 2, painel[1] / 2, l, h); else camera.setViewOffset(l, h, 0, h * (em ? 0.06 : 0.1), l, h)
    const longe = sala ? 8 * Math.max(1, h / Math.max(200, larg) * 0.8, h / Math.max(120, h - painel[1]) * 0.65) : (eu ? 6.4 : 6.8) * (em ? 2 : 1)
    alvo.set(calmo ? 0 : Math.sin(t * 0.25) * 0.05, 1.0, 0).multiplyScalar(1)
    const quer = new THREE.Vector3(0, sala ? longe * 0.46 : longe * 0.5, longe * (sala ? 0.9 : 0.84)).add({ x: 0, y: 0.6, z: 0 }), k = pronto ? Math.min(1, dt * 4) : 1
    cam.lerp(quer, k)
    tremor = Math.max(0, tremor - dt)
    camera.position.copy(cam)
    if (tremor && !calmo) camera.position.add({ x: (Math.random() - 0.5) * tremor * 0.3, y: (Math.random() - 0.5) * tremor * 0.3, z: 0 })
    camera.lookAt(alvo)
    camera.updateProjectionMatrix()
    pronto = true
    renderer.render(cena, camera)
  })
  arrumarMonte(80)

  return {
    fora, gente, imagemDaCarta,
    sala(sim) { sala = sim; if (sim) { vez = null; for (const v of voando.splice(0)) v.g.removeFromParent() } },
    // Arruma a mesa. lance = a última jogada, para animar
    mesa(p, lance) {
      vez = p.fim ? null : p.ordem[p.vez]; sentido = p.sentido
      corVale.color.set(TONS[p.cor])
      arrumarMonte(p.monte.length)
      if (!lance) return arrumarPilha(p.mesa)
      if (lance.t === 'jogou') { const m = [...p.mesa]; voar(lance.c, maoDe(lance.de), naPilha, 0, () => arrumarPilha(m)) } else if (mesaVista.length !== p.mesa.length) arrumarPilha(p.mesa)
      const q = pessoas.get(lance.t === 'pegou' ? lance.alvo : lance.de)
      if (lance.t === 'comprou' || lance.t === 'pegou') for (let i = 0; i < Math.min(8, lance.q); i++) voar(-1, noMonte, maoDe(lance.t === 'pegou' ? lance.alvo : lance.de), i * 0.12)
      if (q && lance.t !== 'passou') q.pulo = 0.5
    },
    festa(id) { const o = maoDe(id).clone(); o.y += 0.6; confete(90, o, [...TONS, '#fff'], 4); const p = pessoas.get(id); if (p) p.pulo = 2.5 },
    confete: () => confete(24, naPilha),
    volume(id, n) { const p = pessoas.get(id); if (p) p.volume = n },
    painel: (l, h) => { painel = [l, h] },
    tremer: n => { tremor = n },
    foto: () => { renderer.render(cena, camera); return canvas.toDataURL('image/jpeg', 0.9) }
  }
}
