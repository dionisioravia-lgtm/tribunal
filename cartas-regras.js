// Regras das Cartas Caóticas. Só contas, sem tela: dá para testar sozinho (teste-cartas.html).
// Carta = cor * 20 + valor. Cores 0 a 3, e 4 = coringa. Valores 0 a 9 e os especiais abaixo.
export const PULA = 10, INVERTE = 11, MAIS2 = 12, CORINGA = 13, MAIS4 = 14
export const corDe = c => Math.floor(c / 20), valorDe = c => c % 20
export const CORES = ['Tomate', 'Banana', 'Alface', 'Uva']
export const MAO = 7, TEMPO = 25, LIMITE = 8

function baralho() {
  const b = []
  for (let cor = 0; cor < 4; cor++) for (let v = 0; v <= MAIS2; v++) b.push(cor * 20 + v, ...(v ? [cor * 20 + v] : []))
  for (let i = 0; i < 4; i++) b.push(80 + CORINGA, 80 + MAIS4)
  return b
}
function embaralhar(l, acaso) {
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(acaso() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] }
  return l
}
// shortcut: o anfitrião manda a partida inteira para todos (a tela só mostra a sua mão). Quem abre as ferramentas do navegador
// consegue espiar; separar as mãos por pessoa se um dia isso importar. Em troca, se o dono da sala sai, outro continua a partida.
export function criarPartida(ids, acaso = Math.random) {
  const monte = embaralhar(baralho(), acaso), maos = {}
  for (const id of ids) maos[id] = monte.splice(-MAO)
  const i = monte.findLastIndex(c => valorDe(c) < 10), [primeira] = monte.splice(i, 1)
  return { ordem: [...ids], maos, monte, mesa: [primeira], cor: corDe(primeira), vez: Math.floor(acaso() * ids.length), sentido: 1, puxar: 0, comprada: null, avisou: null, devendo: null, fim: null, lance: { n: 0 } }
}
export const daVez = p => p.ordem[p.vez]
export function serve(p, c) {
  const v = valorDe(c), topo = valorDe(p.mesa.at(-1))
  if (p.puxar) return v === MAIS4 || (v === MAIS2 && topo === MAIS2) // com castigo na mesa, só empilhando
  return corDe(c) === 4 || corDe(c) === p.cor || v === topo
}
export const podeJogar = (p, id, c) => !p.fim && daVez(p) === id && p.maos[id].includes(c) && (p.comprada === null || p.comprada === c) && serve(p, c)

const anotar = (p, t, de, mais) => { p.lance = { n: p.lance.n + 1, t, de, ...mais } }
function andar(p, casas = 1) { const q = p.ordem.length; p.vez = ((p.vez + p.sentido * casas) % q + q) % q; p.comprada = null }
function tirarDoMonte(p, id, quantas, acaso) {
  const novas = []
  while (novas.length < quantas) {
    if (!p.monte.length) { p.monte = embaralhar(p.mesa.splice(0, p.mesa.length - 1), acaso); if (!p.monte.length) break } // todas as cartas estão nas mãos
    novas.push(p.monte.pop())
  }
  p.maos[id].push(...novas)
  return novas
}
// Cada ação devolve true se valeu. cor: só para coringa.
export function jogar(p, id, c, cor) {
  const coringa = corDe(c) === 4
  if (!podeJogar(p, id, c) || (coringa && ![0, 1, 2, 3].includes(cor))) return false
  const mao = p.maos[id], v = valorDe(c)
  mao.splice(mao.indexOf(c), 1)
  p.mesa.push(c)
  p.cor = coringa ? cor : corDe(c)
  p.devendo = mao.length === 1 && p.avisou !== id ? id : null
  p.avisou = null
  let casas = 1, alvo = null
  if (v === INVERTE) { p.sentido *= -1; if (p.ordem.length === 2) casas = 2 }
  if (v === PULA) { casas = 2; alvo = p.ordem[((p.vez + p.sentido) % p.ordem.length + p.ordem.length) % p.ordem.length] }
  if (v === MAIS2) p.puxar += 2
  if (v === MAIS4) p.puxar += 4
  anotar(p, 'jogou', id, { c, alvo })
  if (!mao.length) p.fim = id
  else andar(p, casas)
  return true
}
export function comprar(p, id, acaso = Math.random) {
  if (p.fim || daVez(p) !== id || p.comprada !== null) return false
  p.devendo = p.avisou = null
  const castigo = p.puxar, novas = tirarDoMonte(p, id, castigo || 1, acaso)
  p.puxar = 0
  anotar(p, 'comprou', id, { q: novas.length, castigo: !!castigo })
  if (castigo || !novas.length || !serve(p, novas[0])) andar(p)
  else p.comprada = novas[0] // serve: pode jogar na hora ou passar
  return true
}
export function passar(p, id) {
  if (p.fim || daVez(p) !== id || p.comprada === null) return false
  anotar(p, 'passou', id)
  andar(p)
  return true
}
export const podeAvisar = (p, id) => !p.fim && !!p.maos[id] && (p.devendo === id || (daVez(p) === id && p.maos[id].length === 2 && p.avisou !== id))
export function avisar(p, id) {
  if (!podeAvisar(p, id)) return false
  if (p.devendo === id) p.devendo = null
  else p.avisou = id
  anotar(p, 'avisou', id)
  return true
}
export function pegar(p, id, acaso = Math.random) {
  if (p.fim || !p.maos[id] || !p.devendo || p.devendo === id) return false
  const alvo = p.devendo
  p.devendo = null
  anotar(p, 'pegou', id, { alvo, q: tirarDoMonte(p, alvo, 2, acaso).length })
  return true
}
// Alguém foi embora: as cartas voltam para baixo do monte e a vez segue.
export function sair(p, id) {
  const i = p.ordem.indexOf(id)
  if (i < 0) return
  const eraVez = i === p.vez
  p.monte.unshift(...p.maos[id])
  delete p.maos[id]
  p.ordem.splice(i, 1)
  if (p.devendo === id) p.devendo = null
  if (p.avisou === id) p.avisou = null
  const q = p.ordem.length
  if (!q) return
  if (i < p.vez) p.vez--
  else if (eraVez) { p.vez = (p.sentido > 0 ? i : i - 1 + q) % q; p.comprada = null }
  p.vez %= q
}
// Confere o que chega pela rede
export const partidaOk = p => !!p && Array.isArray(p.ordem) && Array.isArray(p.mesa) && p.mesa.length > 0 && [0, 1, 2, 3].includes(p.cor) && p.ordem.every(id => Array.isArray(p.maos?.[id])) && p.vez >= 0 && p.vez < p.ordem.length