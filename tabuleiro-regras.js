// Regras do Tabuleiro Caótico, sem tela (teste-tabuleiro.html). O dono da sala faz as contas; os outros só mostram.
export const LIMITE = 6, CUSTO = 20, PREMIO = [10, 6, 3, 2, 1, 0]
const sorteio = o => { o.s = (o.s * 16807) % 2147483647; return o.s / 2147483647 }
const dentre = (o, l) => l[sorteio(o) * l.length | 0]

// ---------- Tabuleiro ----------
// Casas: 0 azul, 1 vermelha, 2 sorte, 3 azar, 4 item, 5 ímã, 6 largada
export const CASAS = (() => {
  const volta = [6, 0, 0, 4, 1, 0, 2, 0, 5, 0, 1, 0, 4, 0, 3, 0, 0, 2, 1, 0, 4, 0, 5, 0, 1, 2, 0, 0], N = volta.length
  const em = a => { const e = v => Math.sign(v) * Math.abs(v) ** 0.72; return [13 * e(Math.sin(a)), 8.6 * e(Math.cos(a))] }
  const fino = [...Array(1201)].map((_, i) => em(i / 1200 * Math.PI * 2)), soma = [0]
  for (let i = 1; i <= 1200; i++) soma.push(soma[i - 1] + Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1]))
  const casas = volta.map((t, i) => { const [x, z] = fino[soma.findIndex(s => s >= soma[1200] * i / N)]; return { x, z, t, prox: [(i + 1) % N] } })
  const atalho = (de, ate, tipos, onde) => { casas[de].prox.push(casas.length); tipos.forEach((t, i) => { const [x, z] = onde(i); casas.push({ x, z, t, prox: [i < tipos.length - 1 ? casas.length + 1 : ate] }) }) }
  atalho(7, 21, [1, 3, 4, 1, 5, 2, 1], i => [(3 - i) * 3.25, 0])
  atalho(1, 5, [2, 4, 1], i => [casas[2 + i].x * 0.84, casas[2 + i].z * 0.56])
  atalho(15, 19, [1, 4, 2], i => [casas[16 + i].x * 0.84, casas[16 + i].z * 0.56])
  return casas
})()
export const ITENS = [['🎲', 'Dado duplo', 'Joga dois dados de uma vez'], ['🚀', 'Foguete', 'Anda 5 casas a mais'], ['🧲', 'Ímã', 'Puxa 7 moedas de quem tem mais'], ['🔀', 'Troca-troca', 'Troca de lugar com quem está mais perto do troféu']]
export function distancia(de, ate) { // quantas casas faltam pelo caminho mais curto
  let borda = [de], n = 0; const visto = new Set(borda)
  while (borda.length) { if (borda.includes(ate)) return n; n++; borda = borda.flatMap(c => CASAS[c].prox).filter(c => !visto.has(c) && visto.add(c)) }
  return 99
}
function mudarTrofeu(b) { const boas = CASAS.map((c, i) => i).filter(i => i && CASAS[i].prox.length < 2 && i !== b.trofeu && distancia(b.trofeu, i) >= 7); b.trofeu = dentre(b, boas) }
export function novoTabuleiro(ids, total, s) {
  const b = { s, total, rodada: 1, vez: 0, passo: 'inicio', trofeu: 0, falta: 0, dado: [], rota: [], depois: '', lado: -1, txt: '', bom: 0, usou: 0, minis: [], mini: -1, rank: [], p: ids.map(id => ({ id, casa: 0, moedas: 10, trof: 0, item: -1, venceu: 0 })) }
  sorteio(b); mudarTrofeu(b)
  return b
}
const dar = (p, n) => { const antes = p.moedas; p.moedas = Math.max(0, p.moedas + n); return p.moedas - antes }
const outrosDe = b => b.p.filter((_, i) => i !== b.vez)
const maisRico = l => l.reduce((a, p) => !a || p.moedas > a.moedas ? p : a, null)
export const ordem = b => b.p.map((_, i) => i).sort((x, y) => b.p[y].trof - b.p[x].trof || b.p[y].moedas - b.p[x].moedas || x - y)
function andar(b) { // anda até acabar o dado, chegar num atalho ou no troféu
  const p = b.p[b.vez]
  b.rota = [p.casa]; b.depois = 'casa'
  while (b.falta > 0) {
    const c = CASAS[p.casa]
    if (c.prox.length > 1 && b.lado < 0) { b.depois = 'garfo'; break }
    p.casa = c.prox[c.prox.length > 1 ? b.lado : 0]; b.lado = -1; b.falta--; b.rota.push(p.casa)
    if (p.casa === b.trofeu && p.moedas >= CUSTO) { b.depois = 'trofeu'; break }
  }
  b.passo = b.rota.length > 1 ? 'anda' : b.depois
  if (b.passo === 'casa') cair(b)
}
function cair(b) {
  const p = b.p[b.vez], dobro = b.rodada > b.total - 2 ? 2 : 1, t = CASAS[p.casa].t, diz = (txt, bom) => { b.txt = txt; b.bom = bom }
  const ganhaItem = () => { p.item = sorteio(b) * ITENS.length | 0; return `${ITENS[p.item][0]} Ganhou: ${ITENS[p.item][1]}!` }
  if (t === 0 || t === 6) diz(`+${dar(p, 3 * dobro)} moedas`, 1)
  if (t === 1) diz(`−${-dar(p, -3 * dobro)} moedas`, 0)
  if (t === 4) diz(ganhaItem(), 1)
  if (t === 5) { const r = maisRico(outrosDe(b)), n = r ? -dar(r, -5 * dobro) : 0; dar(p, n); diz(n ? `🧲 Puxou ${n} moedas de @${b.p.indexOf(r)}!` : '🧲 Ninguém tinha moeda…', 1) }
  if (t === 2) [
    () => diz(`🍀 Achou um tesouro: +${dar(p, 10)} moedas!`, 1),
    () => { let n = 0; for (const o of outrosDe(b)) n -= dar(o, -3); dar(p, n); diz(`🎂 É seu aniversário! Cada um deu moedas: +${n}`, 1) },
    () => diz('🍀 ' + ganhaItem(), 1),
    () => { let c = b.trofeu; for (let i = 0; i < 3; i++) c = CASAS.findIndex(q => q.prox.includes(c)); p.casa = c; diz('🎈 O balão te levou pra perto do troféu!', 1) }
  ][sorteio(b) * 4 | 0]()
  if (t === 3) [
    () => diz(`💸 Furou o bolso: −${-dar(p, -8)} moedas`, 0),
    () => { const o = dentre(b, outrosDe(b)); if (o) [p.casa, o.casa] = [o.casa, p.casa]; diz(o ? `🌀 Trocou de lugar com @${b.p.indexOf(o)}!` : '🌀 Ficou tonto!', 0) },
    () => { mudarTrofeu(b); diz('🏃 O troféu fugiu pra outro lugar!', 0) },
    () => { p.casa = 0; diz('🕳️ Caiu no buraco e voltou pra largada!', 0) }
  ][sorteio(b) * 4 | 0]()
}
// Quanto cada passo fica na tela, em segundos. Os que esperam alguém têm um limite maior.
export const ESPERA = { vez: 18, garfo: 14 }
export const duracao = b => ({ inicio: 5, dado: 1.9, anda: 0.25 + 0.36 * (b.rota.length - 1), trofeu: 3.6, casa: 2.7, item: 2.4, mini: 3.4, premio: 5.5, bonus: 7, fim: 11 })[b.passo] ?? ESPERA[b.passo]
// Vai para o próximo passo. escolha: 'rolar' | 'item' na vez, 0 | 1 no atalho.
export function avancar(b, escolha) {
  const p = b.p[b.vez]
  switch (b.passo) {
    case 'inicio': b.passo = 'vez'; b.vez = 0; b.usou = 0; break
    case 'vez':
      if (escolha === 'item' && p.item >= 0 && !b.usou) {
        const k = p.item, rico = maisRico(outrosDe(b)); p.item = -1; b.usou = k + 1; b.passo = 'item'; b.bom = 1
        b.txt = `${ITENS[k][0]} ${ITENS[k][1]}! ${ITENS[k][2]}`
        if (k === 2 && rico) { const n = -dar(rico, -7); dar(p, n); b.txt = `🧲 Puxou ${n} moedas de @${b.p.indexOf(rico)}!` }
        if (k === 3) { const o = outrosDe(b).sort((x, y) => distancia(x.casa, b.trofeu) - distancia(y.casa, b.trofeu))[0]; if (o) { [p.casa, o.casa] = [o.casa, p.casa]; b.txt = `🔀 Trocou de lugar com @${b.p.indexOf(o)}!` } }
        break
      }
      b.dado = [...Array(b.usou === 1 ? 2 : 1)].map(() => 1 + (sorteio(b) * 6 | 0)); b.falta = b.dado.reduce((x, y) => x + y) + (b.usou === 2 ? 5 : 0); b.passo = 'dado'; break
    case 'item': b.passo = 'vez'; break
    case 'dado': b.lado = -1; andar(b); break
    case 'anda': b.passo = b.depois; if (b.passo === 'casa') cair(b); if (b.passo === 'trofeu') { p.moedas -= CUSTO; p.trof++ } break
    case 'garfo': b.lado = escolha === 1 ? 1 : 0; andar(b); break
    case 'trofeu': mudarTrofeu(b); andar(b); break
    case 'casa':
      b.usou = 0
      if (++b.vez < b.p.length) { b.passo = 'vez'; break }
      b.vez = 0; b.passo = 'mini'
      if (!b.minis.length) b.minis = MINIS.map((_, i) => i).filter(i => i !== b.mini).sort(() => sorteio(b) - 0.5)
      b.mini = b.minis.pop(); break
    case 'mini': b.passo = 'jogando'; break
    case 'premio':
      if (b.rodada < b.total) { b.rodada++; b.passo = 'vez'; break }
      { const maisV = Math.max(...b.p.map(q => q.venceu)), maisM = Math.max(...b.p.map(q => q.moedas)); b.rota = b.p.map(q => +(maisV > 0 && q.venceu === maisV) + 2 * +(q.moedas === maisM)); b.p.forEach((q, i) => { q.trof += (b.rota[i] & 1) + (b.rota[i] >> 1) }); b.passo = 'bonus' }
      break
    case 'bonus': b.passo = 'fim'; break
    case 'fim': b.passo = 'acabou'
  }
}
export function premiar(b, rank) { // rank[i] = posição de cada um no minijogo (0 = ganhou)
  b.rank = rank.map((r, i) => { const n = PREMIO[r] * (b.rodada > b.total - 2 ? 2 : 1); dar(b.p[i], n); if (!r) b.p[i].venceu++; return [r, n] })
  b.passo = 'premio'
}
export function escolhaRobo(b) {
  const p = b.p[b.vez]
  if (b.passo === 'garfo') { const d = CASAS[p.casa].prox.map(c => distancia(c, b.trofeu)); return p.moedas >= CUSTO ? +(d[1] < d[0]) : sorteio(b) < 0.4 ? 1 : 0 }
  if (p.item === 3) return !b.usou && Math.min(...outrosDe(b).map(o => distancia(o.casa, b.trofeu))) + 5 < distancia(p.casa, b.trofeu) ? 'item' : 'rolar'
  return p.item >= 0 && !b.usou && sorteio(b) < 0.7 ? 'item' : 'rolar'
}

