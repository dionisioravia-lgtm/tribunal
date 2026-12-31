// Regras da Banana Bomba, sem tela nem rede (teste-bomba.html confere).
// Bomba e manual saem do mesmo número sorteado: todos montam os mesmos, e ninguém decora o manual.

export const CORES = { vermelho: '#e2382f', azul: '#2b6fe0', amarelo: '#f7c325', verde: '#2fa548', branco: '#f7f3ea', apagada: '#4a4440' }
export const FRUTAS = ['🍌', '🍎', '🍇', '🍉', '🍍', '🥥', '🍋', '🍓']
export const DIRECOES = ['cima', 'baixo', 'esquerda', 'direita']
export const MODULOS = { fios: 'Fios', botao: 'Botão', setas: 'Setas', chaves: 'Chaves', senha: 'Senha', luzes: 'Pisca-pisca' }
// Pontos em braile de 1 a 6: [coluna, linha]
export const BRAILE = { 1: [[0, 0]], 2: [[0, 0], [0, 1]], 3: [[0, 0], [1, 0]], 4: [[0, 0], [1, 0], [1, 1]], 5: [[0, 0], [1, 1]], 6: [[0, 0], [0, 1], [1, 0]] }
export const MAX_ERROS = 3
// Cada fase: [quantas peças, segundos]. A fase nova sempre traz a peça nova.
export const FASES = [[2, 240], [3, 270], [3, 240], [4, 300], [4, 270], [5, 330], [5, 280], [6, 330], [6, 270], [6, 210]]

const TIPOS = Object.keys(MODULOS)
const LAMPADAS = ['vermelho', 'azul', 'amarelo', 'verde']
const FIOS = [...LAMPADAS, 'branco']

function sorteador(semente) {
  const r = () => {
    semente = semente + 0x6D2B79F5 | 0
    let t = Math.imul(semente ^ semente >>> 15, 1 | semente)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
  const inteiro = (de, ate) => de + Math.floor(r() * (ate - de + 1))
  const um = lista => lista[inteiro(0, lista.length - 1)]
  const embaralhar = lista => {
    const a = [...lista]
    for (let i = a.length - 1; i > 0; i--) { const j = inteiro(0, i);[a[i], a[j]] = [a[j], a[i]] }
    return a
  }
  return { inteiro, um, embaralhar, varios: (n, f) => Array.from({ length: n }, f) }
}
const tabela = (chaves, f) => Object.fromEntries(chaves.map((c, i) => [c, f(c, i)]))

export function criarBomba(semente, fase) {
  const s = sorteador(semente)
  const vezes = s.embaralhar([1, 2, 3, 4, 5])
  const manual = {
    fios: tabela(LAMPADAS, () => s.embaralhar(FIOS)),
    botao: tabela(LAMPADAS, (_, i) => vezes[i]),
    setas: tabela(LAMPADAS, () => s.varios(6, () => s.um(DIRECOES))),
    chaves: tabela(['verde', 'vermelho', 'apagada'], () => s.varios(4, () => s.um([true, false]))),
    senha: tabela(FRUTAS, () => s.varios(2, () => s.inteiro(1, 9))),
    luzes: { par: tabela(LAMPADAS, () => 0), impar: tabela(LAMPADAS, () => 0) }
  }
  for (const lado of ['par', 'impar']) {
    const ordem = s.embaralhar([1, 2, 3, 4])
    LAMPADAS.forEach((c, i) => { manual.luzes[lado][c] = ordem[i] })
  }

  const [quantas] = FASES[fase - 1], liberados = TIPOS.slice(0, fase + 1), novo = liberados.at(-1)
  const tipos = s.embaralhar([novo, ...s.embaralhar(liberados.filter(t => t !== novo)).slice(0, quantas - 1)])
  const fabrica = {
    fios: () => ({ luz: s.um(LAMPADAS), fios: s.varios(s.inteiro(3, 5), () => s.um(FIOS)) }),
    botao: () => ({ luzes: s.embaralhar(LAMPADAS).slice(0, 3) }),
    setas: () => ({ luzes: s.varios(3, () => s.um(LAMPADAS)), digitos: s.varios(3, () => s.inteiro(1, 6)) }),
    chaves: () => ({ luzes: s.varios(4, () => s.um(['verde', 'vermelho', 'apagada'])) }),
    senha: () => ({ frutas: s.embaralhar(FRUTAS).slice(0, 2) }),
    luzes: () => ({ digito: s.inteiro(1, 6), seq: s.varios(4, () => s.um(LAMPADAS)) })
  }
  const modulos = tipos.map(tipo => {
    const m = { tipo, ...fabrica[tipo]() }
    m.certo = respostas[tipo](manual[tipo], m)
    return m
  })
  return { manual, modulos }
}

// O que o manual manda fazer em cada peça, passo a passo.
const respostas = {
  fios: (man, m) => [m.fios.indexOf(man[m.luz].find(c => m.fios.includes(c)))],
  botao: (man, m) => m.luzes.map(l => man[l]),
  setas: (man, m) => m.luzes.map((l, i) => man[l][m.digitos[i] - 1]),
  chaves: (man, m) => [m.luzes.map((l, i) => man[l][i]).join()],
  senha: (man, m) => m.frutas.flatMap(f => man[f]),
  luzes: (man, m) => m.seq.map(c => man[m.digito % 2 ? 'impar' : 'par'][c])
}

export const estadoInicial = bomba => bomba.modulos.map(m => ({ passo: 0, feito: false, toques: 0, cortados: [], chaves: [false, false, false, false], tipo: m.tipo }))

// O cego mexeu na peça i. Muda o estado e devolve 'erro', 'ok', 'feito' ou null (nada aconteceu).
export function agir(bomba, estados, i, valor) {
  const m = bomba.modulos[i], e = estados[i]
  if (!m || !e || e.feito) return null
  if (m.tipo === 'fios') {
    if (!Number.isInteger(valor) || valor < 0 || valor >= m.fios.length || e.cortados.includes(valor)) return null
    e.cortados.push(valor)
  }
  if (m.tipo === 'botao') {
    if (valor === 'aperta') { e.toques = Math.min(9, e.toques + 1); return 'ok' }
    if (valor !== 'ok' || !e.toques) return null
    valor = e.toques
    e.toques = 0
  }
  if (m.tipo === 'chaves') {
    if ([0, 1, 2, 3].includes(valor)) { e.chaves[valor] = !e.chaves[valor]; return 'ok' }
    if (valor !== 'ok') return null
    valor = e.chaves.join()
  }
  if (valor !== m.certo[e.passo]) {
    if (m.tipo === 'senha' || m.tipo === 'luzes') e.passo = 0
    return 'erro'
  }
  e.passo++
  e.feito = e.passo === m.certo.length
  return e.feito ? 'feito' : 'ok'
}
