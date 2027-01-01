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
export const BOTAO = { pulo: 1, soco: 2, chute: 4, cabecada: 8, corre: 16 }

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
    arena, t: 0, s: semente, caixa: 4, bomba: SUBITA, fim: null, ar: [],
    g: ids.map((id, i) => {
      const a = i / n * Math.PI * 2 + 0.4, x = arena === 5 ? [-9, 9, 0, -7, 7, 1.5, -10, 10][i] : Math.cos(a) * r[0], z = Math.sin(a) * r[1], y = Math.max(0, chaoEm(f, x, z, 0)) + RH
      return { id, h: [x, y, z], c: [x, y + ALTO, z], hv: [0, 0, 0], cv: [0, 0, 0], dir: Math.atan2(-x, -z), dor: 0, calma: 0, sono: 0, quedas: 0, mole: 0, folego: 1, chao: true, soco: 0, lado: 1, chute: 0, cab: 0, voa: 0, segura: 0, pega: null, preso: 0, gelo: 0, espera: 0, fora: false, antes: 0, bateu: null, torta: 2, mira: [x, z], por: -1, porEm: -9 }
    })
  }
}
const acaso = j => { j.s = (j.s * 16807) % 2147483647; return j.s / 2147483647 }
const meio = p => [(p.h[0] + p.c[0]) / 2, (p.h[1] + p.c[1]) / 2, (p.h[2] + p.c[2]) / 2]
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const frente = p => [Math.sin(p.dir), 0, Math.cos(p.dir)]
const jogar = (p, v, parte = 0) => { for (let i = 0; i < 3; i++) { p.hv[i] += v[i] * (parte > 0 ? 0.55 : 1); p.cv[i] += v[i] * (parte < 0 ? 0.55 : 1) } }
export const acordado = p => !p.fora && p.sono <= 0 && p.gelo <= 0

