// Contas da Briga Caótica: sem tela, dá para testar sozinho (teste-briga.html).
// Cada boneco são duas bolas presas uma na outra: h = bumbum e c = cabeça. Acordado, ele tenta ficar em pé; mole ou desmaiado, cai e rola.
// Tudo que se mexe no cenário sai só do relógio (t), então todo mundo vê igual.
export const LIMITE = 8, RH = 0.42, RC = 0.4, ALTO = 0.74, PONTOS = 3, SUBITA = 70, FIM = 130
export const ARMAS = [ // dor, força, quanto tempo deixa mole, quantas vezes dá pra usar, espera entre um golpe e outro
  { nome: 'Frigideira', dor: 55, forca: 7, mole: 0.9, usos: 4, espera: 0.75 },
  { nome: 'Martelão', dor: 30, forca: 15, mole: 1.2, usos: 4, espera: 1 },
  { nome: 'Peixe', dor: 13, forca: 6.5, mole: 0.45, usos: 12, espera: 0.3 },
  { nome: 'Bomba', dor: 45, forca: 14, mole: 1.3, usos: 1, espera: 0.5 },
  { nome: 'Picolé', dor: 8, forca: 4, mole: 0.2, usos: 4, espera: 0.7, gela: 2.6 }
]
export const BOTAO = { pulo: 1, esquerda: 2, direita: 4, cabecada: 8, levanta: 16, chute: 32, corre: 64 } // segurar o pulo andando também corre

// pisos: x, z = meio; l, p = tamanho; y = altura de cima; cai = segundo em que despenca; disco = raio (redondo)
const gelos = () => {
  const l = []
  for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) {
    const anel = Math.max(Math.abs(i), Math.abs(k)), ordem = (i * 37 + k * 91 + 700) % 13
    if (Math.abs(i) + Math.abs(k) < 6) l.push({ x: i * 2.1, z: k * 2.1, l: 2.1, p: 2.1, y: 0, cai: anel < 1 ? 0 : 10 + (3 - anel) * 20 + ordem * 1.4 })
  }
  return l
}
export const ARENAS = [
  { nome: 'Telhado', dica: 'O ventilador sopra de tempos em tempos!', pisos: [{ x: 0, z: 0, l: 14, p: 10, y: 0 }, { x: -5, z: -3, l: 3, p: 3, y: 1 }], postes: [[4.6, -3.2, 0.75, 2]], vento: [0, 1, 9, 8] },
  { nome: 'Gelo Fino', dica: 'Escorrega, e o gelo vai quebrando!', gelo: true, pisos: gelos() },
  { nome: 'Bolo Maluco', dica: 'O bolo gira. Pule a vela deitada!', pisos: [{ x: 0, z: 0, disco: 7, l: 14, p: 14, y: 0 }], giro: 0.38, postes: [[0, 0, 0.8, 3]], barra: [0, 0, 6.6, -3.6] },
  { nome: 'Navio', dica: 'O navio balança cada vez mais!', pisos: [{ x: 0, z: 0, l: 16, p: 8, y: 0 }], postes: [[0, 0, 0.45, 9]], balanco: [7, 0.27] },
  { nome: 'Chapa Quente', dica: 'Chapa vermelha queima o bumbum!', pisos: [{ x: 0, z: 0, l: 12.5, p: 10.5, y: 0 }], chapas: [[-3.1, -2.6], [3.1, -2.6], [-3.1, 2.6], [3.1, 2.6]] },
  { nome: 'Trem', dica: 'Olha a placa! Ela vem de um lado só.', pisos: [-8.1, 0, 8.1].map(x => ({ x, z: 0, l: 7, p: 6, y: 0 })), placa: [6.5, 15] }
]
const prende = (v, a, b) => Math.max(a, Math.min(b, v)), volta = a => Math.atan2(Math.sin(a), Math.cos(a))
export const inclina = (f, t) => f.balanco ? Math.sin(t / f.balanco[0] * Math.PI * 2) * Math.min(f.balanco[1], 0.07 + t * 0.005) : 0
export const pisoDesce = (q, t) => q.cai && t > q.cai ? -9 * (t - q.cai) ** 2 : 0
export const chapaQuente = (i, t) => { const k = (t + (i === 1 || i === 2 ? 4 : 0)) % 8; return k > 5.4 ? 2 : k > 3.9 ? 1 : 0 } // 1 = esquentando (aviso), 2 = queima
export const ventoDe = (f, t) => { if (!f.vento) return 0; const k = t % f.vento[3]; return k > f.vento[3] - 2.4 ? 1 : k > f.vento[3] - 3.6 ? 0.1 : 0 }
export const barraDe = (f, t) => f.barra[3] ? t * (Math.PI * 2 / f.barra[3]) * Math.min(1.5, 0.6 + t * 0.008) : 0
// A placa do trem vem da direita para a esquerda e pega só metade da largura: lado -1 = fundo, 1 = frente
export const placaDe = (f, t) => { const n = Math.floor(t / f.placa[0]), k = t - n * f.placa[0]; return { lado: (n * 7 + 1) % 3 ? 1 : -1, x: 30 - k * f.placa[1], vem: n > 0 } }

// Altura do chão embaixo de um ponto, ou -Infinity
export function chaoEm(f, x, z, t) {
  let alto = -Infinity
  for (const q of f.pisos) {
    if (q.cai && t > q.cai + 0.15) continue
    if (q.disco ? Math.hypot(x - q.x, z - q.z) > q.disco : Math.abs(x - q.x) > q.l / 2 || Math.abs(z - q.z) > q.p / 2) continue
    alto = Math.max(alto, q.y + x * Math.tan(inclina(f, t)))
  }
  return alto
}

