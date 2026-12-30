import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'

// Traço do Kitchen Chaos (luz, madeira, bonecos do projeto CozinhaCaotica) num tribunal de verdade.
const OLHOS = 1.65, PE_DIREITO = 5.6, DEGRAU = 0.9
const FONTE = '"Segoe UI Black","Arial Rounded MT Bold","Segoe UI",system-ui,sans-serif'
const AZUL = [0.25, 0.55, 0.95], VERMELHO = [0.93, 0.33, 0.3], VERDE = [0.35, 0.78, 0.4], AMARELO = [1, 0.75, 0.2]
const ROXO = [0.68, 0.42, 0.9], CIANO = [0.2, 0.78, 0.78], ROSA = [0.95, 0.55, 0.75], MARROM = [0.6, 0.45, 0.28]
const CORES_PAPEL = { juiz: ROXO, promotor: VERMELHO, advogado: AZUL, reu: AMARELO, jurado: VERDE }
// Roupa de cada papel: [terno ou toga, gravata]
const ROUPAS = {
  juiz: [[0.15, 0.13, 0.17], [0.62, 0.14, 0.16]],
  promotor: [[0.5, 0.12, 0.15], [0.96, 0.76, 0.3]],
  advogado: [[0.14, 0.25, 0.5], [0.85, 0.24, 0.22]],
  reu: [[0.93, 0.52, 0.16], [0.2, 0.18, 0.2]],
  jurado: [[0.18, 0.4, 0.27], [0.95, 0.8, 0.4]]
}
const TERNOS = [[0.2, 0.22, 0.27], [0.14, 0.2, 0.36], [0.4, 0.27, 0.18], [0.42, 0.44, 0.48], [0.28, 0.17, 0.3]]
const CABELOS = [[0.13, 0.09, 0.08], [0.36, 0.2, 0.11], [0.85, 0.62, 0.28], [0.6, 0.25, 0.1], [0.55, 0.53, 0.52]]
const CORES_LIVRES = [AZUL, VERMELHO, VERDE, AMARELO, ROXO, CIANO, ROSA, MARROM]
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches

// Lugar de cada papel: [x, z, direção]. Direção 0 olha para o juiz.
const LUGARES = {
  juiz: [[0, -9.5, Math.PI]],
  reu: [[-5.2, -5.4, Math.PI * 1.15]],
  promotor: [[3, 1.1, 0]],
  advogado: [[-3, 1.1, 0]],
  jurado: [7, 8.7].flatMap(x => [-5.8, -4.2, -2.6, -1].map(z => [x, z, Math.PI / 2]))
}

// A luz "abraça" o objeto, como no Godot (Lambert Wrap): é o que dá a cara de desenho animado.
THREE.ShaderChunk.lights_lambert_pars_fragment = THREE.ShaderChunk.lights_lambert_pars_fragment.replace(
  'saturate( dot( geometryNormal, directLight.direction ) )',
  'max( 0.0, ( dot( geometryNormal, directLight.direction ) + 0.55 ) / 2.4 )')

const cor = ([r, g, b]) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace)
const glsl = c => `vec3(${cor(c).toArray().map(n => n.toFixed(5))})`

const lisos = new Map()
function liso(...c) {
  if (!lisos.has(c.join())) lisos.set(c.join(), new THREE.MeshLambertMaterial({ color: cor(c) }))
  return lisos.get(c.join())
}
const brilho = (c, forca) => new THREE.MeshBasicMaterial({ color: cor(c).multiplyScalar(forca) })

