import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'

const OLHOS = 1.65
const CORES_PAPEL = { juiz: 0x18151c, promotor: 0x8e2430, advogado: 0x24508e, reu: 0xe8791f, jurado: 0x3c7a50 }
const CORES_LIVRES = [0x7b5ea7, 0x3f8f8b, 0xb8863b, 0xa84f6d, 0x5574b8, 0x6f8f3f]
const PELES = [0xf0c8a0, 0xd9a066, 0xa86b3c, 0x6e4427]
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches

// Lugar de cada papel: [x, z, direção]. Direção 0 olha para o juiz.
const LUGARES = {
  juiz: [[0, -9.5, Math.PI]],
  reu: [[-5.2, -5.4, Math.PI * 1.15]],
  promotor: [[3, 1.1, 0]],
  advogado: [[-3, 1.1, 0]],
  jurado: [7, 8.7].flatMap(x => [-5.8, -4.2, -2.6, -1].map(z => [x, z, Math.PI / 2]))
}

function textura(largura, altura, repetir, desenhar) {
  const c = document.createElement('canvas')
  c.width = largura
  c.height = altura
  desenhar(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (repetir) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repetir)
  }
  return t
}

function madeira(cor, veio, repetir) {
  return new THREE.MeshStandardMaterial({
    roughness: 0.55,
    map: textura(256, 256, repetir, g => {
      g.fillStyle = cor
      g.fillRect(0, 0, 256, 256)
      g.strokeStyle = veio
      for (let i = 0; i < 70; i++) {
        g.globalAlpha = 0.08 + Math.random() * 0.22
        g.lineWidth = 1 + Math.random() * 2
        const y = Math.random() * 256
        g.beginPath()
        g.moveTo(0, y)
        g.bezierCurveTo(80, y + 6, 170, y - 6, 256, y)
        g.stroke()
      }
    })
  })
}