// ---------- Minijogos ----------
// Botões: 1 pulo, 2 ação. Coisas soltas no cenário: [tipo, x, y, z, giro, tamanho, número]
export const E = { moeda: 0, bola: 1, peso: 2, barra: 3, parede: 4, bomba: 5, coroa: 6, toupeira: 7, galinha: 8, tronco: 9, caixa: 10, corda: 11, balao: 12, buraco: 13, farol: 14 }
export const NOMES = ['VERMELHO', 'AZUL', 'VERDE', 'AMARELO', 'ROXO', 'LARANJA']
const R = 0.42, G = 20, PULO = 7.5
const vivos = m => m.p.filter(p => !p.fora && !p.cai)
const ponha = (m, t, x, y, z, a = 0, r = 1, mais) => { const e = { t, x, y, z, a, r, id: m.nid++, ...mais }; m.e.push(e); return e }
function nocaute(m, p, vx, vz, F) { if (p.cai || p.fora) return; p.cai = true; p.vx = vx; p.vz = vz; p.vy = 8; p.zonzo = 9; p.chao = false; F.push(['bonk', p.x, p.y + 1, p.z]) }
const longeDe = (p, o) => Math.hypot(o.x - p.x, o.z - p.z)
const perto = (p, l) => l.reduce((a, o) => !a || longeDe(p, o) < longeDe(p, a) ? o : a, null)
const ir = (p, x, z, b = 0, folga = 0.25) => { const d = Math.hypot(x - p.x, z - p.z); return d < folga ? [0, 0, b] : [(x - p.x) / d, (z - p.z) / d, b] }
const fugir = (p, x, z, lim) => { let dx = p.x - x, dz = p.z - z; const d = Math.hypot(dx, dz) || 1; dx = dx / d - p.x / lim[0] * 0.9; dz = dz / d - p.z / lim[1] * 0.9; const n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n, 0] }
// Grade de ladrilhos: v[i] guarda o estado de cada um
const ladrilho = (q, x, z) => { const c = Math.floor(x / q.t + q.c / 2), l = Math.floor(z / q.t + q.l / 2); return c < 0 || l < 0 || c >= q.c || l >= q.l ? -1 : l * q.c + c }
const centro = (q, i) => [((i % q.c) + 0.5 - q.c / 2) * q.t, ((i / q.c | 0) + 0.5 - q.l / 2) * q.t]
const grade = (q, cor) => m => { const l = []; for (let i = 0; i < q.c * q.l; i++) { const c = cor(m, i); if (c) { const [x, z] = centro(q, i); l.push([x, 0, z, q.t - 0.06, q.t - 0.06, c[0], c[1]]) } } return l }
const quadra = (l, p, cor = 8) => () => [[0, 0, 0, l, p, cor, 0]]
// Zonas de resposta: a turma corre para uma delas e as erradas caem. v[0] estado (0 mostra, 1 escolhe, 2 caiu), v[1] relógio, v[2] certa, v[3] rodada, v[4..] números
const zonas = n => ({ de: x => Math.max(0, Math.min(n - 1, Math.floor(x / 4 + n / 2))), x: i => (i + 0.5 - n / 2) * 4 })
const blocosZona = (n, cai) => m => [...Array(n)].map((_, i) => m.v[0] === 2 && cai(m, i) ? null : [zonas(n).x(i), 0, 0, 3.94, 6, [0, 1, 3, 2][i], 0]).filter(Boolean)
const roboZona = (n, sabe) => (m, p) => {
  if (p.plano !== m.v[3] + (m.v[0] ? 0.5 : 0)) { p.plano = m.v[3] + (m.v[0] ? 0.5 : 0); p.alvo = zonas(n).x(sorteio(m) < sabe ? m.v[2] : sorteio(m) * n | 0) + sorteio(m) * 2.2 - 1.1; p.az = sorteio(m) * 4 - 2; p.demora = m.t + 0.6 + sorteio(m) * 1.6 }
  return m.v[0] === 1 && m.t > p.demora ? ir(p, p.alvo, p.az) : [0, 0, 0]
}
const pista = (m, p) => { if (p.z < m.def.meta && !p.chegou) { p.chegou = true; p.pts = 1000 - m.t; return true } if (!p.chegou) p.pts = -p.z }

