// Mundo 3D da Briga Caótica. As contas mandam bumbum e cabeça; os braços balançam aqui.
import { THREE, modelo, textura, enfeitarCabeca, corDoTerno, corpoDe } from './cena.js?v=15'
import { peca, caixa, grupo, pintar, aceso, G, nomeTex, pronta, forma } from './kart-cena.js?v=7'
import { ARENAS, ALTO, RH, inclina, pisoDesce, chapaQuente, ventoDe, barraDe, placaDe, chaoEm, novaRodada, alturaPiso, maosEm, arco } from './briga-fisica.js?v=4'
import { abrirPalco, espalhar, calmo } from './palco.js?v=1'

const Q = Math.PI / 2
export const CORES = ['#e23b30', '#2f6fe0', '#38a84f', '#ffc21f', '#8b4fd0', '#ff7a2b', '#f06aa8', '#22b3b3']
export const MANGA = new THREE.CylinderGeometry(1, 1, 1, 12)
const Y = new THREE.Vector3(0, 1, 0), TAM = 1.3, PISO = 0.55 // o terno começa a 0,55 do chão do modelo

// O mesmo boneco de todos os jogos, virado para +z, com corpo e cabeça soltos. Devolve os grupos que se mexem.
export function fazerBoneco(pai, corRoupa, jeito) {
  const tinta = c => { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); if (c) m.color.set(c); return m }, tintas = { avental: tinta(corRoupa), gravata: tinta('#ffcb2e'), cabelo: tinta() }
  const corpo = grupo(pai), cabeca = grupo(pai), dentro = grupo(corpo, [0, -RH - PISO * TAM, 0]), rosto = grupo(cabeca)
  for (const g of [dentro, rosto]) { g.rotation.y = Math.PI; g.scale.setScalar(TAM) } // os modelos olham para -z
  dentro.add(corpoDe(jeito, tintas)); rosto.add(modelo('cabeca')); enfeitarCabeca(rosto, tintas, jeito)
  const abertos = grupo(rosto), fechados = grupo(rosto), preto = pintar('#151517')
  for (const s of [-1, 1]) { peca(abertos, G.bola, preto, [0.032, 0.032, 0.032], [s * 0.075, 0.04, -0.18]); for (const g of [-1, 1]) caixa(fechados, preto, [0.085, 0.018, 0.02], [s * 0.078, 0.04, -0.2], 0.008, [0, 0, g * 0.75]) }
  const boca = peca(rosto, G.bola, pintar('#6b2620'), [0.036, 0.004, 0.014], [0, -0.074, -0.186]), manga = new THREE.MeshLambertMaterial({ color: corRoupa })
  const membros = [-1, 1].map(s => {
    const mao = grupo(pai), poses = ['solta', 'punho', 'pare'].map(n => { const g = modelo('mao_' + n, tintas); g.scale.set(s * 1.2, 1.2, 1.2); g.position.y = 0.06; mao.add(g); return g })
    return { s, braco: 1, tubo: peca(pai, MANGA, manga, [1, 1, 1], [0, 0, 0]), ombro: peca(pai, G.bola, manga, [0.135, 0.135, 0.135], [0, 0, 0]), pata: mao, poses, p: new THREE.Vector3(), v: new THREE.Vector3(), novo: true }
  })
  membros.push(fazerPerna(pai, 1)) // o sapato só aparece na hora do chute; na Briga, as duas pernas aparecem sempre
  return { corpo, cabeca, abertos, fechados, boca, membros, tintas: [...Object.values(tintas), manga] }
}
function fazerPerna(pai, s) {
  const pe = grupo(pai); caixa(pe, pintar('#3a2a26'), [0.24, 0.2, 0.4], [0, 0, 0.06], 0.09); caixa(pe, pintar('#fff8ee'), [0.26, 0.06, 0.42], [0, -0.1, 0.06], 0.03)
  return { s, braco: 0, tubo: peca(pai, MANGA, pintar('#35323e'), [1, 1, 1], [0, 0, 0]), pata: pe, p: new THREE.Vector3(), v: new THREE.Vector3(), novo: true }
}
// Deixa o tronco entortar como banana: a placa de vídeo empurra o meio do corpo (curva), sem mexer nas pontas
function entortar(b) {
  const u = { base: { value: new THREE.Vector3() }, eixo: { value: new THREE.Vector3(0, 1, 0) }, curva: { value: new THREE.Vector3() } }, novos = new Map()
  b.corpo.traverse(o => {
    if (!o.isMesh) return
    if (!novos.has(o.material)) {
      const m = o.material.clone(); novos.set(o.material, m); b.tintas.push(m)
      m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'uniform vec3 base, eixo, curva;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 noMundo = modelMatrix * vec4(transformed, 1.0); { float k = clamp(dot(noMundo.xyz - base, eixo), 0.0, 1.0); noMundo.xyz += curva * 4.0 * k * (1.0 - k); } vec4 mvPosition = viewMatrix * noMundo; gl_Position = projectionMatrix * mvPosition;`) }
      m.customProgramCacheKey = () => 'entorta'
    }
    o.material = novos.get(o.material)
  })
  return u
}
export const roupaDe = l => l.boneco?.[2] ? corDoTerno(l.boneco[2]) : CORES[l.cor % 8]
function fazerArma(t) {
  const g = grupo(), P = pintar
  if (t === 0) { peca(g, G.disco, P('#3a3a44'), [0.42, 0.1, 0.42], [0, 0, 0.72]); peca(g, G.disco, P('#5a5a68'), [0.35, 0.11, 0.35], [0, 0.01, 0.72]); peca(g, MANGA, P('#d9402f'), [0.055, 0.6, 0.055], [0, 0, 0.08], [Q, 0, 0]) }
  if (t === 1) { peca(g, MANGA, P('#ffc21f'), [0.06, 1.1, 0.06], [0, 0, 0.3], [Q, 0, 0]); peca(g, MANGA, P('#e23b30'), [0.27, 0.72, 0.27], [0, 0, 0.9]); for (const s of [-1, 1]) peca(g, MANGA, P('#fff7ec'), [0.3, 0.13, 0.3], [0, s * 0.36, 0.9]) }
  if (t === 2) { peca(g, G.bola, P('#5aa9e0'), [0.14, 0.2, 0.46], [0, 0, 0.55]); peca(g, G.bola, P('#dff2ff'), [0.11, 0.13, 0.38], [0, -0.06, 0.57]); peca(g, G.cone, P('#2f7fc0'), [0.24, 0.3, 0.05], [0, 0, 0.08], [Q, 0, 0]); for (const s of [-1, 1]) peca(g, G.bola, P('#151517'), [0.03, 0.035, 0.035], [s * 0.11, 0.05, 0.85]) }
  if (t === 3) { peca(g, G.bola, P('#33313b'), [0.32, 0.32, 0.32], [0, 0, 0.15]); peca(g, MANGA, P('#8a8a98'), [0.1, 0.1, 0.1], [0, 0.32, 0.15]); g.fogo = peca(g, G.bola, aceso('#ffb02e'), [0.09, 0.09, 0.09], [0, 0.46, 0.15]) }
  if (t === 4) { caixa(g, P('#6fd6f2'), [0.36, 0.17, 0.62], [0, 0, 0.72], 0.08); caixa(g, P('#ff8ab8'), [0.365, 0.175, 0.2], [0, 0, 0.9], 0.08); caixa(g, P('#e8c48a'), [0.1, 0.06, 0.44], [0, 0, 0.24], 0.02) }
  if (t === 9) { peca(g, MANGA, P('#d99a55'), [0.3, 0.14, 0.3], [0, 0, 0]); peca(g, G.bola, P('#fffaf0'), [0.27, 0.17, 0.27], [0, 0.1, 0]); peca(g, G.bola, P('#e23b30'), [0.07, 0.07, 0.07], [0, 0.28, 0]) }
  return g
}

