// Contas da Corrida Caótica e do Carro Caótico: pistas e movimento. Sem tela, para dar para testar (teste-kart.html).
// Direção 0 olha para -z; virar à esquerda aumenta o ângulo. lat = distância do meio da pista, positiva à direita.

// Corrida: voltas fechadas, [x, z]. caixas, turbos [onde, lat], rampas e rolos [onde, vai e vem, segundos] em fração da volta (0 a 1).
const maior = (e, pontos) => pontos.map(([x, z]) => [x * e, z * e])
export const CORRIDAS = [
  { nome: 'Parque', tema: 'parque', largura: 14, pontos: maior(1.75, [[0, 0], [0, -60], [15, -95], [55, -100], [80, -70], [60, -35], [75, 0], [110, 10], [125, 45], [100, 80], [55, 75], [30, 50], [8, 40]]), caixas: [0.1, 0.34, 0.58, 0.82], turbos: [[0.24, 3], [0.47, -3], [0.7, 0]], rampas: [[0.05, 0]], rolos: [] },
  { nome: 'Praia', tema: 'praia', largura: 14, pontos: maior(1.65, [[0, 0], [0, -70], [-20, -110], [-65, -115], [-95, -85], [-75, -50], [-40, -35], [-45, 0], [-90, 5], [-125, 35], [-105, 80], [-60, 70], [-35, 95], [0, 85], [10, 45]]), caixas: [0.1, 0.33, 0.56, 0.8], turbos: [[0.2, -3], [0.45, 3], [0.9, 0]], rampas: [[0.06, 0], [0.68, 0]], rolos: [] },
  { nome: 'Deserto', tema: 'deserto', largura: 14, pontos: [[0, 0], [0, -110], [30, -170], [95, -185], [140, -145], [130, -85], [85, -50], [95, 0], [150, 20], [205, -20], [255, 0], [265, 65], [215, 110], [140, 105], [75, 130], [20, 110], [-5, 55]], caixas: [0.11, 0.35, 0.58, 0.83], turbos: [[0.04, 0], [0.5, 3], [0.74, -3]], rampas: [[0.08, 0], [0.9, 0]], rolos: [[0.27, 4, 5]] },
  { nome: 'Neve', tema: 'neve', largura: 13, pontos: [[0, 0], [0, -90], [-40, -140], [-100, -150], [-150, -110], [-130, -60], [-80, -40], [-75, 5], [-130, 25], [-190, 0], [-240, 30], [-235, 90], [-180, 120], [-110, 100], [-60, 130], [0, 120], [20, 60]], caixas: [0.1, 0.33, 0.57, 0.82], turbos: [[0.2, 0], [0.63, -3], [0.94, 3]], rampas: [[0.06, 0], [0.75, 0]], rolos: [[0.45, 4, 5], [0.69, 4, 4.5]] },
  { nome: 'Doceria', tema: 'doce', largura: 13, pontos: [[0, 0], [0, -70], [45, -105], [40, -160], [-10, -195], [-70, -180], [-85, -125], [-50, -75], [-70, -25], [-125, -30], [-165, -75], [-220, -70], [-240, -10], [-200, 40], [-135, 45], [-95, 85], [-40, 95], [0, 60]], caixas: [0.09, 0.3, 0.55, 0.8], turbos: [[0.16, 3], [0.4, -3], [0.68, 0], [0.92, 0]], rampas: [[0.05, 0], [0.5, 0]], rolos: [[0.24, 4, 4.5]] },
  { nome: 'Noite', tema: 'noite', largura: 13, pontos: maior(1.75, [[0, 0], [0, -50], [35, -75], [35, -120], [0, -145], [-45, -130], [-50, -85], [-35, -50], [-55, -15], [-100, -20], [-125, 15], [-100, 55], [-55, 45], [-30, 75], [0, 60]]), caixas: [0.09, 0.32, 0.56, 0.8], turbos: [[0.15, 0], [0.48, 3], [0.64, -3], [0.9, 0]], rampas: [[0.04, 0], [0.73, 0]], rolos: [[0.4, 4, 4.5]] },
  { nome: 'Vulcão', tema: 'vulcao', largura: 13, pontos: [[0, 0], [0, -100], [45, -145], [110, -130], [120, -70], [80, -25], [105, 25], [165, 25], [195, -35], [190, -105], [225, -160], [285, -150], [310, -90], [295, -10], [275, 70], [215, 115], [140, 110], [75, 85], [30, 100], [0, 60]], caixas: [0.08, 0.3, 0.54, 0.77], turbos: [[0.19, 0], [0.42, 3], [0.67, 0], [0.88, -3]], rampas: [[0.05, 0], [0.64, 0]], rolos: [[0.26, 4, 4], [0.46, 4, 4], [0.72, 4.5, 3.6]] }
]
// Carro: percurso aberto, [x, z, largura]. Saiu da pista, caiu. Os obstáculos da lista se espalham sozinhos, na ordem:
// b caixote | B dois caixotes | r tomate rolando | o buraco | p portão que abre e fecha | g barra girando | i gelo | v vento
export const PERCURSOS = [
  { nome: 'Fácil', ritmo: 6, pontos: [[0, 0, 11], [0, -40, 11], [20, -75, 10], [60, -85, 10], [90, -110, 9], [90, -150, 9], [60, -175, 10], [20, -180, 10], [-20, -180, 12]], lista: 'brbBrb' },
  { nome: 'Médio', ritmo: 5.5, pontos: [[0, 0, 10], [0, -50, 9], [-25, -85, 8], [-70, -90, 8], [-95, -120, 8], [-75, -155, 8], [-30, -160, 8], [10, -145, 8], [45, -165, 8], [50, -210, 9], [50, -250, 11]], lista: 'borbpBrob' },
  { nome: 'Difícil', ritmo: 5, pontos: [[0, 0, 9], [0, -50, 8], [25, -85, 7.5], [25, -130, 7.5], [-10, -155, 7.5], [-55, -150, 7.5], [-80, -115, 7.5], [-115, -105, 7.5], [-145, -135, 7.5], [-145, -180, 7.5], [-115, -210, 7.5], [-70, -215, 7.5], [-20, -215, 8], [30, -215, 10]], lista: 'brpBorgbobrp' },
  { nome: 'Congelado', ritmo: 5.2, pontos: [[0, 0, 10], [0, -45, 9], [30, -80, 9], [75, -75, 9], [110, -45, 9], [155, -50, 8.5], [180, -90, 8.5], [165, -135, 8.5], [120, -155, 8.5], [70, -145, 8.5], [30, -165, 8.5], [20, -210, 9], [20, -250, 11]], lista: 'ibirBipibroi' },
  { nome: 'Ventania', ritmo: 5, pontos: [[0, 0, 10], [0, -60, 9], [-35, -95, 8.5], [-85, -90, 8.5], [-120, -55, 8.5], [-165, -60, 8.5], [-190, -105, 8.5], [-165, -150, 8.5], [-115, -165, 8.5], [-75, -200, 8.5], [-80, -250, 9], [-80, -290, 11]], lista: 'vbvorvBpvgvr' },
  { nome: 'Portões', ritmo: 4.6, pontos: [[0, 0, 10], [0, -55, 9], [40, -85, 8.5], [45, -135, 8.5], [5, -165, 8.5], [-45, -150, 8.5], [-90, -170, 8.5], [-100, -215, 8.5], [-65, -250, 8.5], [-10, -250, 8.5], [40, -265, 9], [85, -265, 11]], lista: 'prpBpgpbporp' },
  { nome: 'Serpente', ritmo: 4.6, pontos: [[0, 0, 9], [0, -40, 8], [35, -65, 7.5], [75, -50, 7.5], [110, -75, 7.5], [100, -120, 7.5], [55, -125, 7.5], [20, -145, 7.5], [25, -190, 7.5], [70, -205, 7.5], [115, -195, 7.5], [150, -225, 7.5], [135, -270, 7.5], [90, -280, 8], [45, -280, 10]], lista: 'brgbirvbBrpgib' },
  { nome: 'Caos total', ritmo: 4.2, pontos: [[0, 0, 9], [0, -60, 8.5], [-35, -95, 8], [-85, -90, 8], [-125, -115, 8], [-130, -165, 8], [-90, -195, 8], [-40, -185, 8], [5, -205, 8], [20, -250, 8], [-15, -285, 8], [-65, -285, 8], [-110, -310, 8], [-115, -360, 8], [-75, -390, 8], [-20, -390, 9], [30, -390, 11]], lista: 'brpogiBvrpogivrbgpBr' }
]
export const VOLTAS = 3

