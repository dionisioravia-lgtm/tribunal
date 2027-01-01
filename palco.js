// O que a Briga Caótica e o Tabuleiro Caótico têm igual: luz, câmera, qualidade automática e pedacinhos voando.
import { THREE } from './cena.js?v=15'

export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
export function abrirPalco(canvas, quadro) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.15
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.5, 260), sol = new THREE.DirectionalLight('#fff0d0', 2.4), ceu = new THREE.HemisphereLight('#fff8ec', '#a9b0a0', 2)
  sol.castShadow = true
  sol.shadow.mapSize.set(1536, 1536)
  sol.shadow.normalBias = 0.04
  Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 })
  cena.add(ceu, sol, sol.target)

  const MAX = 260, pedacos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ emissive: '#444444' }), MAX), vivos = [], molde = new THREE.Object3D()
  pedacos.frustumCulled = false
  for (let i = 0; i < MAX; i++) pedacos.setColorAt(i, new THREE.Color('#fff'))
  cena.add(pedacos)
  const nova = a => { if (vivos.length >= MAX) vivos.shift(); vivos.push({ peso: 9, total: a.vida, ...a, cor: new THREE.Color(a.cor) }) }
  function soltar(quantos, x, y, z, tons, forca = 3, tamanho = 0.12, vida = 0.6) {
    if (calmo) quantos = Math.ceil(quantos / 4)
    for (let i = 0; i < quantos; i++) nova({ x, y, z, vx: (Math.random() - 0.5) * forca * 2, vy: Math.random() * forca * 1.3, vz: (Math.random() - 0.5) * forca * 2, vida: vida * (0.7 + Math.random() * 0.6), tamanho: tamanho * (0.6 + Math.random() * 0.8), cor: tons[Math.random() * tons.length | 0] })
  }

  const relogio = new THREE.Clock(), tamanho = new THREE.Vector2()
  let soma = 0, quadros = 0, degrau = 0
  renderer.setAnimationLoop(() => {
    const bruto = relogio.getDelta(), dt = Math.min(bruto, 0.25), t = relogio.elapsedTime, l = canvas.clientWidth, h = canvas.clientHeight
    renderer.getSize(tamanho)
    if (tamanho.x !== l || tamanho.y !== h) renderer.setSize(l, h, false)
    // PC engasgando: baixa a qualidade sozinho, um degrau por vez
    if (bruto < 0.5 && !document.hidden) { soma += bruto; quadros++ }
    if (soma > 2.5) { if (soma / quadros > 0.027 && degrau < 3) { degrau++; renderer.setPixelRatio(Math.min(devicePixelRatio, [2, 1, 1, 0.75][degrau])); if (degrau === 2) sol.castShadow = false } soma = quadros = 0 }
    if (quadro(dt, t, l, h) === false) return
    for (let i = 0; i < MAX; i++) {
      const a = vivos[i]
      if (a) { a.vida -= dt; a.vy -= a.peso * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; molde.position.set(a.x, a.y, a.z); molde.rotation.set(a.x * 3, a.y * 3, 0); molde.scale.setScalar(Math.max(0, a.tamanho * a.vida / a.total)); pedacos.setColorAt(i, a.cor) } else molde.scale.setScalar(0)
      molde.updateMatrix(); pedacos.setMatrixAt(i, molde.matrix)
    }
    for (let i = vivos.length - 1; i >= 0; i--) if (vivos[i].vida <= 0) vivos.splice(i, 1)
    pedacos.instanceMatrix.needsUpdate = pedacos.instanceColor.needsUpdate = true
    renderer.render(cena, camera)
  })
  return {
    cena, camera, sol, ceu, nova, soltar,
    largar(mundo) { mundo?.traverse(o => { if (o.isInstancedMesh) o.dispose() }); mundo?.removeFromParent() },
    foto: () => { renderer.render(cena, camera); return canvas.toDataURL('image/jpeg', 0.9) }
  }
}
// Muitas cópias da mesma peça de uma vez só: [x, y, z, l, a, p, tom, giro]
export function espalhar(pai, g, lista, tons, sombra = true) {
  if (!lista.length) return
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: !!g.attributes.color }), lista.length), o = new THREE.Object3D()
  lista.forEach(([x, y, z, l, a, p, t = 0, giro = 0], i) => { o.position.set(x, y, z); o.scale.set(l, a, p); o.rotation.y = giro; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(tons[t % tons.length])) })
  m.receiveShadow = true; m.castShadow = sombra; m.frustumCulled = false
  pai.add(m)
  return m
}
