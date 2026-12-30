// Regras do julgamento, sem tela nem rede. Teste em teste.html.

export const PAPEIS = {
  juiz: 'Juiz', promotor: 'Promotor', advogado: 'Advogado de defesa', testemunha: 'Testemunha', jurado: 'Jurado',
  jornalista: 'Jornalista', oficial: 'Oficial de justiça', reu: 'Acusado', autor: 'Autor da queixa'
}
// Quem entra a cada jogador a mais; depois disso, todo mundo é jurado.
const ORDEM = ['juiz', 'promotor', 'advogado', 'testemunha', 'jurado', 'jornalista', 'oficial', 'reu', 'autor']
export const MINIMO = 3
export const FASES = { denuncia: 'A acusação', julgamento: 'Julgamento', veredito: 'Veredito' }
export const LADOS = { promotor: 'Promotoria', advogado: 'Defesa' }
const CARTAS_POR_LADO = 5, MAX_NOTICIAS = 3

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
  'Uma foto borrada que pode ser o réu ou um pé de alface.', 'Um recibo de 47 kg de gelatina.', 'Um bilhete escrito "não fui eu", assinado pelo réu.', 'Uma meia molhada encontrada no local.',
  'O histórico de busca: "como esconder uma capivara".', 'Um vídeo do réu dançando na hora do crime.', 'Um atestado médico feito com giz de cera.', 'A digital do réu em um pudim.',
  'Um papagaio que repete "foi ele, foi ele".', 'Um mapa do crime desenhado em um guardanapo.', 'Uma peruca loira com etiqueta de preço.', 'Três testemunhos idênticos, com a mesma letra.',
  'Um pão de queijo mordido com a arcada do réu.', 'Uma passagem de ônibus para Nárnia.', 'Um boletim da quinta série: "mente muito bem".', 'Uma figurinha do réu rindo do crime.',
  'Um GPS que mostra o réu no fundo do mar.', 'Um diploma de detetive comprado na feira.', 'Uma mancha suspeita que cheira a ketchup.', 'Um áudio com muito vento e a palavra "berinjela".',
  'Um álibi: ele estava preso no banheiro.', 'O extrato bancário: R$ 3,50 e um cupom vencido.', 'Uma carta de amor para a vítima.', 'Uma luva que não serve em ninguém.',
  'O diário do réu, com a página do dia arrancada.', 'Um retrato falado que parece um abacate.', 'Um troféu de "Pior Mentiroso 2019".', 'Um gêmeo malvado que ninguém conhecia.',
  'Uma nota fiscal de fantasia de ninja.', 'Um pote de sorvete cheio de feijão.', 'Uma câmera de segurança que só filmou o teto.', 'O horóscopo do dia: "evite cometer crimes".',
  'Uma pegada tamanho 58.', 'Um contrato assinado com um carimbo de batata.', 'Um cachorro que late quando vê o réu.', 'Um print com a hora cortada.',
  'Uma receita médica: "precisa de férias do crime".', 'Um disquete que ninguém consegue abrir.', 'Um bigode falso ainda morno.', 'Uma cadeira de praia no local do crime.',
  'Um depoimento da mãe do réu: "ele é um anjo".', 'Uma cartela de bingo com sangue de groselha.', 'Um abaixo-assinado com 200 nomes de pombos.', 'O crachá do réu, esquecido no cofre.',
  'Uma fita cassete com risada maligna.', 'Um teste de polígrafo que explodiu.', 'Uma sacola com 14 controles remotos.', 'Um desenho infantil que mostra tudo.'
]
export const PERSONAGENS = [
  'Vizinha fofoqueira que viu tudo pela janela', 'Vidente que previu o crime, mas esqueceu de avisar', 'Motorista de aplicativo com nota 2,1', 'Ex do réu, ainda com mágoa', 'Pescador que aumenta toda história',
  'Criança de 6 anos muito séria', 'Especialista em pegadas de pato', 'Vendedor de coco que só fala de coco', 'Robô tentando parecer humano', 'Avó do réu, um pouco surda', 'Influencer que gravou, mas quer cobrar',
  'Ator de novela dramático demais', 'Detetive particular que nunca achou nada', 'Viajante do tempo que não pode contar o final', 'Personal trainer que mede tudo em flexões', 'Mordomo que jura que não foi o mordomo'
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

export const sortearPapeis = (ids, sorte) =>
  Object.fromEntries(embaralhar(ids, sorte).map((id, i) => [id, ORDEM[i] ?? 'jurado']))

// Só desenho/foto embutido e pequeno: nunca um endereço de fora.
export const arteOk = s => typeof s === 'string' && s.length < 60000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)
const limpo = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

export const VAZIO = {
  papeis: {}, acusado: null, maos: {}, personagem: '', vez: null, testemunha: null, pedido: null, evidencias: [], noticias: [],
  votos: {}, quadros: {}, presos: {}, passaros: {}, sentenca: null, nota: ''
}

const virar = (mapa, id) => {
  const { [id]: antes, ...resto } = mapa
  return antes ? resto : { ...resto, [id]: true }
}

// Devolve o que muda no jogo, ou null se a pessoa não pode fazer isso agora.
export function agir(jogo, { tipo, valor } = {}, de, presentes, sorte = Math.random) {
  const papel = jogo.papeis[de], correndo = jogo.fase === 'julgamento'
  const parado = jogo.presos[de] || jogo.passaros[de]
  const temVez = correndo && jogo.vez === papel && !!LADOS[papel]

  if (tipo === 'comecar') {
    if (!['lobby', 'veredito'].includes(jogo.fase) || presentes.length < MINIMO) return null
    return { ...VAZIO, fase: 'denuncia', papeis: sortearPapeis(presentes, sorte), personagem: umDe(PERSONAGENS, sorte) }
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
    if (tipo === 'descartar' && jogo.evidencias.length) {
      return { evidencias: jogo.evidencias.map((e, i) => i === jogo.evidencias.length - 1 ? { ...e, fora: !e.fora } : e) }
    }
    if (tipo === 'sentenca' && ['culpado', 'inocente'].includes(valor)) return { fase: 'veredito', sentenca: valor, vez: null, testemunha: null, presos: {}, passaros: {} }
  }
  if (temVez) {
    if (tipo === 'sino') return { vez: null }
    if (tipo === 'pedirTestemunha') return { pedido: papel }
    if (tipo === 'prova' && jogo.maos[papel]?.[valor]) {
      return {
        maos: { ...jogo.maos, [papel]: jogo.maos[papel].filter((_, i) => i !== valor) },
        evidencias: [...jogo.evidencias, { lado: papel, texto: jogo.maos[papel][valor] }]
      }
    }
    if (tipo === 'usarNoticia' && jogo.noticias[valor] && !jogo.evidencias.some(e => e.lado === papel && e.noticia === valor)) {
      return { evidencias: [...jogo.evidencias, { lado: papel, noticia: valor, texto: 'Saiu no jornal: ' + jogo.noticias[valor].titulo }] }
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
export function saiu(jogo, id, nome) {
  const papel = jogo.papeis[id]
  if (!papel || !['denuncia', 'julgamento'].includes(jogo.fase)) return null
  if (['juiz', 'promotor', 'advogado'].includes(papel)) return { ...VAZIO, fase: 'lobby', nota: `${nome} saiu e o julgamento foi cancelado.` }
  if (papel === 'testemunha') return { testemunha: null, pedido: null }
  if (papel === 'oficial') return { presos: {}, passaros: {} }
  return null
}
