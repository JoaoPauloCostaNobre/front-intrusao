// Guia rápido para o público não especialista: o que cada métrica significa.
const ITENS = [
  { termo: 'Precisão', texto: 'Dos alarmes que o algoritmo disparou, quantos eram ataques de verdade. Baixa = muito alarme falso.' },
  { termo: 'Revocação', texto: 'Dos ataques que aconteceram, quantos o algoritmo pegou. Baixa = ataques passando despercebidos.' },
  { termo: 'F1', texto: 'Resume precisão e revocação num número de 0 a 1. Só fica alto quando as duas são altas.' },
]

export default function ComoLer() {
  return (
    <section className="cartao como-ler">
      <h2>Como ler as métricas</h2>
      <dl>
        {ITENS.map((i) => (
          <div key={i.termo}>
            <dt>{i.termo}</dt>
            <dd>{i.texto}</dd>
          </div>
        ))}
      </dl>
      <p className="nota-ler">
        Aqui a classe <strong>Ataque</strong> é a positiva: um "alarme" é um fluxo classificado como ataque.
      </p>
    </section>
  )
}