export function novaRodada(arena, ids, semente = 1) {
  const f = ARENAS[arena], n = ids.length, r = f.pisos.length === 3 ? [8, 2] : arena === 3 ? [6, 2.6] : [4, 3.3]
  return {
    arena, t: 0, s: semente, acaso: semente % 97, caixa: 4, bomba: SUBITA, fim: null, ar: [],
    g: ids.map((id, i) => {
      const a = i / n * Math.PI * 2 + 0.4, x = arena === 5 ? [-9, 9, 0, -7, 7, 1.5, -10, 10][i] : Math.cos(a) * r[0], z = Math.sin(a) * r[1], y = Math.max(0, chaoEm(f, x, z, 0)) + RH
      return { id, h: [x, y, z], c: [x, y + ALTO, z], hv: [0, 0, 0], cv: [0, 0, 0], dir: Math.atan2(-x, -z), dor: 0, calma: 0, sono: 0, quedas: 0, mole: 0, tonus: 1, gira: 0, folego: 1, chao: true, soco: [0, 0], segura: [0, 0], pausa: [0, 0], forte: [1, 1], bat: [new Set(), new Set()], pega: [null, null], alca: 0, apertou: 0, sobe: 0, subir: [0, 0], chute: 0, cab: 0, voa: 0, preso: 0, gelo: 0, espera: 0, fora: false, antes: 0, bateu: null, torta: 2, mira: [x, z], por: -1, porEm: -9 }
    })
  }
}
const acaso = j => { j.s = (j.s * 16807) % 2147483647; return j.s / 2147483647 }
const meio = p => [(p.h[0] + p.c[0]) / 2, (p.h[1] + p.c[1]) / 2, (p.h[2] + p.c[2]) / 2]
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const frente = p => [Math.sin(p.dir), 0, Math.cos(p.dir)]
const jogar = (p, v, parte = 0) => { for (let i = 0; i < 3; i++) { p.hv[i] += v[i] * (parte > 0 ? 0.55 : 1); p.cv[i] += v[i] * (parte < 0 ? 0.55 : 1) } }
export const acordado = p => !p.fora && p.sono <= 0 && p.gelo <= 0

// ---------- Mãos ----------
// Cada mão (0 = esquerda, 1 = direita) segura uma coisa: ['a', arma] | ['p', pessoa, 1 = pela cabeça] | ['m', piso, x, z] = pendurado na beirada
// Soco girando: a mão começa atrasada e varre até passar do corpo, no sentido do giro (gira = rad/s)
export const arco = (gira, soco) => prende(gira, -10, 10) * (prende((0.3 - soco) / 0.24, 0, 1) * 0.16 - 0.08)
const LADO = [1, -1], BIT = [2, 4]
function largarMao(j, i, k) { const g = j.g[i].pega[k]; j.g[i].pega[k] = null; if (g?.[0] === 'a' && j.ar[g[1]]) j.ar[g[1]].de = -1 }
function largar(j, i) { largarMao(j, i, 0); largarMao(j, i, 1) }
export const maosEm = (p, i) => p.pega.filter(g => g?.[0] === 'p' && g[1] === i).length
// os dois se agarrando: só um ergue e puxa, senão um empurra o outro para sempre e os dois saem voando
const perdeu = (j, i, n) => { const p = j.g[i], q = j.g[n]; return maosEm(q, i) > 0 && (q.alca > p.alca || q.alca === p.alca && !!(q.antes & 16) && n < i) }
const donos = (j, i) => j.g.flatMap((q, k) => maosEm(q, i) ? [k] : [])
const livrar = (j, i) => { for (const q of j.g) for (const k of [0, 1]) if (q.pega[k]?.[0] === 'p' && q.pega[k][1] === i) q.pega[k] = null }
export const alturaPiso = (f, n, x, t) => f.pisos[n].y + x * Math.tan(inclina(f, t))
function paraFora(q, x, z) { // para que lado fica o vazio naquela beirada
  if (q.disco) { const d = Math.hypot(x - q.x, z - q.z) || 1; return [(x - q.x) / d, (z - q.z) / d] }
  return q.l / 2 - Math.abs(x - q.x) < q.p / 2 - Math.abs(z - q.z) ? [Math.sign(x - q.x), 0] : [0, Math.sign(z - q.z)]
}
function beirada(f, c, t) { // a beirada mais perto da cabeça de quem está caindo
  let perto = 1.15, achei = null
  f.pisos.forEach((q, n) => {
    if (q.cai && t > q.cai - 0.3) return
    let x, z
    if (q.disco) { const d = Math.hypot(c[0], c[2]); if (d < q.disco - 0.2) return; x = c[0] / d * q.disco; z = c[2] / d * q.disco } else { x = prende(c[0], q.x - q.l / 2, q.x + q.l / 2); z = prende(c[2], q.z - q.p / 2, q.z + q.p / 2); if (x === c[0] && z === c[2]) return }
    const y = alturaPiso(f, n, x, t), d = Math.hypot(c[0] - x, c[2] - z), [a, b] = paraFora(q, x, z)
    if (d < perto && c[1] < y + 1 && c[1] > y - 1.2 && chaoEm(f, x + a * 0.3, z + b * 0.3, t) === -Infinity) { perto = d; achei = ['m', n, x, z] }
  })
  return achei
}
// Alguém apanhou. quem = índice de quem bateu (-1 = cenário)
function apanhar(j, i, quem, dor, v, mole, fatos, parte = 0) {
  const p = j.g[i]
  if (p.fora) return
  jogar(p, p.sono > 0 && dor < 20 ? v.map(n => n * 0.3) : v, parte) // soco em quem dorme quase não empurra, senão não dá para pegar
  if (quem >= 0) { p.por = quem; p.porEm = j.t }
  if (p.sono > 0) return
  p.dor += dor; p.calma = 2.5; p.mole = Math.max(p.mole, mole); p.voa = 0
  if (mole > 0.3) largar(j, i)
  if (p.dor >= 100) { p.dor = 0; p.quedas++; p.sono = Math.min(7.5, 3 + p.quedas * 0.9); largar(j, i); fatos.push(['desmaiou', i]) }
}
function explodir(j, x, y, z, quem, fatos) {
  j.g.forEach((p, i) => {
    const m = meio(p), d = dist(m, [x, y, z])
    if (p.fora || d > 3.6) return
    const k = 1 - d / 5, dx = (m[0] - x) / (d || 1), dz = (m[2] - z) / (d || 1)
    apanhar(j, i, quem === i ? -1 : quem, ARMAS[3].dor * k * 1.3, [dx * 14 * k, 8 * k, dz * 14 * k], 1.3, fatos)
  })
  fatos.push(['bum', x, y, z])
}