// Transforma os pontos numa curva suave com uma amostra por metro.
export function criarPista(def) {
  const P = def.pontos, N = P.length, fechada = !def.lista, fina = []
  const pega = i => P[fechada ? (i + N) % N : Math.min(N - 1, Math.max(0, i))]
  const curva = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)
  for (let i = 0; i < (fechada ? N : N - 1); i++) for (let u = 0; u < 1; u += 0.01) {
    const q = [pega(i - 1), pega(i), pega(i + 1), pega(i + 2)]
    fina.push([0, 1, 2].map(k => curva(...q.map(p => p[k] ?? def.largura), u)))
  }
  fina.push(fechada ? fina[0] : [...P[N - 1]])
  const soma = [0]
  for (let i = 1; i < fina.length; i++) soma.push(soma[i - 1] + Math.hypot(fina[i][0] - fina[i - 1][0], fina[i][1] - fina[i - 1][1]))
  const n = Math.round(soma.at(-1)), passo = soma.at(-1) / n, p = { def, fechada, n, L: soma.at(-1), x: [], z: [], tx: [], tz: [], larg: [] }
  for (let i = 0, j = 0; i < (fechada ? n : n + 1); i++) {
    while (j < soma.length - 2 && soma[j + 1] < i * passo) j++
    const u = Math.min(1, (i * passo - soma[j]) / (soma[j + 1] - soma[j] || 1)), m = k => fina[j][k] + (fina[j + 1][k] - fina[j][k]) * u
    p.x.push(m(0)); p.z.push(m(1)); p.larg.push(m(2))
  }
  const T = p.x.length
  for (let i = 0; i < T; i++) {
    const a = fechada ? (i - 1 + T) % T : Math.max(0, i - 1), b = fechada ? (i + 1) % T : Math.min(T - 1, i + 1), dx = p.x[b] - p.x[a], dz = p.z[b] - p.z[a], h = Math.hypot(dx, dz)
    p.tx.push(dx / h); p.tz.push(dz / h)
  }
  const em = f => f * p.L
  Object.assign(p, { portas: [], barras: [], gelos: [], ventos: [], buracos: [], obst: (def.rolos ?? []).map(([s, vai, seg]) => ({ s: em(s), vai, seg, r: 1.1 })) })
  if (!fechada) espalharObstaculos(p)
  p.caixas = (def.caixas ?? []).flatMap(s => [-4.8, -1.6, 1.6, 4.8].map(lat => ({ s: em(s), lat, ...ponto(p, em(s), lat) })))
  p.pads = [...(def.turbos ?? []).map(([s, lat]) => ({ t: 'turbo', s: em(s), lat, meia: 1.6 })), ...(def.rampas ?? []).map(([s, lat]) => ({ t: 'rampa', s: em(s), lat, meia: 2.6 })), ...p.buracos.map(([s]) => ({ t: 'rampa', s: s - 1.2, lat: 0, meia: 9 }))]
  p.volta = [2] // onde o carro reaparece quando cai: longe de obstáculo e com pista para embalar antes de buraco
  const ruim = s => p.buracos.some(([b, t]) => s > b - 20 && s < b + t + 5) || [...p.obst, ...p.portas, ...p.barras].some(o => s > o.s - 9 && s < o.s + 6) || p.ventos.some(o => s > o.s - 4 && s < o.s + o.tam)
  if (!fechada) for (let s = 30; s < p.L - 15; s += 1) if (s - p.volta.at(-1) >= 28 && !ruim(s)) p.volta.push(s)
  return p
}
function espalharObstaculos(p) {
  const { lista, ritmo } = p.def, vao = (p.L - 62) / (lista.length - 1)
  const torto = s => { let c = 0; for (let d = -4; d < 12; d += 4) { const a = ponto(p, s + d), b = ponto(p, s + d + 4); c += Math.abs(Math.atan2(Math.sin(a.dir - b.dir), Math.cos(a.dir - b.dir))) } return c }
  ;[...lista].forEach((q, n) => {
    const lado = n % 2 ? 1 : -1, meio = 36 + n * vao
    let s = meio
    if (q === 'o') for (let d = -vao * 0.3; d <= vao * 0.3; d++) if (torto(meio + d) < torto(s) - 0.02) s = meio + d // pulo só no trecho mais reto
    const larg = p.larg[ponto(p, s).i], lat = lado * larg * 0.24
    if (q === 'b' || q === 'B') p.obst.push({ s, lat, r: 0.9 })
    if (q === 'B') p.obst.push({ s: s + 9, lat: -lat, r: 0.9 })
    if (q === 'r') p.obst.push({ s, vai: larg * 0.26, seg: ritmo, r: 1.1 })
    if (q === 'o') p.buracos.push([s, 5.5])
    if (q === 'p') p.portas.push({ s, seg: ritmo + 1, n })
    if (q === 'g') p.barras.push({ s, seg: ritmo * lado, meia: larg * 0.3 })
    if (q === 'i') p.gelos.push({ s: s - 8, tam: 18 })
    if (q === 'v') p.ventos.push({ s: s - 8, tam: 17, forca: 9 * lado, seg: ritmo })
  })
}
export const fechado = (o, t) => Math.sin(t * Math.PI * 2 / o.seg + o.n * 2) > -0.15 // portão: um pouco mais tempo fechado que aberto
export const sopro = (o, t) => Math.max(0, Math.sin(t * Math.PI * 2 / o.seg))
export const giroBarra = (o, t) => t * Math.PI / o.seg
export function ponto(p, s, lat = 0) {
  const i = p.fechada ? ((Math.round(s / p.L * p.n) % p.n) + p.n) % p.n : Math.min(p.n, Math.max(0, Math.round(s / p.L * p.n)))
  return { i, x: p.x[i] - p.tz[i] * lat, z: p.z[i] + p.tx[i] * lat, dir: Math.atan2(-p.tx[i], -p.tz[i]) }
}
// Ponto da pista mais perto. Com dica, só procura em volta de onde estava: assim ninguém corta caminho.
export function achar(p, x, z, dica) {
  const T = p.x.length
  let melhor = Infinity, i = 0
  const ver = j => { const d = (p.x[j] - x) ** 2 + (p.z[j] - z) ** 2; if (d < melhor) { melhor = d; i = j } }
  if (dica == null) for (let j = 0; j < T; j++) ver(j)
  else for (let j = dica - 25; j <= dica + 25; j++) if (p.fechada) ver((j + T) % T); else if (j >= 0 && j < T) ver(j)
  const dx = x - p.x[i], dz = z - p.z[i]
  return { i, s: i * p.L / p.n, frente: dx * p.tx[i] + dz * p.tz[i], lat: -dx * p.tz[i] + dz * p.tx[i] }
}
export const obstaculoEm = (p, o, t) => ponto(p, o.s, o.vai ? Math.sin(t * Math.PI * 2 / o.seg) * o.vai : o.lat)

