// O personagem da pessoa, igual em todos os jogos: [chapéu, rosto, cor da roupa (0 = a do jogo), cor do cabelo, corte, tipo de roupa].
// Fica guardado no navegador, na mesma chave que o vestiário do Tribunal usa.
import { THREE, cor, modelo, juntarModelos, bonecoOk, enfeitarCabeca, corDoTerno, corpoDe, TERNOS, CABELOS, NOMES_TRAJES } from './cena.js?v=15'
export { bonecoOk }

const PECAS = [
  ['Chapéu', ['🚫 Nenhum', '🎩 Cartola', '🧢 Boné', '👑 Coroa', '🥳 Festa', '🤠 Vaqueiro', '🎅 Gorro']],
  ['Rosto', ['🚫 Nada', '🕶️ Óculos escuros', '🥸 Bigode', '👓 Óculos', '🔴 Nariz de palhaço']],
  ['Cor da roupa', ['🎲 A do jogo', ...TERNOS]], ['Cor do cabelo', CABELOS], ['Corte de cabelo', ['1 Corte 1', '2 Corte 2', '3 Corte 3']], ['Roupa', NOMES_TRAJES]
]
const ORDEM = [0, 1, 5, 2, 3, 4] // a ordem na tela
const sortear = (de = 0) => PECAS.map(([, l], i) => i < de || de && i === 5 ? 0 : Math.floor(Math.random() * l.length))
let meu
export function meuBoneco() {
  if (meu) return meu
  try { meu = JSON.parse(localStorage.getItem('visual')) } catch {}
  if (!bonecoOk(meu)) { meu = sortear(3); guardar() }
  meu[5] ??= 0
  return meu
}
function guardar() { try { localStorage.setItem('visual', JSON.stringify(meu)) } catch {} } // navegador sem memória: vale só até fechar

