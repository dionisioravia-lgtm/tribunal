import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'

// Tribunal colorido no clima de Guilty as Sock!, com os bonecos do Kitchen Chaos (projeto CozinhaCaotica).
const OLHOS = 1.65, PE_DIREITO = 7.6, DEGRAU = 0.9
const FONTE = '"Grandstander Variable","Segoe UI Black","Arial Rounded MT Bold","Segoe UI",system-ui,sans-serif'
const AZUL = [0.25, 0.55, 0.95], VERMELHO = [0.93, 0.33, 0.3], VERDE = [0.35, 0.78, 0.4], AMARELO = [1, 0.75, 0.2]
const ROXO = [0.68, 0.42, 0.9], CIANO = [0.2, 0.78, 0.78], ROSA = [0.95, 0.55, 0.75], MARROM = [0.6, 0.45, 0.28]
const TITULO = { juiz: 'Juiz', promotor: 'Promotor', advogado: 'Advogado', reu: 'Réu' }
const CARA_CASTIGO = { fina: '🐭', monstro: '👹', cabecao: '🎈' }
// Roupa de cada papel: [terno ou toga, gravata]
const ROUPAS = {
  juiz: [[0.15, 0.13, 0.17], [0.62, 0.14, 0.16]],
  promotor: [[0.5, 0.12, 0.15], [0.96, 0.76, 0.3]],
  advogado: [[0.14, 0.25, 0.5], [0.85, 0.24, 0.22]],
  reu: [[0.93, 0.52, 0.16], [0.2, 0.18, 0.2]],
  jurado: [[0.18, 0.4, 0.27], [0.95, 0.8, 0.4]],
  testemunha: [[0.16, 0.45, 0.48], [0.97, 0.7, 0.3]],
  jornalista: [[0.72, 0.36, 0.52], [0.98, 0.93, 0.7]],
  oficial: [[0.36, 0.29, 0.18], [0.12, 0.12, 0.14]],
  autor: [[0.45, 0.34, 0.6], [0.95, 0.85, 0.5]]
}
export const TERNOS = [[0.2, 0.22, 0.27], [0.24, 0.38, 0.8], [0.4, 0.27, 0.18], [0.85, 0.25, 0.3], [0.45, 0.25, 0.65], [0.25, 0.55, 0.3], [0.95, 0.6, 0.15], [0.95, 0.55, 0.7], [0.88, 0.86, 0.8]]
export const CABELOS = [[0.13, 0.09, 0.08], [0.36, 0.2, 0.11], [0.85, 0.62, 0.28], [0.75, 0.28, 0.1], [0.6, 0.58, 0.57], [0.95, 0.45, 0.7], [0.3, 0.6, 0.95], [0.4, 0.8, 0.4]]
const CORES_LIVRES = [AZUL, VERMELHO, VERDE, AMARELO, ROXO, CIANO, ROSA, MARROM]
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches

// Lugar de cada papel: [x, z, direção]. Direção 0 olha para o juiz.
const LUGARES = {
  juiz: [[0, -9.2, Math.PI]],
  promotor: [[-5.2, -1.95, -1.25]],
  advogado: [[5.2, -1.95, 1.25]],
  reu: [[5.3, -4.15, 1.9]],
  autor: [[-5.3, -4.15, -1.9]],
  testemunha: [[-6.2, 1.3, -1.2]],
  tribuna: [[0, 1.45, 0]],
  jornalista: [[-5.35, 3.5, -0.8]],
  oficial: [[5.3, 3.3, 0.8]],
  jurado: [0, -2.3, 2.3].map(x => [x, 6.1, 0])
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
async function carregarModelos(arquivo) {
  const r = await fetch(new URL(arquivo, import.meta.url))
  if (!r.ok) throw new Error(arquivo + ': ' + r.status)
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
const modelos = Object.assign({}, ...await Promise.all(['./bonecos.bin', './maos.bin?v=1', './roupas.bin?v=1'].map(carregarModelos)))
export const juntarModelos = async arquivo => Object.assign(modelos, await carregarModelos(arquivo))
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

function desenharBalanca(g, x, y, r) {
  g.lineWidth = r * 0.14
  g.beginPath()
  g.moveTo(x, y - r * 0.8); g.lineTo(x, y + r * 0.75)
  g.moveTo(x - r * 0.4, y + r * 0.8); g.lineTo(x + r * 0.4, y + r * 0.8)
  g.moveTo(x - r, y - r * 0.4); g.lineTo(x + r, y - r * 0.6)
  g.stroke()
  for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r, y + r * (s < 0 ? 0.15 : -0.05), r * 0.42, 0, Math.PI); g.fill() }
}
function caraTriste(g) {
  g.fillStyle = '#7fd6b4'; g.fillRect(0, 0, 180, 180)
  g.strokeStyle = g.fillStyle = '#2b1a2e'
  g.lineWidth = 9; g.lineCap = 'round'
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(90 + s * 34, 82, 9, 13, 0, 0, 7); g.fill()
    g.beginPath(); g.moveTo(90 + s * 18, 50); g.lineTo(90 + s * 52, 60); g.stroke()
  }
  g.beginPath(); g.arc(90, 150, 24, Math.PI * 1.15, Math.PI * 1.85); g.stroke()
  g.fillStyle = '#f08aa6'; g.beginPath(); g.ellipse(90, 104, 9, 13, 0, 0, 7); g.fill()
}

const GV = { disco: new THREE.CylinderGeometry(1, 1, 1, 24), bola: new THREE.SphereGeometry(1, 18, 12), cubo: new THREE.BoxGeometry(1, 1, 1), domo: new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), argola: new THREE.TorusGeometry(1, 0.2, 8, 24) }
const pretoV = liso(0.13, 0.08, 0.09), lataoV = liso(1, 0.76, 0.25)
const pecinha = (geo, material, escala, x, y, z) => {
  const m = new THREE.Mesh(geo, material)
  m.scale.set(...escala)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
// Chapéus e enfeites do vestiário; o primeiro de cada lista é "nenhum"
const cilindro = (r1, r2, a, material, y, lados = 24) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, a, lados), material)
  m.position.y = y
  return m
}
const G_CARTOLA = [cilindro(0.17, 0.16, 0.26, pretoV, 0.33), cilindro(0.28, 0.28, 0.025, pretoV, 0.21), cilindro(0.166, 0.166, 0.05, liso(0.85, 0.2, 0.2), 0.24)]
const vermelhao = liso(0.88, 0.2, 0.18), couro = liso(0.5, 0.29, 0.14), neve = liso(0.98, 0.97, 0.95)
const CHAPEUS = [
  [], G_CARTOLA,
  [pecinha(GV.domo, vermelhao, [0.245, 0.2, 0.25], 0, 0.11, 0.02), pecinha(GV.disco, vermelhao, [0.17, 0.02, 0.17], 0, 0.13, -0.2)],
  [cilindro(0.2, 0.18, 0.1, lataoV, 0.24), ...Array.from({ length: 6 }, (_, i) => pecinha(new THREE.ConeGeometry(1, 1, 8), lataoV, [0.055, 0.12, 0.055], Math.sin(i * Math.PI / 3) * 0.175, 0.34, Math.cos(i * Math.PI / 3) * 0.175))],
  [pecinha(new THREE.ConeGeometry(1, 1, 24), liso(0.3, 0.7, 0.95), [0.15, 0.36, 0.15], 0, 0.38, 0), pecinha(GV.bola, liso(1, 0.45, 0.65), [0.05, 0.05, 0.05], 0, 0.57, 0)],
  [cilindro(0.13, 0.17, 0.17, couro, 0.28), pecinha(GV.disco, couro, [0.36, 0.02, 0.28], 0, 0.2, 0), cilindro(0.173, 0.175, 0.03, pretoV, 0.215)],
  [pecinha(new THREE.ConeGeometry(1, 1, 24), vermelhao, [0.21, 0.36, 0.21], 0, 0.36, 0.02), pecinha(new THREE.TorusGeometry(1, 0.25, 8, 24).rotateX(Math.PI / 2), neve, [0.19, 0.19, 0.19], 0, 0.18, 0.02), pecinha(GV.bola, neve, [0.06, 0.06, 0.06], 0, 0.55, 0.02)]
]
const aro = (material, e) => [-1, 1].map(s => pecinha(GV.argola, material, [e, e, e], s * 0.075, 0.04, -0.2))
const ENFEITES = [
  [],
  [...[-1, 1].map(s => pecinha(GV.cubo, pretoV, [0.12, 0.075, 0.02], s * 0.075, 0.04, -0.205)), pecinha(GV.cubo, pretoV, [0.06, 0.02, 0.02], 0, 0.06, -0.205)],
  [-1, 1].map(s => { const m = pecinha(GV.bola, pretoV, [0.065, 0.022, 0.02], s * 0.05, -0.045, -0.2); m.rotation.z = s * -0.3; return m }),
  [...aro(lataoV, 0.05), pecinha(GV.cubo, lataoV, [0.05, 0.01, 0.01], 0, 0.04, -0.21)],
  [pecinha(GV.bola, vermelhao, [0.045, 0.045, 0.045], 0, -0.015, -0.21)]
]
const grupos = lista => lista.map(pecas => { const g = new THREE.Group(); if (pecas.length) g.add(...pecas.map(p => p.clone())); return g })
// Tipos de roupa (roupas.py). A cor da pessoa pinta a parte principal de qualquer um deles.
export const TRAJES = ['terno', 'roupa_camiseta', 'roupa_moletom', 'roupa_macacao', 'roupa_vestido', 'roupa_esporte', 'roupa_pijama', 'roupa_heroi', 'roupa_dino']
export const NOMES_TRAJES = ['🤵 Terno', '👕 Camiseta', '🧥 Moletom', '👖 Macacão', '👗 Vestido', '⚽ Esporte', '😴 Pijama', '🦸 Super-herói', '🦖 Dinossauro']
export const corpoDe = (jeito, tintas) => modelo(TRAJES[jeito?.[5] ?? 0], tintas)
// O personagem que a pessoa montou (vestiario.js): [chapéu, rosto, cor da roupa (0 = a do jogo), cor do cabelo, corte, tipo de roupa]. Os antigos não têm o último.
export const bonecoOk = v => Array.isArray(v) && (v.length === 5 || v.length === 6) && v.every((n, i) => Number.isInteger(n) && n >= 0 && n < [CHAPEUS.length, ENFEITES.length, TERNOS.length + 1, CABELOS.length, 3, TRAJES.length][i])
export const corDoTerno = roupa => '#' + cor(TERNOS[roupa - 1]).getHexString()
export function enfeitarCabeca(cabeca, tintas, [chapeu, rosto, , tom, corte]) {
  const [c, r] = grupos([CHAPEUS[chapeu], ENFEITES[rosto]])
  tintas.cabelo.color.copy(cor(CABELOS[tom]))
  cabeca.add(modelo('cabelo_' + corte, tintas), c, r)
  return [c, r]
}
// Quem não montou nada ganha um cabelo que sai do próprio código
export const bonecoDoId = id => { const n = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7); return [0, 0, 0, (n >>> 7) % 5, (n >>> 4) % 3] }

