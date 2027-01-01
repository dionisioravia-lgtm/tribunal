// Contas do Ninho Caótico, sem tela. O percurso vai para -z. Retângulos são [x menor, z menor, x maior, z maior].
// piso: onde dá para pisar | pedras [x, z, raio]: baixas, o ninho passa por cima | muros: altos, barram tudo
// toras [x menor, z, x maior]: troncos no chão, só passa pulando | rolantes [x menor, x maior, z de onde vem, z até onde vai, segundos, quantas]: troncos rolando na direção de vocês
// vão entre dois pedaços de piso: também só pulando
// tomates [x, z, raio, vai, seg]: rolam de lado | ventos [retângulo, força x, força z, seg] | volta: pontos salvos
export const FASES = [
  { nome: 'Passeio', piso: [[-5, -34, 5, 4]], pedras: [[0, -10, 0.8], [-2.6, -19, 0.8], [2.6, -19, 0.8], [0, -25, 0.8]], toras: [[-5, -4, 5]], volta: [[0, 0], [0, -15]], fim: [0, -31] },
  { nome: 'Portões', piso: [[-5, -42, 5, 4]], muros: [[-5, -10, 1, -9], [-1, -19, 5, -18], [-0.5, -28, 0.5, -27], [-5, -35, -1.9, -34], [1.9, -35, 5, -34]], volta: [[0, 0], [0, -14], [0, -23.5]], fim: [0, -39] },
  { nome: 'Ponte dupla', piso: [[-4, -7, 4, 4], [-2.5, -20, -0.8, -7], [0.8, -20, 2.5, -7], [-4, -26, 4, -20], [-2.9, -38, -1.3, -26], [1.3, -38, 2.9, -26], [-4, -46, 4, -38]], volta: [[0, 0], [0, -23]], fim: [0, -43] },
  { nome: 'Fila indiana', piso: [[-4, -6, 4, 4], [-1.1, -18, 1.1, -6], [-4, -24, 4, -18], [-1.1, -36, 1.1, -24], [-4, -44, 4, -36]], pedras: [[-2.4, -21, 0.7], [2.4, -21, 0.7]], toras: [[-1.1, -12, 1.1], [-1.1, -30, 1.1]], volta: [[0, 0], [0, -20.5]], fim: [0, -41] },
  { nome: 'Tomatal', piso: [[-5, -44, 5, 4]], tomates: [[0, -8, 0.55, 4, 7], [0, -13.5, 0.55, 4, 6.4], [0, -24, 0.55, 4, 6.2], [0, -29.5, 0.55, -4, 6], [0, -35, 0.6, 4, 5.6]], toras: [[-5, -21.6, 5]], volta: [[0, 0], [0, -18.5]], fim: [0, -41] },
  { nome: 'Ventania', piso: [[-3, -14, 3, 4], [-2.5, -27, -0.8, -14], [0.8, -27, 2.5, -14], [-3, -46, 3, -27]], pedras: [[0, -36, 0.7]], ventos: [[[-3, -12, 3, -4], 6, 0, 5], [[-3, -26, 3, -16], 0, 4.5, 5], [[-3, -41, 3, -32], -6.5, 0, 4]], volta: [[0, 0], [0, -29.5]], fim: [0, -43.5] },
  { nome: 'Zigue-zague', piso: [[-1.7, -13, 1.7, 4], [-1.7, -13, 9, -9.6], [5.6, -25, 9, -9.6], [-3.4, -25, 9, -21.6], [-3.4, -40, 0, -21.6]], pedras: [[7.3, -17, 0.5]], tomates: [[2.8, -23.3, 0.45, 1.6, 3.4]], toras: [[-3.4, -32, 0]], volta: [[0, 0], [3.6, -11.3], [7.3, -20.8], [-1.7, -26]], fim: [-1.7, -37] },
  { nome: 'Tudo junto', piso: [[-4, -12, 4, 4], [-2.6, -24, -0.9, -12], [0.9, -24, 2.6, -12], [-4, -40, 4, -24], [-1.2, -52, 1.2, -40], [-4, -62, 4, -52]], muros: [[-4, -7, -1.7, -6], [1.7, -7, 4, -6]], tomates: [[0, -30, 0.55, 3, 6.2], [0, -34.5, 0.55, -3, 5.8]], toras: [[-1.2, -46, 1.2]], ventos: [[[-4, -23, 4, -14], 5, 0, 5], [[-4, -50, 4, -42], 0, 4, 4.5]], volta: [[0, 0], [0, -26.5], [0, -37.5], [0, -54]], fim: [0, -59.5] },
  { nome: 'Pula-tora', piso: [[-4, -46, 4, 4]], toras: [[-4, -5, 4], [-4, -10.5, 4], [-4, -20, 4], [-4, -24, 4], [-4, -28, 4], [-4, -37, 4]], volta: [[0, 0], [0, -15], [0, -32.5]], fim: [0, -43] },
  { nome: 'Ilhas', piso: [[-4, -5, 4, 4], [-4, -12, 4, -6.4], [-4, -18, 4, -13.4], [-3, -25, 3, -19.4], [-3, -31, 3, -26.4], [-3, -37, 3, -32.4], [-4, -47, 4, -38.4]], volta: [[0, 0], [0, -9.2], [0, -22.2], [0, -34.7]], fim: [0, -44] },
  { nome: 'Rolo compressor', piso: [[-4, -50, 4, 4]], rolantes: [[-4, 4, -19, -3.5, 9, 2], [-4, 4, -42, -26, 7.5, 2]], volta: [[0, 0], [0, -22.5]], fim: [0, -47] },
  { nome: 'Loucura total', piso: [[-4, -9, 4, 4], [-4, -17, 4, -10.4], [-1.3, -27, 1.3, -17], [-4, -34, 4, -27], [-4, -52, 4, -35.4], [-4, -64, 4, -53.4]], toras: [[-4, -5.5, 4], [-1.3, -22, 1.3], [-4, -59, 4]], rolantes: [[-4, 4, -51, -40.5, 7, 1]], ventos: [[[-4, -26, 4, -19], 4, 0, 5]], tomates: [[0, -31.8, 0.5, 3, 6.5]], volta: [[0, 0], [0, -13.7], [0, -29], [0, -38], [0, -55.6]], fim: [0, -62] }
]
export const ALTURA = 1, BRACO = { solto: 1.25, max: 2.5 }, NINHO = 0.62, CORPO = 0.4
const VEL = 4.3, TETO = 0.62, PULO = 5.6, PESO = 16, TORA = 0.18, SALTA = 0.35 // pulo: 0,7 s no ar; acima de 0,35 m passa por cima da tora