export const MINIS = [
  { nome: 'Barra Maluca', icone: '🍭', dica: 'Pule a barra que gira. O último em cima ganha!', usa: 'P', tipo: 'vivo', dur: 50, disco: () => 6,
    inicio(m) { m.v = [0, 1]; ponha(m, E.barra, 0, 0.35, 0, 0, 5.9) },
    passo(m, dt, F) {
      const w = Math.min(3.4, 1.1 + m.t * 0.06); m.v[0] += w * dt
      if (m.t > 14 && m.e.length < 2) ponha(m, E.barra, 0, 0.35, 0, 0, 3.4)
      m.e.forEach((e, k) => { e.a = k ? -m.v[0] * 0.7 : m.v[0]; const g = k ? -w * 0.7 : w
        for (const p of vivos(m)) { const r = Math.hypot(p.x, p.z); if (p.y > 0.5 || r > e.r + 0.3 || p.zonzo > 0) continue; const a = Math.atan2(-p.z, p.x) - e.a, d = Math.abs(Math.sin(a)) * r; if (d < 0.5) nocaute(m, p, Math.sign(g) * -Math.sin(Math.atan2(-p.z, p.x)) * 6 + p.x / (r || 1) * 7, -Math.sign(g) * Math.cos(Math.atan2(-p.z, p.x)) * 6 + p.z / (r || 1) * 7, F) } })
      for (const p of vivos(m)) { const r = Math.hypot(p.x, p.z); if (r < 0.95) { p.x = p.x / (r || 1) * 0.95 || 0.95; p.z = p.z / (r || 1) * 0.95 } }
    },
    robo(m, p) {
      const a0 = Math.atan2(-p.z, p.x), r = Math.hypot(p.x, p.z); let b = 0
      for (const [k, e] of m.e.entries()) { const w = (k ? -0.7 : 1) * Math.min(3.4, 1.1 + m.t * 0.06); if (r > e.r + 0.4) continue; let f = (a0 - e.a) * Math.sign(w) % Math.PI; if (f < 0) f += Math.PI; const falta = f / Math.abs(w) - 0.5 / r / Math.abs(w); if (falta < 0.2 && falta > 0 && p.chao) { if (p.passada !== k + (m.t | 0)) { p.passada = k + (m.t | 0); p.acerta = sorteio(m) < 0.95 - m.t * 0.005 } if (p.acerta) b = 1 } }
      return ir(p, Math.cos(a0) * 4.4, -Math.sin(a0) * 4.4, b, 0.6)
    } },
  { nome: 'Chão que Some', icone: '🧊', dica: 'O chão cai depois que você pisa. Não pare!', usa: 'P', tipo: 'vivo', dur: 60, q: { c: 8, l: 7, t: 1.45 },
    inicio(m) { m.v = Array(56).fill(0) },
    blocos: grade({ c: 8, l: 7, t: 1.45 }, (m, i) => m.v[i] < 0 ? null : [m.v[i] > 0 ? 5 : 11, m.v[i] > 0]),
    passo(m, dt, F) {
      if (m.t < 0.8) return
      for (const p of vivos(m)) if (p.chao) { const i = ladrilho(m.def.q, p.x, p.z); if (m.v[i] === 0) m.v[i] = 0.85 }
      if (m.t > 16 && sorteio(m) < dt * 4) { const i = sorteio(m) * 56 | 0; if (m.v[i] === 0) m.v[i] = 0.9 }
      m.v.forEach((v, i) => { if (v > 0) { m.v[i] = v - dt; if (m.v[i] <= 0) { m.v[i] = -1; F.push(['some', ...centro(m.def.q, i)]) } } })
    },
    robo(m, p) {
      const q = m.def.q
      if (!(p.repensa > m.t)) { p.repensa = m.t + 0.25; let melhor = -99; m.v.forEach((v, i) => { if (v) return; const [x, z] = centro(q, i), d = Math.hypot(x - p.x, z - p.z); if (d > 4.5 || d < 0.7) return; let n = 0; for (const k of [1, -1, q.c, -q.c]) if (m.v[i + k] === 0) n++; const nota = n * 0.5 - d + sorteio(m) * 0.9; if (nota > melhor) { melhor = nota; p.ax = x; p.az = z } }) }
      const [x, z] = ir(p, p.ax ?? 0, p.az ?? 0, 0, 0.1), i = ladrilho(q, p.x + x * 0.8, p.z + z * 0.8)
      return [x, z, p.chao && (i < 0 || m.v[i] < 0) ? 1 : 0]
    } },
  { nome: 'Empurra-Empurra', icone: '🥋', dica: 'Empurre todo mundo pra fora! O chão vai encolhendo.', usa: 'PA', acao: 'empurra', tipo: 'vivo', dur: 50, disco: m => Math.max(2, 6 - Math.max(0, m.t) * 0.1), empurra: 8.5,
    passo() {},
    robo(m, p) { const r = Math.hypot(p.x, p.z), lim = m.def.disco(m), o = perto(p, vivos(m).filter(q => q !== p)); if (r > lim - 1 || !o) return ir(p, 0, 0); return ir(p, o.x, o.z, longeDe(p, o) < 1.4 && sorteio(m) < 0.035 ? 2 : 0) } },
  { nome: 'Bolas Rolantes', icone: '🎳', dica: 'Desvie das bolas gigantes!', usa: 'P', tipo: 'vivo', dur: 45, muro: [5.2, 4.2], blocos: quadra(11.4, 9.4, 9),
    inicio(m) { m.prox = 0.8 },
    passo(m, dt, F) {
      if (m.t > m.prox) { m.prox = m.t + Math.max(0.32, 1.1 - m.t * 0.022); const r = 0.6 + sorteio(m) * 0.55; ponha(m, E.bola, sorteio(m) * 10 - 5, r, -11, 0, r, { v: 5 + sorteio(m) * 3 + m.t * 0.14, lado: sorteio(m) < 0.4 ? sorteio(m) * 3 - 1.5 : 0 }) }
      for (const e of m.e) { e.z += e.v * dt; e.x += e.lado * dt; if (Math.abs(e.x) > 5.3) e.lado *= -1; e.a = e.z / e.r; for (const p of vivos(m)) if (Math.hypot(p.x - e.x, p.z - e.z) < e.r + R - 0.1 && p.y < e.r * 1.5) nocaute(m, p, (p.x - e.x) * 4, e.v + 3, F) }
      m.e = m.e.filter(e => e.z < 12)
    },
    robo(m, p) {
      const vem = m.e.filter(e => e.z < p.z + 1 && p.z - e.z < 5.5 && Math.abs(e.x + e.lado * 0.4 - p.x) < e.r + 0.75).sort((a, b) => b.z - a.z)[0]
      if (!vem) return ir(p, p.casa0 * 0.5, 1.5, 0, 0.7)
      let s = Math.sign(p.x - vem.x) || 1; if (Math.abs(p.x + s * 1.4) > 5) s = -s
      return [s, 0, 0]
    } },
  { nome: 'Parede Esburacada', icone: '🧱', dica: 'Passe pelo buraco! Se a parede for baixinha, pule.', usa: 'P', tipo: 'vivo', dur: 50, blocos: quadra(11, 6.4, 8), muro: [5.1, 9],
    inicio(m) { m.prox = 0.3 },
    passo(m, dt, F) { // parede: x = meio do buraco; r = largura do buraco (0 = parede baixa)
      if (m.t > m.prox) { m.prox = m.t + Math.max(1.35, 2.9 - m.t * 0.04); ponha(m, E.parede, sorteio(m) * 8 - 4, 0, -14, 0, sorteio(m) < 0.3 && m.t > 5 ? 0 : Math.max(1.7, 2.6 - m.t * 0.025), { v: 5 + m.t * 0.12 }) }
      for (const e of m.e) { e.z += e.v * dt; for (const p of vivos(m)) if (Math.abs(p.z - e.z) < 0.5 && (e.r ? Math.abs(p.x - e.x) > e.r / 2 - 0.12 : p.y < 0.55)) nocaute(m, p, 0, e.v + 5, F) }
      m.e = m.e.filter(e => e.z < 14)
    },
    robo(m, p, i) { const e = m.e.filter(q => q.z < p.z - 0.3).sort((a, b) => b.z - a.z)[0]; if (!e) return ir(p, p.x, 1, 0, 0.5); if (p.parede !== e.id) { p.parede = e.id; p.desvio = (sorteio(m) - 0.5) * 0.9 * (sorteio(m) < 0.12 + m.t * 0.004 ? 5 : 1); p.acerta = sorteio(m) < 0.93 } return e.r ? ir(p, e.x + p.desvio, 1, 0, 0.12) : ir(p, p.x, 1, p.acerta && (p.z - e.z) / e.v < 0.24 ? 1 : 0, 0.5) } },
  { nome: 'Cor Certa', icone: '🎨', dica: 'Corra pra cor que aparecer. As outras caem!', usa: 'P', tipo: 'vivo', dur: 55, q: { c: 5, l: 4, t: 2 }, // v: 20 cores, alvo, caiu?, relógio
    inicio(m) { this.nova(m, 4.2) },
    nova(m, tempo) { const l = [...Array(20)].map((_, i) => i % 6).sort(() => sorteio(m) - 0.5); m.v = [...l, sorteio(m) * 6 | 0, 0, tempo]; m.tempo = tempo },
    blocos: grade({ c: 5, l: 4, t: 2 }, (m, i) => m.v[21] && m.v[i] !== m.v[20] ? null : [m.v[i], 0]),
    passo(m, dt, F) { m.v[22] -= dt; if (m.v[22] > 0) return; if (!m.v[21]) { m.v[21] = 1; m.v[22] = 1.5; F.push(['some', 0, 0]) } else this.nova(m, Math.max(1.1, m.tempo * 0.8)) },
    robo(m, p) { const k = m.v[20] + m.tempo; if (p.k !== k) { p.k = k; p.demora = m.t + 0.25 + sorteio(m) * 0.75; let d = 99; for (let i = 0; i < 20; i++) if (m.v[i] === m.v[20]) { const [x, z] = centro(m.def.q, i), e = Math.hypot(x - p.x, z - p.z); if (e < d) { d = e; p.ax = x + sorteio(m) - 0.5; p.az = z + sorteio(m) - 0.5 } } } return m.t > p.demora ? ir(p, p.ax, p.az) : [0, 0, 0] },
    texto: m => m.v[21] ? null : ['Corra pro ' + NOMES[m.v[20]] + '!', m.v[20]] },
  { nome: 'Chuva de Pesos', icone: '🏋️', dica: 'Olhe a sombra no chão e saia de baixo!', usa: 'P', tipo: 'vivo', dur: 45, muro: [5.2, 4.2], blocos: quadra(11.4, 9.4, 9),
    inicio(m) { m.prox = 0.6 },
    passo(m, dt, F) {
      if (m.t > m.prox) { m.prox = m.t + Math.max(0.13, 0.85 - m.t * 0.022); const a = sorteio(m) < 0.4 && vivos(m).length ? dentre(m, vivos(m)) : null; ponha(m, E.peso, a ? a.x : sorteio(m) * 10 - 5, 15, a ? a.z : sorteio(m) * 8 - 4, sorteio(m) * 6, 1 + sorteio(m) * 0.35, { fica: 0.7 }) }
      for (const e of m.e) { const antes = e.y; e.y = Math.max(0, e.y - 11.5 * dt); if (!e.y) { if (antes) F.push(['bum2', e.x, 0, e.z]); e.fica -= dt } for (const p of vivos(m)) if (antes && e.y < p.y + 1.5 && longeDe(p, e) < e.r * 0.8 + 0.2) nocaute(m, p, (p.x - e.x) * 5, (p.z - e.z) * 5 + 4, F) }
      m.e = m.e.filter(e => e.fica > 0)
    },
    robo(m, p) { const e = perto(p, m.e.filter(q => q.y > 0 && q.y < 5.5 && longeDe(p, q) < q.r + 0.75)); return e ? fugir(p, e.x + 0.01, e.z, [5.2, 4.2]) : ir(p, p.casa0 * 0.6, 0, 0, 1.2) } },
  { nome: 'Pula-Corda', icone: '🪢', dica: 'Pule a corda. Ela vai ficando mais rápida!', usa: 'P', tipo: 'vivo', dur: 50, muro: [5, 0.9], blocos: quadra(11.4, 3, 9),
    inicio(m) { m.v = [Math.PI * 0.9]; ponha(m, E.corda, 0, 0, 0, 0, 6) },
    passo(m, dt, F) { const w = Math.min(6.6, 2.5 + m.t * 0.11), antes = m.v[0]; m.v[0] += w * dt; m.e[0].a = m.v[0]; if (Math.floor(m.v[0] / 6.2832) > Math.floor(antes / 6.2832)) { F.push(['corda']); for (const p of vivos(m)) if (p.y < 0.24) nocaute(m, p, (sorteio(m) - 0.5) * 5, 9, F) } },
    robo(m, p) { const w = Math.min(6.6, 2.5 + m.t * 0.11), falta = (6.2832 - m.v[0] % 6.2832) / w; if (falta < 0.3 && p.volta !== Math.floor(m.v[0] / 6.2832)) { p.volta = Math.floor(m.v[0] / 6.2832); p.acerta = sorteio(m) < 0.965 - m.t * 0.004 } return ir(p, p.casa0, 0, p.chao && falta < 0.28 && p.acerta ? 1 : 0, 0.5) } },
  { nome: 'Batata Quente', icone: '💣', dica: 'Encoste em alguém pra passar a bomba!', usa: 'P', tipo: 'vivo', dur: 90, muro: [5.6, 4.6], blocos: quadra(12.2, 10.2, 8), // v: dono, pavio
    inicio(m) { m.v = [sorteio(m) * m.p.length | 0, 8]; m.trava = 1; ponha(m, E.bomba, 0, 2.2, 0) },
    passo(m, dt, F) {
      m.v[1] -= dt; m.trava -= dt; let d = m.p[m.v[0]]
      if (!d || d.fora || d.cai) { const l = vivos(m); if (!l.length) return; d = dentre(m, l); m.v = [m.p.indexOf(d), 6 + sorteio(m) * 3]; m.trava = 0.8 }
      if (m.trava <= 0) { const o = vivos(m).find(q => q !== d && longeDe(d, q) < 1.05 && Math.abs(q.y - d.y) < 1); if (o) { m.v[0] = m.p.indexOf(o); m.trava = 0.7; d = o; F.push(['passou', o.x, o.y + 2, o.z]) } }
      Object.assign(m.e[0], { x: d.x, y: d.y + 2.35, z: d.z, a: m.v[1] })
      if (m.v[1] <= 0) { F.push(['bum', d.x, 1, d.z]); nocaute(m, d, (sorteio(m) - 0.5) * 12, 10, F) }
    },
    rapidez: (m, i) => m.v[0] === i ? 1.14 : 1,
    robo(m, p, i) { const d = m.p[m.v[0]]; if (d === p) { const o = perto(p, vivos(m).filter(q => q !== p)); return o ? ir(p, o.x, o.z, 0, 0.1) : [0, 0, 0] } return longeDe(p, d) < 4 ? fugir(p, d.x, d.z, [5.6, 4.6]) : ir(p, p.casa0 * 0.6, p.casa0 > 0 ? 2 : -2, 0, 1) } },
  { nome: 'Chuva de Moedas', icone: '🪙', dica: 'Pegue moedas! A grandona vale 5 e a bomba tira 3.', usa: 'P', tipo: 'pts', dur: 25, muro: [5.6, 4.6], blocos: quadra(12.2, 10.2, 2),
    inicio(m) { m.prox = 0 },
    passo(m, dt, F) {
      if (m.t > m.prox && m.t < 23) { m.prox = m.t + 0.24; const q = sorteio(m), x = sorteio(m) * 11 - 5.5, z = sorteio(m) * 9 - 4.5; q < 0.13 ? ponha(m, E.bomba, x, 11, z, 9, 1, { fica: 2.2 }) : ponha(m, E.moeda, x, 11, z, 0, q < 0.22 ? 2 : 1, { fica: 5 }) }
      for (const e of m.e) { const ch = e.t === E.moeda ? 0.45 * e.r : 0.35; e.y = Math.max(ch, e.y - 7 * dt); if (e.y === ch) e.fica -= dt
        for (const p of vivos(m)) if (!(p.zonzo > 0) && e.fica > 0 && longeDe(p, e) < 0.55 + e.r * 0.3 && e.y < p.y + 1.7) { e.fica = 0; if (e.t === E.moeda) { p.pts += e.r > 1 ? 5 : 1; F.push(['moeda', e.x, e.y, e.z]) } else { p.pts = Math.max(0, p.pts - 3); p.zonzo = 1; p.vy = 5; F.push(['bum', e.x, 0.5, e.z]) } } }
      m.e = m.e.filter(e => e.fica > 0)
    },
    robo(m, p) { const b = perto(p, m.e.filter(e => e.t === E.bomba && e.y < 5)); if (b && longeDe(p, b) < 1.3) return fugir(p, b.x, b.z, [5.6, 4.6]); const c = perto(p, m.e.filter(e => e.t === E.moeda && e.y < 6)); return c ? ir(p, c.x, c.z, 0, 0.1).map((v, k) => k < 2 ? v * 0.82 : v) : [0, 0, 0] } },
  { nome: 'Pinte o Chão', icone: '🖌️', dica: 'Ande pra pintar. Quem tiver mais chão ganha!', usa: 'P', tipo: 'pts', dur: 25, q: { c: 10, l: 8, t: 1.25 }, muro: [5.8, 4.6],
    inicio(m) { m.v = Array(80).fill(-1) },
    blocos: grade({ c: 10, l: 8, t: 1.25 }, (m, i) => [m.v[i] < 0 ? 8 : m.v[i], 0]),
    passo(m, dt, F) { m.p.forEach((p, i) => { if (!p.chao) return; const k = ladrilho(m.def.q, p.x, p.z); if (k >= 0 && m.v[k] !== i) { m.v[k] = i; F.push(['tinta', p.x, 0.1, p.z, i]) } }); m.p.forEach((p, i) => { p.pts = m.v.filter(v => v === i).length }) },
    robo(m, p, i) { if (!(p.repensa > m.t) || m.v[p.alvo] === i) { p.repensa = m.t + 1.4; let d = 99; m.v.forEach((v, k) => { if (v === i) return; const [x, z] = centro(m.def.q, k), e = Math.hypot(x - p.x, z - p.z) + sorteio(m) * 1.8 - (v >= 0 ? 0.4 : 0); if (e < d) { d = e; p.alvo = k } }) } const [x, z] = ir(p, ...centro(m.def.q, p.alvo ?? 0), 0, 0.1); return [x * 0.86, z * 0.86, 0] } },
  { nome: 'Dono da Coroa', icone: '👑', dica: 'Fique com a coroa! Empurre quem está com ela pra roubar.', usa: 'PA', acao: 'empurra', tipo: 'pts', dur: 30, muro: [5.6, 4.6], blocos: quadra(12.2, 10.2, 4), empurra: 7,
    inicio(m) { m.v = [-1]; m.trava = 0; ponha(m, E.coroa, 0, 0.6, 0) },
    passo(m, dt, F) {
      m.trava -= dt; const d = m.p[m.v[0]], e = m.e[0]
      if (d) { d.pts += dt; Object.assign(e, { x: d.x, y: d.y + 2.05, z: d.z }) } else { e.y = 0.6; const o = vivos(m).find(p => !(p.zonzo > 0) && longeDe(p, e) < 1); if (o && m.trava <= 0) { m.v[0] = m.p.indexOf(o); F.push(['passou', o.x, 2, o.z]) } }
    },
    acertou(m, de, em, F) { if (m.v[0] === em) { m.v[0] = de; F.push(['passou', m.p[de].x, 2, m.p[de].z]) } },
    rapidez: (m, i) => m.v[0] === i ? 0.9 : 1,
    robo(m, p, i) { if (m.v[0] === i) { const o = perto(p, m.p.filter(q => q !== p)); return o ? fugir(p, o.x, o.z, [5.6, 4.6]) : [0, 0, 0] } const e = m.e[0]; return ir(p, e.x, e.z, m.v[0] >= 0 && longeDe(p, e) < 1.3 && sorteio(m) < 0.08 ? 2 : 0) } },
  { nome: 'Bate-Toupeira', icone: '🔨', dica: 'Chegue perto e bata! A dourada vale 3, a de bomba tira 2.', usa: 'PA', acao: 'bate', tipo: 'pts', dur: 28, muro: [5.4, 4.4], blocos: quadra(11.8, 9.8, 2),
    inicio(m) { m.prox = 0.3; for (let i = 0; i < 9; i++) ponha(m, E.buraco, (i % 3 - 1) * 3.5, 0.02, ((i / 3 | 0) - 1) * 2.9) },
    passo(m, dt, F) {
      if (m.t > m.prox) { m.prox = m.t + Math.max(0.35, 0.75 - m.t * 0.012); const livre = m.e.filter(b => b.t === E.buraco && !m.e.some(e => e.t === E.toupeira && longeDe(e, b) < 0.5)); if (livre.length) { const b = dentre(m, livre), q = sorteio(m); ponha(m, E.toupeira, b.x, -0.9, b.z, q < 0.15 ? 2 : q < 0.32 ? 1 : 0, 1, { nasce: m.t, fica: 1.5 - m.t * 0.018 }) } }
      for (const e of m.e) if (e.t === E.toupeira) { const i = m.t - e.nasce; e.y = e.bateu ? Math.max(-1, e.y - dt * 6) : -0.9 + Math.min(1, i * 6, Math.max(0, (e.fica - i) * 6)) * 0.9 }
      m.e = m.e.filter(e => e.t !== E.toupeira || (e.bateu ? e.y > -0.95 : m.t - e.nasce < e.fica))
    },
    agiu(m, p, F) { const e = perto(p, m.e.filter(q => q.t === E.toupeira && !q.bateu && q.y > -0.5 && longeDe(p, q) < 1.75)); if (!e) return; e.bateu = 1; p.pts = Math.max(0, p.pts + [1, 3, -2][e.a]); if (e.a === 2) p.zonzo = 0.7; F.push([e.a === 2 ? 'bum' : 'poc', e.x, 0.8, e.z]); if (e.a === 1) F.push(['moeda', e.x, 1, e.z]) },
    robo(m, p) { const e = perto(p, m.e.filter(q => q.t === E.toupeira && !q.bateu && q.a !== 2 && m.t - q.nasce > 0.25)); return e ? ir(p, e.x, e.z, longeDe(p, e) < 1.5 && sorteio(m) < 0.1 ? 2 : 0, 1.1) : ir(p, p.casa0 * 0.4, 1, 0, 1) } },
  { nome: 'Galinha Fujona', icone: '🐔', dica: 'Pegue as galinhas! Elas correm de você.', usa: 'P', tipo: 'pts', dur: 28, muro: [5.6, 4.6], blocos: quadra(12.2, 10.2, 2),
    inicio(m) { for (let i = 0; i < 6; i++) ponha(m, E.galinha, sorteio(m) * 8 - 4, 0, -3.5 + sorteio(m) * 2, 0, i ? 1 : 1.5, { vx: 0, vz: 0, troca: 0, susto: 0 }) },
    passo(m, dt, F) {
      for (const e of m.e) {
        const p = perto(e, vivos(m)), d = p ? longeDe(p, e) : 9; e.susto -= dt
        if (d < 2.6) { const [x, z] = fugir(e, p.x, p.z, [5, 4]), v = e.r > 1 ? 4.9 : 4.1; e.vx += (x * v - e.vx) * dt * 7; e.vz += (z * v - e.vz) * dt * 7 } else if (m.t > e.troca) { e.troca = m.t + 0.6 + sorteio(m); const a = sorteio(m) * 6.3, v = sorteio(m) * 2; e.vx = Math.cos(a) * v; e.vz = Math.sin(a) * v }
        e.x = Math.max(-5.4, Math.min(5.4, e.x + e.vx * dt)); e.z = Math.max(-4.4, Math.min(4.4, e.z + e.vz * dt)); if (Math.hypot(e.vx, e.vz) > 0.3) e.a = Math.atan2(e.vx, e.vz)
        if (d < 0.85 && e.susto < 0) { p.pts += e.r > 1 ? 3 : 1; F.push(['moeda', e.x, 0.6, e.z]); e.x = (sorteio(m) < 0.5 ? -1 : 1) * 5; e.z = sorteio(m) * 8 - 4; e.susto = 0.6; e.id = m.nid++ }
      }
    },
    robo(m, p) { const e = perto(p, m.e.filter(q => q.susto < 0)); return e ? ir(p, e.x + e.vx * 0.25, e.z + e.vz * 0.25, 0, 0.1).map((v, k) => k < 2 ? v * 0.9 : v) : [0, 0, 0] } },
  { nome: 'Enche o Balão', icone: '🎈', dica: 'Aperte AÇÃO sem parar! Quem estourar o balão primeiro ganha.', usa: 'A', acao: 'assopra', tipo: 'pts', dur: 14, parado: true, blocos: quadra(12.5, 4, 1),
    inicio(m) { for (const p of m.p) ponha(m, E.balao, p.x, 2.2, p.z - 1, m.p.indexOf(p), 0.3) },
    passo(m, dt, F) { m.p.forEach((p, i) => { m.e[i].r = 0.3 + p.pts / 45 * 1.1; if (p.pts >= 45 && !m.pronto) { m.pronto = true; F.push(['bum', p.x, 3, p.z]) } }) },
    agiu(m, p, F) { if (!m.pronto) { p.pts++; F.push(['sopro', p.x, 2, p.z]) } },
    robo(m, p) { p.rapido ??= 4.2 + sorteio(m) * 2.6; return [0, 0, (m.t * p.rapido * 2 | 0) % 2 ? 2 : 0] } },
  { nome: 'Pare na Hora', icone: '⏱️', dica: 'Aperte AÇÃO no tempo certo. O relógio some no meio!', usa: 'A', acao: 'para', tipo: 'pts', dur: 16, parado: true, blocos: quadra(12.5, 4, 3), // v: alvo
    inicio(m) { m.v = [6 + (sorteio(m) * 9 | 0) / 2]; for (const p of m.p) p.pts = -99 },
    passo(m) { if (m.p.every(p => p.parou) || m.t > m.v[0] + 3.5) m.pronto = true },
    agiu(m, p, F) { if (!p.parou && m.t > 0.5) { p.parou = true; p.marca = m.t; p.pts = -Math.round(Math.abs(m.t - m.v[0]) * 100) / 100; F.push(['certo', p.x, 2, p.z]) } },
    robo(m, p) { p.quando ??= m.v[0] + (sorteio(m) + sorteio(m) - 1) * 1.3; return [0, 0, m.t > p.quando ? 2 : 0] },
    texto: m => m.pronto || m.fim ? [`Era pra parar em ${m.v[0].toFixed(1)} s`, 8] : [`Pare em ${m.v[0].toFixed(1)} s   ·   ${m.t < 2.5 ? Math.max(0, m.t).toFixed(1) : '?.?'}`, 8] },
  { nome: 'Conta Certa', icone: '🧮', dica: 'Corra pra resposta certa antes do chão cair!', usa: 'P', tipo: 'pts', dur: 60, volta: true, blocos: blocosZona(3, (m, i) => i !== m.v[2]), muro: [5.7, 2.8],
    inicio(m) { m.v = [1, 6.5, 0, -1]; this.nova(m) },
    nova(m) { const r = m.v[3] + 1, op = sorteio(m) * 3 | 0, a = 2 + (sorteio(m) * (op === 2 ? 8 : 12 + r * 3) | 0), b = op === 1 ? 1 + (sorteio(m) * a | 0) : 2 + (sorteio(m) * (op === 2 ? 7 : 12 + r * 2) | 0), c = op === 0 ? a + b : op === 1 ? a - b : a * b, certa = sorteio(m) * 3 | 0, e1 = 1 + (sorteio(m) * 3 | 0), n = [0, 1, 2].map(i => i === certa ? c : 0); let k = 0; for (let i = 0; i < 3; i++) if (i !== certa) n[i] = k++ ? c + e1 : Math.max(0, c - e1) === c ? c + e1 + 1 : Math.max(0, c - e1); m.v = [1, Math.max(4, 6.6 - r * 0.5), certa, r, a, op, b, ...n] },
    passo(m, dt, F) { m.v[1] -= dt; if (m.v[1] > 0) return; if (m.v[0] === 1) { m.v[0] = 2; m.v[1] = 2; for (const p of m.p) if (!p.fora && p.y > -1 && zonas(3).de(p.x) === m.v[2]) p.pts++; F.push(['certo', zonas(3).x(m.v[2]), 1, 0]) } else if (m.v[3] >= 5) m.pronto = true; else this.nova(m) },
    robo: roboZona(3, 0.72),
    placas: m => [0, 1, 2].map(i => m.v[0] === 2 && i !== m.v[2] ? null : [zonas(3).x(i), -2.2, String(m.v[7 + i])]).filter(Boolean),
    texto: m => [`${m.v[4]} ${'+−×'[m.v[5]]} ${m.v[6]} = ${m.v[0] === 2 ? m.v[7 + m.v[2]] : '?'}`, 8] },
  { nome: 'Quantas Galinhas?', icone: '🐣', dica: 'Conte as galinhas que passam e corra pro número certo.', usa: 'P', tipo: 'pts', dur: 60, volta: true, blocos: blocosZona(3, (m, i) => i !== m.v[2]), muro: [5.7, 2.8],
    inicio(m) { m.v = [0, 0, 0, -1]; this.nova(m) },
    nova(m) { const r = m.v[3] + 1, n = 4 + r * 2 + (sorteio(m) * 5 | 0), certa = sorteio(m) * 3 | 0; m.v = [0, 6.6, certa, r, ...[0, 1, 2].map(i => n + i - certa)]; m.sai = [...Array(n)].map(() => sorteio(m) * 3.4).sort((a, b) => a - b); m.desde = m.t },
    passo(m, dt, F) {
      m.v[1] -= dt
      while (m.sai.length && m.t - m.desde > m.sai[0]) { m.sai.shift(); const s = m.v[3] % 2 ? -1 : 1; ponha(m, E.galinha, -9 * s, 0.5, -4.6 - sorteio(m) * 2.2, s * Math.PI / 2, 1, { v: (5.5 + sorteio(m) * 3) * s }) }
      for (const e of m.e) e.x += e.v * dt
      m.e = m.e.filter(e => Math.abs(e.x) < 9.5)
      if (m.v[1] > 0) return
      if (m.v[0] === 0) { m.v[0] = 1; m.v[1] = 4.2 } else if (m.v[0] === 1) { m.v[0] = 2; m.v[1] = 2; for (const p of m.p) if (!p.fora && p.y > -1 && zonas(3).de(p.x) === m.v[2]) p.pts++; F.push(['certo', zonas(3).x(m.v[2]), 1, 0]) } else if (m.v[3] >= 3) m.pronto = true; else this.nova(m)
    },
    robo: roboZona(3, 0.66),
    placas: m => m.v[0] ? [0, 1, 2].map(i => m.v[0] === 2 && i !== m.v[2] ? null : [zonas(3).x(i), -2.2, String(m.v[4 + i])]).filter(Boolean) : [],
    texto: m => [m.v[0] ? m.v[0] === 1 ? 'Quantas passaram?' : `Passaram ${m.v[4 + m.v[2]]}!` : 'Conte as galinhas…', 8] },
  { nome: 'Caixa Surpresa', icone: '🎁', dica: 'Escolha uma caixa. Tem moeda boa e tem bomba!', usa: 'P', tipo: 'pts', dur: 50, muro: [7.7, 2.8], volta: true, blocos: blocosZona(4, () => false),
    inicio(m) { m.v = [1, 0, 0, -1]; this.nova(m) },
    nova(m) { m.v = [1, 5, 0, m.v[3] + 1, ...[5, 3, 1, -3].sort(() => sorteio(m) - 0.5)]; m.e = []; for (let i = 0; i < 4; i++) ponha(m, E.caixa, zonas(4).x(i), 0, -2.3, 0, 1) },
    passo(m, dt, F) { m.v[1] -= dt; if (m.v[1] > 0) return; if (m.v[0] === 1) { m.v[0] = 2; m.v[1] = 2.6; m.e.forEach((e, i) => { e.a = 1; F.push([m.v[4 + i] < 0 ? 'bum' : 'moeda', e.x, 1, e.z]) }); for (const p of m.p) { const n = m.v[4 + zonas(4).de(p.x)]; p.pts = Math.max(0, p.pts + n); if (n < 0) { p.zonzo = 1.4; p.vy = 6 } } } else if (m.v[3] >= 3) m.pronto = true; else this.nova(m) },
    robo: roboZona(4, 0),
    placas: m => m.v[0] === 2 ? [0, 1, 2, 3].map(i => [zonas(4).x(i), -2.3, m.v[4 + i] > 0 ? '+' + m.v[4 + i] : '💣']) : [],
    texto: m => [m.v[0] === 1 ? `Escolha uma caixa! ${Math.ceil(m.v[1])}` : 'Abriu!', 8] },
  { nome: 'Batatinha Frita', icone: '🚦', dica: 'Corra no verde e PARE no vermelho. Mexeu, volta pro começo!', usa: '', tipo: 'chega', dur: 50, meta: -13, comeco: 9, muro: [5.4, 14.5], blocos: () => [[0, 0, -2.5, 11.6, 25, 8, 0], [0, 0.02, -14, 11.6, 2, 3, 0], [0, 0.02, 9.6, 11.6, 0.6, 10, 0]], pista: true, // v: 0 verde, 1 amarelo, 2 vermelho
    inicio(m) { m.v = [0, 2.4]; ponha(m, E.farol, 0, 0, -16.5) },
    passo(m, dt, F) {
      m.v[1] -= dt
      if (m.v[1] <= 0) { m.v[0] = (m.v[0] + 1) % 3; m.v[1] = [0.8 + sorteio(m) * 1.7, 0.4, 1.1 + sorteio(m) * 1.1][m.v[0]]; m.graca = 0.3; F.push([['verde'], ['amarelo'], ['vermelho']][m.v[0]]) }
      m.e[0].a = m.v[0]; m.graca -= dt
      for (const p of vivos(m)) { if (pista(m, p)) F.push(['certo', p.x, 1, p.z]); if (m.v[0] === 2 && m.graca < 0 && !p.chegou && !(p.zonzo > 0) && p.z < 8 && Math.hypot(p.vx, p.vz) > 0.8) { F.push(['bonk', p.x, 1, p.z]); p.z = 9; p.vx = p.vz = 0; p.zonzo = 0.8 } }
    },
    rapidez: () => 0.72,
    robo(m, p) { if (p.luz !== m.v[0] + (m.v[0] ? 3 * (m.t | 0) : 0)) { p.luz = m.v[0] + (m.v[0] ? 3 * (m.t | 0) : 0); if (m.v[0] === 1) p.para = sorteio(m) < 0.93 } return p.chegou || m.v[0] === 2 && p.para || m.v[0] === 1 && p.para && m.v[1] < 0.28 ? [0, 0, 0] : [0, -1, 0].map((v, k) => k === 0 ? (p.casa0 - p.x) * 0.3 : k === 1 ? -0.93 : 0) },
    texto: m => [['CORRE!', 'atenção…', 'PAROU!'][m.v[0]], [2, 3, 0][m.v[0]]] },
  { nome: 'Corrida do Pulo', icone: '🏁', dica: 'Pule os troncos e os barris. Chegue primeiro!', usa: 'P', tipo: 'chega', dur: 45, meta: -22, comeco: 9, muro: [5.4, 23.5], blocos: () => [[0, 0, -7, 11.6, 34, 2, 0], [0, 0.02, -23, 11.6, 2, 3, 0]], pista: true,
    inicio(m) { m.prox = 1; for (let z = 5; z > -21; z -= 4.3) ponha(m, E.tronco, 0, 0.3, z, 0, 5.8) },
    passo(m, dt, F) {
      if (m.t > m.prox) { m.prox = m.t + 0.9; ponha(m, E.bola, sorteio(m) * 10 - 5, 0.55, -21, 0, 0.55, { v: 4.5 + sorteio(m) * 2 }) }
      for (const e of m.e) { if (e.t === E.bola) { e.z += e.v * dt; e.a = e.z / e.r }
        for (const p of vivos(m)) { if (p.zonzo > 0 || p.chegou) continue; const bate = e.t === E.tronco ? Math.abs(p.z - e.z) < 0.5 && p.y < 0.5 : longeDe(p, e) < e.r + R && p.y < 0.85; if (bate) { p.zonzo = 0.65; p.vz = 6; p.vy = 4; F.push(['bonk', p.x, 1, p.z]) } } }
      m.e = m.e.filter(e => e.z < 12)
      for (const p of vivos(m)) if (pista(m, p)) F.push(['certo', p.x, 1, p.z])
    },
    robo(m, p) { if (p.zonzo > 0) p.tronco = 0; if (p.chegou) return [0, 0, 0]; const e = m.e.filter(q => q.z < p.z && p.z - q.z < (q.v ? 2.3 : 1.25) && (q.t === E.tronco || Math.abs(q.x - p.x) < 1))[0]; if (e && p.tronco !== e.id) { p.tronco = e.id; p.acerta = sorteio(m) < 0.86 } return [Math.max(-0.4, Math.min(0.4, (p.casa0 - p.x) * 0.3)), -0.9, e && p.acerta && p.chao ? 1 : 0] } }
]