export function criarPalco(canvas) {
  const palco = abrirPalco(canvas, quadro), { cena, camera, sol, ceu, soltar, nova } = palco

  // ---------- Arenas ----------
  let arena = -1, mundo = null, mexer = [], pegada = null
  function montarArena(n) {
    if (arena === n) return
    arena = n
    palco.largar(mundo)
    mundo = grupo(cena); mexer = []
    const f = ARENAS[n], [azul, perto, longe, luz, meia] = [['#ffb27a', 40, 110, 2.3, 1.7], ['#bfe6ff', 36, 110, 2.3, 2.1], ['#ffd6ec', 36, 100, 2.4, 2.1], ['#8fd6ff', 40, 120, 2.5, 2], ['#f9c98a', 30, 90, 2.3, 1.9], ['#9adcff', 40, 105, 2.5, 2]][n]
    cena.background = new THREE.Color(azul); cena.fog = new THREE.Fog(azul, perto, longe); sol.intensity = luz; ceu.intensity = meia
    let semente = 7 + n
    const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647 }
    const chapa = (m, t, p) => { const o = peca(mundo, G.placa, m, t, p, [-Q, 0, 0]); o.castShadow = false; return o }
    if (n === 0) {
      const g = mundo
      peca(g, G.cubo, pintar('#b65b45'), [13.8, 16, 9.8], [0, -8.16, 0]); caixa(g, pintar('#8f8797'), [14, 0.34, 10], [0, -0.17, 0], 0.08)
      const lajes = []; for (let i = 0; i < 7; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) lajes.push([i * 2 - 6, 0.004, k * 2 - 4, 1.96, 0.01, 1.96])
      espalhar(g, G.cubo, lajes, ['#a29aab'], false)
      for (const [x, z, l, p] of [[0, 4.9, 14, 0.2], [0, -4.9, 14, 0.2], [6.9, 0, 0.2, 10], [-6.9, 0, 0.2, 10]]) caixa(g, pintar('#ffc21f'), [l, 0.12, p], [x, 0.02, z], 0.04)
      const janelas = []; for (let y = -2.5; y > -15; y -= 2.4) for (let x = -5.5; x < 6; x += 2.2) janelas.push([x, y, 4.93, 1.1, 1.3, 0.06, janelas.length * 7])
      espalhar(g, G.cubo, janelas, ['#ffe08a', '#5f4a6a', '#5f4a6a'], false)
      caixa(g, pintar('#c9ced8'), [3, 1, 3], [-5, 0.5, -3], 0.1); for (let i = 0; i < 5; i++) caixa(g, pintar('#8f97a6'), [2.4, 0.07, 0.06], [-5, 0.25 + i * 0.13, -1.48], 0.02)
      peca(g, MANGA, pintar('#8a5a34'), [0.72, 1.5, 0.72], [4.6, 0.95, -3.2]); peca(g, G.cone, pintar('#d9402f'), [0.95, 0.65, 0.95], [4.6, 2, -3.2]); for (const y of [0.5, 1.35]) peca(g, MANGA, pintar('#5f3d22'), [0.75, 0.1, 0.75], [4.6, y, -3.2])
      const vent = grupo(g, [0, 1.9, -6.6]), pas = grupo(vent)
      peca(vent, G.argola, pintar('#4f5668'), [1.55, 1.55, 0.5], [0, 0, 0]); peca(vent, G.cubo, pintar('#4f5668'), [0.3, 4, 0.3], [0, -2.9, -0.2]); peca(vent, G.cubo, pintar('#4f5668'), [0.3, 0.3, 1.9], [0, -3.2, 0.6])
      for (let i = 0; i < 4; i++) { const p = grupo(pas); p.rotation.z = i * Q; caixa(p, pintar('#e8ecf4'), [0.55, 1.25, 0.08], [0, 0.72, 0], 0.03, [0, 0.45, 0]) } peca(pas, G.bola, pintar('#d9402f'), [0.24, 0.24, 0.24], [0, 0, 0.05])
      const ar = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false }), riscos = [...Array(26)].map(() => { const r = peca(g, G.cubo, ar, [0.05, 0.03, 1.6], [(acaso() - 0.5) * 13, 0.3 + acaso() * 2.6, 0]); r.castShadow = false; r.z = acaso() * 12 - 6; return r })
      let gira = 0
      mexer.push((t, dt) => { const v = ventoDe(f, t); gira += dt * (v === 1 ? 26 : v ? 9 : 1.2); pas.rotation.z = gira; ar.opacity = v === 1 ? 0.6 : v ? 0.18 : 0; for (const r of riscos) { r.z += dt * 15; if (r.z > 6.5) r.z = -6.5; r.position.z = r.z } })
      const predios = [], luzes = []
      for (let i = 0; i < 46; i++) { const x = (acaso() - 0.5) * 120, z = -16 - acaso() * 62, a = 10 + acaso() * 16, l = 5 + acaso() * 4; predios.push([x, a / 2 - 19, z, l, a, 5, i]); for (let k = 0; k < 5; k++) luzes.push([x + (acaso() - 0.5) * (l - 1), a - 20 - acaso() * 7, z + 2.53, 0.6, 0.8, 0.05, k]) }
      espalhar(mundo, G.cubo, predios, ['#c56a5a', '#a45a78', '#7a5a92', '#d98a5a'], false); espalhar(mundo, G.cubo, luzes, ['#ffe9a0', '#ffd070'], false)
    }
    if (n === 1) {
      const mar = chapa(pintar('#2f8fc8'), [300, 300, 1], [0, -3.2, 0]); mexer.push(t => { mar.position.y = -3.2 + Math.sin(t) * 0.1 })
      const blocos = f.pisos.map(q => { const g = grupo(mundo, [q.x, 0, q.z]); caixa(g, pintar('#eaf8ff'), [2.06, 0.5, 2.06], [0, -0.25, 0], 0.1); caixa(g, pintar('#9fd8f2'), [1.9, 1.1, 1.9], [0, -0.95, 0], 0.2); return { g, q } })
      mexer.push(t => { for (const { g, q } of blocos) { const falta = q.cai - t; g.visible = !q.cai || falta > -2; g.position.y = pisoDesce(q, t); const treme = q.cai && falta < 2.2 && falta > 0; g.position.x = q.x + (treme ? Math.sin(t * 60 + q.z) * 0.05 : 0); g.children[0].material = pintar(treme ? '#ffb8a8' : '#eaf8ff') } })
      const montes = []; for (let i = 0; i < 40; i++) { const a = acaso() * 6.3, r = 20 + acaso() * 45, h = 2 + acaso() * 7; montes.push([Math.cos(a) * r, -3.4 + h / 2, Math.sin(a) * r - 12, h * 0.8, h, h * 0.8, i, a]) }
      espalhar(mundo, new THREE.ConeGeometry(1, 1, 6), montes.filter(m => m[2] < 3 || Math.abs(m[0]) > 24), ['#ffffff', '#dff3ff', '#c4e6fa'], false)
    }
    if (n === 2) {
      const g = grupo(mundo); mexer.push(t => { g.rotation.y = f.giro * t })
      for (const [r, a, y, cor] of [[7, 0.7, -0.35, '#fff3f8'], [6.9, 1.6, -1.5, '#c98a5a'], [7, 0.4, -2.4, '#ff8ab8'], [6.9, 1.8, -3.5, '#c98a5a']]) peca(g, G.prato, pintar(cor), [r, a, r], [0, y, 0])
      const pingos = [], confeitos = []; for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, h = 0.35 + acaso() * 0.7; pingos.push([Math.cos(a) * 6.92, -0.5 - h / 2, Math.sin(a) * 6.92, 0.34, h, 0.34]) }
      for (let i = 0; i < 130; i++) { const a = acaso() * 6.3, r = 1.4 + Math.sqrt(acaso()) * 5.3; confeitos.push([Math.cos(a) * r, 0.02, Math.sin(a) * r, 0.05, 0.04, 0.17, i, acaso() * 6]) }
      espalhar(g, G.bola, pingos, ['#fff3f8'], false); espalhar(g, G.cubo, confeitos, ['#ff5fa8', '#55c8ff', '#ffd24a', '#7ed957', '#b98aff'], false)
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; peca(g, G.bola, pintar('#e23b30'), [0.28, 0.28, 0.28], [Math.cos(a) * 6.6, 0.1, Math.sin(a) * 6.6]) }
      const vela = (pai, r, h, giro, onde) => { const v = grupo(pai, onde); v.rotation.set(...giro); peca(v, MANGA, pintar('#fff7ec'), [r, h, r], [0, h / 2, 0]); for (let i = 0; i < h / 0.8; i++) peca(v, MANGA, pintar('#55c8ff'), [r * 1.02, 0.28, r * 1.02], [0, 0.3 + i * 0.8, 0]); const fogo = peca(v, G.bola, aceso('#ffb02e'), [r * 0.55, r * 1.1, r * 0.55], [0, h + r * 0.9, 0]); mexer.push(t => { fogo.scale.y = r * (1.1 + Math.sin(t * 13 + h) * 0.2) }); return v }
      vela(g, 0.78, 3, [0, 0, 0], [0, 0, 0])
      const barra = grupo(mundo); for (const s of [0, Math.PI]) { const b = grupo(barra); b.rotation.y = s; vela(b, 0.21, 6.2, [0, 0, -Q], [0.5, 0.27, 0]) } mexer.push(t => { barra.rotation.y = barraDe(f, t) })
      chapa(pintar('#f7a8c4'), [200, 200, 1], [0, -6.5, 0]); const bolas = []; for (let i = 0; i < 46; i++) bolas.push([(acaso() - 0.5) * 90, -6 + acaso() * 2, -14 - acaso() * 45, 1.4 + acaso() * 2, 1.4 + acaso() * 2, 1.4 + acaso() * 2, i]); espalhar(mundo, G.bola, bolas, ['#ff6fae', '#fff7ec', '#7fd0ff', '#ffd24a', '#b98aff'], false)
    }
    if (n === 3) {
      const g = grupo(mundo); mexer.push(t => { g.rotation.z = inclina(f, t) })
      const tabuas = []; for (let i = 0; i < 16; i++) tabuas.push([0, -0.1, -3.75 + i * 0.5, 16, 0.2, 0.46, i]); espalhar(g, G.cubo, tabuas, ['#c98f52', '#b97f45', '#d09a5e'], false)
      for (const [h, l, y] of [[1.4, 15.6, -0.9], [1.4, 13.6, -2.1]]) caixa(g, pintar('#8a4a2a'), [l, h, 7.9 + y * 0.9], [0, y, 0], 0.3); caixa(g, pintar('#ffc21f'), [16.1, 0.22, 8.1], [0, -0.35, 0], 0.08)
      peca(g, MANGA, pintar('#7a4b2a'), [0.3, 9, 0.3], [0, 4.5, 0]); peca(g, MANGA, pintar('#ffc21f'), [0.44, 0.35, 0.44], [0, 0.2, 0]); peca(g, MANGA, pintar('#7a4b2a'), [0.12, 7, 0.12], [0, 7.6, 0], [0, 0, Q])
      const vela = peca(g, G.cubo, new THREE.MeshLambertMaterial({ map: textura(512, 256, c => { c.fillStyle = '#fff7ec'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#e23b30'; for (let x = 0; x < 512; x += 128) c.fillRect(x, 0, 64, 256); c.font = '130px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🐾', 256, 138) }) }), [6.4, 2.6, 0.1], [0, 6.1, -0.2])
      vela.castShadow = false
      for (const x of [-7.2, 7.2]) for (const z of [-3.4, 3.4]) peca(g, G.bola, pintar('#ffc21f'), [0.16, 0.16, 0.16], [x, 0.1, z])
      const mar = chapa(pintar('#2f9fd0'), [300, 300, 1], [0, -2.6, 0]), espumas = [], on = []; for (let i = 0; i < 70; i++) on.push([(acaso() - 0.5) * 110, 0, 10 - acaso() * 75, 1.4 + acaso() * 2, 0.04, 0.12, i]); const e = espalhar(mundo, G.cubo, on, ['#d8f4ff'], false); mexer.push(t => { mar.position.y = -2.6 + Math.sin(t * 0.9) * 0.15; e.position.set(Math.sin(t * 0.4) * 2, mar.position.y + 0.04, 0) })
      const nuvens = []; for (let i = 0; i < 24; i++) nuvens.push([(acaso() - 0.5) * 130, 6 + acaso() * 12, -50 - acaso() * 20, 4 + acaso() * 4, 2, 2, 0]); espalhar(mundo, G.bola, nuvens, ['#ffffff'], false)
    }
    if (n === 4) {
      caixa(mundo, pintar('#4a4652'), [12.9, 1.6, 10.9], [0, -0.82, 0], 0.2); caixa(mundo, pintar('#c9ced8'), [12.5, 0.1, 10.5], [0, -0.03, 0], 0.04)
      f.chapas.forEach(([x, z], k) => { const m = new THREE.MeshLambertMaterial({ color: '#33313b' }), frio = new THREE.Color('#3b3843'), quente = new THREE.Color('#ff4a1f'), quer = new THREE.Color(); caixa(mundo, m, [5.7, 0.1, 4.7], [x, 0, z], 0.05); for (let i = -4; i <= 4; i++) caixa(mundo, m, [0.16, 0.05, 4.5], [x + i * 0.62, 0.06, z], 0.02); mexer.push((t, dt) => { const q = chapaQuente(k, t); quer.copy(q === 2 ? quente : frio); if (q === 1) quer.lerp(quente, 0.25 + 0.25 * Math.sin(t * 14)); m.color.lerp(quer, Math.min(1, dt * 8)); m.emissive.copy(m.color).multiplyScalar(q === 2 ? 0.55 : 0); if (q === 2 && !calmo && Math.random() < dt * 8) nova({ x: x + (Math.random() - 0.5) * 5, y: 0.1, z: z + (Math.random() - 0.5) * 4, vx: 0, vy: 1.6, vz: 0, peso: 0, vida: 0.9, tamanho: 0.14, cor: Math.random() < 0.5 ? '#ffffff' : '#ffb07a' }) }) })
      const az = []; for (let i = 0; i < 26; i++) for (let k = 0; k < 9; k++) az.push([i * 2.6 - 33, k * 2.6 - 7, -13, 2.5, 2.5, 0.2, i + k]); espalhar(mundo, G.cubo, az, ['#fff3dc', '#ffe2b4'], false)
      caixa(mundo, pintar('#d9402f'), [70, 1, 24], [0, -3.4, -2], 0.3)
      for (const [x, z] of [[-10.5, -6], [10.5, -6], [11, 3.5], [-11, 3]]) { const g = grupo(mundo, [x, -2.9, z]); peca(g, G.disco, pintar('#ffffff'), [2.3, 0.15, 2.3], [0, 0.1, 0]); peca(g, G.bola, pintar('#e8a24a'), [1.5, 0.5, 1.5], [0, 0.5, 0]); peca(g, G.disco, pintar('#5cb04a'), [1.65, 0.15, 1.65], [0, 0.75, 0]); peca(g, G.disco, pintar('#7a3f26'), [1.5, 0.35, 1.5], [0, 1, 0]); peca(g, G.disco, pintar('#ffc21f'), [1.6, 0.1, 1.6], [0, 1.2, 0]); peca(g, G.bola, pintar('#e8a24a'), [1.55, 1, 1.55], [0, 1.3, 0]) }
    }
    if (n === 5) {
      f.pisos.forEach((q, i) => { const c = ['#d9402f', '#2f6fe0', '#38a84f'][i]; caixa(mundo, pintar(c), [7, 1.5, 5.8], [q.x, -0.95, 0], 0.15); caixa(mundo, pintar('#f4efe2'), [7, 0.22, 6], [q.x, -0.11, 0], 0.07); for (const z of [-1.5, 1.5]) caixa(mundo, pintar('#dccfae'), [6.4, 0.04, 0.16], [q.x, 0, z], 0.01); for (const x of [-2.2, 2.2]) for (const z of [-2.7, 2.7]) { const r = peca(mundo, G.disco, pintar('#33313b'), [0.62, 0.3, 0.62], [q.x + x, -2, z], [Q, 0, 0]); peca(mundo, G.disco, pintar('#ffc21f'), [0.25, 0.34, 0.25], [q.x + x, -2, z], [Q, 0, 0]); mexer.push(t => { r.rotation.y = -t * 9 }) } if (i) peca(mundo, MANGA, pintar('#33313b'), [0.14, 1.3, 0.14], [q.x - 4.05, -1.5, 0], [0, 0, Q]) })
      chapa(pintar('#8fce5a'), [300, 300, 1], [0, -2.9, 0]); chapa(pintar('#c9a26a'), [300, 7.5, 1], [0, -2.86, 0]); for (const z of [-2.7, 2.7]) caixa(mundo, pintar('#8a8a98'), [200, 0.16, 0.2], [0, -2.68, z], 0.03)
      const passa = (lista, g, tons, vel, tam) => { const a = espalhar(mundo, g, [...lista, ...lista.map(([x, ...r]) => [x + tam, ...r])], tons, false); mexer.push(t => { a.position.x = -((t * vel) % tam) }) }
      const dorm = [], tr = [], co = [], mo = []; for (let i = 0; i < 80; i++) dorm.push([i - 40, -2.8, 0, 0.45, 0.1, 6.6])
      for (let i = 0; i < 34; i++) { const x = acaso() * 90 - 45, z = -9 - acaso() * 26, h = 2 + acaso() * 2; tr.push([x, -2.9 + h / 2, z, 0.35, h, 0.35]); co.push([x, -2.6 + h + 0.7, z, 1.9, 2, 1.9, i]); mo.push([acaso() * 90 - 45, -2.6, 7 + acaso() * 4, 0.9, 0.7, 0.9, i]) }
      passa(dorm, G.cubo, ['#7a4b2a'], 15, 80); passa(tr, G.tronco, ['#8a5a34'], 13, 90); passa(co, forma('copa'), ['#3f9f45', '#57b84d', '#2f8a4d'], 13, 90); passa(mo, forma('moita'), ['#3f9f45', '#57b84d'], 15, 90)
      const placa = grupo(mundo); for (const s of [-1, 1]) { const p = grupo(placa, [0, 0, s * 1.9]); p.visible = false; caixa(p, pintar('#ffc21f'), [0.3, 1.7, 3.6], [0, 1.15, 0], 0.08); for (let i = -1; i <= 1; i++) caixa(p, pintar('#33313b'), [0.32, 0.4, 2], [0, 1.15, i * 1.15], 0.03, [0.6, 0, 0]); peca(p, MANGA, pintar('#8a8a98'), [0.14, 5, 0.14], [0, -0.7, s * 1.75]) } const aviso = [-1, 1].map(s => { const m = chapa(new THREE.MeshBasicMaterial({ color: '#ff3b2a', transparent: true, opacity: 0, depthWrite: false }), [23.2, 2.9, 1], [0, 0.03, s * 1.5]); return m.material })
      mexer.push(t => { const q = placaDe(f, t); placa.position.x = q.x; placa.children.forEach((p, i) => { p.visible = q.vem && q.lado === (i ? 1 : -1) }); const k = f.placa[0] - t % f.placa[0], prox = placaDe(f, t + k + 0.01), pisca = k < 1.3 || q.vem && q.x > 9; aviso.forEach((m, i) => { const quem = k < 1.3 ? prox.lado : q.lado; m.opacity = pisca && quem === (i ? 1 : -1) ? 0.22 + 0.16 * Math.sin(t * 16) : 0 }) })
    }
    pronto = false
  }

  // ---------- Os bonecos ----------
  const gentes = new Map(), estrelas = textura(96, 96, g => { g.font = '76px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', 48, 54) }), estrelaM = new THREE.SpriteMaterial({ map: estrelas, toneMapped: false }), gelo = new THREE.MeshLambertMaterial({ color: '#a8ecff', transparent: true, opacity: 0.55, depthWrite: false })
  const V = () => new THREE.Vector3(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), eu = new THREE.Euler(), lado = V(), costas = V(), base = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion()
  function gente(lista) { // [{ id, nome, cor, boneco }]
    const jeito = l => [l.nome, l.cor, l.boneco].join('|')
    for (const [id, p] of gentes) { const l = lista.find(q => q.id === id); if (!l || jeito(l) !== p.jeito) { p.raiz.removeFromParent(); p.placa.material.map.dispose(); p.placa.material.dispose(); for (const m of p.b.tintas) m.dispose(); gentes.delete(id) } }
    for (const l of lista) if (!gentes.has(l.id)) {
      const raiz = grupo(cena), c = CORES[l.cor % 8], b = fazerBoneco(raiz, roupaDe(l), l.boneco), placa = new THREE.Sprite(nomeTex(l.nome)), anel = peca(raiz, G.argola, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 }), [0.5, 0.5, 0.04], [0, 0, 0], [Q, 0, 0]), zonzo = grupo(raiz), cubo = caixa(raiz, gelo, [1.35, 1.95, 1.3], [0, 0, 0], 0.2), mira = grupo(raiz)
      placa.scale.set(1.9, 0.356, 1); anel.castShadow = cubo.castShadow = false; placa.renderOrder = 5
      for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(estrelaM); s.scale.setScalar(0.34); zonzo.add(s) }
      peca(mira, G.argola, new THREE.MeshBasicMaterial({ color: c }), [0.55, 0.55, 0.06], [0, 0.06, 0], [Q, 0, 0]); for (const a of [0, Q]) peca(mira, G.cubo, new THREE.MeshBasicMaterial({ color: c }), [1.5, 0.03, 0.06], [0, 0.06, 0], [0, a, 0])
      raiz.add(placa); b.membros.push(fazerPerna(raiz, -1))
      gentes.set(l.id, { raiz, b, placa, anel, zonzo, cubo, mira, jeito: jeito(l), cor: c, h: V(), c: V(), vel: V(), ant: V(), dir: 0, anda: 0, chapeu: l.boneco[0] ? 0.38 : 0, alto: V(), torto: entortar(b), meio: V(), meioV: V(), curva: V(), giro: 0, tomba: 0, gira: 0, pe: 0.15, volume: 0, fala: 0, vira: new THREE.Quaternion(), novo: true })
    }
  }

  let est = null, direto = false, pronto = false, sala = true, painel = [0, 0], tremor = 0, euId = null, festa = -1, tv = 0
  const cam = { x: 0, y: 0, z: 0, d: 16 }, armas = [], fora = { quadro() {} }
  function mexerBoneco(p, s, i, dt, t) {
    const k = p.novo ? 1 : direto ? 1 : Math.min(1, dt * 17), b = p.b
    p.raiz.visible = true
    for (const o of [b.corpo, b.cabeca, p.placa, p.anel, ...b.membros.flatMap(m => [m.tubo, m.pata, m.ombro ?? m.pata])]) o.visible = !s.fora
    p.mira.visible = s.fora && !sala && est.fim === null
    if (s.fora) { p.zonzo.visible = p.cubo.visible = false; p.novo = true; const y = chaoEm(ARENAS[arena], s.mira[0], s.mira[1], tv); p.mira.position.set(s.mira[0], Math.max(-0.5, y), s.mira[1]); p.mira.rotation.y = t; return }
    p.h.lerp(v1.set(...s.h), k); p.c.lerp(v1.set(...s.c), k); const dirAntes = p.dir; p.dir += Math.atan2(Math.sin(s.dir - p.dir), Math.cos(s.dir - p.dir)) * (p.novo ? 1 : Math.min(1, dt * 20))
    const girou = p.novo ? 0 : p.dir - dirAntes; p.gira += (Math.max(-12, Math.min(12, girou / Math.max(dt, 0.004))) - p.gira) * Math.min(1, dt * 14)
    if (!direto) { for (const n of [0, 1]) s.soco[n] = Math.max(0, s.soco[n] - dt); s.chute = Math.max(0, s.chute - dt); s.cab = Math.max(0, s.cab - dt) } // entre uma notícia e outra do dono da sala, o golpe continua andando
    if (p.novo) p.ant.copy(p.h)
    p.vel.lerp(v1.copy(p.h).sub(p.ant).divideScalar(Math.max(dt, 0.004)), Math.min(1, dt * 14)); p.ant.copy(p.h)
    const dorme = s.sono > 0, duro = s.gelo > 0, anda = Math.hypot(p.vel.x, p.vel.z), ganhou = festa === i
    const segurado = est.g.some(d => maosEm(d, i) && d.alca > 0.4), gente = s.pega.some(g => g?.[0] === 'p'), pendurado = s.pega.some(g => g?.[0] === 'm'), mole = dorme || s.mole > 0
    const correndo = s.chao && !mole ? Math.min(1, anda / 3.2) : 0, [soE, soD] = s.soco.map(v => v > 0 ? Math.sin(Math.min(1, (0.3 - v) / 0.2) * Math.PI) : 0)
    if (!duro) p.anda += anda * dt * (s.chao ? 2.4 : 0.8)
    const passoP = Math.sin(p.anda), frenteP = p.alto.set(Math.sin(p.dir), 0, Math.cos(p.dir)).clone()
    // as perninhas levantam o corpo do chão; deitado, ele encosta
    p.pe += ((s.chao && !mole || pendurado ? 0.15 : 0.03) - p.pe) * (p.novo ? 1 : Math.min(1, dt * 9))
    const sobe = p.pe + Math.abs(Math.cos(p.anda)) * 0.07 * correndo + 0.07 * correndo
    // ---------- Corpo: o eixo é bumbum -> cabeça, virado para onde a pessoa olha. Anda gingando e torce com o soco ----------
    const u = v2.copy(p.c).sub(p.h).normalize()
    q1.setFromUnitVectors(Y, u).multiply(q2.setFromAxisAngle(Y, p.dir))
    p.vira.slerp(q1, p.novo ? 1 : Math.min(1, dt * 24))
    p.giro += ((soD - soE) * 0.75 + passoP * 0.2 * correndo - p.giro) * Math.min(1, dt * 20); p.tomba += (passoP * 0.13 * correndo - p.tomba) * Math.min(1, dt * 18)
    const respira = calmo || duro ? 1 : 1 + Math.sin(t * (dorme ? 2 : 4) + i) * (dorme ? 0.035 : 0.012)
    b.corpo.position.copy(p.h); b.corpo.position.y += sobe; b.corpo.quaternion.copy(p.vira).multiply(q2.setFromEuler(eu.set(0, p.giro, p.tomba))); b.corpo.scale.set(respira, 2 - respira, respira)
    // ---------- Espinha: o meio do corpo tem peso próprio e chega atrasado, então o boneco entorta como banana ----------
    const meioCerto = p.h.clone().add(p.c).multiplyScalar(0.5), postura = duro ? 0 : gente && s.alca > 0.3 ? 0.17 : s.cab > 0.2 ? 0.22 : s.cab > 0 ? -0.2 : s.segura[0] > 0.12 || s.segura[1] > 0.12 ? -0.1 : soE + soD > 0 ? 0.1 : 0.07 * correndo
    meioCerto.addScaledVector(frenteP, mole ? 0 : postura); if (segurado) meioCerto.y += 0.27
    if (p.novo) { p.meio.copy(meioCerto); p.meioV.copy(p.vel) }
    for (let n = 0, h = Math.min(dt, 0.05) / 3; n < 3; n++) { p.meioV.addScaledVector(v1.copy(meioCerto).sub(p.meio), 150 * h).addScaledVector(v1.copy(p.meioV).sub(p.vel), -9 * h); p.meio.addScaledVector(p.meioV, h) }
    p.curva.copy(p.h).add(p.c).multiplyScalar(-0.5).add(p.meio); if (p.curva.lengthSq() > 1) { p.meio.copy(meioCerto); p.meioV.copy(p.vel); p.curva.set(0, 0, 0) } p.curva.clampLength(0, 0.3); if (duro) p.curva.set(0, 0, 0)
    p.torto.base.value.copy(b.corpo.position).addScaledVector(u, -0.3); p.torto.eixo.value.copy(u).multiplyScalar(1 / (ALTO + 0.3)); p.torto.curva.value.copy(p.curva)
    // a cabeça segue a ponta da espinha, um pouco atrasada
    const ponta = v3.copy(u).multiplyScalar(ALTO).addScaledVector(p.curva, -1.5).normalize()
    b.cabeca.position.copy(p.c).addScaledVector(ponta, 0.17); b.cabeca.position.y += sobe
    q1.setFromUnitVectors(Y, ponta).multiply(q2.setFromEuler(eu.set(0, p.dir + p.giro * 0.25, -p.tomba * 0.8))); b.cabeca.quaternion.slerp(q1, p.novo ? 1 : Math.min(1, dt * (dorme ? 6 : 13)))
    b.abertos.visible = !dorme; b.fechados.visible = dorme
    p.fala += (Math.min(1, p.volume * 9) - p.fala) * Math.min(1, dt * 16); b.boca.scale.y = 0.004 + Math.max(p.fala, s.soco[0] > 0 || s.soco[1] > 0 || s.cab > 0 || segurado && !dorme ? 0.6 : 0, ganhou ? 0.8 : 0) * 0.045

    // ---------- Membros ----------
    for (const m of b.membros) {
      const mao = m.s > 0 ? 0 : 1, pegou = m.braco ? s.pega[mao] : null, soco = s.soco[mao], querPegar = s.segura[mao] > 0.12, alvo = pegou?.[0] === 'p' ? gentes.get(est.g[pegou[1]]?.id) : null // a esquerda é o lado +x do boneco
      const raizM = v1.set(m.s * (m.braco ? 0.33 : 0.15), m.braco ? 0.34 : -0.3, 0).applyQuaternion(b.corpo.quaternion).add(b.corpo.position).addScaledVector(p.curva, m.braco ? 0.9 : 0)
      const debate = segurado && !dorme ? Math.sin(t * 17 + m.s * 1.4 + (m.braco ? 0 : 2)) : 0
      let comp = 0.5, mola = dorme || duro ? 0 : 75, freio = 6, w = v3
      if (m.braco) {
        { const abre = Math.min(0.3, Math.abs(p.gira) * 0.035); w.set(m.s * (0.5 + abre), -0.12 + abre * 1.3, 0.06 - passoP * m.s * 0.32 * correndo) } // girando, abrem; soltos ao lado do corpo, balançando
        if (!s.chao && !dorme) w.set(m.s * 0.68, 0.5 + Math.sin(t * 15 + m.s) * 0.16, 0.05)
        if (debate) { w.set(m.s * 0.6, 0.4 + debate * 0.4, 0.3); mola = 200 }
        if (ganhou) w.set(m.s * 0.42, 0.95 + Math.sin(t * 14 + m.s) * 0.08, 0.1)
        if (querPegar && !pegou || pegou?.[0] === 'a') { w.set(m.s * 0.24, 0.38, 0.85); comp = 0.85; mola = 190; freio = 11 }
        if (s.alca > 0.05 && !dorme) { const q = Math.min(1, s.alca * 1.15); w.set(m.s * (0.4 + 0.42 * Math.sin(q * Math.PI)), -0.12 + 1.24 * q, 0.06); comp = 0.9; mola = 240; freio = 11 } // sobem por fora, abrindo em arco
        if (soco > 0.04) { const q = (0.3 - soco) / 0.3, sai = q < 0.22 ? -q / 0.22 : Math.sin(Math.min(1, (q - 0.22) / 0.28) * Q) * (q > 0.75 ? 1 - (q - 0.75) * 1.6 : 1); w.set(m.s * (0.42 - 0.34 * Math.max(0, sai)), 0.34, sai < 0 ? sai * 0.45 : 0.2 + 1.05 * sai); comp = 1.2; mola = 800; freio = 22 } // recua o braço e só depois estica
        if (soco > 0.04) w.applyAxisAngle(Y, arco(p.gira, soco))
        w.applyQuaternion(soco > 0.04 ? p.vira : b.corpo.quaternion).add(b.corpo.position)
        if (alvo) { const q = Math.min(1, s.alca * 1.5), ponto = w.copy(pegou[2] ? alvo.c : alvo.h).lerp(v4.copy(alvo.h).add(alvo.c).multiplyScalar(0.5), q); ponto.addScaledVector(v4.copy(raizM).sub(ponto).normalize(), 0.3).addScaledVector(v4.set(m.s, 0, 0).applyQuaternion(p.vira), 0.2); comp = 1.4; mola = 600; freio = 24 } // a mão gruda onde pegou, o braço estica
        if (pegou?.[0] === 'm') { const f = ARENAS[arena]; if (f.pisos[pegou[1]]) w.set(pegou[2] + Math.cos(p.dir) * m.s * 0.22, alturaPiso(f, pegou[1], pegou[2], tv) + 0.08, pegou[3] - Math.sin(p.dir) * m.s * 0.22); comp = 1.3; mola = 700; freio = 20 }
      } else {
        const lado2 = passoP * m.s, sobeP = Math.max(0, Math.cos(p.anda) * m.s) // um pé na frente, o outro atrás, marchando alto
        if (s.voa > 0) { w.set(m.s * 0.15, -0.95, 0.05); comp = 0.75; mola = 500; freio = 15 } else if (s.chute > 0.04 && m.s > 0) { w.set(0.12, -0.1, 1.1); comp = 0.95; mola = 700; freio = 15 } else if (s.chao && !mole && !segurado) w.set(0, 0, 0); else { w.set(m.s * (debate ? 0.22 : 0.17), -0.66, debate * 0.34 - (s.chao ? 0 : 0.08) + Math.sin(t * 10 + m.s * Q) * (dorme ? 0 : 0.1)); comp = 0.42 }
        if (w.lengthSq()) w.applyQuaternion(b.corpo.quaternion).add(b.corpo.position); else {
          const r = v4.set(Math.cos(p.dir), 0, -Math.sin(p.dir)); w.set(p.h.x, Math.max(s.chaoY, p.h.y - RH - 0.1) + 0.11 + sobeP * 0.24 * correndo, p.h.z).addScaledVector(r, m.s * 0.17).addScaledVector(frenteP, 0.04)
          if (anda > 0.1) { w.x += p.vel.x / anda * lado2 * 0.46 * correndo; w.z += p.vel.z / anda * lado2 * 0.46 * correndo }
          comp = 0.72; mola = 900; freio = 40; m.v.lerp(p.vel, 0.5)
        }
      }
      if (m.novo || p.novo || m.p.distanceToSquared(raizM) > 9) { m.p.copy(w); m.v.set(0, 0, 0); m.novo = false }
      if (m.braco && mola && !alvo && pegou?.[0] !== 'm') { const a = girou * (soco > 0.04 ? 1 : 0.65); m.p.sub(b.corpo.position).applyAxisAngle(Y, a).add(b.corpo.position); m.v.applyAxisAngle(Y, a) } // a mão gira junto com o corpo; solta, fica um pouco para trás
      for (let n = 0, h = Math.min(dt, 0.05) / 2; n < 2; n++) { m.v.addScaledVector(w.clone().sub(m.p), mola * h); m.v.y -= (mola ? 3 : 20) * h; { const solta = Math.exp(-(mola ? freio : 3) * h), junto = mola ? 0.7 * (1 - solta) : 0; m.v.multiplyScalar(solta).addScaledVector(p.vel, junto) } m.p.addScaledVector(m.v, h) }
      const d = q => m.p.clone().sub(q), dd = d(raizM), tam = dd.length() || 0.01
      if (tam > comp) { m.p.copy(raizM).addScaledVector(dd, comp / tam); m.v.addScaledVector(dd, -m.v.dot(dd) / tam / tam * 0.6) }
      if (m.braco && !alvo && pegou?.[0] !== 'm') { // a mão não atravessa a barriga: desliza por fora
        const o = v4.copy(m.p).sub(b.corpo.position).applyQuaternion(q2.copy(p.vira).invert()), r = Math.hypot(o.x, o.z)
        if (o.y > -0.45 && o.y < 0.55 && r < 0.45) { if (o.z < 0.2 && o.x * m.s < 0.1) o.x = m.s * 0.1; const f = 0.45 / (Math.hypot(o.x, o.z) || 1); o.x *= f; o.z *= f; m.p.copy(o.applyQuaternion(p.vira)).add(b.corpo.position); dd.copy(m.p).sub(raizM) }
      }
      const chao = s.chaoY + 0.09; if (m.p.y < chao && p.h.y > s.chaoY) { m.p.y = chao; if (m.v.y < 0) m.v.y = 0; if (!mola) m.v.multiplyScalar(0.9) }
      if (duro) m.p.copy(w)
      dd.copy(m.p).sub(raizM); const c = dd.length() || 0.01
      m.tubo.position.copy(raizM).addScaledVector(dd, 0.5); m.tubo.quaternion.setFromUnitVectors(Y, dd.divideScalar(c)); m.tubo.scale.set(m.braco ? 0.115 : 0.1, c, m.braco ? 0.115 : 0.1)
      m.pata.position.copy(m.p)
      if (!m.braco) { if (s.chao && !mole && !(s.chute > 0.04)) m.pata.quaternion.setFromEuler(eu.set(Math.max(0, Math.cos(p.anda) * m.s) * 0.6 * correndo, p.dir, 0)); else m.pata.quaternion.copy(b.corpo.quaternion); continue }
      // a mão segue o braço, com as costas para fora
      m.ombro.position.copy(raizM)
      const batendo = soco > 0.04, pose = batendo || pegou?.[0] === 'a' || pegou?.[0] === 'm' ? 1 : ganhou || alvo || querPegar || s.alca > 0.3 ? 2 : 0
      m.poses.forEach((g, n) => { g.visible = n === pose }); m.pata.scale.setScalar(batendo ? 1.4 : 1)
      costas.set(m.s, 0.4, 0).applyQuaternion(p.vira); lado.crossVectors(dd, costas).normalize(); costas.crossVectors(lado, dd); m.pata.quaternion.setFromRotationMatrix(base.makeBasis(lado, dd, costas))
    }
    // ---------- Enfeites da situação ----------
    p.anel.position.set(p.h.x, s.chaoY + 0.03, p.h.z); p.anel.visible = s.chaoY > -5; p.anel.scale.set(...(est.g[i].id === euId ? [0.66, 0.66, 0.07] : [0.5, 0.5, 0.035]))
    p.placa.position.set(p.c.x, Math.max(p.c.y, p.h.y) + 0.84 + (dorme ? 0 : p.chapeu), p.c.z)
    p.zonzo.visible = dorme; if (dorme) p.zonzo.children.forEach((e, n) => { const a = t * 4 + n * 2.1; e.position.set(p.c.x + Math.cos(a) * 0.48, p.c.y + 0.62, p.c.z + Math.sin(a) * 0.48) })
    p.cubo.visible = duro; p.cubo.position.copy(p.h).add(p.c).multiplyScalar(0.5); p.cubo.quaternion.copy(p.vira)
    p.novo = false
  }

  function quadro(dt, t, l, h) {
    fora.quadro(dt, t)
    if (!est || arena < 0) return false
    tv = direto || sala ? est.t : Math.abs(est.t - tv) > 0.5 ? est.t : tv + dt + (est.t - tv) * 0.05
    for (const f of mexer) f(sala ? 0.01 + (arena === 2 || arena === 5 ? t : 0) : tv, dt)
    est.g.forEach((s, i) => { const p = gentes.get(s.id); if (!p) return; if (s.chaoY === undefined) { const y = s.fora ? -99 : chaoEm(ARENAS[arena], s.h[0], s.h[2], tv); s.chaoY = y > s.h[1] + 0.2 ? -99 : y } mexerBoneco(p, s, i, dt, t) })
    for (const [id, p] of gentes) if (!est.g.some(s => s.id === id)) p.raiz.visible = false
    est.ar.forEach((a, n) => {
      let g = armas[n]
      if (g && g.t !== a?.t) { g.g.removeFromParent(); g.som.removeFromParent(); g = armas[n] = null }
      if (!a) return
      if (!g) { g = armas[n] = { t: a.t, g: fazerArma(a.t), som: peca(cena, G.disco, new THREE.MeshBasicMaterial({ color: a.pavio || a.t === 9 ? '#ff3b2a' : '#2a1a18', transparent: true, opacity: 0.35, depthWrite: false }), [0.5, 0.01, 0.5], [0, 0, 0]), p: new THREE.Vector3(...a.p) }; g.som.castShadow = false; cena.add(g.g) }
      const dono = a.de >= 0 && gentes.get(est.g[a.de]?.id), s = dono && est.g[a.de]
      g.som.visible = !dono
      if (dono) { const mao = s.pega[0]?.[0] === 'a' && est.ar[s.pega[0][1]] === a ? 0 : 1, m = dono.b.membros[1 - mao], soco = s.soco[mao], soca = soco > 0.04 ? Math.sin(Math.min(1, (0.3 - soco) / 0.18) * Math.PI) : 0; g.g.position.copy(m.p); q2.setFromEuler(new THREE.Euler(a.t === 3 ? 0 : soco > 0.04 ? -1.5 + 2.2 * (1 - soco / 0.3) : -0.9, soca * -0.5, 0)); g.g.quaternion.copy(dono.vira).multiply(q2); g.p.copy(g.g.position) } else {
        g.p.lerp(v1.set(...a.p), direto ? 1 : Math.min(1, dt * 18)); g.g.position.copy(g.p); g.g.rotation.set(a.t === 3 || a.t === 9 ? 0 : a.p[1] > 0.6 ? a.r * 1.6 : 0, n * 1.7 + (a.p[1] > 1.5 ? t * 3 : 0), a.t === 0 || a.t === 3 || a.t === 9 ? 0 : Q)
        const y = chaoEm(ARENAS[arena], a.p[0], a.p[2], tv); g.som.position.set(g.p.x, Math.max(-50, y + 0.02), g.p.z); const e = Math.max(0.15, 0.55 - (g.p.y - y) * 0.03); g.som.scale.set(e, 0.01, e)
      }
      if (g.g.fogo) { const acesa = a.pavio > 0; g.g.fogo.visible = acesa; if (acesa) { const k = 1 + Math.max(0, Math.sin(t * (8 + 14 / (a.pavio + 0.3)))) * 0.22; g.g.scale.setScalar(k); if (!calmo && Math.random() < dt * 30) nova({ x: g.p.x, y: g.p.y + 0.5, z: g.p.z, vx: Math.random() - 0.5, vy: 1.5, vz: Math.random() - 0.5, vida: 0.35, tamanho: 0.08, cor: '#ffd24a' }) } }
    })
    for (let n = est.ar.length; n < armas.length; n++) if (armas[n]) { armas[n].g.removeFromParent(); armas[n].som.removeFromParent(); armas[n] = null }

    // ---------- Câmera: uma só para todos, abre quando eles se afastam ----------
    const vivos = est.g.filter(s => !s.fora && s.h[1] > -3), pts = festa >= 0 && est.g[festa] && !est.g[festa].fora ? [est.g[festa]] : vivos.length ? vivos : [{ h: [0, 0, 0] }], xs = pts.map(s => s.h[0]), zs = pts.map(s => s.h[2])
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cz = (Math.max(...zs) + Math.min(...zs)) / 2, aberto = Math.max((Math.max(...xs) - Math.min(...xs)) / Math.min(1.9, l / h), (Math.max(...zs) - Math.min(...zs)) * 0.95)
    const quer = sala ? Math.max(8.5, 4.5 + (Math.max(...xs) - Math.min(...xs) + 1.7) * (l > 900 ? 1.35 : 1.5)) : festa >= 0 ? 7 : Math.max(11.5, Math.min(25, 9 + aberto * 1.35)) * (l < h ? 1.5 : 1), k = pronto ? Math.min(1, dt * 3.2) : 1
    cam.x += ((sala ? 0 : cx * 0.85) - cam.x) * k; cam.z += ((sala ? 0 : cz * 0.8) - cam.z) * k; cam.d += (quer - cam.d) * k
    tremor = Math.max(0, tremor - dt); const tx = tremor && !calmo ? (Math.random() - 0.5) * tremor * 0.9 : 0
    camera.aspect = l / h
    if (sala) camera.setViewOffset(l, h, -painel[0] / 2, painel[1] / 2, l, h); else camera.clearViewOffset()
    camera.position.set(cam.x + tx, cam.d * (sala ? 0.28 : 0.62) + 0.6, cam.z + cam.d * (sala ? 0.95 : 0.8)); camera.lookAt(cam.x + tx, 0.7, cam.z); camera.updateProjectionMatrix()
    sol.target.position.set(cam.x, 0, cam.z); sol.position.set(cam.x + 7, 20, cam.z + 8)
    pronto = true
  }

  return {
    fora, montarArena, gente, soltar, foto: palco.foto,
    estado(j, sou) { est = j; direto = sou; if (sou) for (const s of j.g) s.chaoY = undefined },
    sala(lista) { // na sala, todos lado a lado
      if (!lista) { sala = false; pronto = false; for (const p of gentes.values()) p.novo = true; return }
      sala = true; festa = -1
      const j = novaRodada(0, lista), n = lista.length
      j.g.forEach((p, i) => { const fila = n > 4 && i >= Math.ceil(n / 2) ? 1 : 0, q = n > 4 ? (fila ? n - Math.ceil(n / 2) : Math.ceil(n / 2)) : n, k = fila ? i - Math.ceil(n / 2) : i, x = (k - (q - 1) / 2) * 1.75, z = n > 4 ? 1.2 - fila * 2.2 : 0; p.h = [x, RH, z]; p.c = [x, RH + ALTO, z]; p.dir = -x * 0.06; p.chaoY = 0 })
      for (const p of gentes.values()) p.novo = true
      est = j; direto = false
    },
    festa(i) { festa = i },
    eu(id) { euId = id },
    volume(id, n) { const p = gentes.get(id); if (p) p.volume = n },
    onde(id) { const s = !sala && est?.g.find(q => q.id === id); return s && !s.fora ? { x: s.h[0], z: s.h[2] } : null },
    painel: (l, h) => { painel = [l, h] },
    tremer: n => { tremor = Math.max(tremor, n) }
  }
}

// Foto do rosto de cada pessoa para os cartões do placar
const fotos = new Map()
export function retratos(lista) {
  const chave = l => roupaDe(l) + l.boneco
  if (lista.some(l => !fotos.has(chave(l)))) {
    const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20), luz = new THREE.DirectionalLight('#fff4dc', 2.4)
    r.setSize(96, 96); r.toneMapping = THREE.NeutralToneMapping
    luz.position.set(1.5, 3, 4); cena.add(new THREE.HemisphereLight('#ffffff', '#c98a5a', 1.9), luz)
    camera.position.set(0, 0.2, 2.3); camera.lookAt(0, 0.08, 0)
    for (const l of lista) { const g = grupo(cena), b = fazerBoneco(g, roupaDe(l), l.boneco); b.corpo.position.y = -ALTO - 0.17; b.fechados.visible = false; for (const m of b.membros) for (const o of [m.tubo, m.pata, m.ombro]) if (o) o.visible = false; r.render(cena, camera); g.removeFromParent(); for (const m of b.tintas) m.dispose(); fotos.set(chave(l), r.domElement.toDataURL()) }
    r.dispose(); r.forceContextLoss()
  }
  return lista.map(l => fotos.get(chave(l)))
}