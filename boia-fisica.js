// Contas da Boia Caótica: sem tela, dá para testar sozinho (teste-boia.html).
// Um rio por fase. linha: [x, z, largura] por onde o rio passa. Nos obstáculos, s = metros desde o começo e lat = metros para a direita.
// pedras [s, lat, raio, vai e vem, segundos]: bate e volta (com vai e vem é um barril boiando)
// espinhos e jacares [s, lat, raio, vai e vem, segundos]: furam a boia
// redemoinhos [s, lat, raio, força] | corredeiras [de, até, força] | ventos [de, até, força para a direita, segundos]
// cercas [de, até, lado]: margem com espinhos (lado 1 = direita), fura | barras [s, lat, metade do tamanho, segundos por volta]: espinho girando, fura
// setas [s, lat]: turbo | saltos [s, tamanho]: rampa de lado a lado que joga a boia por cima da terra
// feijoes [s, lat]: enchem o gás de todo mundo | pontos: onde a boia volta se furar
export const RAIO = 1.5, LIMITE = 4, GASTA = 0.4, ENCHE = 0.27, GIRO = 3.1
export const FASES = [
  { nome: 'Riozinho', linha: [[0, 4, 9], [0, -14, 9], [5, -30, 9], [2, -48, 9], [-4, -64, 10]], pedras: [[17, 2, 0.8], [29, -2.4, 0.9], [42, 1.6, 0.8], [53, -1.6, 0.8]], feijoes: [[24, 0], [48, 2]], pontos: [0, 34] },
  { nome: 'Pedreira', linha: [[0, 4, 9], [0, -12, 9], [-8, -26, 9], [-4, -44, 8.5], [6, -58, 9], [6, -76, 10]], pedras: [[14, -2.6, 1], [14, 2.6, 1], [25, 0, 1.1], [35, -3.3, 0.8], [35, 1.9, 0.9], [46, 2.4, 1], [52, -2, 1], [60, 0.4, 0.8], [68, -2.6, 0.9], [68, 2.6, 0.9]], feijoes: [[30, 0], [56, 1.5]], pontos: [0, 30, 56] },
  { nome: 'Ouriços', linha: [[0, 4, 9.5], [0, -14, 9.5], [8, -28, 9.5], [8, -46, 9.5], [-2, -60, 9.5], [-2, -80, 10]], espinhos: [[16, -2.6, 0.6], [26, 2.4, 0.6], [34, 0, 0.6, 2.8, 7.5], [48, -2.8, 0.6], [48, 2.8, 0.6], [60, 0, 0.6, 2.9, 7], [70, 2.2, 0.6]], cercas: [[17, 24, 1], [62, 68, -1]], pedras: [[41, -3, 0.9]], feijoes: [[22, -1], [54, 0]], pontos: [0, 30, 56] },
  { nome: 'Redemoinhos', linha: [[0, 4, 10], [0, -14, 10], [-9, -30, 10], [-9, -48, 10], [2, -64, 10], [2, -84, 10]], redemoinhos: [[18, 2.2, 3.2, 3.4], [36, -2, 3.4, 3.8], [54, 1.8, 3.4, 3.8], [72, -1.6, 3.4, 4]], espinhos: [[27, -3.2, 0.6], [45, 3, 0.6], [63, -3, 0.6]], pedras: [[80, 2.6, 0.9]], feijoes: [[30, 2], [66, 2]], pontos: [0, 28, 62] },
  { nome: 'Corredeira', setas: [[10, 0], [50, 2]], saltos: [[98, 7]], linha: [[0, 4, 9], [0, -16, 8.5], [9, -32, 8.5], [0, -50, 8.5], [-10, -66, 8.5], [-2, -84, 9], [-2, -98, 10]], corredeiras: [[14, 40, 1.9], [52, 84, 2.2]], pedras: [[24, -2.2, 0.9], [33, 2.2, 0.9], [47, 0, 0.9, 2.4, 6], [60, -2.3, 0.9], [70, 2.2, 0.9], [80, -1.8, 0.8]], espinhos: [[92, 2.4, 0.6]], feijoes: [[20, 1.5], [48, -2], [76, 0]], pontos: [0, 44, 86] },
  { nome: 'Jacarés', cercas: [[38, 46, 1], [70, 77, -1]], linha: [[0, 4, 10], [0, -16, 10], [-10, -34, 10], [-2, -52, 10], [10, -66, 10], [8, -88, 10]], jacares: [[18, 0, 0.75, 3.2, 9], [32, 0, 0.75, 3.2, 8], [50, 0, 0.75, 3.2, 7.5], [66, 1.2, 0.75, 3, 8], [82, 0, 0.75, 3.2, 7]], pedras: [[41, -2.6, 0.9], [58, 2.6, 0.9]], feijoes: [[25, 0], [58, -1.5], [74, 1]], pontos: [0, 27, 56, 74] },
  { nome: 'Aperto', linha: [[0, 4, 9], [0, -12, 5.2], [7, -22, 5], [13, -34, 5.2], [6, -48, 7], [-3, -58, 5], [-3, -72, 5], [6, -86, 5.4], [6, -102, 9]], espinhos: [[52, -2.5, 0.5], [60, 2.6, 0.5]], ventos: [[18, 34, 1.3, 5], [70, 88, -1.3, 4.6]], feijoes: [[30, 0], [56, 0.5], [86, 0]], pontos: [0, 26, 54, 84] },
  { nome: 'Rio do caos', linha: [[0, 4, 10], [0, -16, 9], [10, -32, 9], [4, -50, 9], [-9, -62, 9], [-9, -80, 8], [3, -94, 9], [3, -118, 10]], corredeiras: [[40, 62, 1.8], [96, 112, 1.6]], redemoinhos: [[24, 1.8, 3.2, 3.8], [88, -1.4, 3.2, 3.8]], jacares: [[36, 0, 0.75, 2.9, 8], [76, 0, 0.75, 2.9, 7.5], [122, 0, 0.75, 3.2, 7]], espinhos: [[14, 2.6, 0.6], [50, -2.6, 0.6], [58, 2.4, 0.6], [100, 2.5, 0.6], [110, -2.5, 0.6]], pedras: [[68, 0, 0.9, 2.4, 5]], ventos: [[62, 80, 1.1, 4.4]], feijoes: [[30, -2], [66, 1], [94, 0], [116, 1]], pontos: [0, 30, 64, 94, 114] },
  { nome: 'Toboágua', linha: [[0, 4, 10.5], [0, -16, 10.5], [9, -32, 10.5], [9, -52, 10.5], [-4, -68, 10.5], [-4, -88, 10.5], [4, -104, 10.5], [4, -122, 11]], setas: [[12, 0], [52, -2], [92, 2]], saltos: [[38, 8], [80, 8]], barras: [[25, -1.8, 1.6, 5], [63, 1.8, 1.6, -5], [106, -1.8, 1.6, 4.4]], espinhos: [[72, -3, 0.6]], feijoes: [[31, 2.5], [68, -2], [99, 0]], pontos: [0, 30, 56, 96] },
  { nome: 'Liquidificador', linha: [[0, 4, 11.5], [0, -18, 11.5], [-10, -34, 11.5], [-8, -54, 11.5], [5, -70, 11.5], [5, -92, 11.5], [-3, -108, 11.5], [-3, -126, 11.5]], barras: [[16, -2.2, 1.8, 5], [30, 2.2, 1.8, -4.5], [49, -2.2, 1.8, 4.5], [68, 2.2, 1.8, -4], [84, -2.2, 1.9, 4]], cercas: [[36, 44, -1], [36, 44, 1], [72, 79, 1], [102, 110, -1]], redemoinhos: [[58, 0, 3.2, 3.2]], jacares: [[113, 0, 0.75, 3.4, 8]], saltos: [[92, 7]], setas: [[89, 0]], feijoes: [[23, 0], [54, 2], [76, -2], [106, 1]], pontos: [0, 22, 52, 74, 101] }
]
// Curva suave pelos pontos, com um ponto a cada meio metro
const rios = new Map()
export function rioDe(f) {
  if (rios.has(f)) return rios.get(f)
  const P = f.linha, c = []
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, d, e] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]
    for (let k = 0; k < 60; k++) { const t = k / 60; c.push([0, 1, 2].map(q => 0.5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t ** 3))) }
  }
  c.push(P.at(-1).slice())
  const r = [[...c[0], 0]]
  let falta = 0.5
  for (let i = 1; i < c.length; i++) { const d = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); falta -= d; if (falta <= 0) { r.push([...c[i], 0]); falta += 0.5 } }
  r.forEach((q, i) => { const a = r[Math.max(0, i - 1)], b = r[Math.min(r.length - 1, i + 1)]; q[3] = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) }) // direção 0 = para -z
  const rio = { r, L: (r.length - 1) / 2 }
  rios.set(f, rio)
  return rio
}
// Lugar no rio: s metros para a frente, lat metros para a direita
export function lugar(f, s, lat = 0) {
  const { r } = rioDe(f), i = Math.max(0, Math.min(r.length - 1, Math.round(s * 2))), [x, z, larg, dir] = r[i]
  return { x: x + Math.cos(dir) * lat, z: z - Math.sin(dir) * lat, larg, dir }
}
export function ondeNoRio(f, x, z, perto) { // perto = índice de onde estava
  const { r } = rioDe(f), de = perto === undefined ? 0 : Math.max(0, perto - 16), ate = perto === undefined ? r.length - 1 : Math.min(r.length - 1, perto + 16)
  let i = de, menor = Infinity
  for (let k = de; k <= ate; k++) { const d = (r[k][0] - x) ** 2 + (r[k][1] - z) ** 2; if (d < menor) { menor = d; i = k } }
  const [cx, cz, larg, dir] = r[i]
  return { i, s: i / 2, lat: (x - cx) * Math.cos(dir) - (z - cz) * Math.sin(dir), larg, dir }
}
export const anguloDaBarra = (seg, t) => t / seg * Math.PI * 2
export function coisaEm(f, [s, lat, , vai = 0, seg = 1], t) { return lugar(f, s, lat + (vai ? Math.sin(t / seg * Math.PI * 2) * vai : 0)) }
export const VOO = 1.15 // segundos no ar
export const ventoAgora = ([, , forca, seg], t) => forca * Math.max(0, Math.min(1, Math.sin(t / seg * Math.PI * 2) * 2 + 0.6))

