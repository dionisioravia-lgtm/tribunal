import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'

// Traço do Kitchen Chaos (luz, madeira, bonecos do projeto CozinhaCaotica) num tribunal de verdade.
const OLHOS = 1.65, PE_DIREITO = 5.6, DEGRAU = 0.9
const FONTE = '"Segoe UI Black","Arial Rounded MT Bold","Segoe UI",system-ui,sans-serif'
const AZUL = [0.25, 0.55, 0.95], VERMELHO = [0.93, 0.33, 0.3], VERDE = [0.35, 0.78, 0.4], AMARELO = [1, 0.75, 0.2]
const ROXO = [0.68, 0.42, 0.9], CIANO = [0.2, 0.78, 0.78], ROSA = [0.95, 0.55, 0.75], MARROM = [0.6, 0.45, 0.28]
const CORES_PAPEL = { juiz: ROXO, promotor: VERMELHO, advogado: AZUL, reu: AMARELO, jurado: VERDE, testemunha: CIANO, jornalista: ROSA, oficial: MARROM, autor: AMARELO }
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
const TERNOS = [[0.2, 0.22, 0.27], [0.14, 0.2, 0.36], [0.4, 0.27, 0.18], [0.42, 0.44, 0.48], [0.28, 0.17, 0.3]]
const CABELOS = [[0.13, 0.09, 0.08], [0.36, 0.2, 0.11], [0.85, 0.62, 0.28], [0.6, 0.25, 0.1], [0.55, 0.53, 0.52]]
const CORES_LIVRES = [AZUL, VERMELHO, VERDE, AMARELO, ROXO, CIANO, ROSA, MARROM]
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches

