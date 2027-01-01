// Contas da sala da cozinha, separadas da página para dar para testar (teste-sala.html).

// Do lado: volume cheio. Vai sumindo, e a 12 m (quase a cozinha pequena inteira) não se ouve mais.
const PERTO = 1.5, LONGE = 12
export const volumePorDistancia = d => Math.min(1, Math.max(0, 1 - (d - PERTO) / (LONGE - PERTO))) ** 2

// Longe também fica abafado: em Hz, de 18000 (voz limpa) até 350 (só o grave, como atrás de uma parede).
export const abafaPorDistancia = d => 350 * (18000 / 350) ** (Math.min(1, Math.max(0, 1 - (d - PERTO) / (LONGE - PERTO))) ** 1.5)

// gente: [{ id, desde, anf }]. Vale o anfitrião mais antigo; sem nenhum, o mais antigo da sala, se já pode assumir.
export function escolherAnfitriao(gente, podeAssumir) {
  const antigo = lista => lista.sort((a, b) => a.desde - b.desde || (a.id < b.id ? -1 : 1))[0]?.id ?? null
  return antigo(gente.filter(p => p.anf)) ?? (podeAssumir ? antigo([...gente]) : null)
}

// O jogo identifica cada um por um número inteiro acima de 1 (o 1 é o anfitrião). Todos chegam à mesma conta.
export function numeroDe(id) {
  let h = 2166136261
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return ((h >>> 2) % 1000000000) + 2
}
