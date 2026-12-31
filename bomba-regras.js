// Regras da Banana Bomba, sem tela nem rede (teste-bomba.html confere).
// Bomba e manual saem do mesmo número sorteado: todos montam os mesmos, e ninguém decora o manual.

export const CORES = { vermelho: '#e2382f', azul: '#2b6fe0', amarelo: '#f7c325', verde: '#2fa548', branco: '#f7f3ea', apagada: '#4a4440' }
export const FRUTAS = ['🍌', '🍎', '🍇', '🍉', '🍍', '🥥', '🍋', '🍓']
export const DIRECOES = ['cima', 'baixo', 'esquerda', 'direita']
export const MODULOS = { fios: 'Fios', botao: 'Botão', setas: 'Setas', chaves: 'Chaves', senha: 'Senha', luzes: 'Pisca-pisca' }
// Pontos em braile de 1 a 6: [coluna, linha]
export const BRAILE = { 1: [[0, 0]], 2: [[0, 0], [0, 1]], 3: [[0, 0], [1, 0]], 4: [[0, 0], [1, 0], [1, 1]], 5: [[0, 0], [1, 1]], 6: [[0, 0], [0, 1], [1, 0]] }
export const MAX_ERROS = 3
// Cada nível: [quantas peças, segundos, dureza de 1 a 3, peça certa]. Sem a última, as peças são sorteadas.
export const FASES = [
  [1, 150, 1, 'fios'], [1, 150, 1, 'botao'], [1, 150, 1, 'setas'], [1, 150, 1, 'chaves'], [1, 150, 1, 'senha'], [1, 150, 1, 'luzes'],
  [2, 240, 1], [2, 200, 1], [2, 170, 1], [2, 220, 2], [2, 180, 2], [2, 150, 2],
  [3, 300, 1], [3, 250, 1], [3, 280, 2], [3, 230, 2], [3, 260, 3], [3, 210, 3],
  [4, 330, 1], [4, 300, 2], [4, 250, 2], [4, 300, 3], [4, 240, 3],
  [5, 360, 2], [5, 300, 2], [5, 330, 3], [5, 270, 3],
  [6, 420, 3], [6, 330, 3], [6, 240, 3]
]
// Nome de cada grupo e o último nível dele
export const GRUPOS = [['Aprender', 6], ['Fácil', 12], ['Médio', 18], ['Difícil', 23], ['Insano', 27], ['Impossível', 30]]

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
  const vezes = s.embaralhar([1, 2, 3, 4, 5]), lados = s.embaralhar([true, true, false, false]), botoes = s.embaralhar([1, 2, 3, 4])
  const manual = {
    fios: tabela([3, 4, 5], () => tabela(LAMPADAS, () => s.um(FIOS))), // quantos fios -> cor da luz -> cor do fio
    botao: tabela(LAMPADAS, (_, i) => vezes[i]),
    setas: tabela(LAMPADAS, () => s.varios(4, () => s.um(DIRECOES))),
    chaves: tabela(LAMPADAS, (_, i) => lados[i]),
    senha: tabela(FRUTAS, () => s.varios(2, () => s.inteiro(1, 9))),
    luzes: tabela(LAMPADAS, (_, i) => botoes[i])
  }

  const [quantas, , dureza, fixa] = FASES[fase - 1]
  const tipos = fixa ? [fixa] : s.embaralhar(TIPOS).slice(0, quantas)
  const fabrica = {
    fios: () => {
      const luz = s.um(LAMPADAS), n = s.inteiro(3, 2 + dureza), cor = manual.fios[n][luz], outras = FIOS.filter(c => c !== cor)
      return { luz, fios: s.embaralhar([cor, ...s.varios(n - 1, () => s.um(outras))]) } // a cor certa aparece uma vez só
    },
    botao: () => ({ luzes: s.embaralhar(LAMPADAS).slice(0, dureza) }),
    setas: () => ({ luzes: s.varios(dureza, () => s.um(LAMPADAS)), digitos: s.varios(dureza, () => s.inteiro(1, 4)) }),
    chaves: () => ({ luzes: s.varios(4, () => s.um(LAMPADAS)) }),
    senha: () => ({ frutas: s.embaralhar(FRUTAS).slice(0, dureza) }),
    luzes: () => ({ seq: s.varios(dureza + 1, () => s.um(LAMPADAS)) })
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
  fios: (man, m) => [m.fios.indexOf(man[m.fios.length][m.luz])],
  botao: (man, m) => m.luzes.map(l => man[l]),
  setas: (man, m) => m.luzes.map((l, i) => man[l][m.digitos[i] - 1]),
  chaves: (man, m) => [m.luzes.map(l => man[l]).join()],
  senha: (man, m) => m.frutas.flatMap(f => man[f]),
  luzes: (man, m) => m.seq.map(c => man[c])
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
