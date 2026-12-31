// Contas da Corrida Caótica e do Carro Caótico: pistas e movimento. Sem tela, para dar para testar (teste-kart.html).
// Direção 0 olha para -z; virar à esquerda aumenta o ângulo. lat = distância do meio da pista, positiva à direita.

// Corrida: voltas fechadas, [x, z]. caixas e turbos em metros a partir da largada.
export const CORRIDAS = [
  { nome: 'Parque', tema: 'parque', largura: 13, pontos: [[0, 0], [0, -60], [15, -95], [55, -100], [80, -70], [60, -35], [75, 0], [110, 10], [125, 45], [100, 80], [55, 75], [30, 50], [8, 40]], caixas: [75, 235, 390], turbos: [[150, 3], [320, -3]], rampas: [[30, 0]] },
  { nome: 'Praia', tema: 'praia', largura: 13, pontos: [[0, 0], [0, -70], [-20, -110], [-65, -115], [-95, -85], [-75, -50], [-40, -35], [-45, 0], [-90, 5], [-125, 35], [-105, 80], [-60, 70], [-35, 95], [0, 85], [10, 45]], caixas: [85, 260, 450], turbos: [[150, -3], [330, 3], [545, 0]], rampas: [[40, 0]] },
  { nome: 'Noite', tema: 'noite', largura: 12, pontos: [[0, 0], [0, -50], [35, -75], [35, -120], [0, -145], [-45, -130], [-50, -85], [-35, -50], [-55, -15], [-100, -20], [-125, 15], [-100, 55], [-55, 45], [-30, 75], [0, 60]], caixas: [60, 250, 440], turbos: [[115, 0], [375, 3], [500, -3]], rampas: [[22, 0]] }
]
// Carro: percurso aberto, [x, z, largura]. Saiu da pista, caiu. blocos [s, lat], rolos [s, vai e vem, segundos], buracos [s, tamanho].
export const PERCURSOS = [
  { nome: 'Fácil', pontos: [[0, 0, 11], [0, -40, 11], [20, -75, 10], [60, -85, 10], [90, -110, 9], [90, -150, 9], [60, -175, 10], [20, -180, 10], [-20, -180, 12]], blocos: [[62, -2.6], [100, 2.6], [215, -2.2]], rolos: [[165, 2.6, 6]], buracos: [] },
  { nome: 'Médio', pontos: [[0, 0, 10], [0, -50, 9], [-25, -85, 8], [-70, -90, 8], [-95, -120, 7], [-75, -155, 8], [-30, -160, 8], [10, -145, 7], [45, -165, 8], [50, -210, 9], [50, -250, 11]], blocos: [[95, 2.2], [185, -2], [300, 2]], rolos: [[120, 2.4, 5], [255, 2.4, 4.5], [350, 2.6, 4]], buracos: [[34, 5]] },
  { nome: 'Difícil', pontos: [[0, 0, 9], [0, -50, 8], [25, -85, 7], [25, -130, 6.5], [-10, -155, 7], [-55, -150, 6.5], [-80, -115, 6.5], [-115, -105, 7], [-145, -135, 6.5], [-145, -180, 7], [-115, -210, 6.5], [-70, -215, 6.5], [-20, -215, 7], [30, -215, 9]], blocos: [[70, -1.8], [205, 1.7], [385, -1.7]], rolos: [[120, 2, 4.5], [240, 2, 4], [330, 2, 4], [430, 2, 3.5], [560, 2.4, 3]], buracos: [[32, 6], [508, 6]] }
]
export const VOLTAS = 3

// Transforma os pontos numa curva suave com uma amostra por metro.
export function criarPista(def) {
  const P = def.pontos, N = P.length, fechada = !def.buracos, fina = []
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
  p.caixas = (def.caixas ?? []).flatMap(s => [-4.2, -1.4, 1.4, 4.2].map(lat => ({ s, lat, ...ponto(p, s, lat) })))
  p.pads = [...(def.turbos ?? []).map(([s, lat]) => ({ t: 'turbo', s, lat, meia: 1.6 })), ...(def.rampas ?? []).map(([s, lat]) => ({ t: 'rampa', s, lat, meia: 2.6 })), ...(def.buracos ?? []).map(([s]) => ({ t: 'rampa', s: s - 1.2, lat: 0, meia: 9 }))]
  p.obst = [...(def.blocos ?? []).map(([s, lat]) => ({ s, lat, r: 0.9 })), ...(def.rolos ?? []).map(([s, vai, seg]) => ({ s, vai, seg, r: 1.1 }))]
  p.volta = [2] // onde o carro reaparece quando cai: longe de obstáculo e com pista para embalar antes de buraco
  if (!fechada) for (let s = 40; s < p.L - 15; s += 1) {
    if (s - p.volta.at(-1) >= 38 && !def.buracos.some(([b, t]) => s > b - 20 && s < b + t + 5) && !p.obst.some(o => s > o.s - 9 && s < o.s + 4)) p.volta.push(s)
  }
  return p
}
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
  return { x: q.x, z: q.z, y: 0, dir: q.dir, i: q.i, v: 0, vy: 0, px: 0, pz: 0, vol: 0, drift: 0, carga: 0, turbo: 0, gira: 0, caindo: 0, ck: 0, quedas: 0, volta: s > p.L / 2 && p.fechada ? -1 : 0, s: q.i * p.L / p.n, lat }
}
// Lugar na largada: de dois em dois, atrás da linha.
export const largada = (p, n) => novoCarrinho(p, p.L - 5 - n * 3, n % 2 ? 2.6 : -2.6)

// Anda um tiquinho. c = { acel, freio, esq, dir, drift, mao }. Devolve o que aconteceu: 'turbo', 'pulo', 'bateu', 'caiu', 'voltou', 'volta'.
export function passo(k, c, p, R, dt, t = 0) {
  const fatos = []
  k.turbo = Math.max(0, k.turbo - dt)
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
  const max = k.turbo ? R.max * 1.38 : fora && R.fora ? R.fora : R.max
  if (solto) k.v -= k.v * 2 * dt
  else if (k.turbo) k.v += (max - k.v) * Math.min(1, dt * 6)
  else if (c.freio && !c.acel) k.v = k.v > 0.3 ? Math.max(0, k.v - 24 * dt) : Math.max(-R.re, k.v - R.re * dt)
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
  k.dir += gira * (chao ? 1 : 0.4) * dt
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
    if (k.y <= 0 && (Math.abs(q.lat) > borda + 0.2 || p.def.buracos.some(([s, tam]) => k.s > s && k.s < s + tam))) {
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

// Quem controla o quê no Carro Caótico, conforme quantos estão na sala. S = freia e dá ré; o freio de mão é o Espaço.
export const BOTOES = { w: ['W', 'Acelera'], a: ['A', 'Vira pra esquerda'], d: ['D', 'Vira pra direita'], s: ['S', 'Freia e dá ré'], mao: ['Espaço', 'Freio de mão'] }
export const EQUIPES = {
  2: { pes: ['w', 's', 'mao'], volante: ['a', 'd'] },
  3: { w: ['w'], volante: ['a', 'd'], freio: ['s', 'mao'] },
  4: { w: ['w'], a: ['a'], d: ['d'], freio: ['s', 'mao'] }
}
export const equipeDe = quantos => EQUIPES[Math.min(4, Math.max(2, quantos))]
