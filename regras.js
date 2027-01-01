// Regras do julgamento, sem tela nem rede. Teste em teste.html.

export const PAPEIS = {
  juiz: 'Juiz', promotor: 'Promotor', advogado: 'Advogado de defesa', testemunha: 'Testemunha', jurado: 'Jurado',
  jornalista: 'Jornalista', oficial: 'Oficial de justiça', reu: 'Acusado', autor: 'Autor da queixa'
}
// Do mais ao menos útil: um papel aberto para cada pessoa na sala; depois do último, todo mundo é jurado.
const ORDEM = ['juiz', 'promotor', 'advogado', 'testemunha', 'jurado', 'jornalista', 'oficial', 'reu', 'autor']
export const MINIMO = 3
export const FASES = { escolha: 'Escolha dos papéis', denuncia: 'A acusação', julgamento: 'Julgamento', veredito: 'Veredito' }
export const LADOS = { promotor: 'Promotoria', advogado: 'Defesa' }
const CARTAS_POR_LADO = 9, MAX_NOTICIAS = 3
export const MAX_PROVAS = 5
export const CASTIGOS = { fina: 'voz fininha', monstro: 'voz de monstro', cabecao: 'cabeção' }
export const MAX_CASTIGOS = 3, DURA_CASTIGO = 30000, ESPERA_CASTIGO = 45000, MAX_PROTESTOS = 2

export const REUS = ['Dona Neide do 302', 'Seu Osvaldo da padaria', 'Um pombo de gravata', 'O primo do Kleber', 'Papai Noel de shopping', 'A tia do bolo de pote', 'Um ET chamado Wesley', 'O síndico Valdemar', 'Bigode, o gato', 'O estagiário', 'A fada do dente', 'Juninho Bala Tensa', 'O mascote do posto', 'Vovó Creuza', 'Um palhaço aposentado']
export const CRIMES = [
  'Comeu a última coxinha da festa e culpou o cachorro.', 'Mandou um áudio de sete minutos no grupo da família às 3 da manhã.',
  'Colocou uma capivara no elevador do shopping.', 'Vendeu o mesmo sofá para onze pessoas.', 'Sequestrou o gnomo de jardim da vizinha e pediu resgate.',
  'Trocou toda a carne do churrasco por berinjela.', 'Fingiu ser estátua para não pagar o condomínio.', 'Fez gol contra de propósito e comemorou.',
  'Roubou o Wi-Fi da igreja para assistir novela.', 'Ensinou um papagaio a dar golpe por telefone.', 'Soltou um pum no elevador e acusou um bebê.',
  'Adiantou o relógio da escola para sair mais cedo.', 'Abriu uma pizzaria sem forno.', 'Casou com a própria sombra para pagar menos imposto.',
  'Pintou uma vaca de zebra e cobrou ingresso.', 'Furou a fila do banco usando um bigode falso.', 'Contrabandeou pão de queijo dentro de um violão.',
  'Deu spoiler do final para o cinema inteiro.', 'Alugou a casa do vizinho enquanto ele viajava.', 'Guardou feijão no pote de sorvete e estragou uma infância.'
]
export const PROVAS = [
  'Foto borrada | Pode ser o réu ou um pé de alface', 'Recibo de gelatina | 47 kg, sabor uva', 'Bilhete "não fui eu" | Assinado pelo réu', 'Meia molhada | Ainda morna',
  'Histórico de busca | "como esconder uma capivara"', 'Vídeo de dancinha | Gravado na hora do crime', 'Atestado médico | Feito com giz de cera', 'Pudim com digital | O dedo inteiro, na verdade',
  'Papagaio | Só sabe dizer "foi ele"', 'Mapa do crime | Desenhado em um guardanapo', 'Peruca loira | Com a etiqueta do preço', 'Pão de queijo mordido | A arcada bate',
  'Passagem para Nárnia | Só de ida, saindo do armário', 'Boletim da quinta série | "Mente muito bem"', 'Figurinha do réu | Rindo do crime', 'GPS quebrado | Mostra o réu no fundo do mar',
  'Diploma de detetive | Comprado na feira', 'Mancha suspeita | Cheira a ketchup', 'Áudio com vento | Dá para ouvir "berinjela"', 'Extrato bancário | R$ 3,50 e um cupom vencido',
  'Carta de amor | Endereçada à vítima', 'Luva | Não serve em ninguém', 'Diário do réu | Falta a página do dia', 'Retrato falado | Parece um abacate',
  'Troféu | "Pior Mentiroso 2019"', 'Fantasia de ninja | Tamanho GG', 'Pote de sorvete | Cheio de feijão', 'Contrato | Assinado com carimbo de batata',
  'Disquete | Ninguém consegue abrir', 'Bigode falso | Usado mais de uma vez', 'Cadeira de praia | A 400 km do mar', 'Cartela de bingo | Com sangue de groselha',
  'Crachá do réu | Esquecido dentro do cofre', 'Fita cassete | 40 minutos de risada maligna', 'Sacola | 14 controles remotos', 'Desenho infantil | Mostra absolutamente tudo',
  'Preso no banheiro | Das 14h às 19h, sem papel | s', 'Gêmeo malvado | Ninguém conhecia até hoje | s', 'Três testemunhos iguais | Com a mesma letra | s', 'Câmera de segurança | Só filmou o teto | s',
  'Horóscopo do dia | "Evite cometer crimes" | s', 'Pegada tamanho 58 | O réu calça 36 | s', 'Cachorro nervoso | Late sempre que vê o réu | s', 'Print | Com a hora cortada | s',
  'Férias do crime | Por recomendação médica | s', 'Palavra da mãe | "Ele é um anjo" | s', 'Abaixo-assinado | 200 nomes, todos de pombos | s', 'Teste de polígrafo | A máquina explodiu | s'
]
// Nome | detalhe | retrato
export const PERSONAGENS = [
  'Vizinha fofoqueira | Viu tudo pela janela | 👵', 'Vidente | Previu o crime e esqueceu de avisar | 🔮', 'Motorista de app | Nota 2,1 | 🚕', 'Ex do réu | Ainda com mágoa | 💔', 'Pescador | Aumenta toda história | 🎣',
  'Criança de 6 anos | Muito séria | 🧒', 'Expert em pegadas | De pato | 🦆', 'Vendedor de coco | Só fala de coco | 🥥', 'Humano normal | Com certeza não é um robô | 🤖', 'Avó do réu | Um pouco surda | 🧶', 'Influencer | Gravou, mas quer cobrar | 🤳',
  'Ator de novela | Dramático demais | 🎭', 'Detetive | Nunca achou nada | 🕵️', 'Viajante do tempo | Não pode contar o final | ⏳', 'Personal trainer | Mede tudo em flexões | 💪', 'Mordomo | Jura que não foi o mordomo | 🤵', 'Jardineira | Sabe onde está enterrado | 🌻'
]