export const KART = { max: 23, acel: 16, re: 8, giro: 1.8, fora: 11, muro: 4.5, raio: 0.85 }
export const CARRO = { max: 13, acel: 8, re: 5, giro: 1.45, cai: true, raio: 1.25 }
export const CARGAS = [0.75, 1.6, 2.6] // segundos de drift para cada turbo
export const nivelDrift = k => k.drift ? CARGAS.filter(c => k.carga >= c).length : 0

export function novoCarrinho(p, s, lat = 0) {
  const q = ponto(p, s, lat)
  return { x: q.x, z: q.z, y: 0, dir: q.dir, i: q.i, v: 0, vy: 0, px: 0, pz: 0, vol: 0, drift: 0, carga: 0, turbo: 0, gira: 0, estrela: 0, lento: 0, foguete: 0, caindo: 0, ck: 0, quedas: 0, volta: s > p.L / 2 && p.fechada ? -1 : 0, s: q.i * p.L / p.n, lat }
}
// Lugar na largada: de dois em dois, atrás da linha.
export const largada = (p, n) => novoCarrinho(p, p.L - 5 - n * 3, n % 2 ? 2.6 : -2.6)

// Anda um tiquinho. c = { acel, freio, esq, dir, drift, mao }. Devolve o que aconteceu: 'turbo', 'pulo', 'bateu', 'caiu', 'voltou', 'volta'.
export function passo(k, c, p, R, dt, t = 0) {
  const fatos = []
  for (const q of ['turbo', 'estrela', 'lento', 'foguete']) k[q] = Math.max(0, k[q] - dt)
  if (k.estrela || k.foguete) k.gira = k.lento = 0
  if (k.foguete) c = { acel: true } // vai sozinho pelo meio da pista
  k.gira = Math.max(0, k.gira - dt)
  if (k.caindo) {
    k.caindo += dt
    k.vy -= 20 * dt
    k.y += k.vy * dt
    k.x -= Math.sin(k.dir) * k.v * dt
    k.z -= Math.cos(k.dir) * k.v * dt
    if (k.caindo > 1.4) {
      const { ck, quedas } = k
      Object.assign(k, novoCarrinho(p, p.volta[ck]), { ck, quedas: quedas + 1 })
      fatos.push('voltou')
    }
    return fatos
  }
  const chao = k.y <= 0, solto = k.gira > 0, fora = Math.abs(k.lat) > p.larg[k.i] / 2 + 0.4
  const max = (k.turbo ? R.max * 1.38 : fora && R.fora && !k.estrela ? R.fora : R.max * (k.estrela ? 1.22 : 1)) * (k.lento ? 0.6 : 1)
  const gelo = p.gelos.some(g => k.s > g.s && k.s < g.s + g.tam) && k.y <= 0
  if (solto) k.v -= k.v * 2 * dt
  else if (k.turbo) k.v += (max - k.v) * Math.min(1, dt * 6)
  else if (c.freio && !c.acel) k.v = k.v > 0.3 ? Math.max(0, k.v - (gelo ? 6 : 24) * dt) : Math.max(-R.re, k.v - R.re * dt)
  else if (c.acel && k.v < max) k.v += R.acel * dt * (k.v < 0 ? 2 : Math.max(0.05, 1 - (k.v / max) ** 2)) * (c.freio ? 0.2 : 1)
  else if (k.v > max) k.v += (max - k.v) * Math.min(1, dt * 3)
  else k.v -= k.v * 0.9 * dt
  if (c.mao) k.v -= k.v * 2.4 * dt

  const vira = solto ? 0 : (c.esq ? 1 : 0) - (c.dir ? 1 : 0)
  k.vol += (vira - k.vol) * Math.min(1, dt * 9)
  if (c.drift && !k.drift && vira && k.v > 11 && chao && !solto) { k.drift = vira; k.carga = 0; k.vy = 2.6 }
  let gira = k.vol * R.giro * Math.min(1, Math.max(-1, k.v / 7)) * (1 - 0.25 * Math.min(1, Math.abs(k.v) / R.max)) * (c.mao ? 1.5 : 1)
  if (k.drift) {
    if (!c.drift || k.v < 8 || solto) {
      const n = solto || k.v < 8 ? 0 : nivelDrift(k)
      if (n) { k.turbo = Math.max(k.turbo, [0, 0.7, 1.3, 2][n]); fatos.push('turbo') }
      k.drift = 0
      k.carga = 0
    } else {
      gira = k.drift * (1.2 + 0.75 * k.vol * k.drift)
      if (chao) k.carga += dt * (0.8 + 0.4 * Math.max(0, k.vol * k.drift))
    }
  }
  k.dir += gira * (chao ? 1 : 0.4) * (gelo ? 0.75 : 1) * dt
  if (gelo) { k.px += Math.cos(k.dir) * k.vol * k.v * 0.55 * dt; k.pz -= Math.sin(k.dir) * k.vol * k.v * 0.55 * dt } // escorrega para fora da curva
  for (const o of p.ventos) if (k.s > o.s && k.s < o.s + o.tam) { const f = o.forca * sopro(o, t) * dt; k.px -= p.tz[k.i] * f; k.pz += p.tx[k.i] * f }
  if (k.foguete) {
    const m = ponto(p, k.s + 11, k.lat * 0.5), quer = Math.atan2(k.x - m.x, k.z - m.z)
    k.dir += Math.atan2(Math.sin(quer - k.dir), Math.cos(quer - k.dir)) * Math.min(1, dt * 9)
    k.v += (36 - k.v) * Math.min(1, dt * 5)
  }
  const freia = Math.exp(-4 * dt)
  k.px *= freia
  k.pz *= freia
  k.x += (k.px - Math.sin(k.dir) * k.v) * dt
  k.z += (k.pz - Math.cos(k.dir) * k.v) * dt
  if (k.y > 0 || k.vy > 0) {
    k.vy -= 22 * dt
    k.y += k.vy * dt
    if (k.y <= 0) k.y = k.vy = 0
  }

  const q = achar(p, k.x, k.z, k.i), antes = k.s
  Object.assign(k, { i: q.i, s: q.s, lat: q.lat })
  const borda = p.larg[q.i] / 2
  if (p.fechada) {
    if (antes > p.L * 0.75 && k.s < p.L * 0.25) { k.volta++; fatos.push('volta') }
    else if (antes < p.L * 0.25 && k.s > p.L * 0.75) k.volta--
    const passa = Math.abs(q.lat) - borda - R.muro
    if (passa > 0) { // muro: escorrega ao longo dele
      const lado = Math.sign(q.lat)
      k.x += p.tz[q.i] * lado * passa
      k.z -= p.tx[q.i] * lado * passa
      if (k.v > 13) fatos.push('bateu')
      k.v *= Math.exp(-3 * dt)
      const reto = Math.atan2(-p.tx[q.i], -p.tz[q.i]), falta = Math.atan2(Math.sin(reto - k.dir), Math.cos(reto - k.dir))
      if (Math.abs(falta) < 1.9) k.dir += falta * Math.min(1, dt * 3)
    }
  } else {
    if (q.i === 0 && q.frente < -2) { k.x -= p.tx[0] * (q.frente + 2); k.z -= p.tz[0] * (q.frente + 2); k.v = Math.max(0, k.v) }
    while (p.volta[k.ck + 1] <= k.s && k.y <= 0) k.ck++
    if (k.y <= 0 && (Math.abs(q.lat) > borda + 0.2 || p.buracos.some(([s, tam]) => k.s > s && k.s < s + tam))) {
      k.caindo = dt
      k.vy = k.turbo = k.drift = 0
      fatos.push('caiu')
      return fatos
    }
  }
  if (k.y <= 0) for (const a of p.pads) if (Math.abs(k.s - a.s) < 1.3 && Math.abs(k.lat - a.lat) < a.meia && k.v > 3) {
    if (a.t === 'turbo') { if (k.turbo < 0.5) fatos.push('turbo'); k.turbo = Math.max(k.turbo, 1) } else { k.vy = 9; k.y = 0.01; fatos.push('pulo') }
  }
  if (k.y < 1.2) for (const o of p.obst) if (Math.abs(o.s - k.s) < 5) {
    const m = obstaculoEm(p, o, t)
    if (esbarrar(k, m.x, m.z, o.r + R.raio, o.vai ? 9 : 3)) { k.v *= -0.25; fatos.push('bateu') }
  }
  for (const o of p.portas) {
    const d = k.s - o.s
    if (Math.abs(d) > 1.9 || k.y > 1.2 || !fechado(o, t)) continue
    const lado = d < 0 ? -1 : 1, falta = 1.9 - Math.abs(d)
    k.x += p.tx[k.i] * lado * falta
    k.z += p.tz[k.i] * lado * falta
    if (Math.abs(k.v) > 2) fatos.push('bateu')
    if (k.v * lado < 0) k.v *= -0.25
  }
  for (const o of p.barras) if (Math.abs(o.s - k.s) < 7 && k.y < 1.2) {
    const m = ponto(p, o.s), a = m.dir + giroBarra(o, t), ux = Math.cos(a), uz = -Math.sin(a), u = Math.max(-o.meia, Math.min(o.meia, (k.x - m.x) * ux + (k.z - m.z) * uz))
    if (esbarrar(k, m.x + ux * u, m.z + uz * u, 0.3 + R.raio, 5)) { k.v *= 0.5; fatos.push('bateu') }
  }
  return fatos
}
// Encostou em algo redondo: sai de dentro e leva um empurrão.
export function esbarrar(k, x, z, dist, forca) {
  const dx = k.x - x, dz = k.z - z, d = Math.hypot(dx, dz)
  if (d >= dist || !d) return false
  k.x += dx / d * (dist - d)
  k.z += dz / d * (dist - d)
  k.px = dx / d * forca
  k.pz = dz / d * forca
  return true
}

