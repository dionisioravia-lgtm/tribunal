// Regras do julgamento, sem tela nem rede. Teste em teste.html.

export const PAPEIS = {
  juiz: 'Juiz', reu: 'Réu', promotor: 'Promotor', advogado: 'Advogado', jurado: 'Jurado'
}

export const FASES = {
  acusacao: { nome: 'Acusação', segundos: 60, provas: 1 },
  defesa: { nome: 'Defesa', segundos: 60, provas: 2 },
  debate: { nome: 'Debate livre', segundos: 90, provas: 3 },
  votacao: { nome: 'Votação', segundos: 30, provas: 3 },
  veredito: { nome: 'Veredito', segundos: 14, provas: 3 }
}
const ORDEM = Object.keys(FASES)

export const CASOS = [
  { titulo: 'O sumiço da coxinha', acusacao: 'Comeu a última coxinha da festa, que era do aniversariante.', provas: ['Havia farelo na camisa do réu.', 'O réu disse que "nem gosta de coxinha", mas já foi visto comendo três.', 'O cachorro da casa também estava perto da mesa.'] },
  { titulo: 'O golpe do Wi-Fi', acusacao: 'Trocou a senha do Wi-Fi do prédio e cobrou dez reais de cada vizinho.', provas: ['A senha nova era o apelido do réu.', 'O réu apareceu com um tênis novo naquela semana.', 'O síndico também sabia a senha do roteador.'] },
  { titulo: 'A capivara no elevador', acusacao: 'Colocou uma capivara no elevador do shopping.', provas: ['A câmera filmou alguém com o mesmo boné do réu.', 'O réu tem 40 fotos de capivara no celular.', 'O shopping fica ao lado de um lago cheio de capivaras.'] },
  { titulo: 'O áudio de sete minutos', acusacao: 'Mandou um áudio de sete minutos no grupo da família às 3 da manhã.', provas: ['O áudio saiu do celular do réu.', 'No fundo dá para ouvir uma risada desconhecida.', 'O primo do réu sabe a senha do celular.'] },
  { titulo: 'O roubo do gnomo', acusacao: 'Sequestrou o gnomo de jardim da vizinha e pediu resgate.', provas: ['O bilhete de resgate tinha o mesmo erro de português que o réu comete.', 'Acharam terra de jardim no carro do réu.', 'A vizinha tinha acabado de fazer seguro do gnomo.'] },
  { titulo: 'O churrasco sabotado', acusacao: 'Trocou toda a carne do churrasco por berinjela.', provas: ['O réu foi o último a mexer na churrasqueira.', 'Há uma nota de 12 kg de berinjela, sem nome.', 'O cunhado do réu virou vegetariano no mês passado.'] },
  { titulo: 'O gol contra', acusacao: 'Fez gol contra de propósito na final do campeonato do bairro.', provas: ['O réu comemorou por dois segundos.', 'O time rival pagou um açaí para o réu depois do jogo.', 'O campo estava molhado e cheio de buracos.'] },
  { titulo: 'O despertador da escola', acusacao: 'Adiantou o relógio da escola para todo mundo sair uma hora mais cedo.', provas: ['Acharam uma escada perto do relógio com a digital do réu.', 'O réu já estava com a mochila pronta.', 'O zelador admitiu que o relógio vive com defeito.'] }
]

export function sortearPapeis(ids, sorte = Math.random) {
  const fila = [...ids]
  for (let i = fila.length - 1; i > 0; i--) {
    const j = Math.floor(sorte() * (i + 1))
    ;[fila[i], fila[j]] = [fila[j], fila[i]]
  }
  const ordem = Object.keys(PAPEIS)
  return Object.fromEntries(fila.map((id, i) => [id, ordem[i] ?? 'jurado']))
}

export const proximaFase = fase => ORDEM[ORDEM.indexOf(fase) + 1] ?? 'lobby'

// Sem jurados na sala, quem decide é o juiz.
export function eleitores(papeis, presentes) {
  const com = papel => presentes.filter(id => papeis[id] === papel)
  const jurados = com('jurado')
  return jurados.length ? jurados : com('juiz')
}

// Empate ou nenhum voto: na dúvida, inocente.
export function apurar(votos) {
  const lista = Object.values(votos)
  const culpado = lista.filter(v => v === 'culpado').length
  return { culpado, inocente: lista.length - culpado, resultado: culpado > lista.length - culpado ? 'culpado' : 'inocente' }
}