export function embaralhar(lista, sorte = Math.random) {
  const f = [...lista]
  for (let i = f.length - 1; i > 0; i--) {
    const j = Math.floor(sorte() * (i + 1))
    ;[f[i], f[j]] = [f[j], f[i]]
  }
  return f
}
export const umDe = (lista, sorte = Math.random) => lista[Math.floor(sorte() * lista.length)]

// Com quantas pessoas o papel libera: três jogam com os essenciais, e cada pessoa a mais abre o próximo da ORDEM.
export const liberaCom = papel => Math.max(MINIMO, ORDEM.indexOf(papel) + 1)
const semEscolha = (escolhas, ids) => ids.filter(id => !escolhas[id])

// Um papel por pessoa. Como há um papel aberto para cada um, os essenciais sempre são preenchidos.
export const podeEscolher = (escolhas, papel, id, presentes) =>
  ORDEM.includes(papel) && liberaCom(papel) <= presentes.length && !Object.entries(escolhas).some(([de, p]) => p === papel && de !== id)

// Quem escolheu fica com o seu; o resto recebe os papéis que sobraram.
export function sortearPapeis(ids, sorte, escolhas = {}) {
  const livres = ORDEM.filter(p => !Object.values(escolhas).includes(p))
  return { ...escolhas, ...Object.fromEntries(embaralhar(semEscolha(escolhas, ids), sorte).map((id, i) => [id, livres[i] ?? 'jurado'])) }
}

