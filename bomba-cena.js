// A van da Banana Bomba. Os bonecos são os mesmos do Tribunal e da Cozinha (bonecos.bin).
import { THREE, cor, liso, modelo, textura, FONTE, enfeitarCabeca, bonecoDoId, corDoTerno } from './cena.js?v=12'
import { CORES, MODULOS, BRAILE, MAX_ERROS } from './bomba-regras.js?v=2'

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
const hex = c => new THREE.Color(c)
const materiais = new Map()
const pintar = c => materiais.get(c) ?? materiais.set(c, new THREE.MeshLambertMaterial({ color: hex(c) })).get(c)
const acesa = c => materiais.get('luz' + c) ?? materiais.set('luz' + c, new THREE.MeshBasicMaterial({ color: hex(c) })).get('luz' + c)

// O que cada gesto mostra. dedos = [polegar, indicador, médio, anelar, mindinho], 1 = esticado.
const FECHADA = [0, 0, 0, 0, 0], ABERTA = [1, 1, 1, 1, 1], INDICADOR = [0, 1, 0, 0, 0]
const CONTAR = [FECHADA, INDICADOR, [0, 1, 1, 0, 0], [0, 1, 1, 1, 0], [0, 1, 1, 1, 1], ABERTA]
const Q = Math.PI / 2
export const GESTOS = {
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [n, { icone: String(n), nome: ['', 'Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez'][n], tecla: 'Digit' + n % 10, mostra: String(n % 10), direita: { dedos: CONTAR[Math.min(5, n)] }, esquerda: n > 5 && { dedos: CONTAR[n - 5] } }])),
  sim: { icone: '👍', nome: 'Sim', tecla: 'KeyQ', mostra: 'Q', direita: { dedos: [1, 0, 0, 0, 0], giro: -Q } },
  nao: { icone: '👎', nome: 'Não', tecla: 'KeyE', mostra: 'E', direita: { dedos: [1, 0, 0, 0, 0], giro: Q } },
  cima: { icone: '⬆', nome: 'Cima', tecla: 'ArrowUp', mostra: '↑', direita: { dedos: INDICADOR, vai: [0, 1] } },
  baixo: { icone: '⬇', nome: 'Baixo', tecla: 'ArrowDown', mostra: '↓', direita: { dedos: INDICADOR, giro: Math.PI, vai: [0, -1] } },
  esquerda: { icone: '⬅', nome: 'Esquerda', tecla: 'ArrowLeft', mostra: '←', direita: { dedos: INDICADOR, giro: -Q, vai: [1, 0], lado: true } },
  direita: { icone: '➡', nome: 'Direita', tecla: 'ArrowRight', mostra: '→', direita: { dedos: INDICADOR, giro: Q, vai: [-1, 0], lado: true } },
  repete: { icone: '🔁', nome: 'Repete', tecla: 'KeyR', mostra: 'R', direita: { dedos: INDICADOR, roda: true } },
  espera: { icone: '✋', nome: 'Espera', tecla: 'KeyF', mostra: 'F', direita: { dedos: ABERTA }, esquerda: { dedos: ABERTA } }
}
export const TEMPO_GESTO = 5

// Mesa verde no meio: o cego de frente para a maleta, o surdo do lado, o mudo atrás da tampa.
const MALETA = [0.22, 0.86, 0.02], ALTO = 1.72, BANCO = 0.36, ESCALA = 0.84
const LUGAR = { cego: [0.22, 1.3], surdo: [-1.18, 0.62], mudo: [-0.62, -1.6] }
const FRENTE = { cego: [0.22, 0.86, 0.06], surdo: [-0.12, 1.2, -0.55], mudo: [-0.3, 1.3, 1] }
const viradoPara = ([x, z], [ax, , az]) => Math.atan2(x - ax, z - az)