export function novoMini(k, ids, s) {
  const def = MINIS[k], m = { k, def, s, t: -6, fim: null, nid: 1, e: [], v: [], pronto: false, p: [] }, n = ids.length
  sorteio(m)
  m.p = ids.map((id, i) => { const x = (i - (n - 1) / 2) * Math.min(2, 10 / n), a = i / n * Math.PI * 2 + 0.4, roda = def.disco || def.q; const [px, pz] = roda ? [Math.cos(a) * 3.3, Math.sin(a) * (def.q ? 2.4 : 3.3)] : [x, def.comeco ?? (def.muro ? Math.min(1.5, def.muro[1] * 0.4) : 0)]; return { id, x: px, y: 0, z: pz, vx: 0, vy: 0, vz: 0, dir: def.pista ? Math.PI : 0, chao: true, zonzo: 0, acao: 0, fora: false, cai: false, pts: 0, chegou: false, b: 0, casa0: x } })
  def.inicio?.(m)
  return m
}
export function chaoEm(m, x, z) {
  const d = m.def
  if (d.disco) return Math.hypot(x, z) < d.disco(m) + 0.15 ? 0 : -99
  let y = -99; for (const b of m.blocos ?? (m.blocos = d.blocos(m))) if (Math.abs(x - b[0]) < b[3] / 2 + 0.16 && Math.abs(z - b[2]) < b[4] / 2 + 0.16) y = Math.max(y, b[1])
  return y
}
const EMPURRAO = 1.5
// Um passinho do minijogo. mexe[id] = [x, z, botões]. Devolve o que aconteceu, para som e efeito.
export function passoMini(m, mexe, dt) {
  const F = [], d = m.def, valendo = m.t >= 0 && !m.fim
  m.t += dt; m.blocos = null
  m.p.forEach((p, i) => {
    if (p.fora) return
    let [x, z, b] = valendo && mexe[p.id] || [0, 0, 0]
    const apertou = b & ~p.b; p.b = b; p.acao = Math.max(0, p.acao - dt)
    if (p.zonzo > 0) { p.zonzo -= dt; x = z = 0 } else if (apertou) {
      if (apertou & 1 && p.chao && !d.parado && !p.chegou) { p.vy = PULO; p.chao = false; F.push(['pulou']) }
      if (apertou & 2 && d.acao && p.acao <= (d.parado ? 0.3 : 0)) {
        p.acao = 0.35; d.agiu?.(m, p, F)
        if (d.empurra) m.p.forEach((o, k) => { const e = longeDe(p, o); if (o === p || o.fora || o.cai || e > EMPURRAO || Math.abs(o.y - p.y) > 1 || (o.x - p.x) * Math.sin(p.dir) + (o.z - p.z) * Math.cos(p.dir) < e * 0.2) return; o.vx = (o.x - p.x) / (e || 1) * d.empurra; o.vz = (o.z - p.z) / (e || 1) * d.empurra; o.vy = 2.5; o.chao = false; o.zonzo = 0.45; F.push(['poc', o.x, o.y + 1, o.z]); d.acertou?.(m, i, k, F) })
      }
    }
    if (d.parado || p.chegou) x = z = 0
    const v = 5.3 * (d.rapidez?.(m, i) ?? 1), k = 1 - Math.exp(-dt * (p.zonzo > 0 ? 1.6 : p.chao ? 13 : 6))
    if (!p.cai) { p.vx += (x * v - p.vx) * k; p.vz += (z * v - p.vz) * k }
    if (Math.hypot(x, z) > 0.15) p.dir = Math.atan2(x, z)
    p.vy -= G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt
    if (d.muro && !p.cai) { p.x = Math.max(-d.muro[0], Math.min(d.muro[0], p.x)); p.z = Math.max(-d.muro[1], Math.min(d.comeco ? d.comeco + 0.6 : d.muro[1], p.z)) }
    const c = p.cai ? -99 : chaoEm(m, p.x, p.z), antes = p.chao
    p.chao = p.vy <= 0 && p.y <= c && p.y > c - 0.7
    if (p.chao) { p.y = c; p.vy = 0; if (!antes) F.push(['caiu']) }
    if (p.y < -7) { if (d.volta) Object.assign(p, { x: 0, y: 4, z: 0, vx: 0, vy: 0, vz: 0, zonzo: 0 }); else if (!m.fim) { p.fora = true; if (d.tipo === 'vivo') p.pts = m.t; F.push(['morreu', i]) } else p.fora = true }
  })
  for (let i = 0; i < m.p.length; i++) for (let k = i + 1; k < m.p.length; k++) { const a = m.p[i], b = m.p[k], e = longeDe(a, b), f = R * 2 - e; if (a.fora || b.fora || a.cai || b.cai || f <= 0 || Math.abs(a.y - b.y) > 1.3) continue; const nx = (b.x - a.x) / (e || 1) || 1, nz = (b.z - a.z) / (e || 1); a.x -= nx * f / 2; a.z -= nz * f / 2; b.x += nx * f / 2; b.z += nz * f / 2 }
  if (valendo) {
    d.passo(m, dt, F)
    const v = vivos(m)
    if (m.t >= d.dur || m.pronto || d.tipo === 'vivo' && v.length <= (m.p.length > 1 ? 1 : 0) || d.tipo === 'chega' && v.every(p => p.chegou)) {
      if (d.tipo === 'vivo') for (const p of m.p) if (!p.fora) p.pts = p.cai ? m.t : 999
      m.fim = m.p.map(p => m.p.filter(o => o.pts > p.pts + 0.001).length)
      F.push(['fim'])
    }
  }
  return F
}
export const roboMini = (m, i) => m.p[i].fora || m.p[i].cai ? [0, 0, 0] : m.def.robo(m, m.p[i], i)
