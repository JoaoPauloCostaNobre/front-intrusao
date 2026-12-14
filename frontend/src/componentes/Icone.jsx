// Ícones simples em SVG (traço), sem biblioteca externa.
const CAMINHOS = {
  escudo: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z M9 12l2 2 4-4',
  painel: 'M4 4h7v7H4z M13 4h7v4h-7z M13 10h7v10h-7z M4 13h7v7H4z',
  camadas: 'M12 3l9 5-9 5-9-5 9-5z M3 13l9 5 9-5',
  detalhe: 'M4 5h16 M4 10h16 M4 15h10 M4 20h7',
  mensagem: 'M21 14a2 2 0 0 1-2 2H8l-5 4V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  livro: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 19V5 M8 7h7',
  play: 'M8 5v14l11-7z',
  repetir: 'M20 12a8 8 0 1 1-2.3-5.7 M20 4v5h-5',
  check: 'M5 12l5 5L20 7',
  relogio: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2',
  alerta: 'M12 3l10 18H2L12 3z M12 10v4 M12 17.5v.5',
  fechar: 'M6 6l12 12 M18 6L6 18',
}

export default function Icone({ nome, tamanho = 16, preenchido = false }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden="true"
         fill={preenchido ? 'currentColor' : 'none'} stroke="currentColor"
         strokeWidth={preenchido ? 0 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={CAMINHOS[nome]} />
    </svg>
  )
}