export const assento = (i, q) => q === 1 ? [0, 0] : [Math.sin(i / q * Math.PI * 2 + Math.PI / q), Math.cos(i / q * Math.PI * 2 + Math.PI / q)].map(v => v * 1.2)
// Cada um fica agarrado na borda, virado para o meio, com o bumbum para fora: só dá para balançar até BALANCO para cada lado. Sozinho, gira à vontade.
export const BALANCO = 1.35
const volta = a => Math.atan2(Math.sin(a), Math.cos(a)), prende = (v, m) => Math.max(-m, Math.min(m, v))
export const paraOMeio = (i, q) => q === 1 ? 0 : Math.atan2(...assento(i, q))
// Quanto girar (-1 a 1) para empurrar a boia na direção quer, ou o mais perto disso que o lugar deixa
export function mira(j, i, quer) {
  const q = j.g.length, d = j.a + j.g[i].dir
  if (q === 1) return prende(-volta(quer - d) * 3, 1)
  const meio = paraOMeio(i, q)
  return prende(-(prende(volta(quer - j.a - meio), BALANCO) - volta(j.g[i].dir - meio)) * 3, 1)
}
export function novoJogo(f, ids) {
  const j = { x: 0, z: 0, vx: 0, vz: 0, a: 0, va: 0, i: 0, ck: 0, furos: 0, espera: 0, t: 0, venceu: false, comidos: 0, ar: 0, sa: 0, la: 0, turbo: false, g: ids.map(id => ({ id, dir: 0, gas: 1, susto: 0, solta: false, tapa: 0 })) }
  voltar(j, f)
  return j
}
export function voltar(j, f) {
  const s = f.pontos[j.ck] + (j.ck ? 1.5 : 3), o = lugar(f, s)
  Object.assign(j, { x: o.x, z: o.z, vx: 0, vz: 0, a: o.dir, va: 0, i: Math.round(s * 2), espera: 0, ar: 0, turbo: false })
  j.g.forEach((p, i) => Object.assign(p, { dir: paraOMeio(i, j.g.length), gas: 1, susto: 0, solta: false }))
  ;(f.feijoes ?? []).forEach(([s], k) => { if (s > f.pontos[j.ck]) j.comidos &= ~(1 << k) })
}
const girar = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)]

