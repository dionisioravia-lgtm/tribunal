// Mundo 3D do Ninho Caótico, visto de cima e meio de lado. Bonecos e peças vêm do kart-cena.js (os mesmos de todos os jogos).
import { THREE, corDoTerno } from './cena.js?v=15'
import { peca, caixa, grupo, pintar, G, nomeTex, piloto, pronta, forma } from './kart-cena.js?v=7'
import { ALTURA, NINHO, BRACO, tomateEm, rolantesEm, ventoEm, noPiso } from './ninho-fisica.js?v=2'

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, Q = Math.PI / 2
export const ROUPAS = ['#e23b30', '#2f6fe0', '#38a84f', '#8b4fd0']
const aro = new THREE.TorusGeometry(1, 0.13, 8, 26)

function fazerNinho(pai) {
  const g = pronta(pai, 'ninho', '#c08a4a'), aviso = new THREE.MeshLambertMaterial({ color: '#c08a4a', vertexColors: true })
  for (const m of g.children) if (m.material.color.getHexString() !== 'ffffff') m.material = aviso // só a palha de cima fica vermelha
  return { g, aviso }
}
const fazerOvo = pai => pronta(pai, 'ovo')

export function criarPalco(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.15
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.5, 200)
  cena.background = new THREE.Color('#5fb0a0')
  cena.fog = new THREE.Fog('#5fb0a0', 26, 62)
  const sol = new THREE.DirectionalLight('#fff0d0', 2.4)
  sol.castShadow = true
  sol.shadow.mapSize.set(1024, 1024)
  sol.shadow.normalBias = 0.04
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 })
  cena.add(new THREE.HemisphereLight('#fff8ec', '#a9b0a0', 2), sol, sol.target)

  // ---------- Fase ----------
  let fase = null, mundo = null, rolos = [], toras = [], sopros = [], bandeiras = [], mae = null, salvo = 0
  function montarFase(f) {
    if (fase === f) return
    fase = f
    mundo?.traverse(o => { if (o.isInstancedMesh) o.dispose() })
    mundo?.removeFromParent()
    mundo = grupo(cena)
    rolos = []; toras = []; sopros = []; bandeiras = []; salvo = 0
    const espalhar = (g, lista, tons, sombra) => {
      const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: !!g.attributes.color }), lista.length), o = new THREE.Object3D()
      lista.forEach(([x, y, z, l, a, p, t = 0, giro = 0], i) => { o.position.set(x, y, z); o.scale.set(l, a, p); o.rotation.y = giro; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(tons[t % tons.length])) })
      m.receiveShadow = true; m.castShadow = sombra; m.frustumCulled = false
      mundo.add(m)
    }
    const quadros = new Map(), tocos = [], tabuas = [], beiradas = []
    for (const [x0, z0, x1, z1] of f.piso) {
      const ponte = x1 - x0 < 2.5, l = x1 - x0, p = z1 - z0
      peca(mundo, G.cubo, pintar('#8a5a34'), [l, 1.1, p], [(x0 + x1) / 2, -0.62, (z0 + z1) / 2])
      if (ponte) for (let z = z0 + 0.25; z < z1; z += 0.5) tabuas.push([(x0 + x1) / 2, 0, z, l + 0.12, 1, 1.06, Math.abs(Math.round(z * 2))])
      else {
        peca(mundo, G.cubo, pintar('#7cc752'), [l, 0.14, p], [(x0 + x1) / 2, -0.07, (z0 + z1) / 2]).castShadow = false
        for (let x = Math.ceil(x0); x + 1 <= x1 + 0.01; x++) for (let z = Math.ceil(z0); z + 1 <= z1 + 0.01; z++) if ((x + z) % 2) quadros.set(x + ',' + z, [x + 0.5, 0.004, z + 0.5, 1, 0.01, 1])
      }
      // grama caindo nas beiradas que dão para o vazio
      if (!ponte) for (const [lado, de, ate, fixo, giro] of [[0, x0, x1, z1, 0], [0, x0, x1, z0, Math.PI], [1, z0, z1, x1, Q], [1, z0, z1, x0, -Q]]) { const n = Math.round(ate - de), passo = (ate - de) / n, fora = giro === 0 || giro === Q ? 0.6 : -0.6; for (let i = 0; i < n; i++) { const q = de + (i + 0.5) * passo, [x, z] = lado ? [fixo, q] : [q, fixo]; if (!noPiso(f, x + (lado ? fora : 0), z + (lado ? 0 : fora))) beiradas.push([x, -0.05, z, passo, 1, 1, 0, giro]) } }
      for (let z = z0 + 1; z < z1; z += 9) tocos.push([(x0 + x1) / 2, -7, z, Math.min(1.2, l * 0.35), 12, Math.min(1.2, l * 0.35)])
    }
    espalhar(G.cubo, [...quadros.values()], ['#8ad45f'], false)
    if (tabuas.length) espalhar(forma('tabua'), tabuas, ['#c98f52', '#b67c42'], false)
    espalhar(forma('beirada'), beiradas, ['#7cc752'], false)
    espalhar(G.tronco, tocos, ['#7a4b2a'], false)
    // Lá embaixo: as copas das outras árvores
    let semente = 5
    const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647 }, copas = [], fundoZ = Math.min(...f.piso.map(r => r[1]))
    for (let i = 0; i < 230; i++) { const r = 2.6 + acaso() * 2.6; copas.push([-34 + acaso() * 72, -10.5 - acaso() * 3, 16 - acaso() * (40 - fundoZ), r, r * 0.8, r, i]) }
    espalhar(forma('copa'), copas, ['#2f8f58', '#3ca564', '#58b85e', '#278052'], false)
    const flores = []
    for (let i = 0; i < 260 && flores.length < 46; i++) { const x = -6 + acaso() * 16, z = 4 + acaso() * (fundoZ - 4); if (noPiso(f, x - 0.5, z) && noPiso(f, x + 0.5, z) && !f.piso.some(r => r[2] - r[0] < 2.5 && x > r[0] - 1 && x < r[2] + 1 && z > r[1] && z < r[3])) flores.push([x, 0.03, z, 0.14, 0.14, 0.14, i, i]) }
    if (flores.length) espalhar(forma('flor'), flores, ['#ffffff', '#ffe27a', '#ff9ac4'], false)

    const pedras = [], moitas = []
    for (const [x, z, r] of f.pedras ?? []) pedras.push([x, 0.12, z, r * 1.06, 0.56, r * 1.06, 0, x + z], [x + r * 0.75, 0.05, z + r * 0.62, r * 0.32, 0.22, r * 0.3, 0, z])
    if (pedras.length) espalhar(forma('pedra'), pedras, ['#c3c6d4'], true)
    for (const [x0, z0, x1, z1] of f.muros ?? []) {
      const l = x1 - x0, p = z1 - z0
      caixa(mundo, pintar('#2c7d47'), [l * 0.96, 1.3, p * 0.9], [(x0 + x1) / 2, 0.65, (z0 + z1) / 2], 0.25)
      const n = Math.max(1, Math.round(l / 0.75))
      for (let i = 0; i < n; i++) for (const [y, r] of [[0.42, 0.56], [1.12, 0.52]]) moitas.push([x0 + (i + 0.5) * l / n, y, (z0 + z1) / 2, l / n * 0.66, r, p * 0.62, i + (y > 1 ? 1 : 0), i * 2 + y])
    }
    if (moitas.length) espalhar(forma('moita'), moitas, ['#3fa35c', '#37954f', '#46b066'], true)
    for (const a of f.tomates ?? []) {
      const [x, z, r, vai] = a, g = grupo(mundo)
      peca(mundo, G.cubo, pintar('#5d9a3c'), [Math.abs(vai) * 2 + r, 0.02, r * 1.2], [x, 0.012, z]).castShadow = false // a trilha avisa por onde ele passa
      const bola = grupo(g, [0, r, 0])
      pronta(bola, 'tomate', null, [0, 0, 0], r)
      rolos.push({ a, g, bola })
    }
    const tora = (x0, x1, z) => { // tronco deitado com as pontas claras e anéis
      const g = grupo(mundo, [(x0 + x1) / 2, 0.24, z]), r = grupo(g), l = x1 - x0
      peca(r, G.disco, pintar('#a8683a'), [0.24, l - 0.1, 0.24], [0, 0, 0], [0, 0, Q])
      for (const s of [-1, 1]) peca(r, G.disco, pintar('#f0cf95'), [0.19, 0.02, 0.19], [s * (l / 2 - 0.045), 0, 0], [0, 0, Q])
      for (let i = 0; i < l * 1.4; i++) peca(r, G.bolinha, pintar(i % 3 ? '#8a5230' : '#7cc752'), [0.1, 0.05, 0.07], [-l / 2 + 0.3 + i / 1.4, Math.cos(i * 2.4) * 0.22, Math.sin(i * 2.4) * 0.22])
      for (let x = -l / 2 + 0.35; x < l / 2; x += 1.1) peca(r, G.disco, pintar('#ffe9a8'), [0.25, 0.1, 0.25], [x, 0, 0], [0, 0, Q])
      return { g, r }
    }
    for (const [x0, z, x1] of f.toras ?? []) tora(x0, x1, z)
    for (const a of f.rolantes ?? []) toras.push({ a, lista: rolantesEm(a, 0).map(z => tora(a[0], a[1], z)) })
    for (const v of f.ventos ?? []) {
      const [[x0, z0, x1, z1]] = v, m = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false })
      sopros.push({ v, m, riscos: [...Array(16)].map((_, i) => { const s = peca(mundo, G.cubo, m, v[1] ? [1.3, 0.03, 0.06] : [0.06, 0.03, 1.3], [0, 0.5 + (i % 5) * 0.35, 0]); s.castShadow = false; return { s, x: x0 + acaso() * (x1 - x0), z: z0 + acaso() * (z1 - z0) } }) })
    }
    f.volta.slice(1).forEach(([x, z]) => {
      const anel = peca(mundo, aro, new THREE.MeshLambertMaterial({ color: '#ffc21f' }), [1.5, 1.5, 0.35], [x, 0.03, z], [Q, 0, 0])
      bandeiras.push(anel)
    })
    // Chegada: o ninhão da mamãe pássaro
    const [fx, fz] = f.fim, fim = grupo(mundo, [fx, 0, fz])
    pronta(fim, 'ninho', '#c08a4a', [0, 0.42, 0], [2.5, 1.15, 2.5])
    mae = grupo(mundo, [fx, 0.2, fz - 2.1])
    pronta(mae, 'passaro')
    pronto = false
  }

  // ---------- Pedacinhos ----------
  const MAX = 160, pedacos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), MAX), vivos = [], molde = new THREE.Object3D()
  pedacos.frustumCulled = false
  for (let i = 0; i < MAX; i++) pedacos.setColorAt(i, new THREE.Color('#fff'))
  cena.add(pedacos)
  function soltar(quantos, x, y, z, tons, forca = 3, tamanho = 0.12, vida = 0.6) {
    if (calmo) quantos = Math.ceil(quantos / 4)
    for (let i = 0; i < quantos; i++) { if (vivos.length >= MAX) vivos.shift(); vivos.push({ x, y, z, vx: (Math.random() - 0.5) * forca * 2, vy: Math.random() * forca * 1.3, vz: (Math.random() - 0.5) * forca * 2, vida, total: vida, tamanho: tamanho * (0.6 + Math.random() * 0.8), cor: new THREE.Color(tons[Math.random() * tons.length | 0]) }) }
  }

  // ---------- Ninho, ovo e gente ----------
  const ninho = fazerNinho(cena), ovo = fazerOvo(cena), gema = grupo(cena), manga = new THREE.CylinderGeometry(1, 1, 1, 10)
  pronta(gema, 'ovo_quebrado')
  gema.visible = false
  const pessoas = new Map(), base = new THREE.Matrix4(), lado = new THREE.Vector3(), costas = new THREE.Vector3(), ombro = new THREE.Vector3(), mao = new THREE.Vector3(), cima = new THREE.Vector3(0, 1, 0)
  function gente(lista) { // [{ id, nome }], sempre na mesma ordem para todos: a cor sai daí
    for (const [id, p] of pessoas) if (!lista.some(l => l.id === id)) { p.raiz.removeFromParent(); p.nome.material.map.dispose(); for (const b of p.bracos) { b.tubo.removeFromParent(); b.luva.removeFromParent() } pessoas.delete(id) }
    lista.forEach(({ id, nome, boneco }, i) => {
      const cor = boneco?.[2] ? corDoTerno(boneco[2]) : ROUPAS[i % 4], jeito = String(boneco)
      let p = pessoas.get(id)
      if (p && (p.cor !== cor || p.texto !== nome || p.jeito !== jeito)) { gente(lista.filter(l => l.id !== id && pessoas.has(l.id) && lista.indexOf(l) < i)); p = null }
      if (p) return
      const raiz = grupo(cena), b = piloto(raiz, id, cor, 0.95, [0, 0, 0], false, boneco), placa = new THREE.Sprite(nomeTex(nome))
      placa.scale.set(1.9, 0.356, 1); placa.position.y = 2.35; raiz.add(placa)
      const tinta = new THREE.MeshLambertMaterial({ color: cor })
      const bracos = [-1, 1].map(s => ({ s, tubo: peca(cena, manga, tinta, [0.085, 1, 0.085], [0, 0, 0]), luva: pronta(cena, 'mao_borda', cor, [0, 0, 0], [s, 1, 1]) }))
      pessoas.set(id, { raiz, b, nome: placa, texto: nome, jeito, cor, tinta, base: new THREE.Color(cor), bracos, x: 0, z: 0, y: 0, dir: 0, anda: 0, volume: 0, fala: 0, novo: true })
    })
  }

  let est = null, visto = { x: 0, z: 0, ox: 0, oz: 0, puxa: 0, y: 0 }, quebrou = 0, queda = null, pronto = false, sala = true, painel = [0, 0], tremor = 0, cam = { x: 0, z: 0, longe: 12 }
  const verm = new THREE.Color('#ff3b2a'), palha = new THREE.Color('#c08a4a'), fora = { quadro() {} }, relogio = new THREE.Clock(), tamanho = new THREE.Vector2()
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

    const altura = est.g.reduce((s, g) => s + (g.y ?? 0), 0) / (est.g.length || 1) * 0.8
    const k = pronto ? Math.min(1, dt * (est.direto ? 40 : 15)) : 1, v = visto
    v.x += (est.n.x - v.x) * k; v.z += (est.n.z - v.z) * k; v.ox += (est.o.x - v.ox) * k; v.oz += (est.o.z - v.oz) * k; v.puxa += (est.puxa - v.puxa) * k; v.y += (altura - v.y) * k
    const ALTO = ALTURA + v.y
    const caido = est.espera > 0, longeDoMeio = Math.hypot(v.ox, v.oz)
    if (caido && !quebrou) { // começou a cair agora: o ovo sai voando da beirada
      const d = longeDoMeio || 1
      quebrou = t
      queda = { x: v.x + v.ox, y: ALTO + 0.25, z: v.z + v.oz, vx: v.ox / d * 1.8, vy: 2, vz: v.oz / d * 1.8, chao: false }
    }
    if (!caido) { quebrou = 0; queda = null; gema.visible = false }
    const achata = 1 - 0.55 * v.puxa, treme = longeDoMeio > 0.4 && !calmo ? Math.sin(t * 40) * 0.02 : 0
    ninho.g.position.set(v.x + treme, ALTO, v.z)
    ninho.g.scale.set(1 + v.puxa * 0.12, achata, 1 + v.puxa * 0.12)
    ninho.g.rotation.set(caido ? 0 : v.oz * 0.45, 0, caido ? 0 : -v.ox * 0.45)
    ninho.aviso.color.copy(palha).lerp(verm, THREE.MathUtils.clamp((longeDoMeio - 0.3) * 4, 0, 1))
    if (queda) {
      if (!queda.chao) {
        queda.vy -= 14 * dt; queda.x += queda.vx * dt; queda.y += queda.vy * dt; queda.z += queda.vz * dt
        ovo.rotation.x += dt * 9; ovo.rotation.z += dt * 6
        if (queda.y < 0.3 && queda.y > -0.6 && noPiso(fase, queda.x, queda.z)) { queda.chao = true; gema.position.set(queda.x, 0, queda.z); gema.visible = true; soltar(22, queda.x, 0.3, queda.z, ['#fff3dc', '#ffb81f', '#fffaf0'], 3, 0.1); fora.splat?.() }
      }
      ovo.visible = !queda.chao && queda.y > -12
      ovo.position.set(queda.x, queda.y, queda.z)
    } else {
      ovo.visible = true
      ovo.position.set(v.x + v.ox, ALTO + (-0.34 + 0.26) * achata + 0.12 + longeDoMeio * longeDoMeio * 0.5, v.z + v.oz)
      ovo.rotation.set(v.oz * 3 + 0.25, 0, -v.ox * 3 + 0.2)
    }

    for (const g of est.g) {
      const p = pessoas.get(g.id)
      if (!p) continue
      const kk = p.novo || !pronto ? 1 : k, ax = p.x, az = p.z
      p.x += (g.x - p.x) * kk; p.z += (g.z - p.z) * kk
      const andou = p.novo ? 0 : Math.hypot(p.x - ax, p.z - az)
      p.novo = false
      p.anda += andou * 5
      p.dir = Math.atan2(p.x - v.x, p.z - v.z)
      const pisou = noPiso(fase, p.x, p.z)
      p.pulo = (p.pulo ?? 0) + ((g.y ?? 0) - (p.pulo ?? 0)) * (est.direto ? 1 : Math.min(1, dt * 22))
      p.y = caido && !pisou ? Math.min(p.y, p.pulo) - dt * 9 : p.pulo
      p.raiz.position.set(p.x, p.y + Math.abs(Math.sin(p.anda)) * 0.09, p.z)
      p.raiz.rotation.set(0, p.dir, Math.sin(p.anda) * 0.06)
      p.fala += (Math.min(1, p.volume * 9) - p.fala) * Math.min(1, dt * 16)
      p.b.boca.scale.y = 0.004 + p.fala * 0.04
      p.b.cabeca.rotation.x = -0.12
      // Os braços vão do ombro até a beirada do ninho: quanto mais longe, mais esticam e afinam
      const c = Math.cos(p.dir), s = Math.sin(p.dir), dist = Math.hypot(p.x - v.x, p.z - v.z), estica = THREE.MathUtils.clamp((dist - BRACO.solto) / (BRACO.max - BRACO.solto), 0, 1)
      p.tinta.color.copy(p.base).lerp(verm, estica > 0.75 ? (estica - 0.75) * 2.4 : 0)
      for (const br of p.bracos) {
        ombro.set(p.x + c * br.s * 0.22, p.raiz.position.y + 0.64, p.z - s * br.s * 0.22)
        const a = p.dir + br.s * 0.5
        mao.set(v.x + Math.sin(a) * (NINHO + 0.1), ALTO - 0.04, v.z + Math.cos(a) * (NINHO + 0.1))
        if (caido) mao.copy(ombro).add({ x: -s * 0.3 + c * br.s * 0.15, y: 0.72, z: -c * 0.3 - s * br.s * 0.15 }) // mãos na cabeça
        br.luva.position.copy(mao)
        const comp = ombro.distanceTo(mao)
        br.tubo.position.copy(ombro).lerp(mao, 0.5)
        br.tubo.scale.set(0.095 - estica * 0.035, comp, 0.095 - estica * 0.035)
        br.tubo.quaternion.setFromUnitVectors(cima, mao.sub(ombro).normalize())
        // a luva segue o braço com as costas da mão para cima
        br.luva.quaternion.setFromRotationMatrix(base.makeBasis(lado.crossVectors(mao, caido ? costas.set(s, 0, c) : cima).normalize(), mao, costas.crossVectors(lado, mao)))
      }
    }

    for (const { a, g, bola } of rolos) { const b = tomateEm(a, est.t); bola.rotation.z = -(b.x - a[0]) / a[2]; g.position.set(b.x, 0, b.z) }
    for (const { a, lista } of toras) rolantesEm(a, est.t).forEach((z, i) => { lista[i].g.position.z = z; lista[i].r.rotation.x = z / 0.24 })
    for (const s of sopros) {
      const [fx, fz] = ventoEm(s.v, est.t), [x0, z0, x1, z1] = s.v[0], forca = Math.hypot(fx, fz)
      s.m.opacity = Math.min(0.75, forca * 0.16)
      for (const r of s.riscos) { r.x += (fx * 1.6 + Math.sign(fx) * 0.5) * dt; r.z += (fz * 1.6 + Math.sign(fz) * 0.5) * dt; if (r.x > x1) r.x = x0; if (r.x < x0) r.x = x1; if (r.z > z1) r.z = z0; if (r.z < z0) r.z = z1; r.s.position.x = r.x; r.s.position.z = r.z }
    }
    bandeiras.forEach((b, i) => { b.material.color.set(est.ck > i ? '#38a84f' : '#ffc21f') })
    if (mae) { mae.position.y = 0.2 + (est.venceu && !calmo ? Math.abs(Math.sin(t * 9)) * 0.5 : Math.sin(t * 2) * 0.03); mae.rotation.z = est.venceu ? Math.sin(t * 9) * 0.15 : 0 }

    for (let i = 0; i < MAX; i++) {
      const a = vivos[i]
      if (a) { a.vida -= dt; a.vy -= 9 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; molde.position.set(a.x, a.y, a.z); molde.scale.setScalar(Math.max(0, a.tamanho * a.vida / a.total)); pedacos.setColorAt(i, a.cor) } else molde.scale.setScalar(0)
      molde.updateMatrix()
      pedacos.setMatrixAt(i, molde.matrix)
    }
    for (let i = vivos.length - 1; i >= 0; i--) if (vivos[i].vida <= 0) vivos.splice(i, 1)
    pedacos.instanceMatrix.needsUpdate = pedacos.instanceColor.needsUpdate = true

    // ---------- Câmera: de cima, com um ângulo, olhando um pouco para a frente ----------
    const abre = Math.max(0, ...est.g.map(g => Math.hypot(g.x - v.x, g.z - v.z))), deitada = l > h
    const querLonge = sala ? 8.5 : (11.5 + abre * 0.9) * (deitada ? 1 : 1.3), kc = pronto ? Math.min(1, dt * 4) : 1
    cam.x += (v.x * 0.85 - cam.x) * kc; cam.z += (v.z - cam.z) * kc; cam.longe += (querLonge - cam.longe) * kc
    tremor = Math.max(0, tremor - dt)
    const tx = tremor && !calmo ? (Math.random() - 0.5) * tremor * 0.5 : 0
    camera.aspect = l / h
    if (sala) camera.setViewOffset(l, h, -painel[0] / 2, painel[1] / 2, l, h); else camera.clearViewOffset()
    camera.position.set(cam.x + tx, cam.longe * (sala ? 0.62 : 0.83), cam.z + cam.longe * (sala ? 0.8 : 0.57) - (sala ? 0 : 1.2))
    camera.lookAt(cam.x + tx, 0.5, cam.z - (sala ? 0 : 1.2))
    camera.updateProjectionMatrix()
    sol.target.position.set(cam.x, 0, cam.z - 2)
    sol.position.set(cam.x + 7, 18, cam.z + 5)
    pronto = true
    renderer.render(cena, camera)
  })

  return {
    fora, montarFase, gente, soltar,
    // s = estado das contas; direto = sou eu que faço a conta
    estado(s, direto = false) { if (est && Math.hypot(est.n.x - s.n.x, est.n.z - s.n.z) > 4) pronto = false; est = { ...s, direto } },
    sala(sim) { sala = sim; pronto = false },
    volume(id, n) { const p = pessoas.get(id); if (p) p.volume = n },
    painel: (l, h) => { painel = [l, h] },
    tremer: n => { tremor = n },
    foto: () => { renderer.render(cena, camera); return canvas.toDataURL('image/jpeg', 0.9) }
  }
}
