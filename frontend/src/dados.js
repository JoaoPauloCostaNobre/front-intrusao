// Fonte de dados do protótipo.
// O Vite lê, no momento da compilação, todos os JSON que o script de replicação grava em
// resultados/ (ex.: terca_if.json). Assim, cada novo experimento aparece na tela sozinho.
// Na versão final (Etapa 3), esta leitura será trocada por uma chamada à API REST.
const arquivos = import.meta.glob('../../resultados/*.json', { eager: true, import: 'default' })

export const ALGORITMOS = [
  { id: 'if', nome: 'Isolation Forest' },
  { id: 'lofn', nome: 'LOF-Novelty' },
  { id: 'ocsvm', nome: 'One-Class SVM' },
  { id: 'lofs', nome: 'LOF-Stream' },
]

export const DIAS = [
  { id: 'terca', nome: 'Terça-feira', ataque: 'Força bruta (FTP e SSH)' },
  { id: 'sexta', nome: 'Sexta-feira', ataque: 'Botnet, varredura de portas e DDoS' },
]

/** Devolve { if: {...}, lofn: {...} } com os resultados já executados para o dia. */
export function resultadosDoDia(dia) {
  const porAlgoritmo = {}
  for (const [caminho, json] of Object.entries(arquivos)) {
    const achou = caminho.match(/(terca|sexta)_(\w+)\.json$/)
    if (achou && achou[1] === dia) porAlgoritmo[achou[2]] = json
  }
  return porAlgoritmo
}