// mexe: id -> [x, z, botões]. Devolve o que aconteceu: [nome, índice, ...]
export function passo(j, mexe, dt) {
  const f = ARENAS[j.arena], fatos = [], G = 21
  j.t += dt
  const t = j.t, ang = inclina(f, t), antesAng = inclina(f, t - dt), vento = ventoDe(f, t) === 1
  j.g.forEach((p, i) => {
    const [mx = 0, mz = 0, bot = 0] = mexe[p.id] ?? [], novo = bot & ~p.antes
    p.antes = bot
    if (p.fora) { // quem caiu mira e joga torta do céu
      p.torta = Math.max(0, p.torta - dt)
      p.mira[0] = prende(p.mira[0] + mx * 7 * dt, -12, 12); p.mira[1] = prende(p.mira[1] + mz * 7 * dt, -7, 7)
      if (novo & 6 && !p.torta && j.ar.length < 14) { p.torta = 4; j.ar.push({ t: 9, p: [p.mira[0], 9, p.mira[1]], v: [0, -3, 0], de: -1, usos: 1, pavio: 0, voou: i, r: 0 }); fatos.push(['torta', i]) }
      return
    }
    p.espera = Math.max(0, p.espera - dt); p.mole = Math.max(0, p.mole - dt); p.calma -= dt; p.sobe = Math.max(0, p.sobe - dt)
    for (const k of [0, 1]) p.pausa[k] = Math.max(0, p.pausa[k] - dt)
    if (p.calma < 0) p.dor = Math.max(0, p.dor - 7 * dt)
    if (p.gelo > 0) { p.gelo -= dt; if (novo) p.gelo -= 0.12; if (p.gelo <= 0) { p.gelo = 0; fatos.push(['quebrouGelo', i]) } }
    if (p.sono > 0) { p.sono -= dt; if (novo) p.sono -= 0.14; if (p.sono <= 0) { p.sono = 0; p.mole = 0; fatos.push(['acordou', i]); if (donos(j, i).some(d => j.g[d].alca > 0.5)) { livrar(j, i); jogar(p, [0, 4, 0]) } } }
    const livre = acordado(p), firme = livre && !p.mole && !p.voa, meus = donos(j, i), erguido = meus.some(d => j.g[d].alca > 0.5)
    const pend = p.pega.filter(g => g?.[0] === 'm'), gente = p.pega.find(g => g?.[0] === 'p')
    const forca = Math.hypot(mx, mz)
    p.tonus += prende((!livre ? 0 : p.mole > 0.25 ? 0.08 : p.mole ? 0.45 : 1) - p.tonus, -dt * 12, dt * 2.6) // força do corpo: some na pancada e volta aos poucos, cambaleando
    p.apertou = bot & 1 ? p.apertou + dt : 0
    const corre = (bot & 64 || p.apertou > 0.22) && forca > 0.2 && p.folego > 0 && !p.cansado && !pend.length
    p.folego = prende(p.folego + (pend.length ? pend.length > 1 ? -0.1 : -0.2 : corre ? -0.17 : gente && p.alca > 0.3 ? -0.1 : 0.24) * dt, 0, 1); if (p.folego <= 0.01) p.cansado = true; if (p.folego > 0.35) p.cansado = false
    const gasta = n => p.folego >= n * 0.5 && (p.folego = Math.max(0, p.folego - n), true)

    if (livre && meus.length) { // estão me segurando: dá para bater de volta, e apertar sem parar ajuda a escapar
      if (novo) p.preso -= 0.11
      p.preso -= dt * 0.2
      if (p.preso <= 0) { livrar(j, i); for (const d of meus) { const o = j.g[d], e = frente(o); jogar(o, [-e[0] * 3, 1, -e[2] * 3]); o.mole = 0.35 } fatos.push(['escapou', i]) }
    }
    // ---------- Braços para cima: levanta quem está na mão, ou só comemora ----------
    const pesa = gente && j.g[gente[1]], teto = pesa && perdeu(j, i, gente[1]) ? 0 : !pesa || !acordado(pesa) || maosEm(p, gente[1]) > 1 ? 1 : 0.45
    p.alca += prende((livre && bot & 16 && !erguido && !p.cansado && !pend.length ? teto : 0) - p.alca, -dt * 4, dt * (pesa ? 2.6 : 5))
    // ---------- Soltar o botão abre a mão. De braços erguidos, joga longe ----------
    for (const k of [0, 1]) {
      const g = p.pega[k]
      if (!g || g[0] === 'a' || bot & BIT[k] && livre) continue
      if (g[0] === 'p' && p.alca > 0.6 && livre) arremessarGente(j, i, g[1], forca > 0.2 ? 1 : 0.72, fatos); else largarMao(j, i, k)
    }
    if (pend.length && p.folego <= 0.01) largar(j, i)
    const preso = p.pega.find(g => g?.[0] === 'm')
    if (preso && novo & 1) { const [a, b] = paraFora(f.pisos[preso[1]], preso[2], preso[3]); largar(j, i); p.sobe = 0.55; p.subir = [-a, -b]; p.pausa = [0.3, 0.3]; p.folego = Math.max(0, p.folego - 0.15); for (const v of [p.hv, p.cv]) { v[0] = v[2] = 0; v[1] = 9.2 } fatos.push(['escalou', i]) }
    if (p.sobe > 0) for (const v of [p.hv, p.cv]) { v[0] += (p.subir[0] * 3.6 - v[0]) * dt * 9; v[2] += (p.subir[1] * 3.6 - v[2]) * dt * 9 }

    const dirAntes = p.dir
    if (livre && !preso) {
      if (forca > 0.1 && !p.cab) p.dir += volta(Math.atan2(mx, mz) - p.dir) * Math.min(1, dt * (p.mole ? 2 : gente ? 5 : 9))
      const e = frente(p)
      // ---------- Andar ----------
      const quer = erguido ? 0 : (corre ? 6.6 : 4.3) * (gente ? p.alca > 0.3 && acordado(j.g[gente[1]]) ? 0.45 : 0.72 : 1) * (meus.length ? 0.6 : 1) * (0.3 + 0.7 * p.tonus), giro = p.chao && f.giro ? f.giro : 0
      const sx = giro * p.h[2], sz = -giro * p.h[0], puxa = p.sobe > 0 || erguido ? 0 : Math.min(1, dt * (p.voa ? 0 : p.chao ? f.gelo ? 2 : 9 : 2.5))
      for (const [v, k] of [[p.hv, puxa], [p.cv, puxa * 0.6]]) { v[0] += (mx * quer + sx - v[0]) * k; v[2] += (mz * quer + sz - v[2]) * k } // o pé sai primeiro e a cabeça vem atrás
      // ---------- Golpes ----------
      if (firme && novo & 1 && p.chao && !erguido) { p.hv[1] = p.cv[1] = gente ? 6 : 7.9; p.chao = false; fatos.push(['pulou', i]) }
      for (const k of [0, 1]) {
        const arma = p.pega[k]?.[0] === 'a' ? j.ar[p.pega[k][1]] : null
        if (!firme || !(novo & BIT[k]) || p.pausa[k] || p.pega[k] && !arma) continue
        if (arma && (arma.t === 3 || bot & 16)) { arremessarArma(j, i, k, e, fatos); continue }
        if (bot & 16) continue // de braços erguidos a mão só agarra, sem socar
        p.soco[k] = 0.3; p.pausa[k] = arma ? ARMAS[arma.t].espera : 0.34; p.bat[k] = new Set([i]); p.forte[k] = p.cab > 0 ? 1.9 : corre ? 1.6 : 1; p.segura[k] = 0
        if (p.chao) { p.cv[0] += e[0] * 1.5; p.cv[2] += e[2] * 1.5 } // o corpo vai junto com o braço
        fatos.push([arma ? 'girou' : 'soco', i])
      }
      if (firme && novo & 32 && !p.espera && !erguido && gasta(0.3)) {
        p.espera = 0.75; p.bateu = new Set([i])
        if (!gente && (!p.chao || corre)) { p.voa = 0.55; jogar(p, [e[0] * 4.5, p.chao ? 4.5 : 1.5, e[2] * 4.5]); fatos.push(['voadora', i]) } else { p.chute = 0.3; fatos.push(['soco', i]) }
      }
      if (firme && novo & 8 && !p.espera && gasta(0.22)) { p.cab = 0.36; p.espera = 0.7; p.bateu = new Set([i]); fatos.push(['soco', i]) }
    } else if (!livre) { p.soco = [0, 0]; p.segura = [0, 0]; p.chute = p.cab = p.voa = 0 }
    if (livre) for (const k of [0, 1]) p.segura[k] = bot & BIT[k] ? p.segura[k] + dt : 0

    p.gira += (prende(volta(p.dir - dirAntes) / dt, -12, 12) - p.gira) * Math.min(1, dt * 14)

    // ---------- Acertar os outros ----------
    const e = frente(p), m = meio(p), r = [Math.cos(p.dir), 0, -Math.sin(p.dir)]
    const golpe = (ja, ponto, raio, dor, v, mole, parte, som, arma) => {
      j.g.forEach((q, k) => {
        if (q.fora || ja.has(k) || Math.min(dist(ponto, q.h), dist(ponto, q.c)) > raio + RC) return
        ja.add(k)
        if (arma) { arma.usos--; if (ARMAS[arma.t].gela && q.sono <= 0) { q.gelo = ARMAS[arma.t].gela; largar(j, k); fatos.push(['gelou', k]) } }
        apanhar(j, k, i, dor, v, mole, fatos, parte)
        fatos.push([som, k])
      })
    }
    for (const k of [0, 1]) {
      if (!(p.soco[k] > 0)) continue
      const g = p.pega[k], arma = g?.[0] === 'a' ? j.ar[g[1]] : null, l = LADO[k] * 0.2
      p.soco[k] -= dt
      if (p.soco[k] < 0.22 && p.soco[k] > 0.06) {
        const a = arma && ARMAS[arma.t], q = p.forte[k] * (1 + Math.min(0.5, Math.abs(p.gira) * 0.05)), g2 = p.dir + arco(p.gira, p.soco[k]), b = [Math.sin(g2), 0, Math.cos(g2)]
        const vai = [b[2] * p.gira * 0.3 + p.hv[0] * 0.3, 0, -b[0] * p.gira * 0.3 + p.hv[2] * 0.3] // o embalo do giro e da corrida vai junto na pancada
        if (a) golpe(p.bat[k], [m[0] + b[0] * 1.1 + r[0] * l, m[1] + 0.2, m[2] + b[2] * 1.1 + r[2] * l], 0.7, a.dor, [b[0] * a.forca + vai[0], a.forca * 0.35, b[2] * a.forca + vai[2]], a.mole, 1, arma.t === 0 ? 'bonk' : 'poc', arma)
        else golpe(p.bat[k], [m[0] + b[0] * 0.75 + r[0] * l, m[1] + 0.25, m[2] + b[2] * 0.75 + r[2] * l], 0.42, 9 * q, [b[0] * 3.3 * q - r[0] * l * 3 + vai[0], 1.1 * q, b[2] * 3.3 * q - r[2] * l * 3 + vai[2]], q > 1.3 ? 0.65 : 0.22, 1, q > 1.7 ? 'bonk' : 'poc')
      }
      if (p.soco[k] <= 0) { p.soco[k] = 0; if (arma && arma.usos <= 0) { j.ar[g[1]] = null; p.pega[k] = null; fatos.push(['quebrou', i]) } }
    }
    if (p.chute > 0) { p.chute = Math.max(0, p.chute - dt); if (p.chute < 0.22 && p.chute > 0.05) golpe(p.bateu, [p.h[0] + e[0] * 0.8, p.h[1] + 0.05, p.h[2] + e[2] * 0.8], 0.42, 12, [e[0] * 7, 2.4, e[2] * 7], 0.55, -1, 'poc') }
    if (p.cab > 0) { p.cab = Math.max(0, p.cab - dt); if (p.cab < 0.2) { const presa = gente && maosEm(p, gente[1]) > 1; for (const n of [0, 2]) p.cv[n] += e[n] * 42 * dt; golpe(p.bateu, [p.c[0] + e[0] * 0.3, p.c[1], p.c[2] + e[2] * 0.3], presa ? 0.55 : 0.34, presa ? 34 : 16, presa ? [e[0] * 1.5, 1, e[2] * 1.5] : [e[0] * 5.4, 2, e[2] * 5.4], 0.6, 1, 'bonk') } } // segurando com as duas mãos a cabeçada dói o dobro
    if (p.voa > 0) { p.voa -= dt; golpe(p.bateu, [p.h[0] + e[0] * 0.35, p.h[1], p.h[2] + e[2] * 0.35], 0.45, 20, [e[0] * 9.5, 3.4, e[2] * 9.5], 0.9, 0, 'poc'); if (p.voa <= 0) { p.voa = 0; p.mole = 0.55 } }
    // ---------- Agarrar: segurar o botão daquela mão ----------
    if (livre && !p.voa) for (const k of [0, 1]) {
      if (p.pega[k] || p.pausa[k] && p.sobe > 0 || p.segura[k] < (bot & 16 || p.pega[1 - k]?.[0] === 'm' ? 0.08 : 0.2) || p.soco[k] > 0) continue
      const amigo = p.pega[1 - k]?.[0] === 'm' && j.g.some((q, n) => n !== i && !q.fora && Math.min(dist(p.h, q.h), dist(p.h, q.c)) < 1.6) // pendurado por uma mão, a outra salva quem está caindo perto
      if (!p.chao && !amigo) { const b = !erguido && !gente && p.hv[1] < 3 && beirada(f, p.c, t); if (b) { p.pega[k] = b; p.mole = 0; if (!p.pega[1 - k]) fatos.push(['pendurou', i]); continue } }
      if (p.mole || erguido) continue
      const solto = p.pega[1 - k]?.[0] === 'm', mao = solto ? p.h : [m[0] + e[0] * 0.7 + r[0] * LADO[k] * 0.2, m[1], m[2] + e[2] * 0.7 + r[2] * LADO[k] * 0.2], outro = p.pega[1 - k]
      let perto = solto ? 1.6 : 1.1, alvo = null
      if (!gente && !solto) j.ar.forEach((a, n) => { if (!a || a.de >= 0 || a.t === 9 || a.voou >= 0) return; const d = Math.min(dist(mao, a.p), dist([mao[0], p.h[1], mao[2]], a.p)); if (d < perto + 0.2) { perto = d; alvo = ['a', n] } })
      if (!alvo) j.g.forEach((q, n) => { if (n === i || q.fora || outro?.[0] === 'p' && outro[1] !== n) return; const dh = Math.min(dist(mao, q.h), dist([mao[0], p.h[1], mao[2]], q.h)), dc = Math.min(dist(mao, q.c), dist([mao[0], p.c[1], mao[2]], q.c)) - 0.35, d = Math.min(dh, dc); if (d < perto) { perto = d; alvo = ['p', n, dc < dh ? 1 : 0] } })
      if (!alvo) continue
      p.pega[k] = alvo
      if (alvo[0] === 'a') { const a = j.ar[alvo[1]]; a.de = i; if (a.t === 3 && !a.pavio) a.pavio = 4 } else { const q = j.g[alvo[1]]; q.preso = Math.min(1, Math.max(0.5, q.preso) + 0.25); q.por = i; q.porEm = t }
      fatos.push(['pegou', i])
    }
    // ---------- Pendurado: as mãos prendem a cabeça na beirada e o corpo balança ----------
    const ganchos = []
    for (const k of [0, 1]) {
      const g = p.pega[k]
      if (g?.[0] !== 'm') continue
      const q = f.pisos[g[1]]
      if (f.giro) { const x = g[2]; g[2] += f.giro * g[3] * dt; g[3] -= f.giro * x * dt }
      if (q.cai && t > q.cai || Math.hypot(p.c[0] - g[2], p.c[2] - g[3]) > 2) { p.pega[k] = null; continue }
      ganchos.push(g)
    }
    for (const g of ganchos) {
      const [a, b] = paraFora(f.pisos[g[1]], g[2], g[3]), alvo = [g[2] + a * (RC + 0.1), alturaPiso(f, g[1], g[2], t) - 0.12, g[3] + b * (RC + 0.1)], n2 = 1 / ganchos.length
      for (let n = 0; n < 3; n++) { const k = ((alvo[n] - p.c[n]) * 300 - p.cv[n] * 24) * n2 * dt; p.cv[n] += k; p.hv[n] += k * 0.25 }
      p.dir += volta(Math.atan2(-a, -b) - p.dir) * Math.min(1, dt * 10)
    }
    // ---------- Ficar em pé: a cabeça é puxada para cima do bumbum ----------
    if (livre && !erguido && !ganchos.length) {
      const socando = Math.max(p.soco[0], p.soco[1]) > 0, torce = socando ? (p.soco[0] > p.soco[1] ? -0.07 : 0.07) : 0
      const firmeza = p.voa ? 0 : p.tonus * (meus.length ? 0.5 : 1), vai = p.hv[0] * e[0] + p.hv[2] * e[2], inclinado = p.cab > 0.2 ? -0.35 : socando ? 0.18 : p.alca > 0.3 && gente ? -0.12 : 0.03 + prende(vai * 0.03, -0.05, 0.2)
      const alvo = [p.h[0] + e[0] * inclinado + r[0] * torce, p.h[1] + ALTO, p.h[2] + e[2] * inclinado + r[2] * torce]
      for (let n = 0; n < 3; n++) { const k = ((alvo[n] - p.c[n]) * 165 - (p.cv[n] - p.hv[n]) * 9.5) * firmeza * dt; p.cv[n] += k * (n === 1 ? 1 : 0.75); if (n !== 1) p.hv[n] -= k * 0.25 }
      if (p.voa) { const d = [p.h[0] - e[0] * ALTO, p.h[1] + 0.12, p.h[2] - e[2] * ALTO]; for (let n = 0; n < 3; n++) p.cv[n] += ((d[n] - p.c[n]) * 120 - (p.cv[n] - p.hv[n]) * 12) * dt }
    }
    // ---------- Segurando alguém: a mão puxa o ponto onde pegou (cabeça ou bumbum) e o resto vem pendurado. De braços erguidos, vai para cima da cabeça ----------
    for (const qi of new Set(p.pega.flatMap(g => g?.[0] === 'p' ? [g[1]] : []))) {
      const q = j.g[qi], n2 = maosEm(p, qi), sobe = p.alca, k0 = p.pega[0]?.[0] === 'p' && p.pega[0][1] === qi ? 0 : 1, pelaCabeca = p.pega[k0][2] === 1
      if (q.fora || dist(m, meio(q)) > 2.9) { for (const k of [0, 1]) if (p.pega[k]?.[0] === 'p' && p.pega[k][1] === qi) p.pega[k] = null; continue }
      if (perdeu(j, i, qi)) continue
      const [o, v, o2, v2] = pelaCabeca ? [q.c, q.cv, q.h, q.hv] : [q.h, q.hv, q.c, q.cv], peso = 1 - 0.5 * sobe, longe = 0.85 - 0.75 * sobe, lado = n2 === 1 ? LADO[k0] * 0.25 * (1 - sobe) : 0
      const alvo = ganchos.length ? [p.h[0] - e[0] * 0.2, p.h[1] - 0.4, p.h[2] - e[2] * 0.2] : [p.c[0] + e[0] * longe + r[0] * lado, (pelaCabeca ? p.c[1] - 0.06 : p.h[1] + 0.3) * (1 - sobe) + (m[1] + 1.2) * sobe, p.c[2] + e[2] * longe + r[2] * lado]
      const mola = n2 > 1 ? 105 : 65, freio = n2 > 1 ? 13 : 9
      for (let n = 0; n < 3; n++) {
        const k = prende(((alvo[n] - o[n] * peso - o2[n] * (1 - peso)) * mola - (v[n] * peso + v2[n] * (1 - peso) - p.hv[n]) * freio) * dt, -2, 2)
        v[n] += k * 2 * peso; v2[n] += k * 2 * (1 - peso)
        const volta = p.chao ? n === 1 ? 0 : 0.3 : 1 // pé no chão aguenta o tranco; no ar os dois se puxam por igual
        p.hv[n] -= k * volta; p.cv[n] -= k * volta
      }
      if (sobe > 0.05) { const k = G * dt * Math.min(1, sobe * 2) / donos(j, qi).filter(d => j.g[d].alca > 0.05).length; q.hv[1] += k; q.cv[1] += k; if (!p.chao) { p.hv[1] -= k; p.cv[1] -= k } }
      if (sobe > 0.5) { const s = (q.c[0] - q.h[0]) * r[0] + (q.c[2] - q.h[2]) * r[2] < 0 ? -1 : 1; for (let n = 0; n < 3; n++) { const k = ((r[n] * s * ALTO - (q.c[n] - q.h[n])) * 30 - (q.cv[n] - q.hv[n]) * 3.5) * dt; q.cv[n] += k; q.hv[n] -= k } }
    }
  })
  // ---------- Corpo no mundo ----------
  j.g.forEach((p, i) => {
    if (p.fora) return
    const seguro = donos(j, i).some(d => j.g[d].alca > 0.5)
    let noChao = false
    for (const [o, v, r] of [[p.h, p.hv, RH], [p.c, p.cv, RC]]) {
      v[1] -= G * dt
      if (vento && o[1] < 6) { v[0] += f.vento[0] * f.vento[2] * dt; v[2] += f.vento[1] * f.vento[2] * dt }
      const vel = Math.hypot(...v); if (vel > 24) for (let n = 0; n < 3; n++) v[n] *= 24 / vel
      for (let n = 0; n < 3; n++) o[n] += v[n] * dt
    }
    const d = [0, 1, 2].map(n => p.c[n] - p.h[n]), tam = Math.hypot(...d) || 1, erro = (tam - ALTO) / tam // a vara entre as duas bolas
    for (let n = 0; n < 3; n++) { const k = d[n] * erro / 2; p.h[n] += k; p.c[n] -= k; p.hv[n] += k / dt * 0.8; p.cv[n] -= k / dt * 0.8 }
    for (const [o, v, r, cabeca] of [[p.h, p.hv, RH, false], [p.c, p.cv, RC, true]]) {
      for (const q of f.pisos) {
        if (q.cai && t > q.cai + 0.15) continue
        const topo = q.y + o[0] * Math.tan(ang), dx = o[0] - q.x, dz = o[2] - q.z
        const dentro = q.disco ? Math.hypot(dx, dz) <= q.disco : Math.abs(dx) <= q.l / 2 && Math.abs(dz) <= q.p / 2
        if (dentro && o[1] - r < topo && o[1] > topo - 0.55) {
          o[1] = topo + r
          if (v[1] < 0) { if (v[1] < -7 && !acordado(p)) fatos.push(['caiu', i]); if (v[1] < -11 && acordado(p)) p.mole = Math.max(p.mole, 0.45); v[1] = acordado(p) && !p.mole ? 0 : -v[1] * 0.25 }
          const desliza = f.gelo || p.gelo > 0 ? 0.35 : acordado(p) && !p.mole && !cabeca ? 0 : 5.5, sx = f.giro ? f.giro * o[2] : 0, sz = f.giro ? -f.giro * o[0] : 0
          v[0] += (sx - v[0]) * Math.min(1, desliza * dt); v[2] += (sz - v[2]) * Math.min(1, desliza * dt)
          if (ang) { v[0] -= Math.sin(ang) * (acordado(p) ? 17 : 13) * dt; o[1] += o[0] * (Math.tan(ang) - Math.tan(antesAng)) }
          if (!cabeca) noChao = true
        } else if (o[1] < topo && o[1] > topo - 2.2) { // bateu na lateral
          const fx = q.disco ? 0 : q.l / 2 + r - Math.abs(dx), fz = q.disco ? 0 : q.p / 2 + r - Math.abs(dz)
          if (q.disco) { const dd = Math.hypot(dx, dz), fundo = q.disco + r - dd; if (fundo > 0) { o[0] += dx / dd * fundo; o[2] += dz / dd * fundo } } else if (fx > 0 && fz > 0) { if (fx < fz) { o[0] += Math.sign(dx) * fx; v[0] = Math.max(0, v[0] * Math.sign(dx)) * Math.sign(dx) } else { o[2] += Math.sign(dz) * fz; v[2] = Math.max(0, v[2] * Math.sign(dz)) * Math.sign(dz) } }
        }
      }
      for (const [x, z, raio, alto] of f.postes ?? []) { const dx = o[0] - x, dz = o[2] - z, dd = Math.hypot(dx, dz) || 0.01, fundo = raio + r - dd; if (fundo > 0 && o[1] < alto && o[1] > -0.5) { o[0] += dx / dd * fundo; o[2] += dz / dd * fundo; const s = v[0] * dx / dd + v[2] * dz / dd; if (s < 0) { v[0] -= dx / dd * s * 1.3; v[2] -= dz / dd * s * 1.3 } } }
    }
    p.chao = noChao
    // ---------- Perigos ----------
    if (f.barra && !seguro) {
      const a = barraDe(f, t), ux = Math.cos(a), uz = -Math.sin(a), lado = Math.sign(f.barra[3])
      for (const o of [p.h, p.c]) for (const s of [1, -1]) { const k = (o[0] * ux + o[2] * uz) * s; if (k < 0.8 || k > f.barra[2]) continue; if (Math.hypot(o[0] - ux * s * k, o[2] - uz * s * k) < 0.22 + RH && o[1] - RH < 0.5 && !(p.barrado > t)) { p.barrado = t + 0.5; apanhar(j, i, -1, 14, [-uz * s * lado * -4.5, 4, ux * s * lado * -4.5], 0.8, fatos); fatos.push(['poc', i]) } }
    }
    if (f.chapas && p.chao) f.chapas.forEach(([x, z], k) => { if (chapaQuente(k, t) === 2 && Math.abs(p.h[0] - x) < 2.9 && Math.abs(p.h[2] - z) < 2.4 && !(p.queimado > t)) { p.queimado = t + 0.55; apanhar(j, i, -1, 17, [(acaso(j) - 0.5) * 4, 6.5, (acaso(j) - 0.5) * 4], 0.15, fatos); fatos.push(['queimou', i]) } })
    if (f.placa) { const q = placaDe(f, t); if (q.vem && Math.abs(p.h[0] - q.x) < 0.7 && p.h[2] * q.lado > -0.1 && p.h[1] > -1 && !(p.barrado > t)) { p.barrado = t + 0.8; apanhar(j, i, -1, 40, [-f.placa[1] * 0.95, 5, q.lado * 3.5], 1.5, fatos); fatos.push(['bonk', i]) } }
    if (p.h[1] < -6) {
      p.fora = true; largar(j, i)
      livrar(j, i)
      p.mira = [0, 0]; p.torta = 2
      fatos.push(['morreu', i, t - p.porEm < 6 ? p.por : -1])
    }
  })
  // ---------- Um boneco empurra o outro ----------
  for (let a = 0; a < j.g.length; a++) for (let b = a + 1; b < j.g.length; b++) {
    const p = j.g[a], q = j.g[b]
    if (p.fora || q.fora || maosEm(p, b) || maosEm(q, a)) continue
    for (const [o, v, r] of [[p.h, p.hv, RH], [p.c, p.cv, RC]]) for (const [o2, v2, r2] of [[q.h, q.hv, RH], [q.c, q.cv, RC]]) {
      const d = dist(o, o2) || 0.01, fundo = r + r2 - d
      if (fundo <= 0) continue
      for (let n = 0; n < 3; n++) { const k = (o[n] - o2[n]) / d * fundo * (n === 1 ? 0.25 : 0.5); o[n] += k; o2[n] -= k; v[n] += k * 9; v2[n] -= k * 9 }
    }
  }

  // ---------- Armas, bombas e tortas ----------
  if (t > j.caixa) { j.caixa = t + 7; if (j.ar.filter(a => a && a.t !== 9).length < 4) cairArma(j, f, acaso(j) * ARMAS.length | 0, 0, fatos) }
  if (t > j.bomba) { j.bomba = t + Math.max(0.35, 1.5 - (t - SUBITA) * 0.03); cairArma(j, f, 3, 1.6, fatos) }
  j.ar.forEach((a, k) => {
    if (!a) return
    if (a.pavio) { a.pavio -= dt; if (a.pavio <= 0) { if (a.de >= 0) { const o = j.g[a.de]; o.pega = o.pega.map(g => g?.[0] === 'a' && g[1] === k ? null : g) } j.ar[k] = null; return explodir(j, ...a.p, a.voou, fatos) } }
    if (a.de >= 0) { const p = j.g[a.de], e = frente(p), m = meio(p), l = LADO[p.pega[0]?.[0] === 'a' && p.pega[0][1] === k ? 0 : 1] * 0.25; a.p = [m[0] + e[0] * 0.6 + Math.cos(p.dir) * l, m[1] + 0.2, m[2] + e[2] * 0.6 - Math.sin(p.dir) * l]; a.v = [0, 0, 0]; return }
    a.v[1] -= G * dt * (a.t === 9 ? 0.5 : 1)
    if (vento) a.v[2] += f.vento[2] * 0.6 * dt
    for (let n = 0; n < 3; n++) a.p[n] += a.v[n] * dt
    a.r += (Math.abs(a.v[0]) + Math.abs(a.v[2])) * dt
    const y = chaoEm(f, a.p[0], a.p[2], t)
    if (a.voou >= 0) j.g.forEach((q, i) => {
      if (!j.ar[k] || q.fora || i === a.voou || Math.min(dist(a.p, q.h), dist(a.p, q.c)) > RC + 0.35) return
      if (a.t === 9) { apanhar(j, i, a.voou, 15, [0, -2, 0], 0.5, fatos); fatos.push(['splat', i]); j.ar[k] = null; return }
      if (a.t === 3) { j.ar[k] = null; return explodir(j, ...a.p, a.voou, fatos) }
      const w = ARMAS[a.t]; apanhar(j, i, a.voou, w.dor * 0.8 + 8, [a.v[0] * 0.5, 2.5, a.v[2] * 0.5], w.mole, fatos); fatos.push([a.t ? 'poc' : 'bonk', i])
      a.v = [-a.v[0] * 0.2, 3, -a.v[2] * 0.2]; a.voou = -1
    })
    if (!j.ar[k]) return
    if (a.p[1] - 0.22 < y && a.p[1] > y - 0.9) {
      if (a.t === 9) { j.ar[k] = null; return fatos.push(['splat', -1, ...a.p]) }
      a.p[1] = y + 0.22; a.v[1] = a.v[1] < -3 ? -a.v[1] * 0.3 : 0; a.voou = -1
      const s = Math.min(1, dt * (f.gelo ? 0.6 : 5)); a.v[0] += ((f.giro ?? 0) * a.p[2] - a.v[0]) * s; a.v[2] += (-(f.giro ?? 0) * a.p[0] - a.v[2]) * s
      if (ang) a.v[0] -= Math.sin(ang) * 9 * dt
    }
    if (a.p[1] < -7) j.ar[k] = null
  })
  while (j.ar.length && !j.ar.at(-1)) j.ar.pop()

  // ---------- Acabou? ----------
  const vivos = j.g.flatMap((p, i) => p.fora ? [] : [i])
  if (j.fim === null && (vivos.length <= 1 && j.g.length > 1 || !vivos.length || t > FIM)) { j.fim = vivos.length === 1 ? vivos[0] : -1; fatos.push(['acabou', j.fim]) }
  return fatos
}
function arremessarArma(j, i, k, e, fatos) {
  const p = j.g[i], a = j.ar[p.pega[k][1]]
  a.de = -1; a.voou = i; a.v = [e[0] * 13 + p.hv[0] * 0.4, 3.2, e[2] * 13 + p.hv[2] * 0.4]; a.p[1] += 0.3
  p.pega[k] = null; p.pausa[k] = 0.4; p.soco[k] = 0.2; p.bat[k] = new Set(j.g.keys())
  fatos.push(['jogou', i])
}
function arremessarGente(j, i, qi, quanto, fatos) {
  const p = j.g[i], q = j.g[qi], e = frente(p), v = (acordado(q) ? 8.5 : 10.5) * quanto
  livrar(j, qi)
  q.preso = 0; q.por = i; q.porEm = j.t; q.mole = Math.max(q.mole, 0.9)
  for (const w of [q.hv, q.cv]) { w[0] = e[0] * v + p.hv[0] * 0.5; w[1] = 4.6; w[2] = e[2] * v + p.hv[2] * 0.5 }
  p.alca = 0.5; p.pausa = [0.4, 0.4]
  fatos.push(['jogou', i])
}
function cairArma(j, f, tipo, pavio, fatos) {
  for (let n = 0; n < 12; n++) {
    const q = f.pisos[acaso(j) * f.pisos.length | 0], x = q.x + (acaso(j) - 0.5) * (q.l - 1.4) * (q.disco ? 0.68 : 1), z = q.z + (acaso(j) - 0.5) * (q.p - 1.4) * (q.disco ? 0.68 : 1)
    if (chaoEm(f, x, z, j.t + 3) === -Infinity || (f.postes ?? []).some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.6)) continue
    const a = { t: tipo, p: [x, pavio ? 7 : 10, z], v: [0, pavio ? -4 : 0, 0], de: -1, usos: ARMAS[tipo].usos, pavio, voou: -1, r: 0 }, vago = j.ar.indexOf(null)
    vago < 0 ? j.ar.push(a) : j.ar[vago] = a
    return fatos.push(['caixa', -1])
  }
}

