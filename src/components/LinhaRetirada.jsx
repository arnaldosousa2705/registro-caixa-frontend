import { useState } from 'react'
import { NumericFormat } from 'react-number-format'
import Valor from './Valor.jsx'

// Só existe durante a edição, então o rascunho sempre começa com os dados salvos
function FormularioEdicaoRetirada({ retirada, onSalvar, onCancelar }) {
  const [valor, setValor] = useState(retirada.amount)
  const [motivo, setMotivo] = useState(retirada.reason)

  return (
    <div style={{ display: 'flex', gap: '10px' }}>
      <NumericFormat
        value={valor}
        onValueChange={(values) => setValor(values.floatValue)}
        thousandSeparator="."
        decimalSeparator=","
        decimalScale={2}
        fixedDecimalScale
        prefix="R$ "
      />
      <input
        type="text"
        value={motivo}
        onChange={(e) => setMotivo(e.target.value)}
        placeholder="Motivo"
      />
      <button onClick={() => onSalvar(retirada.id, valor, motivo)} style={{ background: '#10b981' }}>Salvar</button>
      <button onClick={onCancelar} style={{ background: '#6b7280' }}>Cancelar</button>
    </div>
  )
}

function LinhaRetirada({ retirada, prefixo = '', podeAlterar, editando, onEditar, onCancelar, onSalvar, onApagar }) {
  return (
    <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
      {editando ? (
        <FormularioEdicaoRetirada retirada={retirada} onSalvar={onSalvar} onCancelar={onCancelar} />
      ) : (
        <>
          <span>
            {prefixo}#{retirada.id} | {retirada.date} | <Valor numero={retirada.amount} /> ({retirada.reason})
            {retirada.user && ` | por ${retirada.user}`}
          </span>
          {podeAlterar && (
            <div>
              <button onClick={onEditar} style={{ background: '#3b82f6', marginRight: '5px' }}>Editar</button>
              <button onClick={() => onApagar(retirada.id)} style={{ background: '#ef4444' }}>Apagar</button>
            </div>
          )}
        </>
      )}
    </li>
  )
}

export default LinhaRetirada