// Material pintado por fórmula, igual aos .gdshader. vLocal = posição na peça, vMundo = posição na sala.
function pintado(material, codigo) {
  material.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal, vMundo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vLocal = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vMundo = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vLocal, vMundo;
        float acaso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float acaso1(float n) { return fract(sin(n) * 43758.5453); }
        float nuvem(vec2 p) {
          vec2 i = floor(p), f = smoothstep(0.0, 1.0, fract(p));
          return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + 1.0), f.x), f.y);
        }`)
      .replace('#include <color_fragment>', `{ ${codigo} }`)
  }
  material.customProgramCacheKey = () => codigo
  return material
}

const EIXOS = { x: ['vLocal.x', 'vLocal.z + vLocal.y'], y: ['vLocal.y', 'vLocal.x + vLocal.z'], z: ['vLocal.z', 'vLocal.x + vLocal.y'] }
const madeira = (clara, escura, eixo = 'x') => pintado(new THREE.MeshLambertMaterial(), `
  float u = ${EIXOS[eixo][0]}, v = (${EIXOS[eixo][1]}) / 0.18;
  float id = floor(v), fv = fract(v);
  float veio = sin((u + acaso1(id) * 3.0) * 38.0 + sin(u * 7.0 + id) * 2.0) * 0.5 + 0.5;
  vec3 c = mix(${glsl(escura)}, ${glsl(clara)}, 0.55 + 0.35 * veio) * (0.9 + 0.15 * acaso1(id + 7.0));
  float junta = 1.0 - smoothstep(0.0, 0.06, min(fv, 1.0 - fv));
  diffuseColor.rgb = mix(c, ${glsl(escura)} * 0.7, junta * 0.8);`)

const reboco = (c, p = 'vec2(vMundo.x + vMundo.z, vMundo.y)', extra) => pintado(new THREE.MeshLambertMaterial(extra), `
  vec2 p = ${p} * 1.6;
  diffuseColor.rgb = ${glsl(c)} * (0.86 + 0.2 * (nuvem(p) * 0.6 + nuvem(p * 2.3) * 0.4));`)

// Modelos exportados do projeto Godot: [tamanho do cabeçalho][JSON][posições, índices, normais, cores]
async function carregarModelos() {
  const r = await fetch(new URL('./bonecos.bin', import.meta.url))
  if (!r.ok) throw new Error('bonecos.bin: ' + r.status)
  const b = await r.arrayBuffer()
  const inicio = 4 + new DataView(b).getUint32(0, true)
  const linear = Float32Array.from({ length: 256 }, (_, i) => cor([i / 255, 0, 0]).r)
  const modelos = {}
  for (const { modelo, parte, v, i, de } of JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, inicio - 4)))) {
    let o = inicio + de
    const pedaco = (Tipo, n) => {
      const a = new Tipo(b.slice(o, o + n * Tipo.BYTES_PER_ELEMENT))
      o += n * Tipo.BYTES_PER_ELEMENT
      return a
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(pedaco(Int16Array, v * 3), n => n / 10000), 3))
    g.setIndex(new THREE.BufferAttribute(pedaco(Uint16Array, i), 1))
    g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(pedaco(Int8Array, v * 3), n => n / 127), 3))
    g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(pedaco(Uint8Array, v * 3), n => linear[n]), 3))
    ;(modelos[modelo] ??= []).push([parte, g])
  }
  return modelos
}
const modelos = await carregarModelos()
const pintura = new THREE.MeshLambertMaterial({ vertexColors: true })

function modelo(nome, tintas = {}) {
  const g = new THREE.Group()
  for (const [parte, geo] of modelos[nome]) {
    const m = new THREE.Mesh(geo, tintas[parte] ?? pintura)
    m.castShadow = m.receiveShadow = true
    g.add(m)
  }
  return g
}

function textura(largura, altura, desenhar) {
  const c = document.createElement('canvas')
  c.width = largura
  c.height = altura
  desenhar(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export function criarCena(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15

  const cena = new THREE.Scene()
  cena.background = cor([0.55, 0.7, 0.9])
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 60)
  camera.rotation.order = 'YXZ'
  cena.add(camera)

  // --- Peças da sala: iguais com o mesmo material viram um desenho só (leve no celular) ---
  const obstaculos = []
  const lotes = new Map()
  const FORMAS = {
    cubo: new THREE.BoxGeometry(1, 1, 1),
    cilindro: new THREE.CylinderGeometry(1, 1, 1, 20),
    esfera: new THREE.SphereGeometry(1, 16, 10),
    cupula: new THREE.CylinderGeometry(0.07, 0.3, 0.24, 20)
  }
  let base = new THREE.Matrix4()
  function em(x, y, z, giro, montar) {
    const antes = base
    base = antes.clone().multiply(new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z))
    montar()
    base = antes
  }
  function peca(forma, [l, a, p], material, x, y, z, { sombra = true, giro = [0, 0, 0] } = {}) {
    const chave = forma + material.uuid + sombra
    if (!lotes.has(chave)) lotes.set(chave, { forma, material, sombra, lugares: [] })
    lotes.get(chave).lugares.push(base.clone().multiply(new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro)), new THREE.Vector3(l, a, p))))
  }
  const caixa = (l, a, p, material, x, y, z, sombra = true) => peca('cubo', [l, a, p], material, x, y, z, { sombra })
  function solido(l, p, x = 0, z = 0) {
    const b = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, 0, z), new THREE.Vector3(l, 1, p)).applyMatrix4(base)
    obstaculos.push([b.min.x, b.max.x, b.min.z, b.max.z])
  }

  const latao = liso(0.97, 0.76, 0.35), marmore = liso(0.95, 0.92, 0.86)
  const branco = liso(0.97, 0.96, 0.93), preto = liso(0.1, 0.1, 0.1)
  // Mogno: escuro na estrutura, mais claro nas almofadas e tampos
  const mogno = madeira([0.56, 0.3, 0.19], [0.36, 0.17, 0.1])
  const mognoPe = madeira([0.56, 0.3, 0.19], [0.36, 0.17, 0.1], 'y')
  const almofada = madeira([0.7, 0.42, 0.26], [0.5, 0.27, 0.15], 'y')
  const tampo = madeira([0.76, 0.48, 0.3], [0.56, 0.32, 0.18])
  const poste = liso(0.42, 0.21, 0.13)

  // Móvel de tribunal: base e cornija de mogno, painéis em relevo e filete dourado
  function movel(largura, alto, fundo, lados = [1]) {
    const n = Math.max(1, Math.round(largura / 1.05)), m = largura / n, h = alto - 0.3, meio = 0.18 + h / 2
    caixa(largura + 0.06, 0.18, fundo + 0.06, mogno, 0, 0.09, 0)
    caixa(largura - 0.04, h + 0.04, fundo - 0.04, mogno, 0, meio, 0)
    caixa(largura + 0.03, 0.035, fundo + 0.03, latao, 0, alto - 0.12, 0)
    caixa(largura + 0.14, 0.1, fundo + 0.14, tampo, 0, alto - 0.05, 0)
    for (const lado of lados) {
      const z = lado * (fundo / 2 - 0.02)
      for (let i = 0; i <= n; i++) caixa(0.13, h, 0.07, mognoPe, -largura / 2 + 0.065 + (largura - 0.13) * i / n, meio, z)
      for (let i = 0; i < n; i++) {
        const x = -largura / 2 + m * (i + 0.5)
        caixa(m - 0.26, h - 0.18, 0.04, almofada, x, meio, z + lado * 0.01)
        caixa(m - 0.42, h - 0.34, 0.04, mognoPe, x, meio, z + lado * 0.025, false)
      }
    }
    solido(largura, fundo)
  }

  // Cerca de balaústres torneados
  function cerca(largura) {
    caixa(largura, 0.12, 0.2, mogno, 0, 0.06, 0)
    caixa(largura + 0.06, 0.09, 0.24, tampo, 0, 0.94, 0)
    const n = Math.round(largura / 0.3)
    for (let i = 0; i <= n; i++) {
      const x = -largura / 2 + 0.08 + (largura - 0.16) * i / n
      if (i % 6 === 0 || i === n) caixa(0.15, 0.9, 0.15, mognoPe, x, 0.45, 0)
      else {
        peca('cilindro', [0.028, 0.8, 0.028], poste, x, 0.5, 0)
        peca('esfera', [0.055, 0.15, 0.055], poste, x, 0.38, 0)
      }
    }
    solido(largura, 0.2)
  }

  // Letreiro dourado sobre madeira
  function letreiro(texto, l, a, x, y, z, giro = 0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), new THREE.MeshLambertMaterial({
      map: textura(Math.round(l / a * 128), 128, (g, w = g.canvas.width) => {
        g.fillStyle = '#4a2216'
        g.fillRect(0, 0, w, 128)
        g.strokeStyle = '#efbd55'
        g.lineWidth = 7
        g.strokeRect(9, 9, w - 18, 110)
        g.fillStyle = '#ffd977'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = `800 66px ${FONTE}`
        g.fillText(texto, w / 2, 68, w - 50)
      })
    }))
    m.position.set(x, y, z)
    m.rotation.y = giro
    cena.add(m)
  }

  // --- Sala ---
  const piso = pintado(new THREE.MeshStandardMaterial({ roughness: 0.42 }), `
    vec2 id = floor(vMundo.xz), f = fract(vMundo.xz);
    vec2 q = vMundo.xz + acaso(id) * 9.0;
    float veia = smoothstep(0.07, 0.0, abs(nuvem(q * 1.7 + nuvem(q * 4.0)) - 0.5));
    vec3 c = (1.0 - 0.1 * veia) * mix(${glsl([0.98, 0.92, 0.82])}, ${glsl([0.74, 0.56, 0.42])}, mod(id.x + id.y, 2.0)) * (0.95 + 0.07 * acaso(id));
    float g = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
    float borda = fwidth(g);
    diffuseColor.rgb = mix(c, ${glsl([0.82, 0.77, 0.7])}, 1.0 - smoothstep(0.012, 0.028 + borda, g));`)
  const parede = reboco([0.93, 0.85, 0.71])
  const teto = reboco([0.97, 0.92, 0.84], 'vMundo.xz', { emissive: cor([0.8, 0.75, 0.69]), emissiveIntensity: 0.3 })
  const viga = madeira([0.6, 0.36, 0.23], [0.4, 0.21, 0.13], 'z')

  caixa(20, 0.2, 24, piso, 0, -0.1, 0, false)
  caixa(20, 0.2, 24, teto, 0, PE_DIREITO + 0.1, 0, false)
  for (let i = 0; i < 6; i++) caixa(0.22, 0.2, 24, viga, -10 + 20 * (i + 0.5) / 6, PE_DIREITO - 0.1, 0, false)
  for (const [x, z, giro, l] of [[0, -11.95, 0, 20], [0, 11.95, Math.PI, 20], [-9.95, 0, Math.PI / 2, 24], [9.95, 0, -Math.PI / 2, 24]]) {
    em(x, 0, z, giro, () => {
      caixa(l, PE_DIREITO, 0.3, parede, 0, PE_DIREITO / 2, -0.15, false)
      caixa(l, 1.7, 0.04, mogno, 0, 0.85, 0.02, false)
      caixa(l, 0.2, 0.1, mogno, 0, 0.1, 0.05, false)
      caixa(l, 0.1, 0.14, tampo, 0, 1.72, 0.07, false)
      caixa(l, 0.22, 0.16, marmore, 0, PE_DIREITO - 0.3, 0.08, false)
      caixa(l, 0.05, 0.19, latao, 0, PE_DIREITO - 0.44, 0.08, false)
      for (let x = -l / 2 + 0.5; x < l / 2; x++) {
        caixa(0.76, 1.24, 0.04, almofada, x, 0.93, 0.045, false)
        caixa(0.58, 1.06, 0.03, mognoPe, x, 0.93, 0.065, false)
      }
    })
  }

  // Colunas de mármore com capitel dourado
  for (const s of [-1, 1]) for (const z of [-9, -3, 3, 9]) em(s * 9.72, 0, z, 0, () => {
    caixa(0.62, 0.3, 0.72, marmore, 0, 0.15, 0)
    peca('cilindro', [0.23, PE_DIREITO, 0.23], marmore, 0, PE_DIREITO / 2, 0)
    for (const y of [0.36, PE_DIREITO - 0.75]) peca('cilindro', [0.28, 0.1, 0.28], latao, 0, y, 0)
    caixa(0.62, 0.26, 0.72, marmore, 0, PE_DIREITO - 0.56, 0)
  })

  // Lustres
  const lampada = brilho([1, 0.92, 0.76], 2.2)
  for (const x of [-5, 5]) for (const z of [-6, 0, 6]) em(x, PE_DIREITO - 1.15, z, 0, () => {
    peca('cilindro', [0.02, 1.1, 0.02], latao, 0, 0.55, 0, { sombra: false })
    peca('esfera', [0.15, 0.12, 0.15], latao, 0, 0, 0, { sombra: false })
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a)
      peca('cubo', [0.6, 0.035, 0.035], latao, c * 0.3, -0.02, s * 0.3, { giro: [0, -a, 0], sombra: false })
      peca('cilindro', [0.06, 0.05, 0.06], latao, c * 0.6, 0.02, s * 0.6, { sombra: false })
      peca('cilindro', [0.026, 0.16, 0.026], branco, c * 0.6, 0.12, s * 0.6, { sombra: false })
      peca('esfera', [0.045, 0.075, 0.045], lampada, c * 0.6, 0.25, s * 0.6, { sombra: false })
    }
  })

  // Janelões de fim de tarde com cortina
  const vidro = brilho([1, 0.93, 0.8], 1.9)
  const pano = pintado(new THREE.MeshLambertMaterial(), `
    diffuseColor.rgb = ${glsl([0.68, 0.16, 0.16])} * (0.82 + 0.2 * sin(vLocal.x * 55.0));`)
  function janela() {
    const l = 1.7, a = 2.5
    caixa(l, a, 0.02, vidro, 0, 0, 0, false)
    for (const s of [-1, 1]) {
      caixa(l + 0.16, 0.12, 0.08, tampo, 0, s * a / 2, 0.02, false)
      caixa(0.12, a, 0.08, tampo, s * l / 2, 0, 0.02, false)
      caixa(0.46, a + 0.35, 0.12, pano, s * (l / 2 + 0.14), 0.02, 0.1, false)
      caixa(0.48, 0.08, 0.14, latao, s * (l / 2 + 0.14), -0.45, 0.1, false)
    }
    caixa(0.05, a, 0.06, tampo, 0, 0, 0.01, false)
    for (const y of [-0.42, 0.42]) caixa(l, 0.05, 0.06, tampo, 0, y, 0.01, false)
    caixa(l + 1.1, 0.34, 0.18, pano, 0, a / 2 + 0.12, 0.12, false)
    caixa(l + 1.2, 0.07, 0.2, latao, 0, a / 2 + 0.31, 0.12, false)
  }
  for (const z of [-6, 0, 6]) for (const s of [-1, 1]) em(s * 9.93, 3.2, z, -s * Math.PI / 2, janela)
  for (const x of [-5.5, 5.5]) em(x, 3.2, 11.93, Math.PI, janela)

  // Porta dupla e tapete
  for (const s of [-1, 1]) em(s * 0.72, 0, 11.84, Math.PI, () => {
    caixa(1.42, 3, 0.1, mognoPe, 0, 1.5, 0, false)
    for (const [y, a] of [[0.75, 0.95], [2.05, 1.35]]) {
      caixa(1, a, 0.05, almofada, 0, y, 0.05, false)
      caixa(0.78, a - 0.22, 0.05, mognoPe, 0, y, 0.07, false)
    }
    caixa(0.05, 0.4, 0.05, latao, s * 0.6, 1.3, 0.11, false)
  })
  em(0, 0, 11.86, Math.PI, () => {
    for (const s of [-1, 1]) caixa(0.24, 3.1, 0.2, marmore, s * 1.55, 1.55, 0, false)
    caixa(3.6, 0.3, 0.26, marmore, 0, 3.22, 0, false)
    caixa(3.7, 0.06, 0.3, latao, 0, 3.4, 0, false)
  })
  const vermelho = liso(0.7, 0.22, 0.18), creme = liso(0.93, 0.8, 0.55)
  caixa(2.6, 0.012, 13.6, vermelho, 0, 0.006, 4.6, false)
  caixa(2.25, 0.014, 13.25, creme, 0, 0.008, 4.6, false)
  caixa(2, 0.016, 13, vermelho, 0, 0.01, 4.6, false)

  // Mesa do juiz, sobre um degrau de madeira
  caixa(8, DEGRAU, 4, mogno, 0, DEGRAU / 2, -10)
  caixa(8.1, 0.06, 4.1, tampo, 0, DEGRAU - 0.03, -10)
  em(0, 0, -7.6, 0, () => movel(6.4, 1.4, 0.94))
  peca('cilindro', [0.2, 0.05, 0.2], poste, 1.1, 1.425, -7.6)
  const martelo = new THREE.Group()
  const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 20), liso(0.55, 0.33, 0.17))
  cabeca.rotation.z = Math.PI / 2
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.6, 10), liso(0.86, 0.62, 0.38))
  cabo.rotation.x = Math.PI / 2
  cabo.position.z = -0.35
  martelo.add(cabeca, cabo)
  for (const x of [-0.12, 0.12]) {
    const anel = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.116, 0.03, 20), latao)
    anel.rotation.z = Math.PI / 2
    anel.position.x = x
    martelo.add(anel)
  }
  martelo.traverse(o => { o.castShadow = true })
  martelo.position.set(1.1, 1.56, -7.6)
  cena.add(martelo)

  letreiro('JUIZ', 1.5, 0.34, 0, 0.75, -7.02)

  // Painel de mogno com a balança da justiça, atrás do juiz
  em(0, 0, -11.9, 0, () => {
    caixa(4.4, 4.9, 0.1, mognoPe, 0, 2.45, 0)
    caixa(3.7, 2.7, 0.06, almofada, 0, 3.35, 0.05, false)
    caixa(4.6, 0.12, 0.2, latao, 0, 4.94, 0.03)
    for (const s of [-1, 1]) peca('cilindro', [0.17, 4.85, 0.17], marmore, s * 2.3, 2.43, 0.1)
  })
  em(0, 0.55, -11.74, 0, () => {
    caixa(0.12, 1.5, 0.08, latao, 0, 3.05, 0)
    caixa(2.6, 0.1, 0.08, latao, 0, 3.65, 0)
    peca('esfera', [0.12, 0.12, 0.08], latao, 0, 3.82, 0)
    caixa(0.9, 0.12, 0.1, latao, 0, 2.3, 0)
    for (const x of [-1.2, 1.2]) {
      for (const s of [-1, 1]) peca('cubo', [0.02, 0.62, 0.02], latao, x + s * 0.17, 3.33, 0, { giro: [0, 0, s * 0.55] })
      peca('esfera', [0.42, 0.14, 0.12], latao, x, 3.02, 0)
    }
  })

  // Prateleiras: no lugar dos potes, os livros da lei
  const LIVROS = [[0.55, 0.16, 0.14], [0.2, 0.32, 0.5], [0.78, 0.6, 0.3], [0.22, 0.42, 0.28], [0.45, 0.27, 0.18]].map(c => liso(...c))
  for (const s of [-1, 1]) em(s * 6.4, 2.5, -11.77, 0, () => {
    caixa(4, 0.06, 0.34, tampo, 0, 0, 0)
    for (const x of [-1.8, 0, 1.8]) caixa(0.04, 0.2, 0.25, preto, x, -0.11, -0.02)
    for (let x = -1.85, i = s + 1; x < 1.8; i++) {
      const l = 0.09 + (i * 7 % 5) * 0.015, a = 0.34 + (i * 11 % 7) * 0.025
      if (i % 9 !== 8) {
        caixa(l, a, 0.24, LIVROS[(i * 3 + (i >> 2)) % 5], x + l / 2, 0.025 + a / 2, 0)
        caixa(l + 0.004, 0.03, 0.244, creme, x + l / 2, a * 0.8, 0, false)
      }
      x += l + (i % 9 === 8 ? 0.25 : 0.012)
    }
  })

  // Relógio
  em(3.6, 4, -11.92, 0, () => {
    const deitado = { giro: [Math.PI / 2, 0, 0] }
    peca('cilindro', [0.36, 0.05, 0.36], preto, 0, 0, 0.02, deitado)
    peca('cilindro', [0.31, 0.05, 0.31], branco, 0, 0, 0.03, deitado)
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6
      peca('cubo', [0.02, 0.05, 0.01], preto, Math.sin(a) * 0.26, Math.cos(a) * 0.26, 0.06, { giro: [0, 0, -a], sombra: false })
    }
    peca('cubo', [0.02, 0.22, 0.01], preto, 0, 0.1, 0.065, { sombra: false })
    peca('cubo', [0.03, 0.15, 0.01], liso(0.75, 0.2, 0.15), 0.065, 0.035, 0.07, { giro: [0, 0, -1.05], sombra: false })
  })

  // Cercado do réu
  em(-5.2, 0, -4.4, 0, () => cerca(2.3))
  em(-6.35, 0, -5.4, Math.PI / 2, () => cerca(2))
  letreiro('RÉU', 0.9, 0.3, -5.2, 0.55, -4.27)

  // Mesas da acusação e da defesa, com processo, papéis e livros
  const pasta = liso(0.16, 0.34, 0.26)
  for (const [x, nome] of [[3, 'ACUSAÇÃO'], [-3, 'DEFESA']]) {
    em(x, 0, 0, 0, () => {
      movel(3, 1, 1.1, [-1, 1])
      caixa(0.8, 0.025, 0.55, pasta, -0.6, 1.013, 0)
      for (const s of [-1, 1]) caixa(0.33, 0.012, 0.44, branco, -0.6 + s * 0.18, 1.03, 0)
      for (let i = 0; i < 3; i++) caixa(0.5 - i * 0.05, 0.07, 0.36, LIVROS[(i + (x > 0 ? 0 : 1)) % 5], 0.7, 1.035 + i * 0.07, 0)
    })
    letreiro(nome, 1.5, 0.32, x, 0.55, 0.62)
  }

  // Júri
  em(5.9, 0, -3.4, -Math.PI / 2, () => movel(7, 1, 0.5))
  letreiro('JÚRI', 1.2, 0.32, 5.55, 0.55, -3.4, -Math.PI / 2)
  caixa(1.6, 0.4, 7, viga, 9.1, 0.2, -3.4)

  // Plateia
  for (const s of [-1, 1]) {
    em(s * 5.4, 0, 3.2, 0, () => cerca(7.4))
    for (const z of [5.4, 7.4, 9.4]) em(s * 5.2, 0, z, 0, () => {
      caixa(6.2, 0.09, 0.62, tampo, 0, 0.52, 0)
      caixa(6.2, 0.62, 0.08, mogno, 0, 0.82, 0.32)
      caixa(6.3, 0.08, 0.14, tampo, 0, 1.16, 0.33)
      for (const x of [-3.12, 3.12]) caixa(0.1, 1.2, 0.72, mognoPe, x, 0.6, 0.03)
      solido(6.3, 0.75, 0, 0.05)
    })
  }

  // Plantas
  const VERDES = [liso(0.25, 0.55, 0.22), liso(0.32, 0.65, 0.28), liso(0.2, 0.45, 0.18)]
  for (const [x, z] of [[-9.3, -11.3], [9.3, -11.3], [-9.3, 11.3], [9.3, 11.3], [-2.2, 11.3], [2.2, 11.3]]) em(x, 0, z, 0, () => {
    const vaso = modelo('vaso')
    vaso.position.set(x, 0, z)
    cena.add(vaso)
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 2 * i / 9
      peca('esfera', [0.096, 0.224, 0.056], VERDES[i % 3], Math.cos(a) * 0.14, 0.55 + (i % 3) * 0.18, Math.sin(a) * 0.14,
        { giro: [0.4 * Math.cos(a), -a, 0.4 * Math.sin(a)] })
    }
    solido(0.4, 0.4)
  })

  for (const { forma, material, sombra, lugares } of lotes.values()) {
    const m = new THREE.InstancedMesh(FORMAS[forma], material, lugares.length)
    lugares.forEach((l, i) => m.setMatrixAt(i, l))
    m.castShadow = sombra
    m.receiveShadow = true
    cena.add(m)
  }

  // --- Luz de fim de tarde (mesmos números do jogo; three.js conta a luz multiplicada por PI) ---
  cena.add(new THREE.HemisphereLight(cor([0.95, 0.92, 0.9]), cor([0.88, 0.8, 0.72]), 0.5 * Math.PI))
  const sol = new THREE.DirectionalLight(cor([1, 0.8, 0.58]), 0.8 * Math.PI)
  sol.position.set(-14.6, 15.4, 13.2)
  sol.castShadow = true
  sol.shadow.mapSize.set(2048, 2048)
  sol.shadow.intensity = 0.9
  sol.shadow.bias = -0.0005
  sol.shadow.normalBias = 0.03
  Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 13, bottom: -13, near: 1, far: 50 })
  cena.add(sol)
  for (const x of [-5, 5]) for (const z of [-8, 0, 8]) {
    const luz = new THREE.PointLight(cor([1, 0.78, 0.56]), 1.7 * Math.PI, 12, 1.4)
    luz.position.set(x, PE_DIREITO - 1.1, z)
    cena.add(luz)
  }

  const altura = (x, z) =>
    Math.abs(x) < 4 && z < -8 ? DEGRAU : x > 8.3 && z > -6.9 && z < 0.1 ? 0.4 : 0

  // --- Personagens: o boneco do Kitchen Chaos de terno ---
  const avatares = new Map()
  const olhoGeo = new THREE.SphereGeometry(0.032, 16, 12)
  const bolaGeo = new THREE.SphereGeometry(1, 16, 12)
  const olhoCor = liso(0.08, 0.08, 0.09), bocaCor = liso(0.42, 0.15, 0.13), peruca = liso(0.96, 0.95, 0.92)
  const manchaGeo = new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2)
  const manchaMat = new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, opacity: 0.6,
    map: textura(64, 64, g => {
      const d = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      d.addColorStop(0, 'rgba(26,18,13,1)')
      d.addColorStop(0.35, 'rgba(26,18,13,.85)')
      d.addColorStop(0.7, 'rgba(26,18,13,.25)')
      d.addColorStop(1, 'rgba(26,18,13,0)')
      g.fillStyle = d
      g.fillRect(0, 0, 64, 64)
    })
  })

  function soltarPlaca(a) {
    a.corpo.remove(a.placa)
    a.placa.material.map.dispose()
    a.placa.material.dispose()
  }

  // Paletó aparecendo atrás do punho da camisa
  const mangaGeo = new THREE.CylinderGeometry(0.066, 0.07, 0.075, 20).rotateX(Math.PI / 2).translate(0, 0, 0.082)
  mangaGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(mangaGeo.attributes.position.count * 3).fill(1), 3))
  function mao(tinta) {
    const m = modelo('mao')
    const manga = new THREE.Mesh(mangaGeo, tinta)
    manga.scale.y = 0.9
    manga.castShadow = true
    m.add(manga)
    return m
  }

  function vestir(a, papel) {
    const [terno, gravata] = ROUPAS[papel] ?? [a.terno, a.livre]
    a.tintas.avental.color.copy(cor(terno))
    a.tintas.gravata.color.copy(cor(gravata))
    a.toga.visible = a.peruca.visible = papel === 'juiz'
    a.paleto.visible = a.cabelo.visible = papel !== 'juiz'
    placa(a, a.nome, CORES_PAPEL[papel] ?? a.livre)
  }

  // Nome flutuando na cor do papel, com contorno escuro
  function placa(a, nome, tom) {
    if (a.nome === nome && a.tom === tom) return
    if (a.placa) soltarPlaca(a)
    Object.assign(a, { nome, tom })
    a.placa = new THREE.Sprite(new THREE.SpriteMaterial({
      toneMapped: false,
      map: textura(512, 112, g => {
        g.font = `800 56px ${FONTE}`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.lineJoin = 'round'
        g.lineWidth = 16
        g.strokeStyle = 'rgba(38,20,13,.95)'
        g.strokeText(nome, 256, 58, 480)
        g.fillStyle = `rgb(${tom.map(c => Math.round((c + (1 - c) * 0.4) * 255))})`
        g.fillText(nome, 256, 58, 480)
      })
    }))
    a.placa.scale.set(1.7, 0.372, 1)
    a.placa.position.y = 2.32
    a.corpo.add(a.placa)
  }

  function avatar(id, nome) {
    let a = avatares.get(id)
    if (!a) {
      const n = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7)
      const tinta = () => new THREE.MeshLambertMaterial({ vertexColors: true })
      const tintas = { avental: tinta(), gravata: tinta(), cabelo: tinta() }
      tintas.cabelo.color.copy(cor(CABELOS[(n >>> 7) % CABELOS.length]))
      const corpo = new THREE.Group(), boneco = new THREE.Group(), cabeca = new THREE.Group()
      cena.add(corpo)
      corpo.position.set(0, 0, 3.8)
      corpo.add(new THREE.Mesh(manchaGeo, manchaMat), boneco)
      corpo.children[0].position.y = 0.025
      cabeca.position.y = 1.58
      const paleto = modelo('terno', tintas), toga = modelo('toga', tintas)
      boneco.add(paleto, toga, cabeca)

      cabeca.add(modelo('cabeca'))
      const bola = (material, l, h, p, x, y, z, pai = cabeca) => {
        const m = new THREE.Mesh(bolaGeo, material)
        m.scale.set(l, h, p)
        m.position.set(x, y, z)
        m.castShadow = true
        pai.add(m)
        return m
      }
      for (const x of [-0.075, 0.075]) {
        const olho = new THREE.Mesh(olhoGeo, olhoCor)
        olho.position.set(x, 0.04, -0.18)
        cabeca.add(olho)
      }
      const boca = bola(bocaCor, 0.036, 0.001, 0.014, 0, -0.074, -0.186)
      const cabelo = modelo('cabelo_' + (n >>> 4) % 3, tintas), perucaJuiz = new THREE.Group()
      bola(peruca, 0.222, 0.17, 0.215, 0, 0.1, 0.03, perucaJuiz)
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bola(peruca, 0.062, 0.062, 0.085, s * (0.2 + (i % 2) * 0.012), 0.06 - i * 0.085, 0.04, perucaJuiz)
      cabeca.add(cabelo, perucaJuiz)

      const maos = [-1, 1].map(s => {
        const ombro = new THREE.Group(), maozinha = mao(tintas.avental)
        ombro.position.set(s * 0.4, 1.2, 0)
        maozinha.position.y = -0.4
        maozinha.rotation.x = -Math.PI / 2
        maozinha.scale.set(s * 1.15, 1.15, 1.15)
        ombro.add(maozinha)
        boneco.add(ombro)
        return ombro
      })
      a = { corpo, boneco, tintas, paleto, toga, cabelo, peruca: perucaJuiz, terno: TERNOS[(n >>> 10) % TERNOS.length], livre: CORES_LIVRES[n % 8], cabeca, boca, maos, volume: 0, alvo: [0, 3.8, 0, 0], passo: n % 7, anda: 0 }
      avatares.set(id, a)
      placa(a, nome, a.livre)
      vestir(a)
    }
    placa(a, nome, a.tom)
  }

  // Sua mão em primeira pessoa
  const minhaManga = new THREE.MeshLambertMaterial({ color: cor(TERNOS[0]) })
  const minhaMao = mao(minhaManga)
  minhaMao.scale.setScalar(1.25)
  minhaMao.rotation.set(0.14, 0.244, 0.07)
  minhaMao.visible = false
  minhaMao.traverse(o => { o.castShadow = false })
  camera.add(minhaMao)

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
  const tamanho = new THREE.Vector2()
  let passo = 0, ritmo = 0, xAntes = eu.x, zAntes = eu.z
  renderer.setAnimationLoop(() => {
    const dt = Math.min(relogio.getDelta(), 0.05)
    const t = relogio.elapsedTime
    const l = canvas.clientWidth, h = canvas.clientHeight
    renderer.getSize(tamanho)
    if (tamanho.x !== l || tamanho.y !== h) {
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
      const andando = Math.hypot(eu.x - xAntes, eu.z - zAntes) > 0.001 ? 1 : 0
      xAntes = eu.x
      zAntes = eu.z
      ritmo += (andando - ritmo) * Math.min(1, dt * 8)
      passo += dt * 9 * ritmo
      const balanco = calmo ? 0 : ritmo
      // Em tela estreita a mão vem mais para o meio, senão some.
      minhaMao.position.set(Math.min(0.34, 0.3 * camera.aspect) + Math.sin(passo) * 0.02 * balanco,
        -0.32 - Math.abs(Math.cos(passo)) * 0.025 * balanco + Math.sin(t * 1.6) * 0.004, -0.6 - Math.max(0, 1 - camera.aspect) * 0.6)
    } else {
      const giro = calmo ? 0 : Math.sin(t * 0.15) * 3
      camera.position.set(giro, 2.7, 7.5)
      camera.lookAt(0, 1.7, -9)
    }
    minhaMao.visible = dentro

    golpe = Math.max(0, golpe - dt)
    martelo.position.y = 1.56 + Math.abs(Math.sin(golpe * 8)) * 0.6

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

      // Anda aos pulinhos, balançando o corpo e as mãos (contas do bot.gd)
      a.anda += ((distancia > 0.04 ? 1.2 : 0) - a.anda) * Math.min(1, dt * 8)
      a.passo += dt * (a.anda > 0.08 ? 4.4 + a.anda * 5 : 1.4)
      const s = Math.sin(a.passo), pulo = Math.abs(s), w = a.anda
      a.boneco.position.y = pulo * 0.13 * w + Math.sin(t * 2 + a.passo * 0.01) * 0.012
      a.boneco.rotation.set(-0.12 * w, -s * 0.16 * w, s * 0.13 * w)
      const respira = Math.sin(t * 1.6) * 0.1, abre = 0.14 + (0.18 + pulo * 0.4) * w
      const fala = Math.min(1, a.volume * 9)
      a.gesto = (a.gesto ?? 0) + ((fala > 0.12 ? 1 : 0) - (a.gesto ?? 0)) * Math.min(1, dt * 8)
      a.maos[0].rotation.set(s * 1.25 * w + respira + a.gesto * (1 + Math.sin(t * 7) * 0.35), s * 0.2 * w, -abre)
      a.maos[1].rotation.set(-s * 1.25 * w + respira + a.gesto * (0.8 + Math.cos(t * 6) * 0.35), -s * 0.2 * w, abre)
      a.boca.scale.y += (0.001 + fala * 0.034 - a.boca.scale.y) * Math.min(1, dt * 18)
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
      if (a) vestir(a, papel)
      else minhaManga.color.copy(cor(ROUPAS[papel]?.[0] ?? TERNOS[0])) // sem boneco = sou eu
    },
    remover(id) {
      const a = avatares.get(id)
      if (!a) return
      soltarPlaca(a) // as malhas são divididas com os outros bonecos: não descartar
      for (const tinta of Object.values(a.tintas)) tinta.dispose()
      cena.remove(a.corpo)
      avatares.delete(id)
    },
    martelar() { tremor = 0.5; golpe = 0.78 }
  }
}