function largar(j, i) {
  const p = j.g[i]
  if (!p.pega) return
  if (p.pega[0] === 'a') { const a = j.ar[p.pega[1]]; if (a) a.de = -1 } else { const q = j.g[p.pega[1]]; if (q) q.preso = 0 }
  p.pega = null
}
// Alguém apanhou. quem = índice de quem bateu (-1 = cenário)
function apanhar(j, i, quem, dor, v, mole, fatos, parte = 0) {
  const p = j.g[i]
  if (p.fora) return
  jogar(p, v, parte)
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
      if (novo & 2 && !p.torta && j.ar.length < 14) { p.torta = 4; j.ar.push({ t: 9, p: [p.mira[0], 9, p.mira[1]], v: [0, -3, 0], de: -1, usos: 1, pavio: 0, voou: i, r: 0 }); fatos.push(['torta', i]) }
      return
    }
    p.espera = Math.max(0, p.espera - dt); p.mole = Math.max(0, p.mole - dt); p.calma -= dt
    if (p.calma < 0) p.dor = Math.max(0, p.dor - 7 * dt)
    if (p.gelo > 0) { p.gelo -= dt; if (novo) p.gelo -= 0.12; if (p.gelo <= 0) { p.gelo = 0; fatos.push(['quebrouGelo', i]) } }
    if (p.sono > 0) { p.sono -= dt; if (novo) p.sono -= 0.14; if (p.sono <= 0) { p.sono = 0; p.mole = 0; fatos.push(['acordou', i]); const d = j.g.findIndex(q => q.pega?.[0] === 'p' && q.pega[1] === i); if (d >= 0) { largar(j, d); jogar(p, [0, 4, 0]) } } }
    const livre = acordado(p), firme = livre && !p.mole && !p.voa, dono = j.g.findIndex(q => q.pega?.[0] === 'p' && q.pega[1] === i)
    const forca = Math.hypot(mx, mz), corre = bot & 16 && forca > 0.2 && p.folego > 0 && !p.cansado
    p.folego = prende(p.folego + (corre ? -0.17 : 0.24) * dt, 0, 1); if (p.folego <= 0.01) p.cansado = true; if (p.folego > 0.35) p.cansado = false
    const gasta = n => p.folego >= n * 0.5 && (p.folego = Math.max(0, p.folego - n), true)

    if (livre && dono >= 0) { // estão me segurando: apertar qualquer botão ajuda a escapar
      if (novo) p.preso -= 0.16
      p.preso -= dt * 0.22
      if (p.preso <= 0) { largar(j, dono); const e = frente(j.g[dono]); jogar(j.g[dono], [-e[0] * 3, 1, -e[2] * 3]); j.g[dono].mole = 0.35; fatos.push(['escapou', i]) }
    }
    if (livre && dono < 0) {
      if (forca > 0.1 && !p.soco && !p.cab) p.dir += volta(Math.atan2(mx, mz) - p.dir) * Math.min(1, dt * (p.mole ? 2 : 12))
      const e = frente(p), arma = p.pega?.[0] === 'a' ? j.ar[p.pega[1]] : null, comGente = p.pega?.[0] === 'p'
      // ---------- Andar ----------
      const quer = (corre ? 6.6 : 4.3) * (comGente ? 0.72 : 1) * (p.mole ? 0.35 : 1), giro = p.chao && f.giro ? f.giro : 0
      const sx = giro * p.h[2], sz = -giro * p.h[0], puxa = Math.min(1, dt * (p.voa ? 0 : p.chao ? f.gelo ? 2 : 11 : 3))
      for (const [v, k] of [[p.hv, 1], [p.cv, 1]]) { v[0] += (mx * quer + sx - v[0]) * puxa * k; v[2] += (mz * quer + sz - v[2]) * puxa * k }
      // ---------- Golpes ----------
      if (firme && novo & 1 && p.chao) { p.hv[1] = p.cv[1] = comGente ? 6 : 7.9; p.chao = false; fatos.push(['pulou', i]) }
      if (firme && novo & 2 && !p.espera) {
        if (comGente) largar(j, i)
        else { p.soco = 0.3; p.lado = -p.lado; p.espera = arma ? ARMAS[arma.t].espera : 0.34; p.bateu = new Set([i]); p.correndo = corre; p.segura = 0; fatos.push([arma ? 'girou' : 'soco', i]); if (arma?.t === 3) { arremessar(j, i, e, fatos) } }
      }
      if (bot & 2) p.segura += dt; else p.segura = 0
      if (firme && novo & 4) {
        if (p.pega) arremessar(j, i, e, fatos)
        else if (!p.espera && gasta(0.3)) {
          p.espera = 0.75; p.bateu = new Set([i])
          if (!p.chao || corre) { p.voa = 0.55; jogar(p, [e[0] * 4.5, p.chao ? 4.5 : 1.5, e[2] * 4.5]); fatos.push(['voadora', i]) } else { p.chute = 0.3; fatos.push(['soco', i]) }
        }
      }
      if (firme && novo & 8 && !p.espera && !comGente && gasta(0.22)) { p.cab = 0.36; p.espera = 0.7; p.bateu = new Set([i]); fatos.push(['soco', i]) }
    } else if (!livre) { p.soco = p.chute = p.cab = p.voa = p.segura = 0 }

    // ---------- Acertar os outros ----------
    const e = frente(p), m = meio(p), arma = p.pega?.[0] === 'a' ? j.ar[p.pega[1]] : null
    const golpe = (ponto, raio, dor, v, mole, parte, som) => {
      j.g.forEach((q, k) => {
        if (q.fora || p.bateu.has(k) || dono === k || Math.min(dist(ponto, q.h), dist(ponto, q.c)) > raio + RC) return
        p.bateu.add(k)
        if (arma && p.soco) { arma.usos--; if (ARMAS[arma.t].gela && q.sono <= 0) { q.gelo = ARMAS[arma.t].gela; largar(j, k); fatos.push(['gelou', k]) } }
        apanhar(j, k, i, dor, v, mole, fatos, parte)
        fatos.push([som, k])
      })
    }
    if (p.soco > 0) {
      p.soco -= dt
      if (p.soco < 0.22 && p.soco > 0.06) {
        const a = arma && ARMAS[arma.t], k = p.correndo ? 1.6 : 1
        if (a) golpe([m[0] + e[0] * 1.1, m[1] + 0.2, m[2] + e[2] * 1.1], 0.7, a.dor, [e[0] * a.forca, a.forca * 0.35, e[2] * a.forca], a.mole, 1, arma.t === 0 ? 'bonk' : 'poc')
        else golpe([m[0] + e[0] * 0.75, m[1] + 0.15, m[2] + e[2] * 0.75], 0.42, 9 * k, [e[0] * 4.2 * k, 1.3 * k, e[2] * 4.2 * k], p.correndo ? 0.65 : 0.28, 1, 'poc')
      }
      if (p.soco <= 0) { p.soco = 0; if (arma && arma.usos <= 0) { j.ar.splice(p.pega[1], 1, null); p.pega = null; fatos.push(['quebrou', i]) } }
    }
    if (p.chute > 0) { p.chute = Math.max(0, p.chute - dt); if (p.chute < 0.22 && p.chute > 0.05) golpe([p.h[0] + e[0] * 0.8, p.h[1] + 0.05, p.h[2] + e[2] * 0.8], 0.42, 12, [e[0] * 7, 2.4, e[2] * 7], 0.55, -1, 'poc') }
    if (p.cab > 0) { p.cab = Math.max(0, p.cab - dt); if (p.cab < 0.2) { for (const n of [0, 2]) p.cv[n] += e[n] * 42 * dt; golpe([p.c[0] + e[0] * 0.3, p.c[1], p.c[2] + e[2] * 0.3], 0.34, 16, [e[0] * 5.4, 2, e[2] * 5.4], 0.6, 1, 'bonk') } }
    if (p.voa > 0) { p.voa -= dt; golpe([p.h[0] + e[0] * 0.35, p.h[1], p.h[2] + e[2] * 0.35], 0.45, 20, [e[0] * 9.5, 3.4, e[2] * 9.5], 0.9, 0, 'poc'); if (p.voa <= 0) { p.voa = 0; p.mole = 0.55 } }
    // ---------- Agarrar: segurar o botão do soco perto de algo ----------
    if (firme && dono < 0 && !p.pega && p.segura > 0.2 && p.soco <= 0) {
      const mao = [m[0] + e[0] * 0.7, m[1], m[2] + e[2] * 0.7]
      let perto = 0.95, alvo = null
      j.ar.forEach((a, k) => { if (!a || a.de >= 0 || a.t === 9 || a.voou >= 0) return; const d = Math.min(dist(mao, a.p), dist([mao[0], p.h[1], mao[2]], a.p)); if (d < perto + 0.35) { perto = d; alvo = ['a', k] } })
      if (!alvo) j.g.forEach((q, k) => { if (k === i || q.fora || q.pega?.[0] === 'p' && q.pega[1] === i || j.g.some(o => o.pega?.[0] === 'p' && o.pega[1] === k)) return; const d = Math.min(dist(mao, q.h), dist(mao, q.c), dist([mao[0], p.h[1], mao[2]], q.h)); if (d < perto) { perto = d; alvo = ['p', k] } })
      if (alvo) { p.pega = alvo; if (alvo[0] === 'a') { const a = j.ar[alvo[1]]; a.de = i; if (a.t === 3 && !a.pavio) a.pavio = 4 } else { const q = j.g[alvo[1]]; largar(j, alvo[1]); q.preso = 1; q.por = i; q.porEm = t } fatos.push(['pegou', i]) }
    }
    // ---------- Ficar em pé: a cabeça é puxada para cima do bumbum ----------
    const levantado = dono >= 0
    if (livre && !levantado) {
      const firmeza = p.mole > 0 ? 0.1 : p.voa ? 0 : 1, inclinado = p.cab > 0.2 ? -0.35 : p.soco ? 0.18 : 0.06
      const alvo = [p.h[0] + e[0] * inclinado, p.h[1] + ALTO, p.h[2] + e[2] * inclinado]
      for (let n = 0; n < 3; n++) { const k = ((alvo[n] - p.c[n]) * 190 - (p.cv[n] - p.hv[n]) * 17) * firmeza * dt; p.cv[n] += k * (n === 1 ? 1 : 0.75); if (n !== 1) p.hv[n] -= k * 0.25 }
      if (p.voa) { const d = [p.h[0] - e[0] * ALTO, p.h[1] + 0.12, p.h[2] - e[2] * ALTO]; for (let n = 0; n < 3; n++) p.cv[n] += ((d[n] - p.c[n]) * 120 - (p.cv[n] - p.hv[n]) * 12) * dt }
    }
    if (p.pega?.[0] === 'p') { // segurando alguém: desmaiado vai para cima da cabeça, acordado fica na frente
      const q = j.g[p.pega[1]], mq = meio(q)
      if (q.fora || dist(m, mq) > 3.2) largar(j, i)
      else {
        const alto = q.sono > 0 || q.gelo > 0 ? 1.18 : 0.35, longe = alto > 1 ? 0.1 : 0.95
        const alvo = [p.c[0] + e[0] * longe, m[1] + alto, p.c[2] + e[2] * longe]
        for (let n = 0; n < 3; n++) { const k = ((alvo[n] - mq[n]) * 130 - ((q.hv[n] + q.cv[n]) / 2 - p.hv[n]) * 17) * dt; q.hv[n] += k; q.cv[n] += k; if (n !== 1) { p.hv[n] -= k * 0.12; p.cv[n] -= k * 0.12 } }
        q.hv[1] += G * dt; q.cv[1] += G * dt
        if (alto > 1) { const r = [Math.cos(p.dir), 0, -Math.sin(p.dir)], s = (q.c[0] - q.h[0]) * r[0] + (q.c[2] - q.h[2]) * r[2] < 0 ? -1 : 1; for (let n = 0; n < 3; n++) { const k = ((r[n] * s * ALTO - (q.c[n] - q.h[n])) * 50 - (q.cv[n] - q.hv[n]) * 7) * dt; q.cv[n] += k; q.hv[n] -= k } }
      }
    }
  })

  // ---------- Corpo no mundo ----------
  j.g.forEach((p, i) => {
    if (p.fora) return
    const seguro = j.g.some(q => q.pega?.[0] === 'p' && q.pega[1] === i)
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
          if (v[1] < 0) { if (v[1] < -7 && !acordado(p)) fatos.push(['caiu', i]); v[1] = acordado(p) && !p.mole ? 0 : -v[1] * 0.25 }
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
      for (const [k, q] of j.g.entries()) if (q.pega?.[0] === 'p' && q.pega[1] === i) largar(j, k)
      p.mira = [0, 0]; p.torta = 2
      fatos.push(['morreu', i, t - p.porEm < 6 ? p.por : -1])
    }
  })
  // ---------- Um boneco empurra o outro ----------
  for (let a = 0; a < j.g.length; a++) for (let b = a + 1; b < j.g.length; b++) {
    const p = j.g[a], q = j.g[b]
    if (p.fora || q.fora || p.pega?.[0] === 'p' && p.pega[1] === b || q.pega?.[0] === 'p' && q.pega[1] === a) continue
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
    if (a.pavio) { a.pavio -= dt; if (a.pavio <= 0) { if (a.de >= 0) j.g[a.de].pega = null; j.ar[k] = null; return explodir(j, ...a.p, a.voou, fatos) } }
    if (a.de >= 0) { const p = j.g[a.de], e = frente(p), m = meio(p); a.p = [m[0] + e[0] * 0.6, m[1] + 0.2, m[2] + e[2] * 0.6]; a.v = [0, 0, 0]; return }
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
function arremessar(j, i, e, fatos) {
  const p = j.g[i], [tipo, k] = p.pega
  if (tipo === 'a') { const a = j.ar[k]; a.de = -1; a.voou = i; a.v = [e[0] * 13 + p.hv[0] * 0.4, 3.2, e[2] * 13 + p.hv[2] * 0.4]; a.p[1] += 0.3 } else {
    const q = j.g[k], mole = q.sono > 0 || q.gelo > 0, v = mole ? 10.5 : 7
    q.preso = 0; q.por = i; q.porEm = j.t; q.mole = Math.max(q.mole, 0.9)
    for (const w of [q.hv, q.cv]) { w[0] = e[0] * v + p.hv[0] * 0.5; w[1] = mole ? 5 : 3.6; w[2] = e[2] * v + p.hv[2] * 0.5 }
  }
  p.pega = null; p.espera = 0.4; p.soco = Math.max(p.soco, 0.2); p.bateu = new Set([i, k])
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
  const p = j.g[i], f = ARENAS[j.arena], t = j.t, n = Math.floor(t * 9 + i * 3.7), sorte = k => ((n * 73 + i * 31 + k * 17) % 97) / 97
  if (p.fora) { const a = j.g.find(q => !q.fora); return a ? [Math.sign(a.h[0] - p.mira[0]) * 0.8, Math.sign(a.h[2] - p.mira[1]) * 0.8, sorte(1) < 0.1 ? 2 : 0] : [0, 0, 0] }
  if (!acordado(p) || j.g.some(q => q.pega?.[0] === 'p' && q.pega[1] === i)) return [0, 0, n % 3 ? 0 : 1] // aperta sem parar para acordar ou escapar (mais devagar que gente)
  const firme = (x, z) => chaoEm(f, x, z, t + 1.2) > -Infinity && !(f.chapas ?? []).some(([a, b], k) => chapaQuente(k, t + 0.6) && Math.abs(x - a) < 3 && Math.abs(z - b) < 2.5)
  const borda = (x, z) => [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].filter(([a, b]) => !firme(x + a, z + b)).length
  const x = p.h[0], z = p.h[2]
  let alvo = null, perto = 99, bot = 0
  const ir = (ax, az) => { const d = Math.hypot(ax - x, az - z) || 1; return [(ax - x) / d, (az - z) / d] }
  if (p.pega?.[0] === 'p') { // carrega até a beirada mais perto e joga
    let melhor = null
    for (let k = 0; k < 16; k++) for (let r = 1; r < 9; r += 0.6) { const a = k * Math.PI / 8, qx = x + Math.sin(a) * r, qz = z + Math.cos(a) * r; if (chaoEm(f, qx, qz, t) === -Infinity) { if (!melhor || r < melhor[0]) melhor = [r, a]; break } }
    if (!melhor) return [0, 0, 0]
    const [r, a] = melhor, v = [Math.sin(a), Math.cos(a)]
    return r < 2.2 && Math.abs(volta(a - p.dir)) < 0.5 ? [v[0] * 0.3, v[1] * 0.3, sorte(2) < 0.5 ? 4 : 0] : [...v, 0]
  }
  const arma = p.pega?.[0] === 'a'
  j.g.forEach((q, k) => { if (k === i || q.fora) return; const d = Math.hypot(q.h[0] - x, q.h[2] - z) + (firme(q.h[0], q.h[2]) ? 0 : 4) - (q.sono > 1 ? 2 : 0); if (d < perto) { perto = d; alvo = q } })
  if (!arma) j.ar.forEach(a => { if (!a || a.de >= 0 || a.t === 9 || a.pavio) return; const d = Math.hypot(a.p[0] - x, a.p[2] - z); if (d < Math.min(perto, 5) && a.p[1] < 2) { perto = d; alvo = { h: a.p, arma: true } } })
  let v = alvo ? ir(alvo.h[0], alvo.h[2]) : [0, 0]
  const d = alvo ? Math.hypot(alvo.h[0] - x, alvo.h[2] - z) : 99
  if (alvo?.arma || alvo?.sono > 0.8) { if (d < 1.15) bot |= 2; if (d < 0.5) v = [v[0] * 0.3, v[1] * 0.3] } else if (d < 1.5) {
    if (sorte(3) < 0.12) bot |= arma && sorte(7) < 0.1 ? 4 : 2
    else if (sorte(4) < 0.03) bot |= 8
    else if (sorte(5) < 0.03) bot |= 4
    if (d < 0.9) v = [v[0] * 0.15, v[1] * 0.15]
  } else if (d > 3 && p.folego > 0.5) bot |= 16
  if (f.barra) { const a = barraDe(f, t + 0.28), k = Math.abs(volta((Math.atan2(-z, x) - a) * 2)) / 2; if (k * Math.hypot(x, z) < 0.8 && p.chao) bot |= 1 }
  if (f.placa) { const q = placaDe(f, t); if (q.x - x < 14 && q.x > x - 1 && z * q.lado > -0.9) v = [0, -q.lado] }
  const fx = x + v[0] * 1.1, fz = z + v[1] * 1.1
  if (!firme(fx, fz) || borda(x, z) > 0) { // vai cair: volta para o chão firme mais perto
    let bom = null
    for (let k = 0; k < 16; k++) for (const r of [1.2, 2.4, 3.8, 5.5]) { const a = k * Math.PI / 8, qx = x + Math.sin(a) * r, qz = z + Math.cos(a) * r; if (firme(qx, qz)) { const c = r + borda(qx, qz) * 2.2; if (!bom || c < bom[0]) bom = [c, Math.sin(a), Math.cos(a), r] } }
    const la = alvo && p.chao && (v[0] * p.hv[0] + v[1] * p.hv[2] > 2) && chaoEm(f, fx, fz, t) === -Infinity && [2.2, 3].some(k => firme(x + v[0] * k, z + v[1] * k))
    if (la || alvo && !p.chao && p.hv[1] > -6 && [1.6, 2.4].some(k => firme(x + v[0] * k, z + v[1] * k))) bot |= 17 // dá para pular o buraco
    else if (alvo && f.pisos.length === 3 && Math.abs(alvo.h[0] - x) > 3 && [2.2, 3, 3.8].some(k => firme(x + Math.sign(alvo.h[0] - x) * k, z))) { v = [Math.sign(alvo.h[0] - x), 0]; bot |= 16 } // embala até a beirada do vagão
    else if (bom) { v = [bom[1], bom[2]]; if (!firme(x + v[0] * 0.9, z + v[1] * 0.9) && p.chao && chaoEm(f, x + v[0] * 0.9, z + v[1] * 0.9, t) === -Infinity) bot |= 17 }
  }
  return [v[0] * 0.9, v[1] * 0.9, bot]
}