const CSS = `
  dialog { width:min(840px,calc(100vw - 20px)); max-height:calc(100dvh - 16px); padding:0; overflow:auto; box-sizing:border-box; color:#542b1a; background:#fff7e0; border:4px solid #542b1a; border-radius:22px; box-shadow:6px 8px 0 rgba(58,23,18,.55); font:700 17px/1.3 "Grandstander Variable","Arial Rounded MT Bold","Segoe UI",system-ui,sans-serif; }
  dialog::backdrop { background:rgba(48,14,8,.5); }
  h2 { margin:0; padding:14px 24px 10px; color:#fff; background:#f58040; border-bottom:4px solid #542b1a; font-size:27px; font-weight:900; line-height:1.1; text-transform:uppercase; }
  form { display:grid; grid-template-columns:270px 1fr; gap:0 20px; padding:16px 22px 20px; }
  canvas { width:270px; height:340px; border:4px solid #542b1a; border-radius:18px; background:#ffd9a0; }
  h3 { margin:0 0 5px; font-size:17px; } .opcoes { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:9px; }
  button { font:inherit; color:#542b1a; background:#fff; border:3px solid #542b1a; border-radius:12px; cursor:pointer; }
  .opcoes button { width:44px; height:44px; padding:0; font-size:23px; line-height:1; background:var(--c,#fff); }
  button[aria-pressed=true] { outline:4px solid #2e9a48; outline-offset:1px; } button:focus-visible { outline:4px solid #2f6fe0; outline-offset:2px; }
  p { margin:0 0 12px; font-size:14px; } .fim { display:flex; gap:10px; } .fim button { flex:1; padding:11px 10px 8px; font-size:18px; font-weight:800; box-shadow:3px 4px 0 #542b1a; } .fim button:last-child { color:#fff; background:#2e9a48; }
  @media (max-width:640px) { form { grid-template-columns:1fr; justify-items:center; padding:12px 14px 16px; } form > div { width:100%; } canvas { width:190px; height:210px; } }
`
let aberto = null
export async function abrirVestiario(aoMudar) {
  if (aberto) return
  meuBoneco()
  const casa = aberto = document.createElement('div'), raiz = casa.attachShadow({ mode: 'open' }) // fica separado do estilo de cada página
  casa.style.cssText = 'position:fixed;padding:0'
  raiz.innerHTML = `<style>${CSS}</style><dialog aria-labelledby="t"><h2 id="t">Meu personagem</h2><form method="dialog"><canvas aria-hidden="true"></canvas><div><div id="lista"></div><p>Vale em todos os jogos. Na Cozinha você escolhe o chapéu e a cor do chef lá dentro.</p><div class="fim"><button type="button" id="dado">🎲 Sortear</button><button>Pronto!</button></div></div></form></dialog>`
  document.body.append(casa)
  const janela = raiz.querySelector('dialog'), canvas = raiz.querySelector('canvas'), lista = raiz.getElementById('lista')

  await juntarModelos('./pecas.bin?v=2')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20), luz = new THREE.DirectionalLight('#fff4dc', 2.4)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  luz.position.set(-1.5, 3, -4)
  cena.add(new THREE.HemisphereLight('#ffffff', '#c98a5a', 1.9), luz)
  let boneco = null, tintas = {}
  const limpar = () => { boneco?.removeFromParent(); for (const t of Object.values(tintas)) t.dispose() }
  function montar() {
    limpar()
    const tinta = () => new THREE.MeshLambertMaterial({ vertexColors: true }), cabeca = new THREE.Group(), olho = new THREE.MeshLambertMaterial({ color: '#151517' })
    tintas = { avental: tinta(), gravata: tinta(), cabelo: tinta(), olho }
    tintas.avental.color.set(meu[2] ? corDoTerno(meu[2]) : '#2f6fe0')
    tintas.gravata.color.set('#ffcb2e')
    boneco = new THREE.Group()
    cabeca.position.y = 1.58
    cabeca.add(modelo('cabeca'))
    enfeitarCabeca(cabeca, tintas, meu)
    for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), olho); o.position.set(s * 0.075, 0.04, -0.18); cabeca.add(o) }
    boneco.add(cabeca, corpoDe(meu, tintas), modelo('braco_oi', tintas), modelo('braco_solto', tintas))
    boneco.children.at(-1).scale.x = -1
    cena.add(boneco)
  }
  const pintar = () => lista.querySelectorAll('.opcoes').forEach((d, k) => [...d.children].forEach((b, i) => b.setAttribute('aria-pressed', meu[ORDEM[k]] === i)))
  const mudar = novo => { meu = novo; guardar(); montar(); pintar() }
  lista.append(...ORDEM.flatMap(q => {
    const [titulo, itens] = PECAS[q]
    const h = document.createElement('h3'), d = document.createElement('div')
    h.textContent = titulo
    d.className = 'opcoes'
    d.append(...itens.map((o, i) => {
      const b = document.createElement('button'), [icone, ...nome] = typeof o === 'string' ? o.split(' ') : ['']
      b.type = 'button'
      b.textContent = icone
      b.ariaLabel = b.title = nome.join(' ') || `${titulo} ${i + 1}`
      if (!icone) b.style.setProperty('--c', '#' + cor(o).getHexString())
      b.onclick = () => mudar(meu.map((v, k) => k === q ? i : v))
      return b
    }))
    return [h, d]
  }))
  raiz.getElementById('dado').onclick = () => mudar(sortear())
  montar(); pintar()
  renderer.setAnimationLoop(ms => {
    const l = canvas.clientWidth, h = canvas.clientHeight
    if (!l) return
    if (canvas.width !== Math.round(l * renderer.getPixelRatio())) { renderer.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix() }
    boneco.rotation.y = Math.sin(ms / 1400) * 0.7
    camera.position.set(0, 1.55, -3.7)
    camera.lookAt(0, 1.3, 0)
    renderer.render(cena, camera)
  })
  janela.onclose = () => {
    renderer.setAnimationLoop(null)
    limpar()
    renderer.dispose()
    renderer.forceContextLoss()
    casa.remove()
    aberto = null
    aoMudar?.()
  }
  janela.showModal()
}
export function botaoPersonagem(aoMudar) {
  return Object.assign(document.createElement('button'), { type: 'button', className: 'personagem', textContent: '🧑‍🎤 Meu personagem', onclick: () => abrirVestiario(aoMudar).catch(e => { console.error(e); aberto?.remove(); aberto = null }) })
}