// Um pedacinho de tempo. mexe: id -> [giro (-1 a 1, 1 = direita), pum, tapa]. Devolve o que aconteceu.
export function passo(j, mexe, f, dt) {
  const fatos = [], q = j.g.length
  if (j.venceu) { j.x += j.vx * dt; j.z += j.vz * dt; j.vx *= 1 - dt; j.vz *= 1 - dt; return fatos }
  j.t += dt
  if (j.espera > 0) { j.espera -= dt; if (j.espera <= 0) { voltar(j, f); fatos.push('voltou') } return fatos }
  if (j.ar > 0) { // voando por cima da terra
    const d = Math.min(dt, j.ar); j.ar -= dt; j.sa += j.salto / VOO * d
    const o = lugar(f, j.sa, j.la); Object.assign(j, { x: o.x, z: o.z, i: Math.round(j.sa * 2), vx: -Math.sin(o.dir) * 3.4, vz: -Math.cos(o.dir) * 3.4 }); j.a += j.va * d
    for (const p of j.g) p.solta = false
    if (j.ar <= 0) { j.ar = 0; fatos.push('splash') }
    return fatos
  }
  const forca = 4.4 / q ** 0.8
  j.g.forEach((p, i) => {
    const [giro = 0, pum = 0, tapa = 0] = mexe[p.id] ?? [], [ax, az] = girar(...assento(i, q), j.a)
    p.susto = Math.max(0, p.susto - dt); p.tapa = Math.max(0, p.tapa - dt)
    p.dir = volta(p.dir - giro * GIRO * dt)
    if (q > 1) { const m = paraOMeio(i, q); p.dir = m + prende(volta(p.dir - m), BALANCO) }
    const querSoltar = !!pum && !p.susto
    if (querSoltar && !p.solta && p.gas > 0.08) fatos.push('pum')
    p.solta = querSoltar && (p.solta ? p.gas > 0 : p.gas > 0.08)
    let empurra = 0
    if (p.solta) {
      p.gas -= GASTA * dt; empurra = forca
      if (p.gas <= 0) { p.gas = 0; p.solta = false; p.susto = 1.6; fatos.push(['surpresa', i]) }
    } else if (!p.susto) p.gas = Math.min(1, p.gas + ENCHE * dt)
    if (tapa && !p.tapa && !p.susto && q > 1) { // tapa em quem está do lado: a pessoa solta um de susto
      p.tapa = 2.5
      const k = (i + 1) % q, alvo = j.g[k], [bx, bz] = girar(...assento(k, q), j.a), w = j.a + alvo.dir
      alvo.dir += (i % 2 ? 1 : -1) * 0.9
      empurrar(j, -Math.sin(w) * 1.5, -Math.cos(w) * 1.5, bx, bz, 1)
      fatos.push(['tapa', k])
    }
    if (empurra) { const w = j.a + p.dir; empurrar(j, -Math.sin(w) * empurra, -Math.cos(w) * empurra, ax, az, dt) }
  })
  const o = ondeNoRio(f, j.x, j.z, j.i), fx = -Math.sin(o.dir), fz = -Math.cos(o.dir), lx = Math.cos(o.dir), lz = -Math.sin(o.dir)
  j.i = o.i
  let corre = 0.35 // o rio sempre puxa um pouquinho
  for (const [de, ate, v] of f.corredeiras ?? []) if (o.s > de && o.s < ate) corre = v
  let ex = fx * corre, ez = fz * corre // velocidade da água
  for (const v of f.ventos ?? []) if (o.s > v[0] && o.s < v[1]) { const k = ventoAgora(v, j.t); j.vx += lx * k * dt; j.vz += lz * k * dt }
  for (const [s, lat, r, v] of f.redemoinhos ?? []) {
    const c = lugar(f, s, lat), dx = j.x - c.x, dz = j.z - c.z, d = Math.hypot(dx, dz)
    if (d < r && d > 0.05) { const k = v * (1 - d / r); ex += (dz / d * k - dx / d * k * 0.35); ez += (-dx / d * k - dz / d * k * 0.35); j.va += k * 0.7 * dt }
  }
  let noTurbo = false
  for (const [s, lat] of f.setas ?? []) { const c = lugar(f, s, lat); if (Math.hypot(j.x - c.x, j.z - c.z) < 1.9) { noTurbo = true; if (j.vx * fx + j.vz * fz < 6) { j.vx += fx * 13 * dt; j.vz += fz * 13 * dt } } }
  if (noTurbo && !j.turbo) fatos.push('turbo')
  j.turbo = noTurbo
  for (const [s, tam] of f.saltos ?? []) if (o.s >= s && o.s < s + 1.5) { Object.assign(j, { ar: VOO, sa: o.s, la: prende(o.lat, o.larg / 2 - RAIO - 0.2), salto: s + tam + 0.8 - o.s }); fatos.push('pulou'); return fatos }
  const arrasto = 1 - Math.exp(-0.95 * dt)
  j.vx += (ex - j.vx) * arrasto; j.vz += (ez - j.vz) * arrasto; j.va *= Math.exp(-1.7 * dt)
  j.x += j.vx * dt; j.z += j.vz * dt; j.a += j.va * dt

  const bater = (nx, nz, fundo, quica) => { // n aponta para fora do obstáculo
    j.x += nx * fundo; j.z += nz * fundo
    const v = j.vx * nx + j.vz * nz
    if (v < 0) { j.vx -= (1 + quica) * v * nx; j.vz -= (1 + quica) * v * nz; j.va += (j.vx * nz - j.vz * nx) * 0.18; if (v < -0.8) fatos.push('bateu') }
  }
  const furar = () => { j.furos++; j.espera = 1.9; for (const p of j.g) p.solta = false; fatos.push('furou'); return fatos }
  const n = ondeNoRio(f, j.x, j.z, j.i), sobra = Math.abs(n.lat) + RAIO - n.larg / 2
  if (sobra > -0.3 && (f.cercas ?? []).some(([de, ate, lado]) => n.s > de && n.s < ate && lado === Math.sign(n.lat))) return furar()
  for (const [s, lat, meio, seg] of f.barras ?? []) { const c = lugar(f, s, lat), g = anguloDaBarra(seg, j.t), ux = Math.cos(g), uz = -Math.sin(g), k = prende((j.x - c.x) * ux + (j.z - c.z) * uz, meio); if (Math.hypot(j.x - c.x - ux * k, j.z - c.z - uz * k) < RAIO + 0.2) return furar() }
  for (const [s, tam] of f.saltos ?? []) if (n.s >= s + 1.5 && n.s < s + tam) bater(-Math.sin(n.dir), -Math.cos(n.dir), s + tam - n.s, 0.3) // por trás a terra segura
  if (sobra > 0) { const s = -Math.sign(n.lat); bater(Math.cos(n.dir) * s, -Math.sin(n.dir) * s, sobra, 0.45) }
  if (n.s <= 0.5 && n.i === 0) { const atras = (j.x - rioDe(f).r[0][0]) * Math.sin(n.dir) + (j.z - rioDe(f).r[0][1]) * Math.cos(n.dir); if (atras > 0) bater(-Math.sin(n.dir), -Math.cos(n.dir), atras, 0.3) }
  for (const a of f.pedras ?? []) { const c = coisaEm(f, a, j.t), dx = j.x - c.x, dz = j.z - c.z, d = Math.hypot(dx, dz) || 1, fundo = RAIO + a[2] - d; if (fundo > 0) bater(dx / d, dz / d, fundo, 0.6) }
  for (const a of [...f.espinhos ?? [], ...f.jacares ?? []]) { const c = coisaEm(f, a, j.t); if (Math.hypot(j.x - c.x, j.z - c.z) < RAIO + a[2] - 0.12) return furar() }
  ;(f.feijoes ?? []).forEach(([s, lat], k) => { if (j.comidos & 1 << k) return; const c = lugar(f, s, lat); if (Math.hypot(j.x - c.x, j.z - c.z) < RAIO + 0.5) { j.comidos |= 1 << k; for (const p of j.g) { p.gas = 1; p.susto = 0 } fatos.push('feijao') } })
  if (j.ck < f.pontos.length - 1 && n.s > f.pontos[j.ck + 1]) { j.ck++; fatos.push('salvou') }
  if (n.s >= rioDe(f).L - 1) { j.venceu = true; fatos.push('venceu') }
  return fatos
}
function empurrar(j, fx, fz, rx, rz, dt) { j.vx += fx * dt; j.vz += fz * dt; j.va += (rz * fx - rx * fz) * 0.62 * dt }