// Só desenho/foto embutido e pequeno: nunca um endereço de fora.
export const arteOk = s => typeof s === 'string' && s.length < 60000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)
const limpo = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

// Carta é um texto só: "Título | piada | s" (s = situação, sem nada = objeto)
export const partes = texto => String(texto).split('|').map(p => p.trim())
export const usadas = (jogo, lado) => jogo.evidencias.filter(e => e.lado === lado).length

export const VAZIO = {
  escolhas: {}, papeis: {}, acusado: null, maos: {}, personagens: {}, vez: null, testemunha: null, pedido: null, evidencias: [], noticias: [],
  votos: {}, quadros: {}, presos: {}, passaros: {}, castigo: null, protesto: null, protestos: {}, aceito: false, sentenca: null, nota: ''
}

const virar = (mapa, id) => {
  const { [id]: antes, ...resto } = mapa
  return antes ? resto : { ...resto, [id]: true }
}

// Devolve o que muda no jogo, ou null se a pessoa não pode fazer isso agora.
export function agir(jogo, { tipo, valor } = {}, de, presentes, sorte = Math.random, agora = Date.now()) {
  const papel = jogo.papeis[de], correndo = jogo.fase === 'julgamento'
  const parado = jogo.presos[de] || jogo.passaros[de]
  const temVez = correndo && jogo.vez === papel && !!LADOS[papel]

  if (tipo === 'comecar') {
    if (!['lobby', 'veredito'].includes(jogo.fase) || presentes.length < MINIMO) return null
    return { ...VAZIO, fase: 'escolha' }
  }
  if (jogo.fase === 'escolha') {
    if (tipo === 'voltar') return { ...VAZIO, fase: 'lobby' }
    if (tipo === 'escolher') {
      const { [de]: atual, ...outras } = jogo.escolhas
      if (atual && atual === valor) return { escolhas: outras } // clicar de novo larga o papel
      return podeEscolher(jogo.escolhas, valor, de, presentes) ? { escolhas: { ...jogo.escolhas, [de]: valor } } : null
    }
    if (tipo === 'iniciar' && presentes.length >= MINIMO) {
      const [promotor, advogado] = embaralhar(PERSONAGENS, sorte)
      return { ...VAZIO, fase: 'denuncia', papeis: sortearPapeis(presentes, sorte, jogo.escolhas), personagens: { promotor, advogado } }
    }
  }
  if (tipo === 'cartas') {
    if (jogo.fase !== 'lobby' || !Array.isArray(valor)) return null
    return { cartas: { ...jogo.cartas, [de]: valor.map(c => limpo(c, 110)).filter(Boolean).slice(0, 20) } }
  }
  if (tipo === 'cancelar') return papel === 'juiz' && jogo.fase !== 'lobby' ? { ...VAZIO, fase: 'lobby', nota: 'O juiz encerrou a sessão.' } : null
  if (parado) return null

  if (tipo === 'denunciar') {
    const nome = limpo(valor?.nome, 40), crime = limpo(valor?.crime, 160)
    if (papel !== 'promotor' || jogo.fase !== 'denuncia' || !nome || !crime) return null
    const baralho = embaralhar([...PROVAS, ...Object.values(jogo.cartas ?? {}).flat()], sorte)
    return {
      fase: 'julgamento', acusado: { nome, crime, foto: arteOk(valor.foto) ? valor.foto : '' },
      maos: { promotor: baralho.slice(0, CARTAS_POR_LADO), advogado: baralho.slice(CARTAS_POR_LADO, CARTAS_POR_LADO * 2) }
    }
  }
  if (!correndo) return null

  if (papel === 'juiz') {
    if (tipo === 'vez' && LADOS[valor]) return { vez: jogo.vez === valor ? null : valor }
    if (tipo === 'testemunha' && LADOS[valor] && presentes.some(id => jogo.papeis[id] === 'testemunha')) {
      return { testemunha: jogo.testemunha === valor ? null : valor, pedido: null }
    }
    if (tipo === 'descartar' && Object.hasOwn(jogo.evidencias, valor)) {
      return { evidencias: jogo.evidencias.map((e, i) => i === valor ? { ...e, fora: !e.fora } : e) }
    }
    if (tipo === 'castigar' && Object.hasOwn(CASTIGOS, valor?.tipo ?? '') && valor.alvo !== de && jogo.papeis[valor.alvo] && presentes.includes(valor.alvo)) {
      const n = jogo.castigo?.n ?? 0
      // Math.abs: se outra pessoa assumir a partida com o relógio errado, a espera não trava
      if (n >= MAX_CASTIGOS || (n && Math.abs(agora - jogo.castigo.quando) < DURA_CASTIGO + ESPERA_CASTIGO)) return null
      return { castigo: { n: n + 1, tipo: valor.tipo, alvo: valor.alvo, quando: agora } }
    }
    if (tipo === 'decidir' && jogo.protesto) return { protesto: null, aceito: valor === true, vez: valor === true ? jogo.protesto : jogo.vez }
    if (tipo === 'sentenca' && ['culpado', 'inocente'].includes(valor)) return { fase: 'veredito', sentenca: valor, vez: null, testemunha: null, protesto: null, presos: {}, passaros: {} }
  }
  if (tipo === 'protestar' && LADOS[papel] && !jogo.protesto && (jogo.protestos[papel] ?? 0) < MAX_PROTESTOS) {
    return { protesto: papel, protestos: { ...jogo.protestos, [papel]: (jogo.protestos[papel] ?? 0) + 1 } }
  }
  if (temVez) {
    if (tipo === 'sino') return { vez: null }
    if (tipo === 'pedirTestemunha') return { pedido: papel }
    if (usadas(jogo, papel) >= MAX_PROVAS) return null
    if (tipo === 'prova' && jogo.maos[papel]?.[valor]) {
      return {
        maos: { ...jogo.maos, [papel]: jogo.maos[papel].filter((_, i) => i !== valor) },
        evidencias: [...jogo.evidencias, { lado: papel, texto: jogo.maos[papel][valor] }]
      }
    }
    if (tipo === 'usarNoticia' && jogo.noticias[valor] && !jogo.evidencias.some(e => e.lado === papel && e.noticia === valor)) {
      return { evidencias: [...jogo.evidencias, { lado: papel, noticia: valor, texto: 'Saiu no jornal | ' + jogo.noticias[valor].titulo }] }
    }
  }
  if (papel === 'jornalista' && tipo === 'noticia' && jogo.noticias.length < MAX_NOTICIAS) {
    const titulo = limpo(valor?.titulo, 80)
    return titulo ? { noticias: [...jogo.noticias, { titulo, arte: arteOk(valor.arte) ? valor.arte : '' }] } : null
  }
  if (papel === 'jurado') {
    if (tipo === 'voto' && ['culpado', 'inocente'].includes(valor)) return { votos: { ...jogo.votos, [de]: valor } }
    if (tipo === 'quadro' && arteOk(valor)) return { quadros: { ...jogo.quadros, [de]: valor } }
  }
  if (papel === 'oficial' && valor !== de && jogo.papeis[valor] && presentes.includes(valor)) {
    if (tipo === 'algemar') return { presos: virar(jogo.presos, valor) }
    if (tipo === 'passaro') return { passaros: virar(jogo.passaros, valor) }
  }
  return null
}

// Alguém caiu: sem juiz, promotor ou defesa não tem julgamento; os outros só deixam o lugar vazio.
export function saiu(jogo, id, nome, presentes = []) {
  if (jogo.fase === 'escolha') {
    if (presentes.length < MINIMO) return { ...VAZIO, fase: 'lobby', nota: `${nome} saiu. O julgamento precisa de 3 pessoas.` }
    const { [id]: _, ...escolhas } = jogo.escolhas
    return { escolhas: Object.fromEntries(Object.entries(escolhas).filter(([, p]) => liberaCom(p) <= presentes.length)) }
  }
  const papel = jogo.papeis[id]
  if (!papel || !['denuncia', 'julgamento'].includes(jogo.fase)) return null
  if (['juiz', 'promotor', 'advogado'].includes(papel)) return { ...VAZIO, fase: 'lobby', nota: `${nome} saiu e o julgamento foi cancelado.` }
  if (papel === 'testemunha') return { testemunha: null, pedido: null }
  if (papel === 'oficial') return { presos: {}, passaros: {} }
  return null
}