// ---------- Robô: luta sozinho quando falta gente ----------
export function robo(j, i) {
  const p = j.g[i], f = ARENAS[j.arena], t = j.t, n = Math.floor(t * 9 + i * 3.7), conta = (a, k) => ((a * 73 + i * 31 + k * 17 + a * a * 5 + j.acaso) % 97) / 97, sorte = k => conta(n, k), plano = k => conta(Math.floor(t * 0.6 + i * 0.37), k)
  if (p.fora) { const a = j.g.find(q => !q.fora); return a ? [Math.sign(a.h[0] - p.mira[0]) * 0.8, Math.sign(a.h[2] - p.mira[1]) * 0.8, sorte(1) < 0.1 ? 2 : 0] : [0, 0, 0] }
  const bate = n % 2 ? 2 : 4
  if (!acordado(p)) return [0, 0, n % 3 ? 0 : 1] // aperta sem parar para acordar (mais devagar que gente)
  if (p.pega.some(g => g?.[0] === 'm')) return [0, 0, sorte(6) < 0.25 ? 7 : 6] // pendurado: tenta subir
  if (donos(j, i).length) return [0, 0, n % 2 ? 0 : sorte(2) < 0.5 ? 2 : 4] // agarrado: bate e se debate
  const firme = (x, z) => chaoEm(f, x, z, t + 1.2) > -Infinity && !(f.chapas ?? []).some(([a, b], k) => chapaQuente(k, t + 0.6) && Math.abs(x - a) < 3 && Math.abs(z - b) < 2.5)
  const borda = (x, z) => [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].filter(([a, b]) => !firme(x + a, z + b)).length
  const x = p.h[0], z = p.h[2]
  if (!p.chao && p.hv[1] < -2 && chaoEm(f, x, z, t) === -Infinity) { const b = beirada(f, [x, p.c[1], z], t); return [b ? Math.sign(b[2] - x) * 0.7 : 0, b ? Math.sign(b[3] - z) * 0.7 : 0, plano(8) < 0.55 ? 6 : 0] } // caindo: às vezes consegue se agarrar
  let alvo = null, perto = 99, bot = 0
  const ir = (ax, az) => { const d = Math.hypot(ax - x, az - z) || 1; return [(ax - x) / d, (az - z) / d] }
  if (p.pega.some(g => g?.[0] === 'p')) { // ergue, carrega até a beirada mais perto e solta
    let melhor = null
    for (let k = 0; k < 16; k++) for (let r = 1; r < 9; r += 0.6) { const a = k * Math.PI / 8, qx = x + Math.sin(a) * r, qz = z + Math.cos(a) * r; if (chaoEm(f, qx, qz, t) === -Infinity) { if (!melhor || r < melhor[0]) melhor = [r, a]; break } }
    if (!melhor) return [0, 0, 22]
    const [r, a] = melhor, v = [Math.sin(a), Math.cos(a)], perto = r < 2.4
    return perto && p.alca > 0.7 && Math.abs(volta(a - p.dir)) < 0.5 ? [v[0] * 0.3, v[1] * 0.3, 0] : [v[0] * (perto ? 0.15 : 1), v[1] * (perto ? 0.15 : 1), 22]
  }
  const mao = p.pega.findIndex(g => g?.[0] === 'a'), arma = mao >= 0
  j.g.forEach((q, k) => { if (k === i || q.fora) return; const d = Math.hypot(q.h[0] - x, q.h[2] - z) + (firme(q.h[0], q.h[2]) ? 0 : 4) - (q.sono > 1 ? 2 : 0); if (d < perto) { perto = d; alvo = q } })
  if (!arma) j.ar.forEach(a => { if (!a || a.de >= 0 || a.t === 9 || a.pavio) return; const d = Math.hypot(a.p[0] - x, a.p[2] - z); if (d < Math.min(perto, 5) && a.p[1] < 2) { perto = d; alvo = { h: a.p, arma: true } } })
  let v = alvo ? ir(alvo.h[0], alvo.h[2]) : [0, 0]
  const d = alvo ? Math.hypot(alvo.h[0] - x, alvo.h[2] - z) : 99
  if (alvo?.arma || alvo?.sono > 0.8) { if (d < 1.25) bot |= alvo.arma ? 2 : 22; if (d < 0.5) v = [v[0] * 0.3, v[1] * 0.3] } else if (d < 1.5) {
    if (!arma && plano(9) < 0.08) bot |= 22
    else if (sorte(3) < 0.2) bot |= arma ? BIT[mao] | (sorte(7) < 0.1 ? 16 : 0) : bate
    else if (sorte(4) < 0.03) bot |= 8
    else if (sorte(5) < 0.03) bot |= 32
    if (d < 0.9) v = [v[0] * 0.15, v[1] * 0.15]
  } else if (d > 3 && p.folego > 0.5) bot |= 64
  if (f.barra) { const a = barraDe(f, t + 0.28), k = Math.abs(volta((Math.atan2(-z, x) - a) * 2)) / 2; if (k * Math.hypot(x, z) < 0.8 && p.chao) bot |= 1 }
  if (f.placa) { const q = placaDe(f, t); if (q.x - x < 14 && q.x > x - 1 && z * q.lado > -0.9) v = [0, -q.lado] }
  const fx = x + v[0] * 1.1, fz = z + v[1] * 1.1
  if (!firme(fx, fz) || borda(x, z) > 0) { // vai cair: volta para o chão firme mais perto
    let bom = null
    for (let k = 0; k < 16; k++) for (const r of [1.2, 2.4, 3.8, 5.5]) { const a = k * Math.PI / 8, qx = x + Math.sin(a) * r, qz = z + Math.cos(a) * r; if (firme(qx, qz)) { const c = r + borda(qx, qz) * 2.2; if (!bom || c < bom[0]) bom = [c, Math.sin(a), Math.cos(a), r] } }
    const la = alvo && p.chao && (v[0] * p.hv[0] + v[1] * p.hv[2] > 2) && chaoEm(f, fx, fz, t) === -Infinity && [2.2, 3].some(k => firme(x + v[0] * k, z + v[1] * k))
    if (la || alvo && !p.chao && p.hv[1] > -6 && [1.6, 2.4].some(k => firme(x + v[0] * k, z + v[1] * k))) bot |= 65 // dá para pular o buraco
    else if (alvo && f.pisos.length === 3 && Math.abs(alvo.h[0] - x) > 3 && [2.2, 3, 3.8].some(k => firme(x + Math.sign(alvo.h[0] - x) * k, z))) { v = [Math.sign(alvo.h[0] - x), 0]; bot |= 64 } // embala até a beirada do vagão
    else if (bom) { v = [bom[1], bom[2]]; if (!firme(x + v[0] * 0.9, z + v[1] * 0.9) && p.chao && chaoEm(f, x + v[0] * 0.9, z + v[1] * 0.9, t) === -Infinity) bot |= 65 }
  }
  return [v[0] * 0.9, v[1] * 0.9, bot]
}
