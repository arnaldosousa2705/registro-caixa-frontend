import { useState } from 'react'
import { NumericFormat } from 'react-number-format'
import Valor from './Valor.jsx'

// Só existe durante a edição, então o rascunho sempre começa com os dados salvos
function FormularioEdicaoVenda({ venda, onSalvar, onCancelar }) {
  const [valor, setValor] = useState(venda.amount)
  const [forma, setForma] = useState(venda.payment_method)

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
      <select value={forma} onChange={(e) => setForma(e.target.value)}>
        <option value="pix">Pix</option>
        <option value="debito">Débito</option>
        <option value="credito">Crédito</option>
        <option value="dinheiro">Dinheiro</option>
      </select>
      <button onClick={() => onSalvar(venda.id, valor, forma)} style={{ background: '#10b981' }}>Salvar</button>
      <button onClick={onCancelar} style={{ background: '#6b7280' }}>Cancelar</button>
    </div>
  )
}

function LinhaVenda({ venda, prefixo = '', podeAlterar, editando, onEditar, onCancelar, onSalvar, onApagar }) {
  return (
    <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
      {editando ? (
        <FormularioEdicaoVenda venda={venda} onSalvar={onSalvar} onCancelar={onCancelar} />
      ) : (
        <>
          <span>
            {prefixo}#{venda.id} | {venda.date} | <Valor numero={venda.amount} /> ({venda.payment_method})
            {venda.user && ` | por ${venda.user}`}
          </span>
          {podeAlterar && (
            <div>
              <button onClick={onEditar} style={{ background: '#3b82f6', marginRight: '5px' }}>Editar</button>
              <button onClick={() => onApagar(venda.id)} style={{ background: '#ef4444' }}>Apagar</button>
            </div>
          )}
        </>
      )}
    </li>
  )
}

export default LinhaVenda