export function criarOficina(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.05, 20)
  camera.rotation.order = 'YXZ'
  cena.add(camera)

  const G = {
    cubo: new THREE.BoxGeometry(1, 1, 1), disco: new THREE.CylinderGeometry(1, 1, 1, 24), bola: new THREE.SphereGeometry(1, 20, 14),
    placa: new THREE.PlaneGeometry(1, 1), argola: new THREE.TorusGeometry(1, 0.13, 10, 28), arco: new THREE.TorusGeometry(1, 0.12, 8, 24, Math.PI),
    tampaLuz: new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2)
  }
  function peca(pai, geo, material, [l, a, p], [x, y, z], giro) {
    const m = new THREE.Mesh(geo, material)
    m.scale.set(l, a, p)
    m.position.set(x, y, z)
    if (giro) m.rotation.set(...giro)
    m.castShadow = m.receiveShadow = true
    pai.add(m)
    return m
  }
  // Caixa de cantos redondos, em pé no plano xy, com a frente em z = 0
  const chapas = new Map()
  function chapa(pai, material, [l, a, p], onde, raio = 0.05, giro) {
    const chave = [l, a, p, raio].join()
    if (!chapas.has(chave)) {
      const s = new THREE.Shape(), x = l / 2, y = a / 2, r = Math.min(raio, x, y), b = Math.min(0.012, p / 3, r / 2)
      s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y)
      s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y)
      chapas.set(chave, new THREE.ExtrudeGeometry(s, { depth: p - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -p + b))
    }
    return peca(pai, chapas.get(chave), material, [1, 1, 1], onde, giro)
  }
  const tubo = (pai, material, pontos, r) => peca(pai, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map(q => new THREE.Vector3(...q))), 20, r, 8), material, [1, 1, 1], [0, 0, 0])
  const grupo = (pai, onde = [0, 0, 0], giroY = 0) => { const g = new THREE.Group(); g.position.set(...onde); g.rotation.y = giroY; pai.add(g); return g }
  const desenho = (l, a, f) => new THREE.MeshLambertMaterial({ map: textura(l, a, f), transparent: true })

  // ---------- Van ----------
  const sala = grupo(cena)
  const azul = pintar('#1d4f94'), azulClaro = pintar('#2c67b3'), teto = pintar('#5b566e'), chao = pintar('#34343f'), escuro = pintar('#3a2a22'), laranja = pintar('#f07a2e'), amarelo = pintar('#ffc928'), ponta = pintar('#5d4a24')
  const vermelho = pintar('#d8322b'), verde = pintar('#2e9a48'), gelo = pintar('#8fd3dc'), marrom = pintar('#9a5232'), roxo = pintar('#8050b0'), cinza = pintar('#9db4d6'), creme = pintar('#f2dcae'), preto = pintar('#24221f')
  const vidro = desenho(256, 160, g => {
    g.fillStyle = '#b8eef0'; g.fillRect(0, 0, 256, 160)
    g.fillStyle = '#e4fbfa'; for (const x of [30, 120, 160]) { g.beginPath(); g.moveTo(x, 160); g.lineTo(x + 70, 0); g.lineTo(x + 70 + (x === 30 ? 45 : 18), 0); g.lineTo(x + (x === 30 ? 45 : 18), 160); g.fill() }
  })
  peca(sala, G.cubo, chao, [5.4, 0.1, 6], [0, -0.05, 0.1])
  peca(sala, G.cubo, teto, [5.4, 0.1, 6], [0, 2.75, 0.1])
  for (const x of [-1.3, 0, 1.3]) peca(sala, G.cubo, pintar('#6f6a86'), [0.1, 0.05, 6], [x, 2.69, 0.1])
  // Laterais e porta de trás: chapa azul com friso
  for (const [x, z, giro, l] of [[-2.6, 0.1, Q, 6], [2.6, 0.1, -Q, 6], [0, 2.9, Math.PI, 5.4]]) {
    const w = grupo(sala, [x, 0, z], giro)
    peca(w, G.cubo, azul, [l, 2.8, 0.1], [0, 1.4, 0])
    for (let i = 0; i < 7; i++) peca(w, G.cubo, azulClaro, [l, 0.045, 0.04], [0, 0.12 + i * 0.12, 0.06])
    peca(w, G.cubo, azulClaro, [l, 0.07, 0.06], [0, 0.98, 0.06])
  }
  for (const x of [-0.95, 0.95]) {
    chapa(sala, azulClaro, [1.4, 0.95, 0.06], [x, 1.75, 2.84], 0.16, [0, Math.PI, 0])
    peca(sala, G.placa, vidro, [1.22, 0.78, 1], [x, 1.75, 2.77], [0, Math.PI, 0])
    chapa(sala, cinza, [0.4, 0.1, 0.05], [x * 0.35, 1.1, 2.8], 0.05, [0, Math.PI, 0])
  }
  peca(sala, G.cubo, preto, [0.03, 2.7, 0.03], [0, 1.35, 2.82])
  // Cabine: para-brisa, bancos amarelos, volante e cortina vermelha
  peca(sala, G.placa, vidro, [3.4, 1.2, 1], [0, 1.75, -2.85])
  peca(sala, G.cubo, azul, [5.4, 1.2, 0.1], [0, 0.6, -2.86])
  peca(sala, G.cubo, azul, [5.4, 0.5, 0.1], [0, 2.55, -2.84])
  for (const x of [-0.7, 0.75]) chapa(sala, pintar('#f5a71c'), [1.35, 1.3, 0.3], [x, 0.62, -2.2], 0.14)
  peca(sala, G.argola, preto, [0.27, 0.27, 0.27], [-0.8, 1.42, -2.62], [-0.5, 0, 0])
  chapa(sala, preto, [0.42, 0.13, 0.05], [0.1, 2.12, -2.7], 0.05)
  peca(sala, G.disco, pintar('#7cc0ae'), [0.022, 5.2, 0.022], [0, 2.42, -1.98], [0, 0, Q])
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) peca(sala, G.disco, i % 2 ? vermelho : pintar('#b92420'), [0.085, 2.35, 0.07], [s * (1.0 + i * 0.17), 1.22, -1.98 + (i % 2) * 0.05])
  // Banana: um arco que afina nas pontas
  const bananaGeo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.5, 0.18, 0), new THREE.Vector3(0, -0.32, 0), new THREE.Vector3(0.5, 0.18, 0)), 18, 0.13, 10)
  {
    const q = bananaGeo.attributes.position, c = new THREE.Vector3(), curva = bananaGeo.parameters.path
    for (let i = 0; i <= 18; i++) {
      curva.getPointAt(i / 18, c)
      const fino = 0.32 + 0.68 * Math.sin(Math.PI * (0.08 + i / 18 * 0.84)) ** 0.6
      for (let j = 0; j <= 10; j++) { const n = i * 11 + j; q.setXYZ(n, c.x + (q.getX(n) - c.x) * fino, c.y + (q.getY(n) - c.y) * fino, c.z + (q.getZ(n) - c.z) * fino) }
    }
    bananaGeo.computeVertexNormals()
  }
  function banana(pai, tamanho, onde, giro = [0, 0, 0]) {
    const g = new THREE.Group()
    g.position.set(...onde)
    g.rotation.set(...giro)
    g.scale.setScalar(tamanho)
    peca(g, bananaGeo, amarelo, [1, 1, 1], [0, 0, 0])
    for (const s of [-1, 1]) peca(g, G.bola, ponta, [0.055, 0.055, 0.055], [s * 0.52, 0.2, 0])
    pai.add(g)
    return g
  }
  const garrafa = (pai, x, y, z) => {
    peca(pai, G.disco, verde, [0.048, 0.17, 0.048], [x, y + 0.085, z])
    peca(pai, G.disco, verde, [0.018, 0.1, 0.018], [x, y + 0.22, z])
    peca(pai, G.disco, vermelho, [0.05, 0.07, 0.05], [x, y + 0.09, z])
  }
  const caixote = (pai, x, y, z, l = 0.6, giro = 0) => {
    const c = grupo(pai, [x, y, z], giro)
    peca(c, G.cubo, pintar('#d98a3d'), [l, 0.42, l * 0.8], [0, 0.21, 0])
    for (const h of [0.05, 0.21, 0.37]) peca(c, G.cubo, pintar('#b86c28'), [l + 0.02, 0.05, l * 0.8 + 0.02], [0, h, 0])
    return c
  }
  const dinamite = (pai, x, y, z, giro) => { const d = grupo(pai, [x, y, z]); d.rotation.set(...giro); peca(d, G.disco, vermelho, [0.05, 0.36, 0.05], [0, 0, 0]); peca(d, G.disco, ponta, [0.008, 0.1, 0.008], [0, 0.22, 0]) }
  // Lado do surdo: cesta de basquete, geladeira, cômoda com rádio, TV chiando
  const esq = grupo(sala, [-2.52, 0, 0], Q)
  {
    const hexagono = new THREE.CircleGeometry(1, 6)
    peca(esq, hexagono, creme, [0.62, 0.62, 1], [-0.35, 1.95, 0.02])
    peca(esq, hexagono, roxo, [0.55, 0.55, 1], [-0.35, 1.95, 0.03])
    chapa(esq, creme, [0.42, 0.34, 0.02], [-0.35, 1.87, 0.06], 0.03)
    peca(esq, G.argola, pintar('#ef4a24'), [0.2, 0.2, 0.2], [-0.35, 1.72, 0.27], [Q, 0, 0])
    const gel = grupo(esq, [-0.3, 0, 0.36])
    chapa(gel, gelo, [0.72, 0.95, 0.6], [0, 0.5, 0.28], 0.08)
    chapa(gel, pintar('#5fa9b6'), [0.56, 0.74, 0.02], [0, 0.52, 0.29], 0.05)
    peca(gel, G.cubo, gelo, [0.56, 0.03, 0.1], [0, 0.52, 0.32])
    for (const y of [0.2, 0.55]) for (const x of [-0.17, 0, 0.17]) garrafa(gel, x, y, 0.34)
    const porta = grupo(gel, [0.36, 0.5, 0.3], -1.9)
    chapa(porta, gelo, [0.7, 0.95, 0.09], [-0.35, 0, 0.05], 0.08)
    const com = grupo(esq, [1.05, 0, 0.32])
    chapa(com, marrom, [1.25, 0.95, 0.55], [0, 0.48, 0.27], 0.05)
    for (const y of [0.26, 0.52, 0.76]) { chapa(com, pintar('#ad6040'), [1.12, 0.21, 0.03], [0, y, 0.3], 0.03); peca(com, G.bola, preto, [0.045, 0.045, 0.045], [0, y, 0.32]) }
    chapa(com, pintar('#79b7d9'), [0.6, 0.3, 0.2], [0.05, 1.12, 0.12], 0.05)
    peca(com, G.disco, preto, [0.1, 0.04, 0.1], [0.2, 1.12, 0.13], [Q, 0, 0])
    peca(com, G.disco, cinza, [0.05, 0.05, 0.05], [0.2, 1.12, 0.14], [Q, 0, 0])
    chapa(com, laranja, [0.18, 0.13, 0.02], [-0.1, 1.1, 0.135], 0.02)
    peca(com, G.disco, cinza, [0.008, 0.4, 0.008], [0.28, 1.42, 0.05], [0, 0, -0.35])
    caixote(esq, -1.75, 0, 0.42, 0.75); caixote(esq, -1.72, 0.43, 0.4, 0.62, 0.2)
    chapa(esq, roxo, [0.52, 0.42, 0.34], [-1.72, 1.09, 0.55], 0.09)
    peca(esq, G.placa, new THREE.MeshBasicMaterial({ toneMapped: false, map: textura(140, 100, g => ['#fff', '#ffe24a', '#4ae0e8', '#4fdc58', '#e34fe0', '#ec4038', '#3f50e6'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 20, 0, 20, 100) })) }), [0.38, 0.28, 1], [-1.72, 1.09, 0.563])
    for (const s of [-1, 1]) peca(esq, G.disco, cinza, [0.008, 0.26, 0.008], [-1.72 + s * 0.07, 1.4, 0.4], [0, 0, -s * 0.5])
  }
  // Outro lado: aviso, placa de radiação, bancada com monitor, fliperama, dinamite
  const dir = grupo(sala, [2.52, 0, 0], -Q)
  {
    peca(dir, G.placa, desenho(512, 230, g => {
      g.fillStyle = '#f6ad2e'; g.fillRect(0, 0, 512, 230); g.strokeStyle = '#1d3c86'; g.lineWidth = 12; g.strokeRect(14, 14, 484, 202)
      g.textAlign = 'center'; g.fillStyle = '#d8322b'; g.font = `900 88px ${FONTE}`; g.fillText('PERIGO?', 236, 108)
      g.fillStyle = '#1d3c86'; g.font = `800 40px ${FONTE}`; g.fillText('IMAGINA, TÁ TUDO BEM', 256, 178)
      g.font = '70px sans-serif'; g.fillText('🍌', 446, 106)
    }), [1.35, 0.6, 1], [-0.5, 1.95, 0.06], [0, 0, 0.04])
    peca(dir, G.placa, desenho(256, 230, g => {
      g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = g.fillStyle = '#ffcb1f'; g.beginPath(); g.moveTo(128, 28); g.lineTo(234, 210); g.lineTo(22, 210); g.closePath(); g.fill(); g.stroke()
      g.fillStyle = '#1c2140'; g.beginPath(); g.arc(128, 145, 11, 0, 7); g.fill()
      for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.52; g.beginPath(); g.arc(128, 145, 56, a, a + 1.05); g.arc(128, 145, 19, a + 1.05, a, true); g.fill() }
    }), [0.72, 0.65, 1], [0.75, 1.95, 0.06])
    peca(dir, G.cubo, pintar('#dfa05c'), [1.7, 0.08, 0.55], [0.85, 0.92, 0.36])
    for (const x of [0.1, 1.6]) peca(dir, G.cubo, pintar('#dfa05c'), [0.09, 0.9, 0.45], [x, 0.45, 0.36])
    chapa(dir, cinza, [0.52, 0.4, 0.3], [0.65, 1.18, 0.45], 0.06)
    peca(dir, G.placa, acesa('#35c48e'), [0.4, 0.28, 1], [0.65, 1.19, 0.46])
    peca(dir, G.placa, new THREE.MeshBasicMaterial({ transparent: true, map: textura(128, 96, g => { g.strokeStyle = '#d8ffe9'; g.lineWidth = 5; g.beginPath(); g.arc(64, 48, 30, 0, 7); g.moveTo(80, 58); g.arc(64, 56, 16, 0.2, 2.9); g.stroke(); g.fillStyle = '#d8ffe9'; g.fillRect(48, 34, 8, 12); g.fillRect(72, 34, 8, 12) }) }), [0.36, 0.27, 1], [0.65, 1.19, 0.465])
    chapa(dir, vermelho, [0.34, 0.42, 0.16], [1.3, 1.17, 0.4], 0.05)
    for (const s of [-1, 1]) peca(dir, G.cubo, preto, [0.05, 0.26, 0.02], [1.3, 1.16, 0.41], [0, 0, s * 0.8])
    garrafa(dir, 1.0, 0.96, 0.45)
    const fli = grupo(dir, [-1.55, 0, 0.4])
    chapa(fli, pintar('#2b4fb8'), [0.72, 1.75, 0.6], [0, 0.88, 0.22], 0.06)
    chapa(fli, laranja, [0.6, 1.5, 0.02], [0, 0.82, 0.235], 0.03)
    peca(fli, G.placa, acesa('#6f7ff0'), [0.48, 0.38, 1], [0, 1.2, 0.25])
    for (const y of [1.1, 1.2, 1.3]) peca(fli, G.cubo, acesa('#ff6a4d'), [0.34, 0.02, 0.01], [y === 1.2 ? 0.05 : -0.05, y, 0.255], [0, 0, y === 1.2 ? 0.08 : -0.08])
    peca(fli, G.placa, desenho(256, 72, g => { g.fillStyle = '#e8372c'; g.fillRect(0, 0, 256, 72); g.fillStyle = '#fff3cf'; g.font = `900 48px ${FONTE}`; g.textAlign = 'center'; g.fillText('BUM-BUM', 128, 52) }), [0.66, 0.19, 1], [0, 1.6, 0.25])
    peca(fli, G.cubo, preto, [0.62, 0.05, 0.22], [0, 0.88, 0.32], [0.25, 0, 0])
    peca(fli, G.disco, cinza, [0.012, 0.12, 0.012], [-0.12, 0.96, 0.33]); peca(fli, G.bola, vermelho, [0.04, 0.04, 0.04], [-0.12, 1.03, 0.33])
    const cx = caixote(dir, 0.3, 0, 0.85, 0.7, 0.2)
    for (let i = 0; i < 6; i++) dinamite(cx, -0.2 + i * 0.08, 0.5 + (i % 2) * 0.05, 0.02, [1.4, 0.3 * (i % 3), 0.2])
  }
  // Bandeirolas, luminária que balança e bagunça no chão
  for (const [c, a, b, z] of [['#d8322b', -2.5, -0.4, -0.9], ['#2e9a48', -0.4, 1.4, -0.6], ['#3155c4', -1.2, 1.2, 1.0], ['#e0a91f', 0.6, 2.5, 0.4], ['#8050b0', -2.5, -0.6, 1.4]]) tubo(sala, pintar(c), [[a, 2.66, z], [(a + b) / 2, 2.38, z + 0.1], [b, 2.66, z + 0.2]], 0.032)
  const luminaria = grupo(sala, [0.35, 2.7, -0.35])
  peca(luminaria, G.disco, vermelho, [0.014, 0.42, 0.014], [0, -0.21, 0])
  peca(luminaria, G.disco, laranja, [0.06, 0.08, 0.06], [0, -0.42, 0])
  peca(luminaria, G.tampaLuz, laranja, [0.27, 0.16, 0.27], [0, -0.6, 0])
  peca(luminaria, G.disco, acesa('#ffd76a'), [0.235, 0.012, 0.235], [0, -0.602, 0])
  peca(luminaria, G.bola, acesa('#fffbe6'), [0.085, 0.085, 0.085], [0, -0.62, 0])
  for (const [x, z, r] of [[-1.3, -0.9, 0.4], [1.5, 1.1, 2], [-1.9, 1.6, 1], [1.7, -1.2, 3]]) banana(sala, 0.26, [x, 0.06, z], [Q, 0, r])
  garrafa(sala, -1.5, 0, -1.2); garrafa(sala, 1.75, 0, 0.7)

  // Mesa de feltro com borda de madeira, e os três banquinhos
  const mesa = grupo(cena)
  {
    const contorno = e => new THREE.Shape([[-0.62, -0.92], [0.98, -0.92], [1.28, -0.5], [1.28, 0.55], [0.98, 0.96], [-0.42, 0.96], [-0.86, 0.45], [-0.86, -0.55]].map(([x, z]) => new THREE.Vector2(0.21 + (x - 0.21) * e, -z * e)))
    const bordaMesa = contorno(1)
    bordaMesa.holes.push(new THREE.Path(contorno(0.88).getPoints().reverse()))
    const arredonda = { bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }
    peca(mesa, new THREE.ExtrudeGeometry(bordaMesa, { depth: 0.1, ...arredonda }), marrom, [1, 1, 1], [0, 0.72, 0], [-Q, 0, 0])
    peca(mesa, new THREE.ExtrudeGeometry(contorno(0.93), { depth: 0.06, bevelEnabled: false }), pintar('#23913a'), [1, 1, 1], [0, 0.72, 0], [-Q, 0, 0])
    peca(mesa, G.disco, marrom, [0.2, 0.72, 0.2], [0.2, 0.36, 0])
    banana(mesa, 0.24, [-0.6, 0.83, 0.12], [Q, 0, 0.6])
    garrafa(mesa, 1.02, 0.78, 0.48)
  }
  const assento = BANCO + new THREE.Box3().setFromObject(modelo('terno')).min.y * ESCALA + 0.03 // onde o terno começa
  for (const [x, z] of Object.values(LUGAR)) {
    peca(sala, G.disco, cinza, [0.33, 0.07, 0.33], [x, assento - 0.04, z])
    peca(sala, G.disco, laranja, [0.3, 0.03, 0.3], [x, assento, z])
    peca(sala, G.disco, cinza, [0.07, assento, 0.07], [x, assento / 2 - 0.03, z])
    peca(sala, G.disco, cinza, [0.26, 0.05, 0.26], [x, 0.025, z])
  }

  const ceu = new THREE.HemisphereLight(cor([1, 0.97, 0.92]), cor([0.72, 0.66, 0.7]), 0.8 * Math.PI)
  const sol = new THREE.DirectionalLight(cor([1, 0.94, 0.8]), 0.8 * Math.PI)
  sol.position.set(-1.2, 5, 3.2)
  sol.castShadow = true
  sol.shadow.mapSize.set(1024, 1024)
  sol.shadow.bias = -0.0005
  sol.shadow.normalBias = 0.02
  Object.assign(sol.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 9 })
  cena.add(ceu, sol)
  // o que está no alto não pode tapar a luz
  for (const o of sala.children) if (o.position.y > 2.3 || o.geometry?.type === 'TubeGeometry') o.traverse(m => { m.castShadow = false })

  // ---------- Maleta ----------
  const carcaca = grupo(cena, MALETA), tampa = grupo(carcaca, [0, 0.06, -0.41]), base = grupo(carcaca)
  const couro = pintar('#4b463d'), couroEscuro = pintar('#2f2b25'), forro = pintar('#383229')
  base.rotation.x = -Q // o painel deita: "para cima" na peça é para longe do cego
  chapa(base, couro, [1.3, 0.86, 0.14], [0, 0, 0.055], 0.11)
  chapa(base, forro, [1.2, 0.76, 0.02], [0, 0, 0.062], 0.08)
  {
    // aro levantado em volta
    const aro = new THREE.Shape([[-0.65, -0.43], [0.65, -0.43], [0.65, 0.43], [-0.65, 0.43]].map(q => new THREE.Vector2(...q)))
    aro.holes.push(new THREE.Path([[-0.6, -0.38], [-0.6, 0.38], [0.6, 0.38], [0.6, -0.38]].map(q => new THREE.Vector2(...q))))
    const aroGeo = new THREE.ExtrudeGeometry(aro, { depth: 0.035, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 })
    peca(base, aroGeo, couro, [1, 1, 1], [0, 0, 0.05])
    // tampa: gira na dobradiça; a parte de dentro olha para o cego quando aberta
    chapa(tampa, couroEscuro, [1.3, 0.86, 0.12], [0, 0.43, 0], 0.11)
    peca(tampa, aroGeo, couro, [1, 1, 1], [0, 0.43, 0])
    for (const s of [-1, 1]) {
      peca(carcaca, G.disco, pintar('#8d8778'), [0.022, 0.16, 0.022], [s * 0.4, 0.075, -0.42], [0, 0, Q])
      peca(carcaca, G.cubo, pintar('#8d8778'), [0.12, 0.05, 0.03], [s * 0.35, 0.02, 0.44])
      chapa(tampa, vermelho, [0.13, 0.62, 0.05], [s * 0.47, 0.43, 0.055], 0.05)
      ;['#f0a91f', '#2f9e58', '#2c5fd0'].forEach((c, i) => tubo(tampa, pintar(c), [[s * 0.52, 0.62 - i * 0.17, 0.03], [s * 0.42, 0.56 - i * 0.17, 0.12], [s * 0.3, 0.6 - i * 0.17, 0.05]], 0.032))
    }
    chapa(tampa, pintar('#6b6557'), [0.64, 0.52, 0.09], [0, 0.43, 0.075], 0.07)
  }
  const relogioTela = document.createElement('canvas')
  relogioTela.width = 512
  relogioTela.height = 400
  const relogioTex = new THREE.CanvasTexture(relogioTela)
  relogioTex.colorSpace = THREE.SRGBColorSpace
  peca(tampa, G.placa, new THREE.MeshBasicMaterial({ map: relogioTex, toneMapped: false }), [0.54, 0.42, 1], [0, 0.43, 0.078]).castShadow = false
  const pecas = grupo(base, [0, 0, 0.075])
  let aberta = 0, abrindo = false, balanco = 0
  let alvos = [], animados = [], descartar = [], relogioEscrito = '', cego = false
  const adesivo = (l, a, desenhar) => {
    const m = new THREE.MeshBasicMaterial({ map: textura(l, a, desenhar), toneMapped: false, transparent: true })
    descartar.push(m)
    return m
  }

  const tinta = pintar, luz = c => c === CORES.apagada ? pintar(c) : acesa(c)

  function montar(bomba, estados) {
    pecas.clear()
    for (const m of descartar.splice(0)) { m.map.dispose(); m.dispose() }
    alvos = []
    animados = []
    if (!bomba) return
    bomba.modulos.forEach((m, i) => {
      const g = new THREE.Group(), total = bomba.modulos.length, colunas = total === 4 ? 2 : Math.min(3, total), linhas = Math.ceil(total / colunas)
      const naLinha = Math.min(colunas, total - Math.floor(i / colunas) * colunas), escala = total === 1 ? 1.25 : total === 2 ? 0.88 : linhas === 1 ? 0.62 : 0.6
      g.position.set((i % colunas - (naLinha - 1) / 2) * 0.64 * escala, linhas > 1 ? 0.18 - Math.floor(i / colunas) * 0.36 : 0, 0)
      g.scale.setScalar(escala)
      pecas.add(g)
      const e = estados[i]
      chapa(g, tinta(e.feito ? '#3f8f5a' : '#4d5f82'), [0.6, 0.52, 0.06], [0, 0, 0.02], 0.05)
      if (!cego) peca(g, G.placa, adesivo(320, 48, c => {
        c.fillStyle = '#fff'; c.font = `900 42px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'
        c.fillText((e.feito ? '✔ ' : '') + MODULOS[m.tipo], 160, 26)
      }), [0.42, 0.063, 1], [0, 0.222, 0.022]).castShadow = false
      const alvo = (valor, nome, ...pecas) => {
        for (const p of pecas) { p.userData = { i, valor, nome: e.feito ? `${MODULOS[m.tipo]}: pronto!` : `${MODULOS[m.tipo]}: ${nome}` }; alvos.push(p) }
        return pecas[0]
      }
      const lampada = (c, x, y, r = 0.036) => {
        peca(g, G.disco, tinta('#26262c'), [r + 0.012, 0.02, r + 0.012], [x, y, 0.025], [Q, 0, 0])
        return peca(g, G.bola, luz(c), [r, r, r * 0.7], [x, y, 0.035])
      }
      const passo = Math.min(e.passo, m.certo.length - 1)
      const contador = (x, y) => { if (m.certo.length > 1) m.certo.forEach((_, n) => peca(g, G.bola, tinta(n < e.passo ? '#46d264' : '#26262c'), [0.013, 0.013, 0.01], [x + (n - (m.certo.length - 1) / 2) * 0.036, y, 0.025])) }
      const braile = (n, x, y) => {
        peca(g, G.cubo, tinta('#aab4c6'), [0.13, 0.16, 0.02], [x, y, 0.026])
        if (cego) for (const [cx, cy] of BRAILE[n]) peca(g, G.bola, pintar('#f4f4f8'), [0.017, 0.017, 0.02], [x - 0.026 + cx * 0.052, y + 0.05 - cy * 0.05, 0.04])
        else peca(g, G.placa, adesivo(96, 120, c => { c.font = '58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 0.75; c.fillText('🖐️', 48, 64) }), [0.12, 0.15, 1], [x, y, 0.037])
      }
      const botaoOk = (x, y) => {
        alvo('ok', 'confirmar', peca(g, G.cubo, tinta('#2fa548'), [0.17, 0.07, 0.05], [x, y, 0.04]))
        if (!cego) peca(g, G.placa, adesivo(128, 52, c => { c.fillStyle = '#fff'; c.font = `900 40px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OK', 64, 29) }), [0.12, 0.05, 1], [x, y, 0.067])
      }
      if (m.tipo === 'fios') {
        lampada(CORES[m.luz], -0.25, 0.19)
        const largura = 0.095
        m.fios.forEach((c, n) => {
          const x = (n - (m.fios.length - 1) / 2) * largura, cortado = e.cortados.includes(n)
          for (const y of [0.13, -0.18]) peca(g, G.cubo, tinta('#26262c'), [0.05, 0.035, 0.04], [x, y, 0.03])
          const fio = cortado ? [peca(g, G.disco, tinta(CORES[c]), [0.017, 0.09, 0.017], [x + 0.008, 0.085, 0.055], [0.3, 0, 0.18]), peca(g, G.disco, tinta(CORES[c]), [0.017, 0.09, 0.017], [x - 0.008, -0.13, 0.055], [-0.3, 0, 0.18])]
            : [peca(g, G.disco, tinta(CORES[c]), [0.019, 0.29, 0.019], [x, -0.025, 0.052])]
          if (!cortado) alvo(n, `fio ${n + 1}`, ...fio, Object.assign(peca(g, G.cubo, escuro, [largura * 0.9, 0.34, 0.05], [x, -0.025, 0.05]), { visible: false }))
        })
      }
      if (m.tipo === 'botao') {
        lampada(CORES[m.luzes[passo]], -0.2, 0.09, 0.045)
        contador(-0.2, -0.19)
        peca(g, G.disco, tinta('#26262c'), [0.155, 0.03, 0.155], [0.08, -0.02, 0.03], [Q, 0, 0])
        alvo('aperta', 'botão grande', peca(g, G.bola, tinta('#d9402f'), [0.13, 0.13, 0.07], [0.08, -0.02, 0.04]))
        botaoOk(-0.2, -0.09)
      }
      if (m.tipo === 'setas') {
        lampada(CORES[m.luzes[passo]], -0.23, 0.13, 0.042)
        braile(m.digitos[passo], -0.2, -0.05)
        contador(-0.2, -0.19)
        for (const [v, nome, x, y, giro] of [['cima', 'seta pra cima', 0, 0.1, 0], ['baixo', 'seta pra baixo', 0, -0.1, Math.PI], ['esquerda', 'seta pra esquerda', -0.105, 0, Q], ['direita', 'seta pra direita', 0.105, 0, -Q]]) {
          const b = peca(g, G.disco, tinta('#f7f3ea'), [0.052, 0.04, 0.052], [0.1 + x, -0.035 + y, 0.035], [Q, 0, 0])
          const seta = new THREE.Mesh(setaGeo, tinta('#26262c'))
          seta.position.set(0.1 + x, -0.035 + y, 0.056)
          seta.rotation.z = giro
          seta.scale.setScalar(0.034)
          g.add(seta)
          alvo(v, nome, b, seta)
        }
      }
      if (m.tipo === 'chaves') {
        m.luzes.forEach((c, n) => {
          const x = (n - 1.5) * 0.135, ligada = e.chaves[n]
          lampada(CORES[c], x, 0.125, 0.028)
          const trilho = peca(g, G.cubo, tinta('#26262c'), [0.06, 0.18, 0.03], [x, -0.02, 0.03])
          alvo(n, `chave ${n + 1} (está pra ${ligada ? 'cima' : 'baixo'})`, peca(g, G.cubo, tinta('#f7c325'), [0.075, 0.065, 0.07], [x, -0.02 + (ligada ? 0.055 : -0.055), 0.055]), trilho)
        })
        botaoOk(0, -0.18)
      }
      if (m.tipo === 'senha') {
        peca(g, G.cubo, tinta('#2a201c'), [0.23, 0.15, 0.03], [-0.165, 0.06, 0.028])
        if (!cego) peca(g, G.placa, adesivo(230, 150, c => { c.font = `${[0, 104, 86, 60][m.frutas.length]}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(m.frutas.join(''), 115, 82) }), [0.22, 0.143, 1], [-0.165, 0.06, 0.045])
        contador(-0.165, -0.08)
        for (let n = 1; n <= 9; n++) {
          const x = 0.06 + (n - 1) % 3 * 0.09, y = 0.1 - Math.floor((n - 1) / 3) * 0.1
          alvo(n, `tecla ${n}`, peca(g, G.cubo, tinta('#f7f3ea'), [0.076, 0.082, 0.05], [x, y, 0.035]))
          if (!cego) peca(g, G.placa, adesivo(64, 64, c => { c.fillStyle = '#4a2a1c'; c.font = `900 50px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 32, 36) }), [0.06, 0.06, 1], [x, y, 0.062])
        }
      }
      if (m.tipo === 'luzes') {
        const l = lampada(CORES.apagada, 0, 0.09, 0.06)
        contador(0, -0.02)
        if (!cego && !e.feito) animados.push(t => {
          const volta = t % (m.seq.length * 1.1 + 1.8), n = Math.floor(volta / 1.1)
          l.material = n < m.seq.length && volta % 1.1 < 0.75 ? acesa(CORES[m.seq[n]]) : pintar(CORES.apagada)
        })
        for (let n = 1; n <= 4; n++) {
          const x = (n - 2.5) * 0.135
          alvo(n, `botão ${n}`, peca(g, G.cubo, tinta('#f0934a'), [0.11, 0.11, 0.05], [x, -0.13, 0.035]))
          if (!cego) peca(g, G.placa, adesivo(64, 64, c => { c.fillStyle = '#4a2a1c'; c.font = `900 50px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 32, 36) }), [0.08, 0.08, 1], [x, -0.13, 0.062])
        }
      }
    })
  }
  const setaGeo = new THREE.ShapeGeometry(new THREE.Shape([[0, 1], [0.95, 0], [0.4, 0], [0.4, -0.9], [-0.4, -0.9], [-0.4, 0], [-0.95, 0]].map(p => new THREE.Vector2(...p))))


  // Visor verde da tampa: relógio em cima, os três X embaixo
  function relogio(texto, erros) {
    if (relogioEscrito === texto + erros) return
    relogioEscrito = texto + erros
    const g = relogioTela.getContext('2d')
    g.fillStyle = '#5fe37a'; g.fillRect(0, 0, 512, 400)
    g.fillStyle = 'rgba(20,110,50,.16)'; for (let y = 0; y < 400; y += 22) g.fillRect(0, y, 512, 9)
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#16251a'; g.font = `900 176px ${FONTE}`
    g.fillText(texto, 256, 160, 480)
    g.font = `900 104px ${FONTE}`
    for (let i = 0; i < MAX_ERROS; i++) { g.fillStyle = i < erros ? '#e3261c' : 'rgba(20,80,40,.3)'; g.fillText('X', 166 + i * 90, 315) }
    relogioTex.needsUpdate = true
  }

  // ---------- Mão com dedinhos ----------
  // Palma virada para a frente (-z), dedos para cima, polegar para o lado do corpo.
  const luva = '#fbf6ea', falange = new THREE.CapsuleGeometry(0.0145, 0.03, 4, 10).translate(0, 0.019, 0), polegarGeo = new THREE.CapsuleGeometry(0.0165, 0.028, 4, 10).translate(0, 0.018, 0)
  function criarMao(lado, manga) {
    const g = new THREE.Group(), m = pintar(luva), dedos = []
    peca(g, G.bola, m, [0.058, 0.055, 0.03], [0, 0, 0])
    peca(g, G.disco, pintar('#d9d2c2'), [0.039, 0.02, 0.039], [0, -0.062, 0])
    peca(g, G.disco, manga, [0.046, 0.06, 0.046], [0, -0.1, 0])
    for (let i = 0; i < 5; i++) {
      const base = new THREE.Group(), meio = new THREE.Group(), geo = i ? falange : polegarGeo
      const a = new THREE.Mesh(geo, m), b = new THREE.Mesh(geo, m)
      a.castShadow = b.castShadow = true
      if (i) base.position.set((i - 2.5) * 0.0285, 0.04 - Math.abs(i - 2.3) * 0.004, 0)
      else base.position.set(-0.045, -0.012, -0.006)
      base.rotation.z = i ? (2.5 - i) * 0.1 : 0.95
      meio.position.y = i ? 0.038 : 0.034
      meio.scale.setScalar(0.94)
      meio.add(b)
      base.add(a, meio)
      g.add(base)
      dedos.push({ base, meio, reto: 0, polegar: !i })
    }
    g.scale.x = lado
    g.visible = false
    const pai = new THREE.Group()
    pai.add(g)
    return { pai, g, dedos, lado }
  }
  // Fecha ou estica cada dedo até a pose; devolve a mão já no giro do gesto.
  function posar(mao, pose, espelho, t, desde, k) {
    mao.g.visible = !!pose
    if (!pose) { for (const d of mao.dedos) d.reto = 0; return }
    mao.dedos.forEach((d, i) => {
      d.reto += (pose.dedos[i] - d.reto) * k
      const f = 1 - d.reto
      if (d.polegar) { d.base.rotation.z = (pose.dedos[1] ? 0.95 : 1.5) - f * 1.5; d.base.rotation.x = -f * 0.9; d.meio.rotation.x = -f * 0.5 } // dobra por cima da palma
      else { d.base.rotation.x = -f * 1.65; d.meio.rotation.x = -f * 1.75 }
    })
    mao.pai.rotation.z = (pose.giro ?? 0) * (pose.lado ? espelho : 1)
    const balanco = calmo ? 0 : Math.sin((t - desde) * 7) * 0.028
    mao.g.position.set(0, 0, 0)
    mao.pai.userData.dx = (pose.vai?.[0] ?? 0) * balanco * espelho
    mao.pai.userData.dy = (pose.vai?.[1] ?? 0) * balanco
    if (pose.roda) { mao.pai.userData.dx = Math.sin((t - desde) * 6) * 0.045; mao.pai.userData.dy = Math.cos((t - desde) * 6) * 0.045 }
  }

  const baloes = new Map()
  function balaoDe(nome) {
    if (!baloes.has(nome)) {
      const { icone, nome: escrito } = GESTOS[nome], numero = /^\d+$/.test(icone)
      baloes.set(nome, new THREE.SpriteMaterial({ toneMapped: false, depthTest: false, map: textura(256, 256, g => {
        g.fillStyle = '#fff'; g.strokeStyle = '#4a2a1c'; g.lineWidth = 12
        g.beginPath(); g.roundRect(14, 14, 228, 228, 60); g.fill(); g.stroke()
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d9402f'
        g.font = numero ? `900 170px ${FONTE}` : '118px "Segoe UI Emoji","Noto Color Emoji",sans-serif'
        g.fillText(icone, 128, numero ? 140 : 102, 200)
        if (!numero) { g.fillStyle = '#4a2a1c'; g.font = `900 46px ${FONTE}`; g.fillText(escrito, 128, 200, 210) }
      }) }))
    }
    return baloes.get(nome)
  }

  // ---------- Bonecos ----------
  const avatares = new Map()
  const ROUPA = { cego: '#7a55c7', surdo: '#ef7a35', mudo: '#2d9a8f' }, PASSEIO = ['#3d7be0', '#e0524a', '#3fa85a', '#e8a92c', '#a465d6', '#e07fae', '#3fb5b5', '#97704a']
  const olhoCor = liso(0.08, 0.08, 0.09), bocaCor = liso(0.42, 0.15, 0.13)
  const G_NOME = nome => new THREE.SpriteMaterial({ toneMapped: false, map: textura(512, 96, g => {
    g.font = `800 54px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 13
    g.strokeStyle = 'rgba(58,23,18,.9)'; g.strokeText(nome, 256, 50, 490)
    g.fillStyle = '#fff6ec'; g.fillText(nome, 256, 50, 490)
  }) })
  // Cada papel tem um acessório que diz o que falta nele: venda, abafador ou fita na boca.
  function acessorios() {
    const venda = new THREE.Group(), fone = new THREE.Group(), fita = new THREE.Group()
    peca(venda, G.disco, pintar('#c9302a'), [0.226, 0.095, 0.226], [0, 0.04, 0])
    for (const s of [-1, 1]) peca(venda, G.cubo, pintar('#a3221d'), [0.05, 0.17, 0.015], [s * 0.035, -0.04, 0.225], [0.25, 0, s * 0.3])
    peca(fone, G.arco, pintar('#33302f'), [0.235, 0.25, 0.25], [0, 0.03, 0])
    for (const s of [-1, 1]) {
      peca(fone, G.disco, pintar('#ffcb2e'), [0.095, 0.07, 0.095], [s * 0.225, 0.02, 0], [0, 0, Q])
      peca(fone, G.disco, pintar('#33302f'), [0.1, 0.035, 0.1], [s * 0.2, 0.02, 0], [0, 0, Q])
    }
    for (const s of [-1, 1]) peca(fita, G.cubo, pintar('#dfe3e6'), [0.15, 0.036, 0.012], [0, -0.074, -0.196], [0.18, 0, s * 0.5])
    return { cego: venda, surdo: fone, mudo: fita }
  }
  function livro() {
    const g = new THREE.Group()
    for (const s of [-1, 1]) {
      peca(g, G.cubo, pintar('#8ecfe0'), [0.24, 0.32, 0.02], [s * 0.115, 0, 0], [0, s * 0.3, 0])
      peca(g, G.cubo, pintar('#fff7e0'), [0.22, 0.3, 0.02], [s * 0.11, 0, 0.018], [0, s * 0.3, 0])
    }
    return g
  }

  function tirar(id, a) {
    corpoSem(a.placa)
    for (const m of [...Object.values(a.tintas), a.manga]) m.dispose()
    cena.remove(a.corpo)
    avatares.delete(id)
  }
  function avatar(id, nome, papel, lugar = 0, jeito = bonecoDoId(id)) {
    let a = avatares.get(id)
    if (a && a.jeito !== String(jeito)) { tirar(id, a); a = null } // trocou de roupa
    if (!a) {
      const n = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7), tintaDe = () => new THREE.MeshLambertMaterial({ vertexColors: true })
      const tintas = { avental: tintaDe(), gravata: tintaDe(), cabelo: tintaDe() }, manga = new THREE.MeshLambertMaterial()
      const corpo = new THREE.Group(), boneco = new THREE.Group(), cabeca = new THREE.Group()
      cabeca.position.y = 1.58
      cabeca.add(modelo('cabeca'))
      const [chapeu, rosto] = enfeitarCabeca(cabeca, tintas, jeito)
      const olhos = [-0.075, 0.075].map(x => peca(cabeca, G.bola, olhoCor, [0.032, 0.032, 0.032], [x, 0.04, -0.18]))
      const boca = peca(cabeca, G.bola, bocaCor, [0.036, 0.002, 0.014], [0, -0.074, -0.186])
      const extras = acessorios()
      cabeca.add(...Object.values(extras))
      boneco.add(modelo('terno', tintas), cabeca)
      const maos = [-1, 1].map(s => { const m = criarMao(s, manga); m.pai.scale.setScalar(2.3); boneco.add(m.pai); return m })
      const manual = livro()
      manual.position.set(0, 1.02, -0.42)
      manual.rotation.x = 0.7
      boneco.add(manual)
      const balao = new THREE.Sprite()
      balao.visible = false
      balao.renderOrder = 9
      corpo.add(boneco, balao)
      cena.add(corpo)
      a = { corpo, boneco, cabeca, olhos, boca, maos, manual, extras, tintas, manga, balao, volume: 0, gesto: null, desde: 0, n, jeito: String(jeito), chapeu, rosto, livre: jeito[2] ? corDoTerno(jeito[2]) : PASSEIO[n % 8], fase: n % 7 }
      avatares.set(id, a)
    }
    if (a.escrito !== nome) {
      if (a.placa) { corpoSem(a.placa) }
      a.escrito = nome
      a.placa = new THREE.Sprite(G_NOME(nome))
      a.placa.scale.set(1.2, 0.225, 1)
      a.placa.position.y = 2.2
      a.corpo.add(a.placa)
    }
    a.papel = papel
    for (const p in a.extras) a.extras[p].visible = p === papel
    a.manual.visible = papel === 'mudo'
    a.rosto.visible = !papel // venda, fita e abafador ficam no lugar
    a.chapeu.visible = papel !== 'surdo'
    for (const o of a.olhos) o.visible = papel !== 'cego' // a venda cobre
    a.tintas.avental.color.copy(hex(ROUPA[papel] ?? a.livre))
    a.manga.color.copy(a.tintas.avental.color)
    a.tintas.gravata.color.copy(hex('#ffcb2e'))
    const [x, z] = LUGAR[papel] ?? [(lugar % 2 ? 1 : -1) * (lugar < 2 ? 1.62 : 1.85), lugar < 2 ? 1 : -0.1 - (lugar >> 1) * 0.5]
    a.corpo.position.set(x, papel ? BANCO : 0, z)
    a.corpo.scale.setScalar(ESCALA)
    a.corpo.rotation.y = papel ? viradoPara([x, z], FRENTE[papel]) : viradoPara([x, z], [0, 0, 2.7])
    return a
  }
  function corpoSem(s) { s.removeFromParent(); s.material.map.dispose(); s.material.dispose() }

  // ---------- Minhas mãos, e a mão do cego na maleta ----------
  const branco = new THREE.MeshBasicMaterial({ color: '#fff' }), vermelhao = new THREE.MeshBasicMaterial({ color: '#ff4b38' })
  const minhaManga = new THREE.MeshLambertMaterial(), minhas = [-1, 1].map(s => { const m = criarMao(s, minhaManga); camera.add(m.pai); return m })
  let meuGesto = null, meuGestoDesde = 0
  const dedo = criarMao(1, new THREE.MeshLambertMaterial({ color: hex(ROUPA.cego) }))
  dedo.pai.scale.setScalar(1.25)
  dedo.pai.visible = false
  cena.add(dedo.pai)
  posar(dedo, { dedos: INDICADOR }, 1, 0, 0, 1)
  dedo.pai.rotation.set(-1.95, 0, 0.12)
  const pontaDedo = new THREE.Vector3(-0.045, 0.118, 0).multiplyScalar(1.25).applyEuler(dedo.pai.rotation)
  // No escuro do cego a mão é toda branca e fica por cima dos contornos (camada 1).
  function pintarMaos() {
    for (const m of [dedo, ...minhas]) m.pai.traverse(o => { if (!o.isMesh) return; o.userData.normal ??= o.material; o.material = cego ? branco : o.userData.normal; o.layers.set(cego ? 1 : 0) })
  }
  let dedoEm = null, toque = 0
  const ponto = new THREE.Vector3(), chaoMaleta = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(MALETA[1] + 0.1))

  // ---------- Visão do cego: só contornos, e as peças só perto da mão ----------
  const novoAlvo = () => new THREE.WebGLRenderTarget(4, 4, { depthTexture: new THREE.DepthTexture(4, 4) })
  const semPecas = novoAlvo(), comPecas = novoAlvo(), normais = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide })
  const contorno = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { nA: { value: semPecas.texture }, dA: { value: semPecas.depthTexture }, nB: { value: comPecas.texture }, dB: { value: comPecas.depthTexture }, px: { value: new THREE.Vector2() }, mao: { value: new THREE.Vector3() }, prop: { value: 1 } },
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      varying vec2 u; uniform sampler2D nA, dA, nB, dB; uniform vec2 px; uniform vec3 mao; uniform float prop;
      float fundo(sampler2D d, vec2 p) { return 1.0 / (20.0 - texture2D(d, p).x * 19.95); }
      float borda(sampler2D n, sampler2D d, vec2 p) {
        vec3 c = texture2D(n, p).xyz; float z = fundo(d, p), s = 0.0;
        for (int i = 0; i < 2; i++) {
          vec2 q = i == 0 ? vec2(px.x, 0.0) : vec2(0.0, px.y);
          s = max(s, smoothstep(0.22, 0.4, distance(c, texture2D(n, p + q).xyz)));
          float a = fundo(d, p + q), b = fundo(d, p - q);
          s = max(s, smoothstep(0.03, 0.07, abs(a + b - 2.0 * z) / z));
        }
        return s;
      }
      void main() {
        vec2 v = (u - mao.xy) * vec2(prop, 1.0);
        float perto = 1.0 - smoothstep(mao.z * 0.85, mao.z, length(v));
        float s = mix(borda(nA, dA, u) * 0.8, borda(nB, dB, u), perto);
        gl_FragColor = vec4(vec3(s), 1.0);
      }`
  })
  const quadro = new THREE.Scene(), camQuadro = new THREE.Camera()
  quadro.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), contorno))
  quadro.children[0].frustumCulled = false
  function desenharCego() {
    renderer.getDrawingBufferSize(tamanho)
    if (semPecas.width !== tamanho.x || semPecas.height !== tamanho.y) for (const a of [semPecas, comPecas]) a.setSize(tamanho.x, tamanho.y)
    contorno.uniforms.px.value.set(1 / tamanho.x, 1 / tamanho.y)
    contorno.uniforms.prop.value = tamanho.x / tamanho.y
    const sombras = renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate = false
    cena.overrideMaterial = normais
    camera.layers.set(0)
    for (const [a, tem] of [[semPecas, false], [comPecas, true]]) {
      pecas.visible = tem
      renderer.setRenderTarget(a)
      renderer.render(cena, camera)
    }
    renderer.setRenderTarget(null)
    cena.overrideMaterial = null
    renderer.render(quadro, camQuadro)
    renderer.autoClear = false
    renderer.clearDepth()
    camera.layers.set(1)
    const fundo = cena.background
    cena.background = null // o fundo apagaria os contornos
    renderer.render(cena, camera)
    cena.background = fundo
    camera.layers.set(0)
    renderer.autoClear = true
    renderer.shadowMap.autoUpdate = sombras
  }

  // ---------- Explosão de desenho: fogo na borda, fumaça azul no meio ----------
  const papel2d = Object.assign(document.createElement('canvas'), { ariaHidden: 'true' })
  papel2d.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;display:none'
  document.body.append(papel2d)
  let bum = null
  function explosao(x, y, grande) {
    if (calmo) return
    const sorte = Array.from({ length: 46 }, (_, i) => ({ a: i * 2.4, r: Math.sqrt(i / 46), t: 0.16 + Math.random() * 0.13 }))
    bum = { x, y, grande, sorte, t0: performance.now(), dura: grande ? 1100 : 480 }
    papel2d.style.display = 'block'
  }
  function desenharBum() {
    if (!bum) return
    const f = (performance.now() - bum.t0) / bum.dura, l = papel2d.width = innerWidth, h = papel2d.height = innerHeight, g = papel2d.getContext('2d')
    if (f >= 1) { bum = null; papel2d.style.display = 'none'; return }
    const tam = bum.grande ? Math.hypot(l, h) * 0.75 : Math.min(l, h) * 0.17, abre = 1 - (1 - Math.min(1, f / 0.35)) ** 3, some = Math.max(0, (f - 0.5) / 0.5)
    for (const [raio, c] of [[1.12, '#e8321f'], [1.02, '#ff8a1f'], [0.93, '#fff0b8'], [0.8, '#4c5c9e'], [0.78, null]]) for (const b of bum.sorte) {
      const d = tam * abre * b.r * (1 + some * 0.5), r = tam * abre * (b.t + (raio - 0.8) * 0.3) * (1 - some)
      if (r < 1) continue
      g.fillStyle = c ?? (b.t > 0.23 ? '#9dbcf0' : '#8296d6')
      g.beginPath(); g.arc(bum.x + Math.cos(b.a) * d, bum.y + Math.sin(b.a) * d, c ? r : r * 0.86, 0, 7); g.fill()
    }
  }

  // ---------- Olhar: o mouse mexe a câmera; no celular, arrasta. Rodinha aproxima. ----------
  const mouse = { x: 0, y: 0 }, olho = { x: 0, y: 0, zoom: 1 }
  let papel = null, dentro = false, tremor = 0, mirado = null, acesos = [], arrasto = null, cursor = null, zoom = 1, desdeInicio = 9
  const fora = { mirar() {}, tocar() {} }
  const raio = new THREE.Raycaster(), tela = new THREE.Vector2()
  function mirarEm(x, y) { raio.setFromCamera(tela.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera) }
  function alvoEm(x, y) {
    if (!cego || aberta < 0.9) return null
    mirarEm(x, y)
    return raio.intersectObjects(alvos, false)[0]?.object ?? null
  }
  function trocarMirado(o, x, y) {
    if (mirado !== o) {
      for (const p of acesos) { p.material = p.userData.normal; p.layers.set(0) }
      acesos = o ? alvos.filter(p => p.visible && p.userData.i === o.userData.i && p.userData.valor === o.userData.valor) : []
      for (const p of acesos) { p.userData.normal = p.material; p.material = vermelhao; p.layers.enable(1) }
    }
    mirado = o
    fora.mirar(o?.userData ?? null, x, y)
  }
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') {
      mouse.x = e.clientX / innerWidth * 2 - 1
      mouse.y = e.clientY / innerHeight * 2 - 1
      cursor = e.target === canvas ? [e.clientX, e.clientY] : null
    } else if (arrasto && e.pointerId === arrasto.id) {
      if (cego) { cursor = [e.clientX, e.clientY]; return } // no celular, arrastar é passar a mão
      mouse.x = THREE.MathUtils.clamp(mouse.x - (e.clientX - arrasto.x) / innerWidth * 3, -1.6, 1.6)
      mouse.y = THREE.MathUtils.clamp(mouse.y - (e.clientY - arrasto.y) / innerHeight * 3, -1.4, 1.4)
      Object.assign(arrasto, { x: e.clientX, y: e.clientY })
    }
  })
  const tocarEm = (x, y) => { cursor = [x, y]; const o = alvoEm(x, y); trocarMirado(o, x, y); if (o) fora.tocar(o.userData) }
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { if (e.button === 0) tocarEm(e.clientX, e.clientY); return }
    arrasto = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }
    if (!cego) return
    // Primeiro toque só sente; tocar de novo na mesma peça aperta
    const antes = mirado?.userData, o = alvoEm(e.clientX, e.clientY)
    arrasto.sentida = !!o && antes?.i === o.userData.i && antes.valor === o.userData.valor
    cursor = [e.clientX, e.clientY]
    trocarMirado(o, e.clientX, e.clientY)
  })
  addEventListener('pointerup', e => {
    if (e.pointerId !== arrasto?.id) return
    if (Math.hypot(e.clientX - arrasto.x0, e.clientY - arrasto.y0) < 12) { if (!cego) zoom = zoom > 1 ? 1 : 2; else if (arrasto.sentida) tocarEm(e.clientX, e.clientY) }
    arrasto = null
  })
  addEventListener('pointercancel', () => { arrasto = null })
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = THREE.MathUtils.clamp(zoom * (e.deltaY < 0 ? 1.15 : 0.87), 1, 2.6) }, { passive: false })

  // ---------- Bananas voando no fim ----------
  const voando = []
  function chuva(forca) {
    if (calmo) return
    for (let i = 0; i < 34; i++) {
      const m = banana(cena, 0.2 + Math.random() * 0.2, [MALETA[0] + (Math.random() - 0.5), 1.1, 0], [Math.random() * 6, Math.random() * 6, 0])
      voando.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * forca, 1.5 + Math.random() * forca * 0.6, (Math.random() - 0.4) * forca), vida: 3 })
    }
  }

  const horas = new THREE.Clock(), tamanho = new THREE.Vector2(), descanso = { dedos: [0.8, 0.55, 0.5, 0.45, 0.45] }, segura = { dedos: [0.9, 0.35, 0.35, 0.35, 0.35] }
  renderer.setAnimationLoop(() => {
    const passou0 = horas.getDelta(), dt = Math.min(passou0, 0.05), t = horas.elapsedTime, l = canvas.clientWidth, h = canvas.clientHeight
    renderer.getSize(tamanho)
    if (tamanho.x !== l || tamanho.y !== h) renderer.setSize(l, h, false)
    const k = Math.min(1, dt * 9)
    olho.x += (mouse.x - olho.x) * k
    olho.y += (mouse.y - olho.y) * k
    olho.zoom += (zoom - olho.zoom) * k
    camera.aspect = l / h
    camera.fov = Math.min(98, 2 * Math.atan(Math.max(Math.tan(papel === 'cego' ? 0.52 : 0.61), (papel === 'cego' ? 0.6 : 0.78) / camera.aspect)) * 180 / Math.PI) / olho.zoom
    camera.updateProjectionMatrix()
    if (dentro) {
      const [x, z] = LUGAR[papel] ?? [-1.35, 2.1], para = FRENTE[papel] ?? [0.1, 0.95, 0], alto = papel === 'mudo' ? 1.96 : papel ? ALTO : 2.05
      const frente = papel === 'cego' ? 0.32 : 0.1, giro = viradoPara([x, z], para), amplo = papel === 'cego' ? 0.16 : 0.75
      camera.position.set(x - Math.sin(giro) * frente, alto, z - Math.cos(giro) * frente)
      camera.rotation.set(Math.atan2(para[1] - alto, Math.hypot(para[0] - camera.position.x, para[2] - camera.position.z)) - olho.y * amplo * 0.6, giro - olho.x * amplo, 0)
    } else {
      camera.position.set(olho.x * 0.2, 1.75, 2.7)
      camera.rotation.set(-0.12 - olho.y * 0.04, -olho.x * 0.08, 0)
    }
    tremor = Math.max(0, tremor - dt)
    if (tremor && !calmo) { camera.position.x += (Math.random() - 0.5) * tremor * 0.09; camera.position.y += (Math.random() - 0.5) * tremor * 0.09 }

    // Começo: a luz pisca, a luminária balança e a maleta abre com um tranco
    desdeInicio += passou0 // tempo real: em computador lento a maleta abre na mesma hora
    if (abrindo && desdeInicio > 0.9) aberta = Math.min(1, aberta + passou0 / 0.28)
    const passou = aberta === 1 ? Math.max(0, desdeInicio - 1.18) : 0
    tampa.rotation.x = Q - 0.02 - (Q + 0.26) * (1 - (1 - aberta) ** 2) - (passou && passou < 0.5 && !calmo ? Math.sin(passou * 25) * 0.07 * (1 - passou * 2) : 0)
    pecas.visible = aberta > 0.05
    balanco = Math.max(0.04, balanco - dt * 0.12)
    luminaria.rotation.set(Math.sin(t * 2.3) * balanco * 0.5, 0, Math.sin(t * 2.6) * balanco)
    const apaga = desdeInicio < 0.75 && !calmo ? (Math.sin(desdeInicio * 34) > 0.1 ? 0.12 : 0.75) : 1
    renderer.toneMappingExposure = 1.3 * apaga

    for (const f of animados) f(t)
    if (cursor && (cego || !arrasto)) {
      const o = alvoEm(...cursor)
      canvas.style.cursor = cego ? 'none' : ''
      if (o !== mirado || o) trocarMirado(o, ...cursor)
    } else if (mirado && !arrasto) trocarMirado(null)

    // A mão do cego segue o mouse dele; os outros a veem em cima da peça que ele toca
    const onde = !cego && dedoEm && alvos.find(o => o.userData.i === dedoEm[0] && o.userData.valor === dedoEm[1])
    dedo.pai.visible = aberta > 0.9 && (cego ? !!cursor : !!onde)
    toque = Math.max(0, toque - dt)
    if (dedo.pai.visible) {
      if (onde) onde.getWorldPosition(ponto)
      else if (mirado) { mirarEm(...cursor); ponto.copy(raio.intersectObject(mirado, false)[0]?.point ?? ponto) } else { mirarEm(...cursor); raio.ray.intersectPlane(chaoMaleta, ponto) }
      ponto.x = THREE.MathUtils.clamp(ponto.x, MALETA[0] - 0.75, MALETA[0] + 0.75)
      ponto.z = THREE.MathUtils.clamp(ponto.z, MALETA[2] - 0.45, MALETA[2] + 0.6)
      ponto.y = Math.max(ponto.y, MALETA[1] + 0.08) + 0.035 - Math.sin(toque / 0.25 * Math.PI) * 0.035
      ponto.sub(pontaDedo)
      dedo.pai.position.lerp(ponto, Math.min(1, dt * (cego ? 40 : 16)))
    }

    // Minha luva: sobe do lado direito e fica no alto enquanto o gesto vale
    if (meuGesto && t - meuGestoDesde > TEMPO_GESTO) meuGesto = null
    minhas.forEach((m, i) => {
      const g = meuGesto && GESTOS[meuGesto], pose = g && (i ? g.direita : g.esquerda), sobe = 1 - (1 - Math.min(1, (t - meuGestoDesde) * 5)) ** 3
      posar(m, pose, papel === 'mudo' ? 1 : -1, t, meuGestoDesde, Math.min(1, dt * 16))
      m.pai.scale.setScalar(1.45)
      const largo = Math.tan(camera.fov * Math.PI / 360) * camera.aspect * 0.6, lado = camera.aspect > 1.2 ? largo * 0.68 : largo * 0.35
      m.pai.position.set((i ? lado : lado - 0.235) + (m.pai.userData.dx ?? 0), (-0.42 + sobe * 0.32) / olho.zoom + (m.pai.userData.dy ?? 0), -0.6)
    })

    for (const a of avatares.values()) {
      if (a.gesto && t - a.desde > TEMPO_GESTO) a.gesto = null
      const g = a.gesto && GESTOS[a.gesto], fala = Math.min(1, a.volume * 9), sobe = 1 - (1 - Math.min(1, (t - a.desde) * 5)) ** 3, le = a.papel === 'mudo'
      const respira = Math.sin(t * 1.6 + a.fase) * 0.02
      a.maos.forEach((m, i) => {
        const pose = g && (i ? g.direita : g.esquerda), s = i ? 1 : -1, apontando = a.papel === 'cego' && i && dedo.pai.visible && !cego
        posar(m, pose || (le ? segura : descanso), le ? 1 : -1, t, a.desde, Math.min(1, dt * 16))
        if (pose) m.pai.position.set(s * 0.42 + (m.pai.userData.dx ?? 0) * 1.8, 0.98 + sobe * 0.44 + (m.pai.userData.dy ?? 0) * 1.8, -0.34)
        else if (le) { m.pai.position.set(s * 0.27, 1.0, -0.46); m.pai.rotation.set(-0.5, 0, s * 0.25) }
        else m.pai.position.set(s * 0.46, 0.86 + respira + fala * (0.16 + Math.sin(t * 7 + i * 2) * 0.09), -0.16 - fala * 0.12)
        if (!le || pose) m.pai.rotation.x = m.pai.rotation.y = 0
        if (apontando && !pose) m.g.visible = false // essa mão está na maleta
      })
      a.boneco.position.y = Math.sin(t * 2 + a.fase) * 0.012
      a.cabeca.rotation.x = le && !g ? -0.12 : a.papel === 'cego' ? -0.08 : 0
      a.cabeca.rotation.z = Math.sin(t * 0.9 + a.fase) * 0.04
      a.boca.scale.y += (0.002 + fala * 0.034 - a.boca.scale.y) * Math.min(1, dt * 18)
      a.balao.visible = !!g && !cego
      a.placa.visible = !g && !cego // o balão entra no lugar do nome
      if (g) {
        a.balao.material = balaoDe(a.gesto)
        a.balao.scale.setScalar(0.52 * Math.max(0.01, sobe))
        a.balao.position.set(-0.5, 1.95, 0)
      }
    }

    for (let i = voando.length - 1; i >= 0; i--) {
      const b = voando[i]
      if ((b.vida -= dt) <= 0) { cena.remove(b.m); voando.splice(i, 1); continue }
      b.v.y -= 6 * dt
      b.m.position.addScaledVector(b.v, dt)
      b.m.rotation.x += dt * 7
      if (b.m.position.y < 0.08) { b.m.position.y = 0.08; b.v.set(0, 0, 0) }
    }
    desenharBum()
    if (!cego) return renderer.render(cena, camera)
    // O círculo em volta da mão onde dá para sentir as peças
    if (cursor) contorno.uniforms.mao.value.set(cursor[0] / innerWidth, 1 - cursor[1] / innerHeight, 0.3 * olho.zoom)
    desenharCego()
  })

  montar(null)
  relogio('--:--', 0)
  cena.background = hex('#20202a')

  return {
    fora, relogio, explosao,
    // Lista de quem aparece: [{ id, nome, papel }]. Eu não entro nela durante a partida.
    gente(lista) {
      for (const [id, a] of avatares) if (!lista.some(p => p.id === id)) tirar(id, a)
      let livres = 0
      for (const p of lista) avatar(p.id, p.nome, p.papel, p.papel ? 0 : livres++, p.boneco)
    },
    // Entra na visão do papel (null = só assistindo). Sem nada, volta para a sala de espera.
    entrar(meuPapel) {
      dentro = meuPapel !== undefined
      papel = meuPapel ?? null
      if (mirado) trocarMirado(null)
      cego = papel === 'cego'
      zoom = 1
      minhaManga.color.copy(hex(ROUPA[papel] ?? '#3d7be0'))
      dedoEm = meuGesto = null
      canvas.style.cursor = ''
      pintarMaos()
    },
    comecar() { desdeInicio = 0; aberta = 0; abrindo = true; balanco = 0.35 },
    fechar() { aberta = 0; abrindo = false },
    bomba(...a) { if (mirado) trocarMirado(null); montar(...a) },
    gesto(id, nome) {
      if (!GESTOS[nome]) return
      const t = horas.elapsedTime, a = avatares.get(id)
      if (id === null) { meuGesto = nome; meuGestoDesde = t; for (const m of minhas) for (const d of m.dedos) d.reto = 0 }
      if (a) { a.gesto = nome; a.desde = t; for (const m of a.maos) for (const d of m.dedos) d.reto = 0 } // fecha a mão antes: dá para ver o mesmo número duas vezes
    },
    dedo(onde, apertou) { dedoEm = onde; if (apertou) toque = 0.25 },
    volume(id, v) { const a = avatares.get(id); if (a) a.volume = v },
    // Estouro pequeno em cima da peça errada
    errar(i) {
      tremor = 0.5
      const g = pecas.children[i]
      if (!g) return
      g.getWorldPosition(ponto).project(camera)
      explosao((ponto.x + 1) / 2 * innerWidth, (1 - ponto.y) / 2 * innerHeight, false)
    },
    explodir() { tremor = 1.2; explosao(innerWidth / 2, innerHeight / 2, true); chuva(6) },
    festejar() { chuva(3.5) },
    // Foto do boneco de cada papel para os cartões da sala
    retrato(p) {
      const c = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 10), luzFoto = new THREE.DirectionalLight('#fff4dc', 2.4)
      const a = avatar('retrato', '', p), antes = renderer.getSize(new THREE.Vector2())
      a.placa.visible = false
      luzFoto.position.set(-1, 2, 3)
      c.background = hex({ cego: '#d9cdf5', surdo: '#ffdcb8', mudo: '#c4ebe4' }[p])
      c.add(a.corpo, ceu.clone(), luzFoto)
      a.corpo.position.set(0, 0, 0)
      a.corpo.scale.setScalar(1)
      a.maos.forEach((m, i) => { posar(m, p === 'mudo' ? segura : descanso, 1, 0, 0, 1); m.pai.position.set((i ? 1 : -1) * (p === 'mudo' ? 0.27 : 0.46), p === 'mudo' ? 1 : 0.9, p === 'mudo' ? -0.46 : -0.16) })
      a.corpo.rotation.y = Math.PI + 0.25
      cam.position.set(0, 1.5, 2.6)
      cam.lookAt(0, 1.4, 0)
      renderer.setSize(256, 256, false)
      renderer.render(c, cam)
      const foto = canvas.toDataURL('image/jpeg', 0.9) // logo depois de desenhar, senao vem vazio
      renderer.setSize(antes.x, antes.y, false)
      corpoSem(a.placa)
      c.remove(a.corpo)
      avatares.delete('retrato')
      return foto
    }
  }
}