export { THREE, FONTE, cor, liso, modelo, textura } // a Banana Bomba usa os mesmos bonecos

export function criarCena(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1

  const cena = new THREE.Scene()
  cena.background = cor([0.25, 0.06, 0.03])
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 60)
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

  // --- Tintas: cor chapada com pincelada e o pé mais escuro. Um programa só para todas. ---
  const tinta = (r, g, b) => pintado(new THREE.MeshLambertMaterial({ color: cor([r, g, b]) }), `
    float m = nuvem(vec2(vMundo.x + vMundo.z, vMundo.y) * 1.8) * 0.6 + nuvem(vec2(vMundo.x - vMundo.z, vMundo.y * 1.7) * 5.0) * 0.4;
    diffuseColor.rgb *= (0.9 + 0.18 * m) * mix(0.72, 1.0, smoothstep(0.0, 0.8, vMundo.y));`)
  const parede = (r, g, b) => pintado(new THREE.MeshLambertMaterial({ color: cor([r, g, b]) }), `
    float faixa = smoothstep(0.46, 0.5, abs(fract((vMundo.x + vMundo.z) * 0.45) - 0.5) * 1.35);
    diffuseColor.rgb *= (0.94 + 0.1 * nuvem(vec2(vMundo.x + vMundo.z, vMundo.y) * 0.9)) * mix(1.08, 0.5, smoothstep(0.6, 7.0, vMundo.y)) * (1.0 - 0.12 * faixa);`)

  const LARANJA = tinta(0.93, 0.4, 0.1), LARANJA_TOPO = tinta(1, 0.6, 0.16)
  const LILAS = tinta(0.42, 0.4, 0.82), LILAS_TOPO = tinta(0.47, 0.63, 0.97)
  const LIMAO = tinta(0.72, 0.84, 0.14), LIMAO_CLARO = tinta(0.84, 0.93, 0.3), LIMAO_TOPO = tinta(0.95, 0.94, 0.46)
  const CARAMELO = tinta(0.9, 0.47, 0.17), CARAMELO_CLARO = tinta(0.97, 0.6, 0.27), CARAMELO_TOPO = tinta(1, 0.74, 0.45)
  const MURO = parede(0.76, 0.26, 0.12), RELEVO = parede(0.84, 0.32, 0.15), ESCURO = parede(0.55, 0.17, 0.09)
  const branco = liso(0.97, 0.95, 0.9), preto = liso(0.13, 0.08, 0.09), latao = liso(1, 0.76, 0.25), poste = liso(0.3, 0.29, 0.55)
  const amareloCorda = liso(1, 0.8, 0.27), roxo = liso(0.55, 0.12, 0.45), livroAzul = liso(0.2, 0.22, 0.6), pastaAmarela = liso(1, 0.79, 0.34)

  // Caixa com quinas redondas de verdade: o raio não estica com o tamanho.
  function macio(l, a, p, material, x, y, z, raio = 0.06, opcoes) {
    const nome = [l, a, p, raio].join()
    if (!FORMAS[nome]) {
      const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), pos = g.attributes.position, n = new THREE.Vector3()
      const r = Math.min(raio, l / 2, a / 2, p / 2), meio = [l / 2 - r, a / 2 - r, p / 2 - r]
      for (let i = 0; i < pos.count; i++) {
        const s = [pos.getX(i), pos.getY(i), pos.getZ(i)].map(Math.sign)
        n.fromBufferAttribute(pos, i).normalize()
        g.attributes.normal.setXYZ(i, n.x, n.y, n.z)
        pos.setXYZ(i, s[0] * meio[0] + n.x * r, s[1] * meio[1] + n.y * r, s[2] * meio[2] + n.z * r)
      }
      FORMAS[nome] = g
    }
    peca(nome, [1, 1, 1], material, x, y, z, opcoes)
  }
  // Peça torneada (pé de mesa, balaústre): altura 1, raio 1
  FORMAS.torno = new THREE.LatheGeometry([[0, 0], [0.8, 0], [0.8, 0.1], [0.5, 0.14], [0.95, 0.28], [1, 0.38], [0.8, 0.52], [0.42, 0.64], [0.42, 0.7], [0.72, 0.74], [0.42, 0.79], [0.8, 0.88], [0.8, 1], [0, 1]].map(p => new THREE.Vector2(...p)), 14)
  FORMAS.corda = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.5, 0, 0), new THREE.Vector3(0, -0.55, 0), new THREE.Vector3(0.5, 0, 0)), 14, 0.05, 7)
  FORMAS.folha = new THREE.PlaneGeometry(1, 1, 2, 2).rotateX(-Math.PI / 2)
  FORMAS.folha.attributes.position.setY(0, 0.18)
  FORMAS.folha.attributes.position.setY(8, 0.12)
  FORMAS.folha.computeVertexNormals()
  // Telhadinho triangular dos portais: largura 1, altura 1, fundo 1
  FORMAS.frontao = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.5, 0], [0.5, 0], [0, 1]].map(p => new THREE.Vector2(...p))), { depth: 1, bevelEnabled: false })

  // --- Sala ---
  const PISO = pintado(new THREE.MeshLambertMaterial(), `
    vec2 p = vMundo.xz / 1.5;
    vec3 c = mix(${glsl([0.98, 0.78, 0.47])}, ${glsl([0.9, 0.64, 0.33])}, mod(floor(p.x) + floor(p.y), 2.0));
    diffuseColor.rgb = c * (0.92 + 0.14 * nuvem(vMundo.xz * 1.3));`)
  caixa(20, 0.2, 24, PISO, 0, -0.1, 0, false)
  caixa(20, 0.2, 24, ESCURO, 0, PE_DIREITO + 0.1, 0, false)
  for (const [x, z, giro, l] of [[0, -11.95, 0, 20], [0, 11.95, Math.PI, 20], [-9.95, 0, Math.PI / 2, 24], [9.95, 0, -Math.PI / 2, 24]]) em(x, 0, z, giro, () => {
    caixa(l, PE_DIREITO, 0.3, MURO, 0, PE_DIREITO / 2, -0.15, false)
    macio(l, 0.55, 0.22, RELEVO, 0, 0.27, 0.05, 0.08, { sombra: false })
    macio(l, 0.16, 0.3, RELEVO, 0, 1.15, 0.05, 0.07, { sombra: false })
    macio(l, 0.4, 0.5, ESCURO, 0, PE_DIREITO - 0.2, 0.1, 0.12, { sombra: false })
  })

  // Pilastras canelas e portinhas laterais
  function pilastra() {
    for (let i = -2; i <= 2; i++) macio(0.2, 5, 0.22, RELEVO, i * 0.22, 4, 0.08, 0.09, { sombra: false })
    macio(1.4, 1.5, 0.34, RELEVO, 0, 0.75, 0.1, 0.06, { sombra: false })
    macio(1.4, 0.3, 0.36, RELEVO, 0, 6.5, 0.12, 0.08, { sombra: false })
  }
  function portal(l, a, telhado) {
    macio(l, a, 0.12, ESCURO, 0, a / 2, 0.06, 0.04, { sombra: false })
    const folhas = l > 2 ? 3 : 1, m = l / folhas
    for (let i = 0; i < folhas; i++) for (const [y, h] of [[0.3, 0.42], [0.74, 0.4]]) macio(m - 0.26, a * h, 0.12, RELEVO, -l / 2 + m * (i + 0.5), a * y, 0.1, 0.06, { sombra: false })
    const g = l > 2 ? 0.55 : 0.18
    for (const s of [-1, 1]) {
      macio(g, a, 0.4, RELEVO, s * (l + g) / 2, a / 2, 0.15, 0.06)
      macio(g + 0.14, 0.22, 0.5, RELEVO, s * (l + g) / 2, a - 0.1, 0.17, 0.06)
    }
    macio(l + g * 2.7, 0.26, 0.6, RELEVO, 0, a + 0.13, 0.2, 0.06)
    peca('frontao', [l + g * 2.9, telhado, 0.5], RELEVO, 0, a + 0.26, -0.05)
    peca('frontao', [(l + g * 2.9) * 0.74, telhado * 0.7, 0.06], ESCURO, 0, a + 0.34, 0.43, { sombra: false })
  }
  em(0, 0, -11.9, 0, () => portal(4.4, 4.1, 2))
  for (const s of [-1, 1]) {
    em(s * 4.7, 0, -11.9, 0, pilastra)
    em(s * 7.2, 0, -11.9, 0, () => { portal(1.2, 2.3, 0.45); peca('esfera', [0.06, 0.06, 0.06], latao, s * -0.42, 1.1, 0.2) })
    for (const z of [-8, -1]) em(s * 9.9, 0, z, -s * Math.PI / 2, pilastra)
    em(s * 9.9, 0, -4.5, -s * Math.PI / 2, () => macio(4.6, 3.4, 0.14, RELEVO, 0, 3.6, 0.02, 0.07, { sombra: false }))
  }

  // Muro curvo atrás do júri, com a plateia no escuro lá em cima
  const CURVA = { z: 1.5, raio: 7.9, ate: 1.15 }
  const noArco = (ang, raio, montar) => em(Math.sin(ang) * raio, 0, CURVA.z + Math.cos(ang) * raio, ang + Math.PI, montar)
  for (let i = 0; i < 13; i++) noArco((i - 6) / 6.5 * CURVA.ate, CURVA.raio, () => {
    const l = 2 * (CURVA.raio + 0.2) * Math.tan(CURVA.ate / 13)
    caixa(l, 3.5, 0.3, MURO, 0, 1.75, -0.1, false)
    macio(l - 0.42, 2.35, 0.14, RELEVO, 0, 1.95, 0.06, 0.06, { sombra: false })
    macio(l + 0.1, 0.5, 0.3, RELEVO, 0, 0.25, 0.06, 0.08, { sombra: false })
    macio(l + 0.14, 0.42, 0.62, RELEVO, 0, 3.6, 0, 0.1, { sombra: false })
    caixa(l * 1.4, 0.2, 3, ESCURO, 0, 3.1, -1.6, false)
  })
  for (const s of [-1, 1]) em(s * 8.6, 0, 4.7, Math.PI, () => {
    caixa(3, 3.5, 0.3, MURO, 0, 1.75, 0, false)
    macio(3.1, 0.42, 0.62, RELEVO, 0, 3.6, 0, 0.1, { sombra: false })
    macio(0.5, 3.8, 0.6, RELEVO, s * 1.4, 1.9, 0.1, 0.1, { sombra: false })
  })
  const vulto = liso(0.2, 0.07, 0.06), vultoOlho = liso(0.42, 0.17, 0.12)
  for (let i = 0; i < 17; i++) noArco((i - 8) / 8 * 1.05, 8.9 + (i % 2) * 0.35, () => {
    const y = 4.15 + (i * 7 % 5) * 0.05, semSombra = { sombra: false }
    peca('esfera', [0.4, 0.5, 0.28], vulto, 0, y - 0.55, 0, semSombra)
    peca('esfera', [0.29, 0.31, 0.28], vulto, 0, y, 0, semSombra)
    for (const s of [-1, 1]) {
      peca('esfera', [0.06, 0.07, 0.03], vultoOlho, s * 0.11, y + 0.03, 0.27, semSombra)
      if (i % 3 === 0) peca('esfera', [0.12, 0.12, 0.06], vulto, s * 0.24, y + 0.27, 0, semSombra)
    }
    if (i % 3 === 1) macio(0.5, 0.05, 0.42, vulto, 0, y + 0.16, 0.24, 0.02, semSombra)
  })

  // Balaustrada curva dos lados do júri e cordões com pedestal
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) noArco(s * (0.62 + i * 0.15), 6.9, () => {
    macio(1.1, 0.12, 0.26, CARAMELO_TOPO, 0, 0.95, 0, 0.05)
    macio(1.1, 0.1, 0.26, CARAMELO, 0, 0.05, 0, 0.04)
    for (const x of [-0.26, 0.26]) peca('torno', [0.1, 0.84, 0.1], CARAMELO_CLARO, x, 0.09, 0)
  })
  const pedestal = (x, z) => {
    peca('torno', [0.05, 0.92, 0.05], poste, x, 0, z)
    peca('cupula', [1, 0.4, 1], poste, x, 0.05, z)
    peca('esfera', [0.08, 0.08, 0.08], poste, x, 0.98, z)
  }
  for (const s of [-1, 1]) {
    for (const z of [-5.4, -2.7, 0]) pedestal(s * 7.3, z)
    for (const z of [-4.05, -1.35]) peca('corda', [2.7, 1, 1], amareloCorda, s * 7.3, 0.9, z, { giro: [0, Math.PI / 2, 0] })
    solido(0.2, 5.6, s * 7.3, -2.7)
  }

  // Mesa do juiz: limão, com almofadas gordas na frente
  macio(8, DEGRAU, 3.9, ESCURO, 0, DEGRAU / 2, -10, 0.08)
  em(0, 0, -7.6, 0, () => {
    macio(5.9, 1.24, 0.94, LIMAO, 0, 0.62, 0, 0.12)
    for (let i = -1.5; i < 2; i++) macio(1.12, 0.84, 0.3, LIMAO_CLARO, i * 1.32, 0.66, 0.42, 0.15)
    for (const s of [-1, 1]) peca('torno', [0.2, 1.24, 0.2], LIMAO_CLARO, s * 2.92, 0, 0.42)
    macio(6.2, 0.14, 1.3, LIMAO_CLARO, 0, 0.1, 0, 0.06)
    macio(6.3, 0.18, 1.36, LIMAO_TOPO, 0, 1.31, 0, 0.09)
    solido(6.2, 1.3)
  })

  // Livro da lei: capa azul com a balança dourada
  const capa = new THREE.MeshLambertMaterial({ map: textura(256, 256, g => {
    g.fillStyle = '#34389c'; g.fillRect(0, 0, 256, 256)
    g.strokeStyle = g.fillStyle = '#e9ac3a'
    g.lineWidth = 9
    g.beginPath(); g.ellipse(128, 96, 98, 72, 0, 0, 7); g.stroke()
    desenharBalanca(g, 128, 96, 52)
    g.textAlign = 'center'
    g.font = `900 34px ${FONTE}`
    g.fillText('A LEI É', 128, 206); g.fillText('A BAGUNÇA', 128, 240)
  }) })
  function livro(x, y, z, giro, e = 1) {
    em(x, y, z, giro, () => {
      macio(0.42 * e, 0.12 * e, 0.44 * e, livroAzul, 0, 0.06 * e, 0, 0.02)
      caixa(0.4 * e, 0.08 * e, 0.4 * e, branco, 0.015 * e, 0.06 * e, 0.03 * e, false)
    })
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.38 * e, 0.4 * e).rotateX(-Math.PI / 2), capa)
    m.position.set(x, y + 0.122 * e, z)
    m.rotation.y = giro
    cena.add(m)
  }
  livro(1.75, 1.4, -7.75, Math.PI - 0.3, 1.25)

  // Balança roxa na mesa do juiz
  const uva = liso(0.5, 0.24, 0.78), uvaEscura = liso(0.26, 0.14, 0.5)
  em(-1.85, 1.4, -7.6, 0, () => {
    peca('cilindro', [0.19, 0.05, 0.15], uvaEscura, 0, 0.025, 0)
    peca('torno', [0.055, 0.5, 0.055], uva, 0, 0.04, 0)
    macio(0.62, 0.07, 0.08, uva, 0, 0.54, 0, 0.03)
    peca('esfera', [0.07, 0.07, 0.07], uva, 0, 0.6, 0)
    for (const s of [-1, 1]) {
      peca('esfera', [0.06, 0.07, 0.06], uva, s * 0.3, 0.56, 0)
      for (const d of [-1, 1]) peca('cubo', [0.012, 0.22, 0.012], uvaEscura, s * 0.3 + d * 0.045, 0.42, 0, { giro: [0, 0, d * 0.4] })
      peca('esfera', [0.12, 0.05, 0.1], uva, s * 0.3, 0.3, 0)
    }
  })

  // Mesas compridas da acusação (laranja) e da defesa (azul), uma de frente para a outra
  for (const [s, corpo, topo] of [[-1, LARANJA, LARANJA_TOPO], [1, LILAS, LILAS_TOPO]]) em(s * 4, 0, -2.4, 0, () => {
    macio(1.05, 0.8, 4.5, corpo, 0, 0.5, 0, 0.1)
    for (const lado of [-1, 1]) for (const z of [-1.45, 0, 1.45]) macio(0.1, 0.5, 1.2, topo, lado * 0.51, 0.48, z, 0.05)
    for (const x of [-0.52, 0.52]) for (const z of [-2.3, 2.3]) peca('torno', [0.17, 0.9, 0.17], corpo, x, 0, z)
    macio(1.45, 0.15, 5, topo, 0, 0.925, 0, 0.07)
    solido(1.4, 5)
    // caneca, bloquinho e lápis
    peca('cilindro', [0.07, 0.17, 0.07], liso(0.4, 0.2, 0.12), s * 0.42, 1.085, 1.9)
    for (const y of [1.05, 1.12]) peca('cilindro', [0.073, 0.025, 0.073], liso(0.85, 0.55, 0.25), s * 0.42, y, 1.9)
    peca('cilindro', [0.055, 0.01, 0.055], preto, s * 0.42, 1.168, 1.9)
    macio(0.24, 0.035, 0.32, liso(0.93, 0.24, 0.28), s * 0.2, 1.017, 1.35, 0.01, { giro: [0, 0.25, 0] })
    macio(0.21, 0.02, 0.26, liso(1, 0.72, 0.74), s * 0.2, 1.037, 1.36, 0.008, { giro: [0, 0.25, 0], sombra: false })
    peca('cilindro', [0.014, 0.26, 0.014], amareloCorda, s * 0.42, 1.02, 1.4, { giro: [Math.PI / 2, 0, 0.3] })
  })
  livro(-4.05, 1, -3.55, Math.PI / 2 + 0.25)
  livro(4.05, 1, -3.55, -Math.PI / 2 - 0.25)

  // Púlpito redondo da testemunha, no meio
  em(0, 0, 1.3, 0, () => {
    peca('cilindro', [1.25, 0.12, 1.25], CARAMELO, 0, 0.06, 0)
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * 0.3
      em(Math.sin(a) * 1.02, 0, -Math.cos(a) * 1.02, -a, () => {
        peca('torno', [0.085, 0.8, 0.085], CARAMELO_CLARO, 0, 0.1, 0)
        macio(0.42, 0.13, 0.34, CARAMELO_TOPO, 0, 0.94, 0, 0.05)
      })
    }
    solido(2.2, 0.5, 0, -0.95)
  })

  // Mesa do júri, com painéis e pés torneados
  macio(8, 0.4, 2.6, ESCURO, 0, 0.2, 6.75, 0.08)
  em(0, 0, 4.9, Math.PI, () => {
    macio(7.2, 0.95, 0.7, CARAMELO, 0, 0.52, 0, 0.07)
    for (let i = 0; i < 6; i++) macio(0.86, 0.6, 0.12, CARAMELO_CLARO, -2.95 + i * 1.18, 0.5, 0.33, 0.05)
    for (const s of [-1, 1]) peca('torno', [0.2, 1, 0.2], CARAMELO_CLARO, s * 3.62, 0, 0.26)
    macio(7.7, 0.16, 1.1, CARAMELO_TOPO, 0, 1.07, 0, 0.07)
    solido(7.6, 1)
  })

  // Mesinha redonda do jornalista
  em(-4.7, 0, 2.9, 0, () => {
    peca('cilindro', [0.62, 0.1, 0.62], CARAMELO_TOPO, 0, 0.95, 0)
    peca('torno', [0.24, 0.92, 0.24], CARAMELO, 0, 0, 0)
    peca('cilindro', [0.42, 0.08, 0.42], CARAMELO, 0, 0.04, 0)
    solido(0.9, 0.9)
  })

  // Tapete vermelho e papéis pelo chão
  caixa(2.5, 0.014, 6.4, liso(1, 0.62, 0.2), 0, 0.007, -3.4, false)
  caixa(2.1, 0.018, 6.4, liso(0.8, 0.17, 0.12), 0, 0.009, -3.4, false)
  const papelVelho = pintado(new THREE.MeshLambertMaterial({ color: cor([1, 0.88, 0.5]), side: THREE.DoubleSide }), 'diffuseColor.rgb *= 0.94 + 0.1 * nuvem(vMundo.xz * 9.0);')
  for (const [x, z, g] of [[-2.6, -0.6, 0.4], [2.4, 0.5, 1.9], [-1.9, 3.1, 2.6], [1.8, -4.9, 0.9], [2.9, 2.6, 3.4], [-6.2, -1, 1.2], [6.1, 0.9, 5], [-2.3, -5.3, 4.1], [-3.4, 3.6, 0.2], [5.9, -5.2, 2.2]]) peca('folha', [0.3, 0.3, 0.4], papelVelho, x, 0.012, z, { giro: [0, g, 0], sombra: false })

  // Martelo do juiz, visto pelos outros quando ele não está em cena
  const verde = liso(0.27, 0.6, 0.12), verdeClaro = liso(0.64, 0.8, 0.2), gema = liso(1, 0.74, 0.22)
  function fazerMartelo(icone) {
    const g = new THREE.Group(), deitado = (r, l, material, x) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 24), material)
      m.rotation.z = Math.PI / 2
      m.position.x = x
      g.add(m)
      return m
    }
    deitado(0.105, 0.3, verde, 0)
    for (const s of [-1, 1]) {
      deitado(0.135, 0.06, verdeClaro, s * 0.12)
      deitado(0.155, 0.09, verde, s * 0.19)
      deitado(0.115, 0.012, gema, s * 0.238)
    }
    const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.42, 14), verde)
    cabo.position.y = -0.27
    const ponta = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), verde)
    ponta.position.y = -0.48
    g.add(cabo, ponta)
    if (icone) for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.17), icone)
      m.position.z = s * 0.109
      if (s < 0) m.rotation.y = Math.PI
      g.add(m)
    }
    g.traverse(o => { o.castShadow = true })
    return g
  }
  const martelo = fazerMartelo()
  martelo.rotation.x = -Math.PI / 2 + 0.1
  martelo.position.set(0, 1.56, -7.4)
  cena.add(martelo)

  for (const { forma, material, sombra, lugares } of lotes.values()) {
    const m = new THREE.InstancedMesh(FORMAS[forma], material, lugares.length)
    lugares.forEach((l, i) => m.setMatrixAt(i, l))
    m.castShadow = sombra
    m.receiveShadow = true
    cena.add(m)
  }

  // --- Luz quente de palco ---
  cena.add(new THREE.HemisphereLight(cor([1, 0.9, 0.78]), cor([0.98, 0.76, 0.58]), 0.6 * Math.PI))
  const sol = new THREE.DirectionalLight(cor([1, 0.9, 0.68]), 0.95 * Math.PI)
  sol.position.set(-6, 17, 7)
  sol.castShadow = true
  sol.shadow.mapSize.set(2048, 2048)
  sol.shadow.intensity = 0.8
  sol.shadow.bias = -0.0005
  sol.shadow.normalBias = 0.03
  Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 })
  cena.add(sol)
  for (const z of [-6, 2]) {
    const luz = new THREE.PointLight(cor([1, 0.8, 0.55]), 2 * Math.PI, 13, 1.3)
    luz.position.set(0, 4.6, z)
    cena.add(luz)
  }

  const altura = (x, z) =>
    Math.abs(x) < 4 && z < -8.05 ? DEGRAU : Math.abs(x) < 4 && z > 5.45 ? 0.4 : Math.hypot(x, z - 1.3) < 1.2 ? 0.12 : 0


  // --- Coisas que dá para clicar. A mira usa esferas em volta de cada uma. ---
  const objetos = []
  const malha = (geo, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, material)
    m.position.set(x, y, z)
    m.castShadow = true
    return m
  }
  const G = {
    disco: new THREE.CylinderGeometry(1, 1, 1, 24), bola: new THREE.SphereGeometry(1, 18, 12), cubo: FORMAS.cubo,
    domo: new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), argola: new THREE.TorusGeometry(1, 0.2, 8, 24)
  }
  const forma = (geo, material, [l, a, p], x, y, z) => {
    const m = malha(geo, material, x, y, z)
    m.scale.set(l, a, p)
    return m
  }
  function objeto(papel, indice, acao, valor, [x, y, z], raio, ...malhas) {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    g.add(...malhas)
    cena.add(g)
    objetos.push({ tipo: 'objeto', papel, indice, acao, valor, grupo: g, raio, aperto: 0 })
    return g
  }
  const aco = liso(0.72, 0.75, 0.8), papelMat = liso(0.98, 0.96, 0.9)
  const BOTAO = { promotor: [0.93, 0.25, 0.25], advogado: [0.27, 0.5, 0.88] }
  const botao = c => [forma(G.disco, preto, [0.15, 0.05, 0.15], 0, 0.025, 0), forma(G.domo, liso(...c), [0.115, 0.1, 0.115], 0, 0.05, 0)]
  // Botão gordo com um X, como uma almofada
  const almofadaX = c => [forma(G.bola, liso(...c), [0.19, 0.075, 0.17], 0, 0.075, 0), ...[-1, 1].map(s => {
    const m = forma(G.cubo, liso(...c.map(v => v * 0.72)), [0.2, 0.02, 0.055], 0, 0.143, 0)
    m.rotation.y = s * Math.PI / 4
    return m
  })]

  objeto('juiz', 0, 'botao', 'advogado', [0.45, 1.4, -7.75], 0.22, ...almofadaX(BOTAO.advogado))
  objeto('juiz', 0, 'botao', 'promotor', [-0.45, 1.4, -7.75], 0.22, ...almofadaX(BOTAO.promotor))
  // Gaiola = culpado; algema quebrada = inocente
  objeto('juiz', 0, 'sentenca', 'culpado', [-1.08, 1.4, -7.65], 0.24,
    forma(G.disco, preto, [0.17, 0.03, 0.17], 0, 0.015, 0), forma(G.domo, preto, [0.17, 0.09, 0.17], 0, 0.28, 0), forma(G.bola, liso(0.93, 0.2, 0.18), [0.07, 0.07, 0.07], 0, 0.1, 0),
    ...Array.from({ length: 8 }, (_, i) => forma(G.disco, aco, [0.01, 0.27, 0.01], Math.cos(i * Math.PI / 4) * 0.155, 0.15, Math.sin(i * Math.PI / 4) * 0.155)))
  const algemaSolta = [-1, 1].map(s => {
    const m = forma(G.argola, aco, [0.08, 0.08, 0.08], s * 0.11, 0.17, 0)
    m.rotation.z = s * 0.5
    return m
  })
  objeto('juiz', 0, 'sentenca', 'inocente', [1.08, 1.4, -7.65], 0.24, forma(G.disco, liso(0.3, 0.72, 0.38), [0.2, 0.05, 0.2], 0, 0.025, 0), ...algemaSolta)

  // Pasta amarela, sino dourado e giroflex em cada mesa
  const luzes = {}
  for (const [lado, s] of [['promotor', -1], ['advogado', 1]]) {
    const folhas = [[0.36, 0.02, 0.5, pastaAmarela, 0, 0.01], [0.3, 0.014, 0.42, papelMat, 0.03, 0.026], [0.36, 0.012, 0.5, pastaAmarela, 0.02, 0.04]].map(([l, a, p, m, d, y], i) => {
      const f = forma(G.cubo, m, [l, a, p], d, y, i * 0.02)
      f.rotation.y = i * 0.07
      return f
    })
    objeto(lado, 0, 'documento', null, [s * 4.2, 1, -2.05], 0.36, ...folhas)
    objeto(lado, 0, 'sino', null, [s * 4.25, 1, -1.35], 0.18, forma(G.cubo, preto, [0.24, 0.05, 0.24], 0, 0.025, 0), forma(G.domo, latao, [0.11, 0.11, 0.11], 0, 0.05, 0), forma(G.bola, latao, [0.024, 0.024, 0.024], 0, 0.17, 0))
    luzes[lado] = new THREE.MeshBasicMaterial()
    const sirene = new THREE.Group()
    sirene.position.set(s * 3.75, 1, -0.35)
    sirene.add(forma(G.disco, preto, [0.16, 0.07, 0.16], 0, 0.035, 0), forma(G.disco, luzes[lado], [0.115, 0.1, 0.115], 0, 0.12, 0), forma(G.domo, luzes[lado], [0.115, 0.1, 0.115], 0, 0.17, 0))
    cena.add(sirene)
  }
  function sirenes(vez) {
    for (const lado in luzes) luzes[lado].color.copy(vez === lado ? cor([0.25, 1, 0.35]).multiplyScalar(1.5) : cor([0.93, 0.2, 0.16]))
  }
  sirenes(null)

  // Lugares do júri: lousa de moldura roxa, dois botões e a flâmula de papel na frente
  const flamulaGeo = new THREE.ShapeGeometry(new THREE.Shape([[-0.2, 0], [0.2, 0], [0.2, -0.72], [0, -0.55], [-0.2, -0.72]].map(p => new THREE.Vector2(...p))))
  const pele = liso(1, 0.78, 0.56)
  const bandeiras = LUGARES.jurado.map(([x], i) => {
    const lousa = objeto('jurado', i, 'quadro', null, [x, 1.15, 4.78], 0.3, forma(G.cubo, roxo, [0.72, 0.42, 0.04], 0, 0.23, 0), forma(G.cubo, pele, [0.62, 0.33, 0.02], 0, 0.23, 0.015), forma(G.cubo, roxo, [0.5, 0.03, 0.2], 0, 0.015, 0))
    lousa.rotation.x = -0.12
    objeto('jurado', i, 'voto', 'culpado', [x - 0.6, 1.15, 5.12], 0.18, ...botao(BOTAO.promotor))
    objeto('jurado', i, 'voto', 'inocente', [x + 0.6, 1.15, 5.12], 0.18, ...botao([0.25, 0.75, 0.35]))
    const m = malha(flamulaGeo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), x, 1.16, 4.335)
    m.rotation.y = Math.PI
    cena.add(m)
    return m.material
  })
  const bandeira = (i, voto) => bandeiras[i]?.color.copy(cor(voto === 'culpado' ? [0.95, 0.25, 0.22] : voto === 'inocente' ? [0.3, 0.8, 0.4] : [0.97, 0.94, 0.9]))
  bandeiras.forEach((_, i) => bandeira(i))

  const maquina = objeto('jornalista', 0, 'maquina', null, [-4.7, 1, 2.9], 0.34,
    forma(G.cubo, liso(1, 0.72, 0.13), [0.5, 0.15, 0.4], 0, 0.075, 0), forma(G.disco, preto, [0.05, 0.54, 0.05], 0, 0.2, -0.1), forma(G.cubo, papelMat, [0.32, 0.3, 0.01], 0, 0.36, -0.1),
    ...Array.from({ length: 12 }, (_, i) => forma(G.disco, i % 4 ? papelMat : roxo, [0.02, 0.024, 0.02], (i % 6 - 2.5) * 0.068, 0.16, 0.05 + (i > 5 ? 0.08 : 0))))
  maquina.children[1].rotation.z = Math.PI / 2
  maquina.rotation.y = -0.75

  // Cachorro do oficial: dá para fazer carinho
  const pelo = liso(1, 0.72, 0.16), peloClaro = liso(1, 0.87, 0.5), nariz = liso(0.1, 0.08, 0.08)
  const cabecaCao = new THREE.Group()
  cabecaCao.position.set(0, 0.66, 0.26)
  cabecaCao.add(forma(G.bola, pelo, [0.19, 0.18, 0.18], 0, 0, 0), forma(G.bola, peloClaro, [0.1, 0.08, 0.1], 0, -0.05, 0.15), forma(G.bola, nariz, [0.035, 0.028, 0.03], 0, -0.02, 0.25),
    ...[-1, 1].flatMap(s => [forma(G.bola, nariz, [0.024, 0.03, 0.02], s * 0.075, 0.04, 0.165), forma(G.bola, liso(0.72, 0.42, 0.2), [0.05, 0.13, 0.08], s * 0.18, -0.02, 0)]))
  const rabo = forma(G.bola, pelo, [0.04, 0.17, 0.04], 0, 0.5, -0.52)
  const cao = objeto('oficial', 0, 'cao', null, [4.1, 0, 2.5], 0.45,
    forma(G.bola, pelo, [0.18, 0.19, 0.44], 0, 0.32, -0.12), forma(G.bola, liso(0.36, 0.62, 0.16), [0.19, 0.06, 0.36], 0, 0.45, -0.14), rabo, cabecaCao,
    ...[-1, 1].flatMap(s => [0.12, -0.38].map(z => forma(G.bola, pelo, [0.065, 0.16, 0.075], s * 0.1, 0.14, z))))
  cao.rotation.y = 0.9
  let carinho = 0

  // --- Rosto do acusado dentro do escafandro: a foto que o promotor mandou, ou uma cara triste ---
  const caraTela = document.createElement('canvas')
  caraTela.width = caraTela.height = 180
  const caraTex = new THREE.CanvasTexture(caraTela)
  caraTex.colorSpace = THREE.SRGBColorSpace
  let caraAtual = null
  async function rosto(src = '') {
    if (caraAtual === src) return
    caraAtual = src
    const i = new Image()
    if (src) { i.src = src; await i.decode().catch(() => {}) }
    if (caraAtual !== src) return
    const g = caraTela.getContext('2d')
    if (i.width) g.drawImage(i, 0, 0, 180, 180)
    else caraTriste(g)
    caraTex.needsUpdate = true
  }
  rosto()
  const caraMat = new THREE.MeshBasicMaterial({ map: caraTex, toneMapped: false })
  const ferro = liso(0.42, 0.4, 0.42), ferroEscuro = liso(0.24, 0.22, 0.25)

  // --- Cena da sentença: a gaiola cai no réu, ou chove confete ---
  const gaiola = new THREE.Group()
  gaiola.visible = false
  gaiola.add(forma(G.disco, ferroEscuro, [0.6, 0.08, 0.6], 0, 0.04, 0), forma(G.disco, ferroEscuro, [0.6, 0.1, 0.6], 0, 2.35, 0), forma(G.domo, ferroEscuro, [0.5, 0.22, 0.5], 0, 2.4, 0),
    forma(G.argola, latao, [0.11, 0.11, 0.11], 0, 2.7, 0),
    ...Array.from({ length: 12 }, (_, i) => forma(G.disco, aco, [0.024, 2.3, 0.024], Math.sin(i * Math.PI / 6) * 0.55, 1.2, Math.cos(i * Math.PI / 6) * 0.55)))
  cena.add(gaiola)
  const confete = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), 220)
  confete.frustumCulled = confete.visible = false
  const pedacos = Array.from({ length: confete.count }, (_, i) => {
    confete.setColorAt(i, cor([AZUL, VERMELHO, VERDE, AMARELO, ROXO, ROSA][i % 6]))
    const a = Math.random() * 7, r = 0.5 + Math.random() * 1.8
    return [Math.sin(a) * r, 3 + Math.random() * 3, Math.cos(a) * r, Math.random() * 6, 0.8 + Math.random() * 0.8]
  })
  cena.add(confete)
  const DURA_FILME = 6.5, papelzinho = new THREE.Object3D()
  let filme = null
  const filmando = t => !!filme && t - filme.ini < DURA_FILME
  function rodarFilme(t) {
    const f = t - filme.ini, { a, culpado, alvo: [x, z, yaw] } = filme
    if (culpado) {
      const q = Math.min(1, Math.max(0, f - 0.7) / 0.55)
      gaiola.visible = q > 0
      gaiola.position.set(x, 5.5 * (1 - q * q), z)
      if (q === 1 && !filme.bateu) {
        filme.bateu = true
        tremor = 0.6
        if (a) a.susto = 0.4
      }
    } else if (f > 0.7) {
      confete.visible = true
      pedacos.forEach(([px, py, pz, giro, v], i) => {
        const cai = (f - 0.7) * v, chao = Math.max(0.03, py - cai)
        papelzinho.position.set(x + px + (chao > 0.03 ? Math.sin(t * 3 + giro) * 0.12 : 0), chao, z + pz)
        if (chao > 0.03) papelzinho.rotation.set(t * 4 + giro, giro, t * 3)
        else papelzinho.rotation.set(-Math.PI / 2, 0, giro)
        papelzinho.updateMatrix()
        confete.setMatrixAt(i, papelzinho.matrix)
      })
      confete.instanceMatrix.needsUpdate = true
    }
    if (!filmando(t)) return
    if (a && f > 1.25) Object.assign(a, { emote: culpado ? 3 : 4, emoteAte: t + 0.5 }) // bate na grade ou comemora
    const longe = (calmo ? 3.2 : 3.6 - Math.min(1, f / 4) * 0.7) + Math.max(0, 1 - camera.aspect) * 1.6, sacode = calmo ? 0 : tremor * 0.12
    camera.position.set(x - Math.sin(yaw) * longe + (Math.random() - 0.5) * sacode, 2.35 + (Math.random() - 0.5) * sacode, z - Math.cos(yaw) * longe)
    camera.lookAt(x, 1.75, z)
  }

  // --- Ferramentas: o mesmo modelo na sua mão e na mão dos outros ---
  // O desenho no martelo diz o que ele faz: balão = palavra, pessoa = testemunha, balança = sentença
  const icone = desenhar => new THREE.MeshBasicMaterial({ toneMapped: false, map: textura(128, 114, g => {
    g.fillStyle = '#ffc24a'; g.fillRect(0, 0, 128, 114)
    g.fillStyle = g.strokeStyle = '#3a1712'
    desenhar(g)
  }) })
  const ICONES = {
    palavra: icone(g => {
      g.beginPath(); g.ellipse(64, 50, 46, 34, 0, 0, 7); g.fill()
      g.beginPath(); g.moveTo(72, 74); g.lineTo(98, 104); g.lineTo(98, 66); g.fill()
      g.fillStyle = '#ffc24a'
      for (const x of [42, 64, 86]) { g.beginPath(); g.arc(x, 50, 6, 0, 7); g.fill() }
    }),
    chamar: icone(g => {
      g.beginPath(); g.arc(64, 38, 23, 0, 7); g.fill()
      g.beginPath(); g.ellipse(64, 104, 42, 36, 0, Math.PI, 0); g.fill()
    }),
    sentenca: icone(g => desenharBalanca(g, 64, 54, 44)),
    ...Object.fromEntries(Object.entries(CARA_CASTIGO).map(([nome, emoji]) => [nome, icone(g => {
      g.font = '78px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
      g.fillText(emoji, 64, 62)
    })]))
  }
  const estrelaGeo = new THREE.ExtrudeGeometry(new THREE.Shape(Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 0.45 : 1, a = i * Math.PI / 5
    return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r)
  })), { depth: 0.35, bevelEnabled: false })
  const ouro = brilho([1, 0.83, 0.15], 1)
  function criarFerramenta(nome) {
    const g = new THREE.Group()
    const vara = (material, r, a, y) => forma(G.disco, material, [r, a, r], 0, y, 0)
    if (nome?.startsWith('martelo')) {
      const m = fazerMartelo(ICONES[nome.slice(8)])
      m.position.y = 0.4
      g.add(m)
    } else if (nome === 'bastao') {
      g.add(vara(liso(0.86, 0.62, 0.38), 0.022, 0.3, 0.1), vara(liso(0.8, 0.54, 0.3), 0.045, 0.34, 0.4), forma(G.bola, liso(0.8, 0.54, 0.3), [0.045, 0.03, 0.045], 0, 0.57, 0))
    } else if (nome === 'varinha') {
      g.add(vara(liso(0.95, 0.5, 0.65), 0.016, 0.4, 0.2), forma(estrelaGeo, ouro, [0.09, 0.09, 0.09], 0, 0.46, -0.015))
    } else if (nome === 'algemas') {
      for (const s of [-1, 1]) g.add(forma(G.argola, aco, [0.07, 0.07, 0.07], s * 0.085, 0.16, 0))
    } else if (nome === 'bolinha' || nome === 'aviao') g.add(fazPapel(nome === 'aviao'))
    g.traverse(o => { o.castShadow = false })
    return g
  }
  const aviaoGeo = new THREE.BufferGeometry()
  aviaoGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.17, -0.11, 0.02, 0.12, 0, 0, 0.12, 0, 0, -0.17, 0, 0, 0.12, 0.11, 0.02, 0.12, 0, 0, -0.17, 0, -0.06, 0.12, 0, 0, 0.12], 3))
  aviaoGeo.computeVertexNormals()
  const bolinhaGeo = new THREE.IcosahedronGeometry(0.06, 1)
  const papelDuplo = new THREE.MeshLambertMaterial({ color: cor([0.98, 0.96, 0.9]), side: THREE.DoubleSide, flatShading: true })
  function fazPapel(aviao) {
    const m = malha(aviao ? aviaoGeo : bolinhaGeo, papelDuplo, 0, 0.13, 0)
    return m
  }
  const guardar = (pai, nome) => {
    if (pai.userData.nome === nome) return
    pai.userData.nome = nome
    pai.clear()
    if (nome) pai.add(criarFerramenta(nome))
  }

  // Bolinhas e aviõezinhos voando: cada tela calcula o mesmo voo a partir do mesmo arremesso.
  const voando = []
  function atirar(de, [x, y0, z], [vx, vy, vz], aviao) {
    if (voando.length > 40) cena.remove(voando.shift().m)
    const m = fazPapel(aviao)
    m.position.set(x, y0, z)
    cena.add(m)
    voando.push({ m, de, aviao, v: new THREE.Vector3(vx, vy, vz), vida: 9, caiu: false })
  }
  function voar(dt) {
    for (let i = voando.length - 1; i >= 0; i--) {
      const b = voando[i], p = b.m.position
      if ((b.vida -= dt) <= 0) { cena.remove(b.m); voando.splice(i, 1); continue }
      if (b.caiu) continue
      b.v.y -= (b.aviao ? 1.1 : 7) * dt
      p.addScaledVector(b.v, dt)
      if (b.aviao) b.m.lookAt(p.x - b.v.x, p.y - b.v.y, p.z - b.v.z)
      else b.m.rotation.x += dt * 9
      for (const [id, a] of avatares) {
        const c = a.corpo.position
        if (id !== b.de && Math.hypot(p.x - c.x, p.z - c.z) < 0.36 && p.y > c.y + 0.4 && p.y < c.y + 1.95) {
          a.susto = 0.4
          b.v.multiplyScalar(-0.15)
        }
      }
      if (b.de !== null && Math.hypot(p.x - eu.x, p.z - eu.z) < 0.3 && Math.abs(p.y - camera.position.y) < 0.4) {
        tremor = 0.3
        b.v.multiplyScalar(-0.15)
      }
      if (Math.abs(p.x) > 9.6 || Math.abs(p.z) > 11.6) b.v.x = b.v.z = 0
      p.clamp(new THREE.Vector3(-9.7, 0, -11.7), new THREE.Vector3(9.7, PE_DIREITO, 11.7))
      const chao = altura(p.x, p.z) + 0.05
      if (p.y < chao) { p.y = chao; b.caiu = true }
    }
  }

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

  // Mão que troca de modelo conforme o que faz (maos.py). Dedos para -z, costas para cima.
  const EMOTE_MAO = ['mao_5', 'mao_aponta', 'mao_punho', 'mao_festa']
  const maoDaFerramenta = nome => !nome ? 'mao_solta' : ['algemas', 'bolinha', 'aviao'].includes(nome) ? 'mao_pinca' : 'mao_cabo'
  function mao(tinta) {
    const m = new THREE.Group()
    m.userData.tinta = tinta
    posarMao(m, 'mao_solta')
    return m
  }
  function posarMao(m, nome) {
    if (m.userData.pose === nome) return
    m.userData.pose = nome
    m.userData.luva?.removeFromParent()
    const g = m.userData.luva = modelo(nome, { avental: m.userData.tinta }), cabo = nome === 'mao_cabo'
    g.scale.setScalar(0.66)
    g.rotation.set(-Math.PI / 2, cabo ? Math.PI / 2 : 0, 0) // segurando um cabo, o dedão fica para cima
    if (m.userData.semSombra) for (const o of g.children) o.castShadow = false
    m.add(g)
  }

  function vestir(a, papel) {
    const [doPapel, gravata] = ROUPAS[papel] ?? [a.terno, a.livre], [chapeu, extra, roupa, corCabelo, corte] = a.visual
    const terno = roupa && !['juiz', 'reu'].includes(papel) ? TERNOS[roupa - 1] : doPapel
    a.tintas.cabelo.color.copy(cor(CABELOS[corCabelo]))
    a.cabelos.forEach((c, i) => { c.visible = i === corte })
    a.chapeus.forEach((c, i) => { c.visible = i === chapeu && papel !== 'juiz' })
    a.extras.forEach((c, i) => { c.visible = i === extra })
    a.capacete.visible = papel === 'reu'
    a.cabeca.visible = papel !== 'reu'
    a.tintas.avental.color.copy(cor(terno))
    a.tintas.gravata.color.copy(cor(gravata))
    const traje = a.visual[5] ?? 0
    if (a.traje !== traje) { const novo = corpoDe(a.visual, a.tintas); a.paleto.parent.add(novo); a.paleto.removeFromParent(); a.paleto = novo; a.traje = traje }
    a.toga.visible = a.peruca.visible = papel === 'juiz'
    a.paleto.visible = a.cabelo.visible = papel !== 'juiz'
    a.papel = papel
    placa(a)
  }

  // Nome flutuando, com o cargo na frente ("Promotor Zé")
  function placa(a) {
    const nome = [TITULO[a.papel], a.nome].filter(Boolean).join(' ')
    if (a.escrito === nome) return
    if (a.placa) soltarPlaca(a)
    a.escrito = nome
    a.placa = new THREE.Sprite(new THREE.SpriteMaterial({
      toneMapped: false,
      map: textura(640, 96, g => {
        g.font = `800 50px ${FONTE}`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.lineJoin = 'round'
        g.lineWidth = 12
        g.strokeStyle = 'rgba(58,23,18,.9)'
        g.strokeText(nome, 320, 50, 610)
        g.fillStyle = '#fff6ec'
        g.fillText(nome, 320, 50, 610)
      })
    }))
    a.placa.scale.set(2, 0.3, 1)
    a.placa.position.y = 2.3
    a.corpo.add(a.placa)
  }
  // Sinal em cima do nome: falando ou calado
  const sinal = desenhar => new THREE.SpriteMaterial({ toneMapped: false, map: textura(64, 64, desenhar) })
  const FALANDO = sinal(g => {
    g.fillStyle = g.strokeStyle = '#fff6ec'
    g.beginPath(); g.moveTo(8, 24); g.lineTo(20, 24); g.lineTo(34, 11); g.lineTo(34, 53); g.lineTo(20, 40); g.lineTo(8, 40); g.fill()
    g.lineWidth = 5
    for (const r of [10, 20]) { g.beginPath(); g.arc(36, 32, r, -0.8, 0.8); g.stroke() }
  })
  const balaoDe = emoji => new THREE.SpriteMaterial({ toneMapped: false, map: textura(128, 128, g => {
    g.fillStyle = '#fff'; g.strokeStyle = '#3a1712'; g.lineWidth = 7
    g.beginPath(); g.arc(64, 64, 57, 0, 7); g.fill(); g.stroke()
    g.font = '66px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a1712'
    g.fillText(emoji, 64, 70)
  }) })
  const BALOES = ['👋', '👉', '✊', '🎉'].map(balaoDe), BALAO_CASTIGO = Object.fromEntries(Object.entries(CARA_CASTIGO).map(([n, e]) => [n, balaoDe(e)]))
  const CALADO = sinal(g => {
    g.fillStyle = g.strokeStyle = '#e8322c'
    g.beginPath(); g.roundRect(23, 6, 18, 32, 9); g.fill()
    g.lineWidth = 5
    g.beginPath(); g.arc(32, 28, 17, 0, Math.PI); g.moveTo(32, 46); g.lineTo(32, 58); g.moveTo(10, 8); g.lineTo(54, 56); g.stroke()
  })

  function avatar(id, nome) {
    let a = avatares.get(id)
    if (!a) {
      const n = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7)
      const tinta = () => new THREE.MeshLambertMaterial({ vertexColors: true })
      const tintas = { avental: tinta(), gravata: tinta(), cabelo: tinta() }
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
      const cabelo = new THREE.Group(), cabelos = [0, 1, 2].map(i => modelo('cabelo_' + i, tintas)), perucaJuiz = new THREE.Group()
      cabelo.add(...cabelos)
      bola(peruca, 0.222, 0.17, 0.215, 0, 0.1, 0.03, perucaJuiz)
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bola(peruca, 0.062, 0.062, 0.085, s * (0.2 + (i % 2) * 0.012), 0.06 - i * 0.085, 0.04, perucaJuiz)
      const chapeus = grupos(CHAPEUS), extras = grupos(ENFEITES)
      cabeca.add(cabelo, perucaJuiz, ...chapeus, ...extras)
      // Escafandro do réu
      const capacete = new THREE.Group()
      capacete.position.y = 1.6
      const vidro = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28).rotateY(Math.PI), caraMat)
      vidro.position.set(0, 0, -0.31)
      capacete.add(forma(G.bola, ferro, [0.33, 0.33, 0.3], 0, 0, 0.02), forma(G.disco, ferroEscuro, [0.23, 0.12, 0.23], 0, -0.3, 0), forma(G.argola, ferroEscuro, [0.205, 0.205, 0.2], 0, 0, -0.285), vidro)
      boneco.add(capacete)

      const maos = [-1, 1].map(s => {
        const ombro = new THREE.Group(), maozinha = mao(tintas.avental)
        ombro.position.set(s * 0.4, 1.2, 0)
        maozinha.position.y = -0.4
        maozinha.rotation.x = -Math.PI / 2
        maozinha.scale.set(s * 1.15, 1.15, 1.15)
        ombro.add(maozinha)
        ombro.userData.mao = maozinha
        boneco.add(ombro)
        return ombro
      })
      const preso = new THREE.Group(), estrelas = new THREE.Group(), cartaz = new THREE.Group(), ferramenta = new THREE.Group()
      for (const s of [-1, 1]) preso.add(forma(G.argola, aco, [0.085, 0.085, 0.085], s * 0.09, 0.98, -0.5))
      for (let i = 0; i < 5; i++) estrelas.add(forma(estrelaGeo, ouro, [0.085, 0.085, 0.085], Math.cos(i * 1.257) * 0.27, 1.95, Math.sin(i * 1.257) * 0.27))
      cartaz.add(forma(G.cubo, new THREE.MeshLambertMaterial(), [0.62, 0.3, 0.03], 0, 1.22, -0.52), forma(G.disco, poste, [0.016, 0.4, 0.016], 0, 0.95, -0.5))
      const passaro = new THREE.Group(), pena = liso(0.35, 0.68, 0.95)
      passaro.add(forma(G.bola, pena, [0.2, 0.22, 0.25], 0, 1.05, 0), forma(G.bola, pena, [0.15, 0.15, 0.15], 0, 1.33, -0.12), forma(G.bola, liso(1, 0.68, 0.2), [0.04, 0.035, 0.1], 0, 1.31, -0.29),
        ...[-1, 1].flatMap(s => [forma(G.bola, olhoCor, [0.024, 0.024, 0.024], s * 0.07, 1.37, -0.24), forma(G.bola, liso(0.25, 0.52, 0.85), [0.04, 0.1, 0.19], s * 0.2, 1.06, 0.03)]))
      const lousa = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }))
      lousa.position.set(0, 2.05, -0.35)
      lousa.rotation.y = Math.PI
      ferramenta.position.set(0, -0.42, -0.04)
      ferramenta.rotation.x = -1.2
      maos[1].add(ferramenta)
      boneco.add(preso, cartaz)
      const fala = new THREE.Sprite(FALANDO)
      fala.scale.setScalar(0.2)
      fala.position.y = 2.55
      const balao = new THREE.Sprite(BALOES[0])
      corpo.add(estrelas, passaro, lousa, fala, balao)
      for (const o of [preso, estrelas, cartaz, passaro, lousa, fala, balao]) o.visible = false
      a = { nome, fala, balao, capacete, chapeus, extras, cabelos, visual: [0, 0, 0, (n >>> 7) % 5, (n >>> 4) % 3], preso, estrelas, cartaz, passaro, lousa, ferramenta, tonto: 0, susto: 0, castigo: '', emote: 0, emoteAte: 0, corpo, boneco, tintas, paleto, toga, cabelo, peruca: perucaJuiz, terno: TERNOS[(n >>> 10) % TERNOS.length], livre: CORES_LIVRES[n % 8], cabeca, boca, maos, volume: 0, alvo: [0, 3.8, 0, 0], passo: n % 7, anda: 0 }
      avatares.set(id, a)
      vestir(a)
    }
    a.nome = nome
    placa(a)
  }

  // Sua mão em primeira pessoa
  const minhaManga = new THREE.MeshLambertMaterial({ color: cor(TERNOS[0]) })
  const minhaMao = mao(minhaManga)
  minhaMao.scale.setScalar(1.25)
  minhaMao.rotation.set(0.14, 0.244, 0.07)
  minhaMao.visible = false
  const minhaFerramenta = new THREE.Group()
  minhaFerramenta.position.set(0, 0.02, -0.03)
  minhaFerramenta.rotation.x = -0.5
  minhaMao.add(minhaFerramenta)
  minhaMao.traverse(o => { o.castShadow = false })
  minhaMao.userData.semSombra = true
  let meuEmote = 0, meuEmoteAte = 0
  camera.add(minhaMao)
  // Plaquinha na sua frente quando você está depondo
  const minhaPlaca = forma(G.cubo, new THREE.MeshLambertMaterial(), [0.5, 0.13, 0.02], 0, -0.42, -0.62)
  minhaPlaca.castShadow = false
  minhaPlaca.visible = false
  camera.add(minhaPlaca)

  // --- Jogador ---
  const eu = { x: (Math.random() - 0.5) * 2, z: 3 + Math.random() * 0.6, yaw: 0, pitch: 0 }
  let vitrine = null, meuVisual = 0
  let dentro = false, sentado = false, tremor = 0, golpe = 0, gesto = 0, y = 0
  let meuPapel, meuIndice = 0, semTrava = false, mirado = null
  const teclas = new Set()
  const analogico = { x: 0, z: 0 }
  const toques = new Map()
  const DIRECOES = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }

  addEventListener('keydown', e => {
    if (!dentro || !DIRECOES[e.code] || e.ctrlKey || e.metaKey || e.altKey) return
    if (document.querySelector('dialog[open]') || e.target.matches?.('input, textarea, select')) return // está escrevendo, não andando
    teclas.add(e.code)
    e.preventDefault()
  })
  addEventListener('keyup', e => teclas.delete(e.code))
  addEventListener('blur', () => teclas.clear())

  const fora = { mirar() {}, usar() {}, jogar() {}, trava() {} } // index.html preenche
  const preso = () => document.pointerLockElement === canvas
  const olhar = (dx, dy, forca) => {
    eu.yaw -= dx * forca
    eu.pitch = THREE.MathUtils.clamp(eu.pitch - dy * forca, -1.2, 1.2)
  }
  // O mouse fica preso no jogo: mexeu, a câmera vira. Esc solta.
  async function prender() {
    if (preso() || !matchMedia('(pointer: fine)').matches) return
    try {
      await canvas.requestPointerLock()
    } catch {
      semTrava = true // o navegador recusou: a câmera segue o mouse mesmo solto
      fora.trava(true, true)
    }
  }
  document.addEventListener('pointerlockchange', () => {
    semTrava = false
    fora.trava(preso())
  })
  document.addEventListener('mousemove', e => {
    if (!dentro || !(preso() || (semTrava && e.target === canvas))) return
    // Alguns navegadores soltam um salto gigante de vez em quando.
    if (Math.abs(e.movementX) < 300 && Math.abs(e.movementY) < 300) olhar(e.movementX, e.movementY, 0.0022)
  })
  canvas.addEventListener('contextmenu', e => e.preventDefault())

  canvas.addEventListener('pointerdown', e => {
    if (!dentro) return
    if (e.pointerType === 'mouse') {
      if (!preso()) {
        const seguia = semTrava
        prender() // tenta de novo a cada clique
        if (!seguia) return
      }
      if (e.button === 0) fora.usar(alvoEm(0, 0))
      if (e.button === 2) fora.jogar()
      return
    }
    canvas.setPointerCapture(e.pointerId)
    toques.set(e.pointerId, { anda: !sentado && e.clientX < innerWidth * 0.4, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, quando: e.timeStamp })
  })
  canvas.addEventListener('pointermove', e => {
    const t = toques.get(e.pointerId)
    if (!t) return
    if (t.anda) {
      analogico.x = THREE.MathUtils.clamp((e.clientX - t.x) / 50, -1, 1)
      analogico.z = THREE.MathUtils.clamp((e.clientY - t.y) / 50, -1, 1)
      return
    }
    olhar(e.clientX - t.x, e.clientY - t.y, 0.005)
    t.x = e.clientX
    t.y = e.clientY
  })
  const soltar = e => {
    const t = toques.get(e.pointerId)
    if (!t) return
    if (t.anda) analogico.x = analogico.z = 0
    toques.delete(e.pointerId)
    // Toque curto no celular = clique no que está embaixo do dedo
    if (e.type === 'pointerup' && e.timeStamp - t.quando < 350 && Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 12) {
      fora.usar(alvoEm(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2))
    }
  }
  canvas.addEventListener('pointerup', soltar)
  canvas.addEventListener('pointercancel', soltar)

  const raio = new THREE.Raycaster(), ponto = new THREE.Vector2(), vetor = new THREE.Vector3(), centro = new THREE.Vector3()
  function alvoEm(px, py) {
    raio.setFromCamera(ponto.set(px, py), camera)
    let melhor = null, nota = 1
    const tentar = (x, y0, z, r, alvo) => {
      vetor.set(x, y0, z).sub(raio.ray.origin)
      const frente = vetor.dot(raio.ray.direction)
      if (frente <= 0) return
      const d = vetor.addScaledVector(raio.ray.direction, -frente).length() / r
      if (d < nota) { nota = d; melhor = alvo }
    }
    if (sentado) for (const o of objetos) {
      if (o.papel !== meuPapel || o.indice !== meuIndice) continue
      centro.copy(o.grupo.position)
      tentar(centro.x, centro.y + (o.acao === 'cao' ? 0.5 : 0.08), centro.z, o.raio, o)
    }
    if (melhor) return melhor
    for (const [id, a] of avatares) {
      const p = a.corpo.position, alvo = { tipo: 'pessoa', id }
      if (!a.corpo.visible) continue
      tentar(p.x, p.y + 1.6, p.z, 0.34, alvo)
      tentar(p.x, p.y + 1.05, p.z, 0.45, alvo)
    }
    return melhor
  }

  const bate = (x, z) => Math.abs(x) > 9.4 || Math.abs(z) > 11.4 || (z > 4.2 && (Math.abs(x) > 6.5 || Math.hypot(x, z - CURVA.z) > 6.4)) ||
    obstaculos.some(([x0, x1, z0, z1]) => x > x0 - 0.35 && x < x1 + 0.35 && z > z0 - 0.35 && z < z1 + 0.35)

  function andar(dt) {
    if (sentado) return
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

  // Plaquinha em cima de cada coisa que você pode usar
  const ROTULOS = { 'botao promotor': 'Promotoria', 'botao advogado': 'Defesa', 'sentenca culpado': 'Culpado', 'sentenca inocente': 'Inocente', documento: 'Suas provas', sino: 'Encerrar vez', 'voto culpado': 'Culpado', 'voto inocente': 'Inocente', quadro: 'Desenhar', maquina: 'Escrever notícia', cao: 'Carinho' }
  const rotulos = []
  function rotular() {
    for (const s of rotulos.splice(0)) { cena.remove(s); s.material.map.dispose(); s.material.dispose() }
    if (sentado) for (const o of objetos) {
      const texto = ROTULOS[[o.acao, o.valor].filter(Boolean).join(' ')]
      if (!texto || o.papel !== meuPapel || o.indice !== meuIndice) continue
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        toneMapped: false, depthTest: false,
        map: textura(384, 96, g => {
          g.font = `800 46px ${FONTE}`
          const l = Math.min(376, g.measureText(texto).width + 44)
          g.fillStyle = '#3a1712'
          g.beginPath(); g.roundRect(192 - l / 2, 12, l, 72, 26); g.fill()
          g.fillStyle = '#fff6ec'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          g.fillText(texto, 192, 52, 350)
        })
      }))
      s.position.copy(o.grupo.position)
      s.position.y += { cao: 1.05, quadro: 0.3, maquina: 0.42 }[o.acao] ?? 0.2
      const e = THREE.MathUtils.clamp(s.position.distanceTo(vetor.set(eu.x, altura(eu.x, eu.z) + OLHOS, eu.z)) * 0.26, 0.24, 0.8)
      s.scale.set(e, e / 4, 1)
      s.renderOrder = 5
      cena.add(s)
      rotulos.push(s)
    }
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
      gesto = Math.max(0, gesto - dt)
      minhaMao.rotation.x = 0.14 - Math.sin(gesto / 0.3 * Math.PI) * 0.7
      minhaMao.position.y += Math.sin(gesto / 0.3 * Math.PI) * 0.06
      const meu = meuEmoteAte > t ? meuEmote : 0
      posarMao(minhaMao, meu ? EMOTE_MAO[meu - 1] : maoDaFerramenta(minhaFerramenta.userData.nome))
      minhaFerramenta.visible = !meu
      minhaMao.rotation.z = 0.07
      if (meu) {
        const v = calmo ? 0 : Math.sin(t * 11)
        minhaMao.position.y += 0.1
        if (meu === 1) { minhaMao.rotation.x = 1.45; minhaMao.rotation.z = v * 0.3 }
        if (meu === 2) minhaMao.rotation.x = 0.6
        if (meu === 3) minhaMao.position.y += v * 0.07
        if (meu === 4) { minhaMao.rotation.x = 1.4; minhaMao.rotation.z = v * 0.15; minhaMao.position.y += Math.abs(v) * 0.06 }
      }
      const novo = alvoEm(0, 0)
      if (filmando(t)) { if (mirado) fora.mirar(mirado = null) } else if (novo?.tipo !== mirado?.tipo || novo?.id !== mirado?.id || novo?.grupo !== mirado?.grupo) fora.mirar(mirado = novo)
    } else {
      const giro = calmo ? 0 : Math.sin(t * 0.15) * 3
      camera.position.set(giro * 0.6, 2.75, 3.9)
      camera.lookAt(0, 1.9, -9)
    }
    if (filme) rodarFilme(t)
    for (const s of rotulos) s.visible = !filmando(t)
    minhaMao.visible = dentro && !vitrine && !filmando(t)
    if (vitrine) {
      // O boneco fica no espaço livre: à direita da janela, ou acima dela no celular
      const a = avatares.get(vitrine), deitada = camera.aspect > 1
      a.corpo.position.set(0, 0, -4.6)
      a.alvo = [0, -4.6, Math.PI + Math.sin(t * 0.8) * 0.5, 0]
      a.corpo.rotation.y = a.alvo[2]
      camera.position.set(deitada ? -0.75 : 0, 1.45, deitada ? -2.1 : -1.4)
      camera.rotation.set(deitada ? -0.06 : -0.28, 0, 0)
    }

    golpe = Math.max(0, golpe - dt)
    martelo.visible = meuPapel !== 'juiz' && ![...avatares.values()].some(a => a.papel === 'juiz') // senão está na mão dele
    martelo.position.y = 1.56 + Math.abs(Math.sin(golpe * 8)) * 0.6

    voar(dt)
    carinho = Math.max(0, carinho - dt)
    rabo.rotation.z = Math.sin(t * (carinho ? 22 : 5)) * (carinho ? 0.9 : 0.35)
    cabecaCao.position.y = 0.66 + Math.abs(Math.sin(carinho * 9)) * 0.07
    for (const o of objetos) {
      o.aperto = Math.max(0, o.aperto - dt)
      o.grupo.scale.y = 1 - Math.sin(o.aperto / 0.22 * Math.PI) * 0.35
    }

    for (const a of avatares.values()) {
      const k = Math.min(1, dt * 12)
      const [ax, az, yaw, pitch] = filme?.a === a ? filme.alvo : a.alvo
      const p = a.corpo.position
      const distancia = Math.hypot(ax - p.x, az - p.z)
      if (distancia > 4) p.set(ax, 0, az)
      p.x += (ax - p.x) * k
      p.z += (az - p.z) * k
      p.y += (altura(p.x, p.z) - p.y) * k
      a.corpo.visible = !dentro || filmando(t) || Math.hypot(p.x - eu.x, p.z - eu.z) > 0.6
      const letra = THREE.MathUtils.clamp(p.distanceTo(camera.position) / 5, 0.7, 2) // nome de longe continua legível
      a.placa.scale.set(2 * letra, 0.3 * letra, 1)
      a.placa.visible = !filmando(t) // o carimbo já diz o nome do réu
      const inchado = a.cabeca.scale.x + ((a.castigo === 'cabecao' ? 2.3 : 1) - a.cabeca.scale.x) * Math.min(1, dt * 7), sobe = inchado - 1
      for (const c of [a.cabeca, a.capacete]) c.scale.setScalar(inchado)
      a.cabeca.position.y = 1.58 + sobe * 0.2
      a.capacete.position.y = 1.6 + sobe * 0.28
      a.fala.position.y = 2.55 + sobe * 0.55
      a.placa.position.y = 2.3 + sobe * 0.55 + (a.papel === 'reu' ? 0.3 * letra : 0) // o réu fica colado no advogado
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
      a.balao.visible = (a.emoteAte > t || !!a.castigo) && !a.passaro.visible && !filmando(t)
      if (a.castigo) {
        a.balao.material = BALAO_CASTIGO[a.castigo]
        a.balao.scale.setScalar(0.5 * letra)
        a.balao.position.y = a.placa.position.y + 0.5 * letra
      }
      const emote = a.emoteAte > t ? a.emote : 0
      a.maos.forEach((m, i) => posarMao(m.userData.mao, a.preso.visible ? 'mao_punho' : emote && (i || emote > 2) ? EMOTE_MAO[emote - 1] : i ? maoDaFerramenta(a.ferramenta.userData.nome) : 'mao_solta'))
      a.ferramenta.visible = !emote
      if (a.emoteAte > t) {
        a.balao.material = BALOES[a.emote - 1]
        a.balao.scale.setScalar(0.62 * letra * Math.min(1, (a.emoteAte - t) * 6, (1.85 - a.emoteAte + t) * 8)) // cresce ao aparecer, some encolhendo
        a.balao.position.y = a.placa.position.y + 0.55 * letra
        const v = Math.sin(t * 11)
        if (a.emote === 1) a.maos[1].rotation.set(2.7, 0, 0.35 + v * 0.35)          // acenar
        if (a.emote === 2) a.maos[1].rotation.set(1.55, 0, 0.05)                    // apontar
        if (a.emote === 3) for (const m of a.maos) m.rotation.set(1.1 + v * 0.45, 0, 0) // bater na mesa
        if (a.emote === 4) { for (const m of a.maos) m.rotation.set(2.8, 0, v * 0.2); a.boneco.position.y += Math.abs(v) * 0.12 } // comemorar
      }
      if (a.preso.visible) a.maos.forEach((m, i) => m.rotation.set(1.05, 0, i ? -0.75 : 0.75))
      a.tonto = Math.max(0, a.tonto - dt)
      a.susto = Math.max(0, a.susto - dt)
      a.estrelas.visible = a.tonto > 0
      a.fala.visible = a.tonto > 0 || fala > 0.12
      a.fala.material = a.tonto > 0 ? CALADO : FALANDO
      a.estrelas.rotation.y = t * 5
      a.cabeca.rotation.z = a.tonto > 0 ? Math.sin(t * 8) * 0.25 : a.susto ? Math.sin(a.susto * 30) * 0.3 : 0
      a.boneco.visible = !a.passaro.visible
      a.passaro.position.y = Math.abs(Math.sin(t * 5)) * 0.1
      a.boca.scale.y += (0.001 + fala * 0.034 - a.boca.scale.y) * Math.min(1, dt * 18)
    }
    renderer.render(cena, camera)
  })

  return {
    eu,
    avatar,
    fora, rosto, sirenes, bandeira, atirar, prender,
    entrar() { dentro = true },
    // Senta no lugar do papel; sem papel, levanta e anda à vontade.
    sentar(papel, indice = 0, lugar = papel) {
      meuPapel = papel
      sentado = !!papel
      if (!papel) return
      const lista = LUGARES[lugar]
      meuIndice = indice % LUGARES[papel].length
      const [x, z, yaw] = lista[indice % lista.length]
      Object.assign(eu, { x, z, yaw, pitch: papel === 'juiz' ? -0.25 : -0.12 })
      rotular()
    },
    levantar() {
      if (sentado) Object.assign(eu, { x: (Math.random() - 0.5) * 2, z: 3 + Math.random() * 0.6, yaw: 0, pitch: 0 })
      sentado = false
      meuPapel = undefined
      rotular()
    },
    ferramenta(id, nome) {
      const pai = id === null ? minhaFerramenta : avatares.get(id)?.ferramenta
      if (pai) guardar(pai, nome)
      if (id === null) pai.scale.setScalar(nome?.startsWith('martelo') ? 0.54 : 1)
    },
    tintas(id) { const a = avatares.get(id); return a && [a.tintas.avental.color.getStyle(), a.tintas.cabelo.color.getStyle()] },
    balancar() { gesto = 0.3 },
    tremer() { tremor = 0.6 },
    // Um castigo por vez na sala; sem id, acaba.
    castigar(id, tipo) { for (const [de, a] of avatares) a.castigo = de === id ? tipo : '' },
    // Todo mundo vê o réu receber a sentença; sem id, guarda tudo.
    sentenca(id, culpado) {
      filme = id ? { a: avatares.get(id), alvo: [...LUGARES.reu[0], 0], culpado, ini: relogio.elapsedTime } : null
      gaiola.visible = confete.visible = false
    },
    apertar(o) { o.aperto = 0.22 },
    carinho() { carinho = 1.2 },
    // De onde sai e com que força vai o que você joga
    arremesso(aviao) {
      const d = new THREE.Vector3(0, aviao ? 0.05 : 0.16, -1).applyEuler(camera.rotation).normalize().multiplyScalar(aviao ? 6.5 : 10)
      const arredonda = v => v.toArray().map(n => Math.round(n * 100) / 100)
      return [arredonda(camera.position.clone().addScaledVector(d, 0.05)), arredonda(d)]
    },
    emote(id, n) {
      const a = avatares.get(id)
      if (id === null) { meuEmote = n; meuEmoteAte = relogio.elapsedTime + 1.8 }
      if (a) Object.assign(a, { emote: n, emoteAte: relogio.elapsedTime + 1.8 })
    },
    tontear(id, segundos) {
      const a = avatares.get(id)
      if (a) a.tonto = segundos
      else tremor = 0.6
    },
    // Algema, passarinho e placa de depoimento (lado = cor da placa)
    situacao(id, { preso, passaro, depondo }) {
      const a = avatares.get(id)
      if (a) {
        a.preso.visible = !!preso
        a.passaro.visible = !!passaro
        a.cartaz.visible = !!depondo
      } else minhaPlaca.visible = !!depondo
      if (depondo) (a ? a.cartaz.children[0] : minhaPlaca).material.color.copy(cor(BOTAO[depondo]))
    },
    async erguer(id, arte) {
      const a = avatares.get(id)
      if (!a) return
      a.lousa.visible = false
      if (!arte) return void (a.arte = null)
      a.arte = arte
      const i = new Image()
      i.src = arte
      await i.decode().catch(() => {})
      if (a.arte !== arte || !i.width) return
      a.lousa.material.map?.dispose()
      a.lousa.material.map = textura(320, 200, g => g.drawImage(i, 0, 0, 320, 200))
      a.lousa.material.needsUpdate = true
      a.lousa.visible = true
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
      else minhaManga.color.copy(cor(meuVisual && !['juiz', 'reu'].includes(papel) ? TERNOS[meuVisual - 1] : ROUPAS[papel]?.[0] ?? TERNOS[0])) // sem boneco = sou eu
    },
    // [chapéu, enfeite, roupa (0 = a do papel), cor do cabelo, corte]
    visual(id, v) {
      const a = avatares.get(id)
      if (!a) return void (meuVisual = v[2])
      a.visual = v
      vestir(a, a.papel)
    },
    vitrine(id) { vitrine = id },
    lugar: papel => LUGARES[papel][0],
    remover(id) {
      const a = avatares.get(id)
      if (!a) return
      soltarPlaca(a) // as malhas são divididas com os outros bonecos: não descartar
      if (vitrine === id) vitrine = null
      for (const tinta of Object.values(a.tintas)) tinta.dispose()
      cena.remove(a.corpo)
      avatares.delete(id)
    },
    martelar() { tremor = 0.5; golpe = 0.78 }
  }
}