const lim = (v, a, b) => Math.max(a, Math.min(b, v))
const dentro = (r, x, z, folga = 0) => x > r[0] - folga && x < r[2] + folga && z > r[1] - folga && z < r[3] + folga
export const noPiso = (f, x, z) => f.piso.some(r => dentro(r, x, z, 0.22))
export const tomateEm = ([x, z, r, vai, seg], t) => ({ x: x + Math.sin(t * Math.PI * 2 / seg) * vai, z, r })
export const rolantesEm = ([, , z0, z1, seg, n], t) => [...Array(n)].map((_, i) => z0 + ((t / seg + i / n) % 1) * (z1 - z0))
export const ventoEm = ([, fx, fz, seg], t) => { const k = Math.max(0, Math.sin(t * Math.PI * 2 / seg)); return [fx * k, fz * k] }

function arrumar(j, f, ids) { // todos em volta do ninho, no ponto salvo
  const [x, z] = f.volta[j.ck]
  j.n = { x, z, vx: 0, vz: 0 }
  j.o = { x: 0, z: 0, vx: 0, vz: 0 }
  j.g = ids.map((id, i) => { const a = (i / ids.length) * Math.PI * 2 + (ids.length === 4 ? Math.PI / 4 : 0); return { id, x: x + Math.cos(a) * BRACO.solto, z: z + Math.sin(a) * BRACO.solto, vx: 0, vz: 0, y: 0, vy: 0 } })
  j.puxa = 0
}
export function novoJogo(f, ids) { const j = { t: 0, ck: 0, quebrados: 0, espera: 0, venceu: false }; arrumar(j, f, ids); return j }

function empurrar(p, raio, x, z, r) { // tira p de dentro de um círculo
  const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || 1e-6, falta = raio + r - d
  if (falta <= 0) return false
  p.x += dx / d * falta; p.z += dz / d * falta
  const v = (p.vx * dx + p.vz * dz) / d
  if (v < 0) { p.vx -= dx / d * v; p.vz -= dz / d * v }
  return true
}
function parede(p, raio, r) {
  if (dentro(r, p.x, p.z)) { // entrou de vez: sai pelo lado mais perto
    const l = [p.x - r[0], p.z - r[1], r[2] - p.x, r[3] - p.z], i = l.indexOf(Math.min(...l))
    if (i % 2) p.z = r[i]; else p.x = r[i]
  }
  return empurrar(p, raio, lim(p.x, r[0], r[2]), lim(p.z, r[1], r[3]), 0)
}