// Voz por aproximação na corrida: colado é volume cheio, a 60 m não se ouve mais.
export const vozPorDistancia = d => Math.min(1, Math.max(0, 1 - (d - 6) / 54)) ** 2

// Voz abafada: longe, só passa o grave, como quem fala atrás de uma parede. Em Hz.
export const abafaPorDistancia = d => 350 * (18000 / 350) ** (Math.min(1, Math.max(0, 1 - (d - 6) / 54)) ** 1.5)

// Itens: a chance de cada um do primeiro ao último lugar. Na frente só vem coisa fraca; lá atrás, as melhores.
export const CHANCES = {
  banana: [62, 30, 8, 0, 0], banana3: [14, 22, 8, 0, 0], tomate: [24, 34, 24, 6, 0], tomate3: [0, 8, 18, 12, 0], pimenta: [0, 6, 26, 20, 4],
  pimenta3: [0, 0, 10, 28, 30], melancia: [0, 0, 6, 12, 8], estrela: [0, 0, 0, 14, 24], raio: [0, 0, 0, 4, 10], foguete: [0, 0, 0, 4, 24]
}
// lugar: 0 é o primeiro, 1 é o último. atraso: metros até o primeiro (último mas colado não ganha foguete).
export function sortearItem(lugar, atraso, acaso) {
  const f = lugar * (0.5 + 0.5 * Math.min(1, atraso / 90)) * 4, a = Math.min(3, Math.floor(f)), u = f - a
  const pesos = Object.entries(CHANCES).map(([n, c]) => [n, c[a] * (1 - u) + c[a + 1] * u]), soma = pesos.reduce((s, [, p]) => s + p, 0)
  let r = acaso * soma
  for (const [n, p] of pesos) if ((r -= p) < 0) return n
  return 'banana'
}

// Quem controla o quê no Carro Caótico, conforme quantos estão na sala. S = freia e dá ré; o freio de mão é o Espaço.
export const BOTOES = { w: ['W', 'Acelera'], a: ['A', 'Vira pra esquerda'], d: ['D', 'Vira pra direita'], s: ['S', 'Freia e dá ré'], mao: ['Espaço', 'Freio de mão'] }
export const EQUIPES = {
  2: { pes: ['w', 's', 'mao'], volante: ['a', 'd'] },
  3: { w: ['w'], volante: ['a', 'd'], freio: ['s', 'mao'] },
  4: { w: ['w'], a: ['a'], d: ['d'], freio: ['s', 'mao'] }
}
export const equipeDe = quantos => EQUIPES[Math.min(4, Math.max(2, quantos))]
