// Avisos rápidos no canto da tela (ex.: "Isolation Forest concluído").
import Icone from './Icone.jsx'

export default function Avisos({ avisos, aoFechar }) {
  return (
    <div className="avisos" aria-live="polite">
      {avisos.map((a) => (
        <div key={a.id} className={`aviso ${a.tipo}`}>
          <Icone nome={a.tipo === 'erro' ? 'alerta' : 'check'} />
          <span>{a.texto}</span>
          <button aria-label="Fechar aviso" onClick={() => aoFechar(a.id)}><Icone nome="fechar" tamanho={14} /></button>
        </div>
      ))}
    </div>
  )
}
