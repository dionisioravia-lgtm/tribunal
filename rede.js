// Como as pessoas se acham e se ligam, igual em todos os jogos.

// Servidores onde os navegadores se encontram (testados em 01/01/2027: 12 de 12 recados entregues). Basta um funcionar; mais que 5 pesa em PC fraco.
const ENCONTRO = ['relay.ditto.pub', 'relay.primal.net', 'relay.minibolt.info', 'no.str.cr', 'bucket.coracle.social'].map(s => 'wss://' + s)
// shortcut: sem servidor reserva (TURN), duas redes muito fechadas não se ligam; pôr aqui { urls, username, credential } de uma conta.
const RESERVA = []

export async function abrirSala(appId, codigo) {
  const { joinRoom } = await import('https://esm.run/trystero@0.27.0').catch(() => import('https://esm.sh/trystero@0.27.0'))
  return joinRoom({ appId, password: codigo, identity: 'none', relayConfig: { urls: ENCONTRO }, ...(RESERVA.length && { turnConfig: RESERVA }) }, codigo)
}

// Código curto, sem 0/O e 1/I para não confundir. A primeira letra diz o jogo: serve na página inicial e em qualquer jogo.
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const JOGOS = { T: 'tribunal', C: 'cozinha', B: 'bomba', K: 'corrida', R: 'carro', N: 'ninho', A: 'boia', U: 'cartas', G: 'briga', J: 'tabuleiro' }
const aqui = location.pathname.match(/(\w+)\.html$/)?.[1]
export const novoCodigo = () => (Object.keys(JOGOS).find(l => JOGOS[l] === aqui) ?? '') + [...crypto.getRandomValues(new Uint8Array(5))].map(b => LETRAS[b % LETRAS.length]).join('')
export function lerCodigo(texto) {
  const c = texto.trim().split('#').pop().toUpperCase().replace(/[^A-Z0-9]/g, '')
  return c.length === 6 ? c : null
}
// Endereço da sala quando o código é de outro jogo; null quando é deste.
export const outroJogo = c => JOGOS[c[0]] && JOGOS[c[0]] !== aqui ? JOGOS[c[0]] + '.html#' + c : null

// Quem criou a sala pode recarregar e abrir de novo sozinho; convidado nunca abre uma sala vazia sem saber.
export const guardarMinha = codigo => { try { localStorage.setItem('minhaSala', codigo) } catch {} }
export const ehMinha = codigo => { try { return localStorage.getItem('minhaSala') === codigo } catch { return false } }

// O que dizer a quem ainda não entrou: sempre [texto, botão ou undefined]
export function procura(ms, bloqueada, codigo) {
  if (bloqueada) return ['Achei a sala, mas a internet de um de vocês bloqueou a ligação. Troque do Wi-Fi para o 4G (ou o contrário), desligue a VPN e tente de novo.', 'Tentar de novo']
  if (ms > 28000) return [`Ainda não achei ninguém na sala ${codigo}. Peça pro seu amigo deixar o jogo aberto na tela e confira o código.`, 'Tentar de novo']
  return [ms > 8000 ? 'Ainda procurando a sala… pode levar uns 30 segundos.' : 'Procurando a sala…', undefined]
}

// Voltar pelo botão do navegador traz a página congelada, já fora da sala.
addEventListener('pageshow', e => { if (e.persisted) location.reload() })

// Navegador de dentro de outro app costuma bloquear microfone e ligação.
if (/FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|Line\/|Snapchat/i.test(navigator.userAgent)) {
  document.getElementById('chamada')?.after(Object.assign(document.createElement('p'), { textContent: 'Você abriu por dentro de outro app. Se não entrar, toque nos três pontinhos e escolha “Abrir no navegador”.' }))
}