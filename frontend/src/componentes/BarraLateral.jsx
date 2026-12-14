// Barra lateral: identidade da aplicação, navegação entre as seções e estado da conexão com a API.
import Icone from './Icone.jsx'

const SECOES = [
  { id: 'painel', rotulo: 'Painel', icone: 'painel' },
  { id: 'algoritmos', rotulo: 'Algoritmos', icone: 'camadas' },
  { id: 'detalhes', rotulo: 'Detalhes', icone: 'detalhe' },
  { id: 'explicacao', rotulo: 'Explicação', icone: 'mensagem', selo: 'Etapa 4' },
]

export default function BarraLateral({ conexao }) {
  const textoConexao = { ok: 'API conectada', offline: 'API fora do ar', carregando: 'Conectando…' }[conexao]
  return (
    <aside className="barra-lateral">
      <div className="marca">
        <span className="marca-icone"><Icone nome="escudo" tamanho={20} /></span>
        <div>
          <strong>Front-Intrusão</strong>
          <span>Detecção de intrusão</span>
        </div>
      </div>

      <nav className="nav" aria-label="Seções">
        {SECOES.map((s) => (
          <a key={s.id} href={`#${s.id}`}>
            <Icone nome={s.icone} />
            <span>{s.rotulo}</span>
            {s.selo && <em>{s.selo}</em>}
          </a>
        ))}
      </nav>

      <div className="barra-lateral-rodape">
        <span className={`conexao ${conexao}`}><i />{textoConexao}</span>
        <span>Base CICIDS2017</span>
        <span>Protótipo · Etapa 3</span>
      </div>
    </aside>
  )
}