// Um pedacinho de tempo. mexe: id -> [x, z, pula] (tamanho até 1). Devolve o que aconteceu: 'quebrou' 'voltou' 'pulou' 'salvou' 'bateu' 'venceu'
export function passo(j, mexe, f, dt) {
  const fatos = [], { n, o, g } = j, q = g.length
  j.t += dt
  if (j.venceu) return fatos
  if (j.espera) {
    j.espera = Math.max(0, j.espera - dt)
    if (!j.espera) { arrumar(j, f, g.map(p => p.id)); fatos.push('voltou') }
    return fatos
  }
  for (const p of g) {
    const [mx, mz, pula] = mexe[p.id] ?? [0, 0]
    if (pula && !p.preso && p.y <= 0) { p.vy = PULO; fatos.push('pulou') }
    p.preso = pula // segurar o botão não pula de novo
    if (p.y > 0 || p.vy > 0) { p.vy -= PESO * dt; p.y += p.vy * dt; if (p.y <= 0) p.y = p.vy = 0 }
    const m = Math.max(1, Math.hypot(mx, mz))
    const k = Math.min(1, dt * 5.5)
    p.vx += (mx / m * VEL - p.vx) * k; p.vz += (mz / m * VEL - p.vz) * k
    p.x += p.vx * dt; p.z += p.vz * dt
  }
  for (const [i, p] of g.entries()) {
    for (const p2 of g.slice(i + 1)) if (empurrar(p, CORPO, p2.x, p2.z, CORPO)) empurrar(p2, CORPO, p.x, p.z, CORPO)
    for (const [x, z, r] of f.pedras ?? []) empurrar(p, CORPO, x, z, r)
    for (const r of f.muros ?? []) parede(p, CORPO, r)
    if (p.y < SALTA) {
      for (const [x0, z, x1] of f.toras ?? []) parede(p, CORPO, [x0, z - TORA, x1, z + TORA])
      for (const a of f.rolantes ?? []) for (const z of rolantesEm(a, j.t)) if (parede(p, CORPO, [a[0], z - TORA, a[1], z + TORA])) { p.vz = Math.sign(a[3] - a[2]) * 5; fatos.push('bateu') }
    }
    if (p.y < 1) for (const a of f.tomates ?? []) {
      const b = tomateEm(a, j.t), dx = p.x - b.x, dz = p.z - b.z
      if (empurrar(p, CORPO, b.x, b.z, b.r)) { const d = Math.hypot(dx, dz) || 1; p.vx += dx / d * 3.5; p.vz += dz / d * 3.5; fatos.push('bateu') }
    }
  }
  // O ninho é puxado pelos braços: esticou, puxa; apertou, empurra.
  let ax = 0, az = 0, mvx = 0, mvz = 0, sx = 0, sz = 0, puxa = 0
  for (const p of g) {
    const dx = p.x - n.x, dz = p.z - n.z, d = Math.hypot(dx, dz) || 1e-6, estica = d - BRACO.solto
    ax += dx / d * estica * 40 * 2 / q; az += dz / d * estica * 40 * 2 / q
    mvx += p.vx / q; mvz += p.vz / q
    sx += dx / d / q; sz += dz / d / q
    puxa += lim(estica / (BRACO.max - BRACO.solto), 0, 1) / q
  }
  j.puxa = puxa
  const vx = n.vx, vz = n.vz
  n.vx += (ax - 11 * (n.vx - mvx)) * dt; n.vz += (az - 11 * (n.vz - mvz)) * dt
  n.x += n.vx * dt; n.z += n.vz * dt
  for (const r of f.muros ?? []) if (parede(n, NINHO, r) && Math.hypot(n.vx - vx, n.vz - vz) > 1) fatos.push('bateu')
  for (const p of g) { // o braço tem limite
    const dx = p.x - n.x, dz = p.z - n.z, d = Math.hypot(dx, dz)
    if (d <= BRACO.max) continue
    p.x = n.x + dx / d * BRACO.max; p.z = n.z + dz / d * BRACO.max
    const fora = (p.vx * dx + p.vz * dz) / d
    if (fora > 0) { p.vx -= dx / d * fora; p.vz -= dz / d * fora }
  }
  // O ovo rola: fica para trás no tranco, foge para o lado onde ninguém segura, e ninho esticado vira prato raso.
  const lado = Math.hypot(sx, sz), tomba = lado > 0.3 ? (lado - 0.3) * 13 / lado : 0, fundo = 24 * (1 - 0.72 * puxa)
  let fx = -sx * tomba, fz = -sz * tomba
  // Um pulou e o outro não: o ninho tomba para o lado de quem está embaixo.
  const media = g.reduce((s, p) => s + p.y, 0) / q
  for (const p of g) { const dx = p.x - n.x, dz = p.z - n.z, d = Math.hypot(dx, dz) || 1, u = (p.y - media) / q * 23; fx -= dx / d * u; fz -= dz / d * u }
  for (const v of f.ventos ?? []) if (dentro(v[0], n.x, n.z)) { const [a, b] = ventoEm(v, j.t); fx += a; fz += b }
  o.vx += (fx - fundo * o.x - 3.2 * o.vx) * dt - (n.vx - vx) * 0.78
  o.vz += (fz - fundo * o.z - 3.2 * o.vz) * dt - (n.vz - vz) * 0.78
  o.x += o.vx * dt; o.z += o.vz * dt

  const caiu = g.findIndex(p => p.y <= 0 && !noPiso(f, p.x, p.z))
  if (caiu >= 0 || Math.hypot(o.x, o.z) > TETO) {
    j.quebrados++
    j.espera = 2.4
    j.caiu = caiu // -1: foi o ovo que rolou; senão, quem pisou fora
    fatos.push('quebrou')
    return fatos
  }
  const prox = f.volta.findIndex((c, i) => i > j.ck && Math.hypot(c[0] - n.x, c[1] - n.z) < 2.4)
  if (prox > 0) { j.ck = prox; fatos.push('salvou') }
  if (Math.hypot(f.fim[0] - n.x, f.fim[1] - n.z) < 1.8) { j.venceu = true; fatos.push('venceu') }
  return fatos
}