export function criarCena(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15

  const cena = new THREE.Scene()
  cena.background = new THREE.Color(0x1d1411)
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 80)
  camera.rotation.order = 'YXZ'

  // --- Tribunal ---
  const escura = madeira('#5a3320', '#2c150b', [1, 1])
  const clara = madeira('#8a5634', '#4b2914', [1, 1])
  const parede = new THREE.MeshStandardMaterial({ color: 0xe2d3b8, roughness: 0.95 })
  const marmore = new THREE.MeshStandardMaterial({ color: 0xefe8dc, roughness: 0.35 })
  const ouro = new THREE.MeshStandardMaterial({ color: 0xe0ad45, roughness: 0.3, metalness: 0.75 })
  const tapete = new THREE.MeshStandardMaterial({ color: 0x7c1f2a, roughness: 1 })
  const obstaculos = []

  function caixa(l, a, p, material, x, y, z, solido = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(l, a, p), material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    cena.add(m)
    if (solido) obstaculos.push([x - l / 2, x + l / 2, z - p / 2, z + p / 2])
    return m
  }

  const piso = new THREE.MeshStandardMaterial({
    roughness: 0.3,
    map: textura(256, 256, [10, 12], g => {
      g.fillStyle = '#d9cdb9'
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = '#a8957c'
      g.fillRect(0, 0, 128, 128)
      g.fillRect(128, 128, 128, 128)
    })
  })
  caixa(20, 0.2, 24, piso, 0, -0.1, 0)
  caixa(2.4, 0.03, 15, tapete, 0, 0.01, 4.5)
  const teto = new THREE.MeshStandardMaterial({ color: 0xc9b592, emissive: 0x8a7350, emissiveIntensity: 0.55, roughness: 1 })
  caixa(20, 0.3, 24, teto, 0, 8.15, 0).castShadow = false
  for (const z of [-9, -3, 3, 9]) caixa(20, 0.3, 0.5, clara, 0, 7.9, z).castShadow = false
  caixa(20, 8, 0.3, parede, 0, 4, -12.1)
  caixa(20, 8, 0.3, parede, 0, 4, 12.1)
  for (const lado of [-1, 1]) {
    caixa(0.3, 8, 24, parede, lado * 10.1, 4, 0).castShadow = false
    caixa(0.12, 2, 24, escura, lado * 9.9, 1, 0)
    for (const z of [-9, -3, 3, 9]) {
      caixa(0.5, 8, 0.7, marmore, lado * 9.75, 4, z)
      caixa(0.7, 0.3, 0.9, ouro, lado * 9.7, 7.4, z)
    }
    for (const z of [-6, 0, 6]) {
      const luz = new THREE.MeshBasicMaterial({ color: 0xfff0c8 })
      caixa(0.1, 3.8, 2.2, luz, lado * 9.94, 4.6, z).castShadow = false
      caixa(0.16, 3.8, 0.1, escura, lado * 9.9, 4.6, z)
      caixa(0.16, 0.1, 2.2, escura, lado * 9.9, 4.6, z)
    }
  }
  caixa(20, 2, 0.12, escura, 0, 1, -11.9)
  caixa(20, 2, 0.12, escura, 0, 1, 11.9)
  caixa(3, 4, 0.2, clara, 0, 2, 11.85)

  // Mesa do juiz, sobre um degrau
  caixa(8, 1.4, 4, escura, 0, 0.7, -10)
  caixa(6.4, 2.1, 0.9, clara, 0, 1.05, -7.9, true)
  caixa(6.8, 0.14, 1.2, escura, 0, 2.14, -7.95)
  for (const x of [-2.1, 0, 2.1]) caixa(1.6, 1.2, 0.06, escura, x, 1.1, -7.42)
  caixa(1.3, 2.4, 0.25, tapete, 0, 2.2, -11.2)
  const martelo = new THREE.Group()
  const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.4, 16), escura)
  cabeca.rotation.z = Math.PI / 2
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8), clara)
  cabo.rotation.x = Math.PI / 2
  cabo.position.z = -0.4
  martelo.add(cabeca, cabo)
  martelo.position.set(1.1, 2.36, -7.7)
  cena.add(martelo)

  // Balança da justiça na parede
  caixa(0.14, 2.3, 0.14, ouro, 0, 5.4, -11.8)
  caixa(2.8, 0.12, 0.12, ouro, 0, 6.4, -11.8)
  caixa(1, 0.14, 0.2, ouro, 0, 4.2, -11.8)
  for (const x of [-1.3, 1.3]) {
    caixa(0.03, 0.9, 0.03, ouro, x, 5.95, -11.8)
    const prato = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.25, 0.18, 24), ouro)
    prato.position.set(x, 5.45, -11.6)
    cena.add(prato)
  }

  // Cercado do réu
  caixa(2.2, 1, 0.12, clara, -5.2, 0.5, -4.4, true)
  caixa(0.12, 1, 2, clara, -6.3, 0.5, -5.4, true)
  caixa(2.4, 0.08, 0.25, escura, -5.2, 1.04, -4.4)

  // Mesas da acusação e da defesa
  for (const x of [-3, 3]) {
    caixa(3, 0.12, 1.2, clara, x, 1, 0, true)
    caixa(2.8, 0.95, 0.1, escura, x, 0.48, -0.5)
    caixa(0.5, 0.05, 0.7, marmore, x + 0.5, 1.08, 0)
    caixa(0.35, 0.16, 0.5, tapete, x - 0.7, 1.13, 0)
  }

  // Cercado do júri
  caixa(0.14, 1, 7, clara, 5.9, 0.5, -3.4, true)
  caixa(0.3, 0.08, 7.2, escura, 5.9, 1.04, -3.4)
  caixa(1.6, 0.4, 7, escura, 9, 0.2, -3.4)

  // Plateia
  for (const lado of [-1, 1]) {
    caixa(7, 0.9, 0.12, clara, lado * 5.4, 0.45, 3.2, true)
    for (const z of [5.4, 7.4, 9.4]) {
      caixa(6.2, 0.14, 0.7, clara, lado * 5.2, 0.5, z, true)
      caixa(6.2, 0.9, 0.12, escura, lado * 5.2, 0.85, z + 0.35)
    }
  }

  cena.add(new THREE.HemisphereLight(0xfff1da, 0x5a3b28, 1.5))
  const sol = new THREE.DirectionalLight(0xffdfae, 2.2)
  sol.position.set(-6, 7.8, 5)
  sol.castShadow = true
  sol.shadow.mapSize.set(2048, 2048)
  sol.shadow.bias = -0.0005
  sol.shadow.normalBias = 0.03
  Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 0.1, far: 35 })
  cena.add(sol)
  const frente = new THREE.DirectionalLight(0xfff1da, 0.9)
  frente.position.set(3, 5, -10)
  cena.add(frente)
  const foco = new THREE.PointLight(0xffc878, 25, 12)
  foco.position.set(0, 5, -6)
  cena.add(foco)

  const altura = (x, z) =>
    Math.abs(x) < 4 && z < -8 ? 1.4 : x > 8.2 && z > -6.9 && z < 0.1 ? 0.4 : 0

  // --- Personagens ---
  const avatares = new Map()

  function placa(texto) {
    const mapa = textura(512, 112, null, g => {
      g.font = '700 54px system-ui, sans-serif'
      const w = Math.min(500, g.measureText(texto).width + 48)
      g.fillStyle = 'rgba(29,20,17,.82)'
      g.beginPath()
      g.roundRect(256 - w / 2, 10, w, 92, 24)
      g.fill()
      g.fillStyle = '#f6ece0'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(texto, 256, 58, 460)
    })
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa }))
    s.scale.set(1.9, 0.415, 1)
    s.position.y = 2.35
    return s
  }

  function avatar(id, nome) {
    let a = avatares.get(id)
    if (!a) {
      const n = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7)
      const corpo = new THREE.Group()
      const roupa = new THREE.MeshStandardMaterial({ color: CORES_LIVRES[n % CORES_LIVRES.length], roughness: 0.8 })
      const pele = new THREE.MeshStandardMaterial({ color: PELES[(n >>> 4) % PELES.length], roughness: 0.7 })
      const preto = new THREE.MeshStandardMaterial({ color: 0x1b1412 })
      const branco = new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 1 })
      const parte = (l, h, p, material, x, y, z, pai = corpo) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), material)
        m.position.set(x, y, z)
        m.castShadow = true
        pai.add(m)
        return m
      }
      const membro = (material, l, h, x, y) => {
        const junta = new THREE.Group()
        junta.position.set(x, y, 0)
        parte(l, h, l, material, 0, -h / 2, 0, junta)
        corpo.add(junta)
        return junta
      }
      parte(0.62, 0.7, 0.34, roupa, 0, 1.05, 0)
      parte(0.12, 0.3, 0.02, branco, 0, 1.24, -0.18)
      const cabecaAvatar = new THREE.Group()
      cabecaAvatar.position.y = 1.66
      corpo.add(cabecaAvatar)
      parte(0.46, 0.46, 0.44, pele, 0, 0, 0, cabecaAvatar)
      const cabelo = parte(0.5, 0.16, 0.48, preto, 0, 0.23, 0.02, cabecaAvatar)
      for (const x of [-0.11, 0.11]) {
        parte(0.09, 0.11, 0.02, branco, x, 0.05, -0.225, cabecaAvatar)
        parte(0.045, 0.06, 0.02, preto, x, 0.045, -0.237, cabecaAvatar)
      }
      const boca = parte(0.17, 0.03, 0.02, preto, 0, -0.12, -0.225, cabecaAvatar)
      const peruca = new THREE.Group()
      parte(0.56, 0.2, 0.54, branco, 0, 0.23, 0.02, peruca)
      for (const x of [-0.27, 0.27]) parte(0.09, 0.5, 0.42, branco, x, -0.05, 0.05, peruca)
      peruca.visible = false
      cabecaAvatar.add(peruca)
      const bracos = [membro(roupa, 0.18, 0.62, -0.41, 1.36), membro(roupa, 0.18, 0.62, 0.41, 1.36)]
      const pernas = [membro(preto, 0.24, 0.72, -0.16, 0.72), membro(preto, 0.24, 0.72, 0.16, 0.72)]
      corpo.position.set(0, 0, 3.8)
      cena.add(corpo)
      a = { corpo, roupa, corLivre: roupa.color.getHex(), cabeca: cabecaAvatar, cabelo, peruca, boca, bracos, pernas, volume: 0, alvo: [0, 3.8, 0, 0], passo: 0 }
      avatares.set(id, a)
    }
    if (a.nome !== nome) {
      a.nome = nome
      if (a.placa) {
        a.corpo.remove(a.placa)
        a.placa.material.map.dispose()
        a.placa.material.dispose()
      }
      a.placa = placa(nome)
      a.corpo.add(a.placa)
    }
  }

  // --- Jogador ---
  const eu = { x: (Math.random() - 0.5) * 2, z: 3 + Math.random() * 1.5, yaw: 0, pitch: 0 }
  let dentro = false, tremor = 0, golpe = 0, y = 0
  const teclas = new Set()
  const analogico = { x: 0, z: 0 }
  const toques = new Map()
  const DIRECOES = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }

  addEventListener('keydown', e => { if (dentro && DIRECOES[e.code]) { teclas.add(e.code); e.preventDefault() } })
  addEventListener('keyup', e => teclas.delete(e.code))
  addEventListener('blur', () => teclas.clear())

  canvas.addEventListener('pointerdown', e => {
    if (!dentro) return
    canvas.setPointerCapture(e.pointerId)
    toques.set(e.pointerId, { anda: e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.4, x: e.clientX, y: e.clientY })
  })
  canvas.addEventListener('pointermove', e => {
    const t = toques.get(e.pointerId)
    if (!t) return
    if (t.anda) {
      analogico.x = THREE.MathUtils.clamp((e.clientX - t.x) / 50, -1, 1)
      analogico.z = THREE.MathUtils.clamp((e.clientY - t.y) / 50, -1, 1)
      return
    }
    eu.yaw -= (e.clientX - t.x) * 0.005
    eu.pitch = THREE.MathUtils.clamp(eu.pitch - (e.clientY - t.y) * 0.005, -1.2, 1.2)
    t.x = e.clientX
    t.y = e.clientY
  })
  const soltar = e => {
    if (toques.get(e.pointerId)?.anda) analogico.x = analogico.z = 0
    toques.delete(e.pointerId)
  }
  canvas.addEventListener('pointerup', soltar)
  canvas.addEventListener('pointercancel', soltar)

  const bate = (x, z) => Math.abs(x) > 9.4 || Math.abs(z) > 11.4 ||
    obstaculos.some(([x0, x1, z0, z1]) => x > x0 - 0.35 && x < x1 + 0.35 && z > z0 - 0.35 && z < z1 + 0.35)

  function andar(dt) {
    let dx = analogico.x, dz = analogico.z
    for (const t of teclas) { dx += DIRECOES[t][0]; dz += DIRECOES[t][1] }
    const tamanho = Math.hypot(dx, dz)
    if (tamanho < 0.1) return
    const v = 3.6 * dt / Math.max(1, tamanho)
    const s = Math.sin(eu.yaw), c = Math.cos(eu.yaw)
    const nx = eu.x + (dx * c + dz * s) * v
    const nz = eu.z + (dz * c - dx * s) * v
    if (!bate(nx, eu.z)) eu.x = nx
    if (!bate(eu.x, nz)) eu.z = nz
  }

  const relogio = new THREE.Clock()
  renderer.setAnimationLoop(() => {
    const dt = Math.min(relogio.getDelta(), 0.05)
    const t = relogio.elapsedTime
    const l = canvas.clientWidth, h = canvas.clientHeight
    const alvo = renderer.getSize(new THREE.Vector2())
    if (alvo.x !== l || alvo.y !== h) {
      renderer.setSize(l, h, false)
      camera.aspect = l / h
      camera.updateProjectionMatrix()
    }

    if (dentro) {
      andar(dt)
      y += (altura(eu.x, eu.z) - y) * Math.min(1, dt * 10)
      tremor = Math.max(0, tremor - dt)
      const sacode = calmo ? 0 : tremor * 0.12
      camera.position.set(eu.x + (Math.random() - 0.5) * sacode, y + OLHOS + (Math.random() - 0.5) * sacode, eu.z)
      camera.rotation.set(eu.pitch, eu.yaw, 0)
    } else {
      const giro = calmo ? 0 : Math.sin(t * 0.15) * 3
      camera.position.set(giro, 3.4, 8.5)
      camera.lookAt(0, 2.6, -9)
    }

    golpe = Math.max(0, golpe - dt)
    martelo.position.y = 2.36 + Math.abs(Math.sin(golpe * 8)) * 0.6

    for (const a of avatares.values()) {
      const k = Math.min(1, dt * 12)
      const [ax, az, yaw, pitch] = a.alvo
      const p = a.corpo.position
      const distancia = Math.hypot(ax - p.x, az - p.z)
      if (distancia > 4) p.set(ax, 0, az)
      p.x += (ax - p.x) * k
      p.z += (az - p.z) * k
      p.y += (altura(p.x, p.z) - p.y) * k
      a.corpo.visible = !dentro || Math.hypot(p.x - eu.x, p.z - eu.z) > 0.6
      const giro = yaw - a.corpo.rotation.y
      a.corpo.rotation.y += Math.atan2(Math.sin(giro), Math.cos(giro)) * k
      a.cabeca.rotation.x += (pitch * 0.6 - a.cabeca.rotation.x) * k
      const anda = distancia > 0.04 ? 0.7 : 0
      a.passo += dt * 10
      const perna = Math.sin(a.passo) * anda
      a.pernas[0].rotation.x = perna
      a.pernas[1].rotation.x = -perna
      const fala = Math.min(1, a.volume * 9)
      a.boca.scale.y += (1 + fala * 5 - a.boca.scale.y) * Math.min(1, dt * 18)
      a.bracos[0].rotation.x = -perna + (fala > 0.12 ? 0.9 + Math.sin(t * 7) * 0.35 : 0)
      a.bracos[1].rotation.x = perna + (fala > 0.12 ? 0.6 + Math.cos(t * 6) * 0.35 : 0)
    }
    renderer.render(cena, camera)
  })

  return {
    eu,
    avatar,
    entrar() { dentro = true },
    irPara(papel, indice) {
      const lista = LUGARES[papel]
      const [x, z, yaw] = lista[indice % lista.length]
      Object.assign(eu, { x, z, yaw, pitch: 0 })
    },
    mover(id, posicao) {
      const a = avatares.get(id)
      if (a) a.alvo = posicao
    },
    volume(id, v) {
      const a = avatares.get(id)
      if (a) a.volume = v
    },
    papel(id, papel) {
      const a = avatares.get(id)
      if (!a) return
      a.roupa.color.setHex(CORES_PAPEL[papel] ?? a.corLivre)
      a.peruca.visible = papel === 'juiz'
      a.cabelo.visible = papel !== 'juiz'
    },
    remover(id) {
      const a = avatares.get(id)
      if (!a) return
      cena.remove(a.corpo)
      a.placa.material.map.dispose()
      a.corpo.traverse(o => { o.geometry?.dispose(); o.material?.dispose() })
      avatares.delete(id)
    },
    martelar() { tremor = 0.5; golpe = 0.78 }
  }
}