// Lugar de cada papel: [x, z, direção]. Direção 0 olha para o juiz.
const LUGARES = {
  juiz: [[0, -9.3, Math.PI]],
  reu: [[-5.2, -5.4, Math.PI * 1.15]],
  promotor: [[3, 1.1, 0]],
  advogado: [[-3, 1.1, 0]],
  testemunha: [[5.4, 1.75, 0.2]],
  tribuna: [[0, -4.5, Math.PI]],
  jornalista: [[-6.7, 1.1, -0.3]],
  oficial: [[5.6, -9, Math.PI]],
  autor: [[-8.5, -1.9, -Math.PI / 2]],
  jurado: [-5.8, -4.2, -2.6, -1].map(z => [6.75, z, Math.PI / 2])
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
  caixa(8, DEGRAU - 0.06, 4, mogno, 0, DEGRAU / 2 - 0.03, -10)
  caixa(8.1, 0.06, 4.1, tampo, 0, DEGRAU - 0.03, -10)
  em(0, 0, -7.6, 0, () => movel(6.4, 1.4, 0.94))
  peca('cilindro', [0.2, 0.05, 0.2], poste, 0, 1.425, -7.4)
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
  martelo.position.set(0, 1.56, -7.4)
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

  // Mesinhas da testemunha, da imprensa, do oficial e do autor; tribuna no meio da sala
  for (const [x, z, giro] of [[5.4, 0.75, 0], [-6.7, 0, 0], [5.6, -8.1, 0], [-7.6, -1.9, Math.PI / 2]]) em(x, 0, z, giro, () => movel(1.3, 1, 0.66, [-1, 1]))
  letreiro('TESTEMUNHA', 1.2, 0.26, 5.4, 0.55, 1.13)
  letreiro('IMPRENSA', 1.1, 0.26, -6.7, 0.55, 0.38)
  em(0, 0, -3.8, 0, () => movel(1.1, 0.95, 0.4, [-1, 1]))

  // Telão pendurado no meio, legível dos dois lados
  for (const s of [-1, 1]) caixa(0.03, 1.1, 0.03, latao, s * 1.5, PE_DIREITO - 0.6, -3.6, false)
  caixa(3.6, 1.66, 0.1, mogno, 0, 3.75, -3.6)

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
  const botao = c => [forma(G.disco, preto, [0.15, 0.05, 0.15], 0, 0.025, 0), forma(G.domo, liso(...c), [0.115, 0.1, 0.115], 0, 0.05, 0)]
  const BOTAO = { promotor: [0.93, 0.2, 0.18], advogado: [0.18, 0.45, 0.95] }
  const aco = liso(0.72, 0.75, 0.8), papelMat = liso(0.98, 0.96, 0.9)

  objeto('juiz', 0, 'botao', 'promotor', [0.42, 1.4, -7.7], 0.2, ...botao(BOTAO.promotor))
  objeto('juiz', 0, 'botao', 'advogado', [-0.42, 1.4, -7.7], 0.2, ...botao(BOTAO.advogado))
  // Gaiola = culpado; algema quebrada = inocente
  objeto('juiz', 0, 'sentenca', 'culpado', [1.05, 1.4, -7.65], 0.24,
    forma(G.disco, preto, [0.17, 0.03, 0.17], 0, 0.015, 0), forma(G.domo, preto, [0.17, 0.09, 0.17], 0, 0.28, 0), forma(G.bola, liso(0.93, 0.2, 0.18), [0.07, 0.07, 0.07], 0, 0.1, 0),
    ...Array.from({ length: 8 }, (_, i) => forma(G.disco, aco, [0.01, 0.27, 0.01], Math.cos(i * Math.PI / 4) * 0.155, 0.15, Math.sin(i * Math.PI / 4) * 0.155)))
  const algemaSolta = [-1, 1].map(s => {
    const m = forma(G.argola, aco, [0.08, 0.08, 0.08], s * 0.11, 0.17, 0)
    m.rotation.z = s * 0.5
    return m
  })
  objeto('juiz', 0, 'sentenca', 'inocente', [-1.05, 1.4, -7.65], 0.24, forma(G.disco, liso(0.3, 0.72, 0.38), [0.2, 0.05, 0.2], 0, 0.025, 0), ...algemaSolta)

  const luzes = {}
  for (const [lado, x] of [['promotor', 3], ['advogado', -3]]) {
    objeto(lado, 0, 'documento', null, [x - 0.6, 1.03, 0], 0.34, forma(G.cubo, papelMat, [0.3, 0.02, 0.4], 0, 0.01, 0))
    objeto(lado, 0, 'sino', null, [x + 0.02, 1, 0.22], 0.17, forma(G.disco, preto, [0.1, 0.03, 0.1], 0, 0.015, 0), forma(G.domo, latao, [0.09, 0.09, 0.09], 0, 0.03, 0), forma(G.bola, latao, [0.018, 0.018, 0.018], 0, 0.13, 0))
    luzes[lado] = new THREE.MeshBasicMaterial()
    const sirene = new THREE.Group()
    sirene.position.set(x + 1.25, 1, 0.1)
    sirene.add(forma(G.disco, preto, [0.13, 0.06, 0.13], 0, 0.03, 0), forma(G.domo, luzes[lado], [0.1, 0.17, 0.1], 0, 0.06, 0))
    cena.add(sirene)
  }
  function sirenes(vez) {
    for (const lado in luzes) luzes[lado].color.copy(vez === lado ? cor([0.25, 1, 0.35]).multiplyScalar(1.9) : cor(BOTAO[lado]).multiplyScalar(0.45))
  }
  sirenes(null)

  const bandeiras = LUGARES.jurado.map(([, z], i) => {
    objeto('jurado', i, 'quadro', null, [5.92, 1.02, z], 0.24, (() => {
      const m = forma(G.cubo, liso(0.16, 0.3, 0.24), [0.03, 0.32, 0.44], 0, 0.12, 0)
      m.rotation.z = 0.9
      return m
    })())
    objeto('jurado', i, 'voto', 'culpado', [5.95, 1, z + 0.42], 0.17, ...botao(BOTAO.promotor))
    objeto('jurado', i, 'voto', 'inocente', [5.95, 1, z - 0.42], 0.17, ...botao([0.25, 0.75, 0.35]))
    const m = forma(G.cubo, new THREE.MeshLambertMaterial(), [0.03, 0.5, 0.36], 5.55, 0.56, z)
    cena.add(m)
    return m.material
  })
  const bandeira = (i, voto) => bandeiras[i]?.color.copy(cor(voto === 'culpado' ? [0.9, 0.2, 0.18] : voto === 'inocente' ? [0.25, 0.75, 0.35] : [0.75, 0.7, 0.62]))
  bandeiras.forEach((_, i) => bandeira(i))

  objeto('jornalista', 0, 'maquina', null, [-6.7, 1, 0], 0.32,
    forma(G.cubo, liso(0.2, 0.36, 0.4), [0.46, 0.14, 0.36], 0, 0.07, 0), forma(G.disco, preto, [0.05, 0.5, 0.05], 0, 0.19, -0.1), forma(G.cubo, papelMat, [0.3, 0.26, 0.01], 0, 0.33, -0.1),
    ...Array.from({ length: 12 }, (_, i) => forma(G.disco, papelMat, [0.016, 0.02, 0.016], (i % 6 - 2.5) * 0.06, 0.15, 0.04 + (i > 5 ? 0.07 : 0))))
  cena.children.at(-1).children[1].rotation.z = Math.PI / 2

  // Cachorro do oficial: dá para fazer carinho
  const pelo = liso(0.82, 0.58, 0.32), peloClaro = liso(0.97, 0.88, 0.72), nariz = liso(0.1, 0.08, 0.08)
  const cabecaCao = new THREE.Group()
  cabecaCao.position.set(0, 0.66, 0.1)
  cabecaCao.add(forma(G.bola, pelo, [0.19, 0.18, 0.18], 0, 0, 0), forma(G.bola, peloClaro, [0.1, 0.08, 0.1], 0, -0.05, 0.15), forma(G.bola, nariz, [0.035, 0.028, 0.03], 0, -0.02, 0.25),
    ...[-1, 1].flatMap(s => [forma(G.bola, nariz, [0.024, 0.03, 0.02], s * 0.075, 0.04, 0.165), forma(G.bola, liso(0.5, 0.31, 0.16), [0.05, 0.12, 0.08], s * 0.18, -0.02, 0)]))
  const rabo = forma(G.bola, pelo, [0.045, 0.16, 0.045], 0, 0.32, -0.26)
  const cao = objeto('oficial', 0, 'cao', null, [6.75, 0, -8], 0.42,
    forma(G.bola, pelo, [0.2, 0.3, 0.24], 0, 0.3, 0), forma(G.bola, peloClaro, [0.13, 0.2, 0.12], 0, 0.3, 0.14), rabo, cabecaCao,
    ...[-1, 1].map(s => forma(G.bola, peloClaro, [0.07, 0.05, 0.11], s * 0.11, 0.05, 0.2)))
  cao.rotation.y = Math.PI + 0.7
  let carinho = 0

  // --- Telão: o acusado à esquerda e a última prova à direita ---
  const lona = document.createElement('canvas')
  lona.width = 1024
  lona.height = 448
  const lonaTex = new THREE.CanvasTexture(lona)
  lonaTex.colorSpace = THREE.SRGBColorSpace
  lonaTex.anisotropy = 4
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.4875), new THREE.MeshBasicMaterial({ map: lonaTex, toneMapped: false }))
    m.position.set(0, 3.75, -3.6 + s * 0.06)
    m.rotation.y = s < 0 ? Math.PI : 0
    cena.add(m)
  }
  const TELAO = new THREE.Vector3(0, 3.75, -3.6)
  function escrever(g, texto, x, y, largura, passo, maximo) {
    let linha = '', n = 0
    for (const p of texto.split(' ')) {
      if (linha && g.measureText(linha + ' ' + p).width > largura) {
        if (++n === maximo) return g.fillText(linha + '…', x, y)
        g.fillText(linha, x, y)
        y += passo
        linha = p
      } else linha = linha ? linha + ' ' + p : p
    }
    g.fillText(linha, x, y, largura)
  }
  let pedidoTelao = 0, telaoAtual = ''
  async function telao(d) {
    const chave = JSON.stringify(d)
    if (chave === telaoAtual) return
    telaoAtual = chave
    const pedido = ++pedidoTelao
    const abrir = async src => {
      if (!src) return null
      const i = new Image()
      i.src = src
      return i.decode().then(() => i, () => null)
    }
    const [foto, arte] = await Promise.all([abrir(d?.foto), abrir(d?.prova?.arte)])
    if (pedido !== pedidoTelao) return
    const g = lona.getContext('2d')
    g.fillStyle = '#fff7e0'
    g.fillRect(0, 0, 1024, 448)
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    if (!d?.nome) {
      g.fillStyle = '#542b1a'
      g.font = `800 92px ${FONTE}`
      g.fillText(d?.titulo ?? 'TRIBUNAL', 512, 220)
      g.font = `700 38px ${FONTE}`
      g.fillText(d?.sub ?? 'Aqui o caos é a lei', 512, 300)
      lonaTex.needsUpdate = true
      return
    }
    g.fillStyle = '#f0d9b0'
    g.fillRect(0, 0, 370, 448)
    g.fillStyle = '#d8b98a'
    g.fillRect(75, 24, 220, 220)
    if (foto) g.drawImage(foto, 75, 24, 220, 220)
    else {
      g.fillStyle = '#f3c9a0'
      g.beginPath(); g.arc(185, 138, 82, 0, 7); g.fill()
      g.fillStyle = '#26140d'
      for (const x of [155, 215]) { g.beginPath(); g.arc(x, 126, 12, 0, 7); g.fill() }
      g.fillRect(160, 168, 50, 8)
    }
    if (d.sentenca === 'culpado') {
      g.fillStyle = '#2b2b30'
      for (let x = 80; x < 295; x += 35) g.fillRect(x, 20, 11, 228)
    }
    g.fillStyle = '#542b1a'
    g.font = `800 34px ${FONTE}`
    g.fillText(d.nome, 185, 290, 340)
    g.font = '700 25px "Segoe UI",system-ui,sans-serif'
    escrever(g, d.crime, 185, 326, 340, 31, 4)
    if (d.sentenca) {
      g.fillStyle = d.sentenca === 'culpado' ? '#d94033' : '#3a9c50'
      g.font = `800 104px ${FONTE}`
      g.fillText(d.sentenca.toUpperCase(), 697, 260, 610)
    } else if (d.prova) {
      g.fillStyle = d.prova.lado === 'promotor' ? '#d94033' : '#3f73c9'
      g.fillRect(370, 0, 654, 70)
      g.fillStyle = '#fff'
      g.font = `800 38px ${FONTE}`
      g.fillText(d.prova.lado === 'promotor' ? 'PROVA DA PROMOTORIA' : 'PROVA DA DEFESA', 697, 49, 620)
      g.fillStyle = '#542b1a'
      g.font = `800 ${arte ? 38 : 48}px ${FONTE}`
      escrever(g, d.prova.texto, 697, arte ? 118 : 150, 600, arte ? 44 : 58, arte ? 2 : 5)
      if (arte) g.drawImage(arte, 542, 186, 310, 194 + 44)
      if (d.prova.fora) {
        g.save()
        g.translate(697, 250)
        g.rotate(-0.2)
        g.fillStyle = 'rgba(255,247,224,.88)'
        g.fillRect(-300, -66, 600, 120)
        g.fillStyle = '#d94033'
        g.font = `800 92px ${FONTE}`
        g.fillText('DESCARTADA', 0, 28, 570)
        g.restore()
      }
    } else {
      g.fillStyle = '#8a6f5f'
      g.font = `800 46px ${FONTE}`
      g.fillText('Nenhuma prova ainda', 697, 240, 600)
    }
    lonaTex.needsUpdate = true
  }
  telao(null)

  // --- Ferramentas: o mesmo modelo na sua mão e na mão dos outros ---
  function criarFerramenta(nome) {
    const g = new THREE.Group()
    const vara = (material, r, a, y) => forma(G.disco, material, [r, a, r], 0, y, 0)
    if (nome === 'martelo') {
      const m = martelo.clone()
      m.position.set(0, 0.42, 0)
      m.rotation.set(-Math.PI / 2, 0, 0)
      m.scale.setScalar(0.72)
      g.add(m)
    } else if (nome === 'bastao') {
      g.add(vara(liso(0.86, 0.62, 0.38), 0.022, 0.3, 0.1), vara(liso(0.8, 0.54, 0.3), 0.045, 0.34, 0.4), forma(G.bola, liso(0.8, 0.54, 0.3), [0.045, 0.03, 0.045], 0, 0.57, 0))
    } else if (nome === 'varinha') {
      g.add(vara(preto, 0.013, 0.4, 0.2), vara(branco, 0.014, 0.05, 0.4), forma(G.bola, brilho([1, 0.85, 0.3], 1.6), [0.045, 0.045, 0.045], 0, 0.46, 0))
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
      const preso = new THREE.Group(), estrelas = new THREE.Group(), cartaz = new THREE.Group(), ferramenta = new THREE.Group()
      for (const s of [-1, 1]) preso.add(forma(G.argola, aco, [0.085, 0.085, 0.085], s * 0.09, 0.98, -0.5))
      for (let i = 0; i < 5; i++) estrelas.add(forma(G.bola, brilho([1, 0.85, 0.25], 1.3), [0.035, 0.035, 0.035], Math.cos(i * 1.257) * 0.27, 1.95, Math.sin(i * 1.257) * 0.27))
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
      corpo.add(estrelas, passaro, lousa)
      for (const o of [preso, estrelas, cartaz, passaro, lousa]) o.visible = false
      a = { preso, estrelas, cartaz, passaro, lousa, ferramenta, tonto: 0, susto: 0, emote: 0, emoteAte: 0, corpo, boneco, tintas, paleto, toga, cabelo, peruca: perucaJuiz, terno: TERNOS[(n >>> 10) % TERNOS.length], livre: CORES_LIVRES[n % 8], cabeca, boca, maos, volume: 0, alvo: [0, 3.8, 0, 0], passo: n % 7, anda: 0 }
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
  const minhaFerramenta = new THREE.Group()
  minhaFerramenta.position.set(0, 0.02, -0.03)
  minhaFerramenta.rotation.x = -0.5
  minhaMao.add(minhaFerramenta)
  minhaMao.traverse(o => { o.castShadow = false })
  camera.add(minhaMao)
  // Plaquinha na sua frente quando você está depondo
  const minhaPlaca = forma(G.cubo, new THREE.MeshLambertMaterial(), [0.5, 0.13, 0.02], 0, -0.42, -0.62)
  minhaPlaca.castShadow = false
  minhaPlaca.visible = false
  camera.add(minhaPlaca)

  // --- Jogador ---
  const eu = { x: (Math.random() - 0.5) * 2, z: 3 + Math.random() * 1.5, yaw: 0, pitch: 0 }
  let dentro = false, sentado = false, tremor = 0, golpe = 0, gesto = 0, y = 0
  let meuPapel, meuIndice = 0, semTrava = false, mirado = null
  const teclas = new Set()
  const analogico = { x: 0, z: 0 }
  const toques = new Map()
  const DIRECOES = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }

  addEventListener('keydown', e => { if (dentro && DIRECOES[e.code]) { teclas.add(e.code); e.preventDefault() } })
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
    if (!melhor) tentar(TELAO.x, TELAO.y, TELAO.z, 1.1, { tipo: 'telao' })
    return melhor
  }

  const bate = (x, z) => Math.abs(x) > 9.4 || Math.abs(z) > 11.4 ||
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
      const novo = alvoEm(0, 0)
      if (novo?.tipo !== mirado?.tipo || novo?.id !== mirado?.id || novo?.grupo !== mirado?.grupo) fora.mirar(mirado = novo)
    } else {
      const giro = calmo ? 0 : Math.sin(t * 0.15) * 3
      camera.position.set(giro, 2.7, 7.5)
      camera.lookAt(0, 1.7, -9)
    }
    minhaMao.visible = dentro

    golpe = Math.max(0, golpe - dt)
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
      if (a.emoteAte > t) {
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
    fora, telao, sirenes, bandeira, atirar, prender,
    entrar() { dentro = true },
    // Senta no lugar do papel; sem papel, levanta e anda à vontade.
    sentar(papel, indice = 0, lugar = papel) {
      meuPapel = papel
      sentado = !!papel
      if (!papel) return
      const lista = LUGARES[lugar]
      meuIndice = indice % LUGARES[papel].length
      const [x, z, yaw] = lista[indice % lista.length]
      Object.assign(eu, { x, z, yaw, pitch: papel === 'reu' || lugar === 'tribuna' ? 0 : -0.25 })
      martelo.visible = papel !== 'juiz' // o seu está na mão
    },
    levantar() {
      if (sentado) Object.assign(eu, { x: (Math.random() - 0.5) * 2, z: 3 + Math.random() * 1.5, yaw: 0, pitch: 0 })
      sentado = false
      meuPapel = undefined
      martelo.visible = true
    },
    ferramenta(id, nome) {
      const pai = id === null ? minhaFerramenta : avatares.get(id)?.ferramenta
      if (pai) guardar(pai, nome)
    },
    balancar() { gesto = 0.3 },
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
