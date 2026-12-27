import { useState, useEffect } from 'react'
import { NumericFormat } from 'react-number-format'
import { fetchComToken } from '../api.js'
import { API_URL } from '../config.js'
import { useMensagem } from '../hooks/useMensagem.js'
import Valor from '../components/Valor.jsx'
import LinhaVenda from '../components/LinhaVenda.jsx'
import LinhaRetirada from '../components/LinhaRetirada.jsx'
import './caixa.css'

function Caixa() {
  const [caixa, setCaixa] = useState(null)
  const [valor, setValor] = useState('')
  const [formaPagamento, setFormaPagamento] = useState('pix')
  const [resumo, setResumo] = useState(null)
  const [valorRetirada, setValorRetirada] = useState('')
  const [motivo, setMotivo] = useState('')
  const [dadosDoDia, setDadosDoDia] = useState({ sales: [], withdrawals: [], pending_sales: [], pending_withdrawals: [] })
  const [editandoVendaId, setEditandoVendaId] = useState(null)
  const [editandoRetiradaId, setEditandoRetiradaId] = useState(null)
  const [erroCarregamento, setErroCarregamento] = useState(null)
  const { mensagem, mostrarMensagem } = useMensagem()

  async function buscarStatus() {
    try {
      const resposta = await fetchComToken(`${API_URL}/daily/status`)
      const dados = await resposta.json()
      setCaixa(dados)
      setErroCarregamento(null)
    } catch {
      setErroCarregamento('Não foi possível conectar ao servidor.')
    }
  }

  async function abrirCaixa() {
    try {
      const resposta = await fetchComToken(`${API_URL}/daily/open`, {
        method: 'POST'
      })
      const dados = await resposta.json()

      if (resposta.ok) {
        mostrarMensagem('Caixa aberto com sucesso!', 'sucesso')
        setResumo(null)
      } else {
        mostrarMensagem(dados.error || 'Erro ao abrir o caixa.', 'erro')
      }
      buscarStatus()
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  async function buscarDadosDoDia() {
    // Espera saber o status antes de buscar, para não misturar totais
    if (!caixa) return

    let url = `${API_URL}/sales`
    if (caixa.status === 'aberto') {
      url = `${API_URL}/sales?daily_register_id=${caixa.id}`
    }
    try {
      const resposta = await fetchComToken(url)
      const dados = await resposta.json()
      setDadosDoDia(dados)
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  async function registrarVenda() {
    try {
      const resposta = await fetchComToken(`${API_URL}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: valor,
          payment_method: formaPagamento
        })
      })
      const dados = await resposta.json()
      if (resposta.ok) {
        mostrarMensagem('Venda registrada com sucesso!', 'sucesso')
        setValor('')
        buscarStatus()
        buscarDadosDoDia()
      } else {
        mostrarMensagem(dados.error || 'Erro ao registrar venda.', 'erro')
      }
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  async function registrarRetirada() {
    try {
      const resposta = await fetchComToken(`${API_URL}/withdrawals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: valorRetirada,
          reason: motivo
        })
      })
      const dados = await resposta.json()
      if (resposta.ok) {
        mostrarMensagem('Retirada registrada com sucesso!', 'sucesso')
        setValorRetirada('')
        setMotivo('')
        buscarStatus()
        buscarDadosDoDia()
      } else {
        mostrarMensagem(dados.error || 'Erro ao registrar retirada.', 'erro')
      }
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  async function fecharCaixa() {
    try {
      const resposta = await fetchComToken(`${API_URL}/daily/close`, {
        method: 'POST'
      })
      const dados = await resposta.json()
      if (resposta.ok) {
        mostrarMensagem('Caixa fechado com sucesso!', 'sucesso')
        setResumo(dados)
      } else {
        mostrarMensagem(dados.error || 'Erro ao fechar o caixa.', 'erro')
      }
      buscarStatus()
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  useEffect(() => {
    buscarStatus()
  }, [])

  useEffect(() => {
    buscarDadosDoDia()
  }, [caixa])

  if (erroCarregamento) {
    return (
      <div className="app">
        <p className="mensagem mensagem-erro">{erroCarregamento}</p>
        <button onClick={buscarStatus}>Tentar novamente</button>
      </div>
    )
  }

  if (!caixa) return <p>Carregando...</p>

  async function apagarVenda(id) {
    if (window.confirm(`Tem certeza que deseja apagar a venda #${id}?`)) {
      try {
        const resposta = await fetchComToken(`${API_URL}/sales/${id}`, { method: 'DELETE' })
        const dados = await resposta.json()

        if (resposta.ok) {
          mostrarMensagem('Venda apagada com sucesso!', 'sucesso')
        } else {
          mostrarMensagem(dados.error || 'Erro ao apagar venda.', 'erro')
        }
        buscarDadosDoDia()
      } catch {
        mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
      }
    }
  }

  async function apagarRetirada(id) {
    if (window.confirm(`Tem certeza que deseja apagar a retirada #${id}?`)) {
      try {
        const resposta = await fetchComToken(`${API_URL}/withdrawals/${id}`, { method: 'DELETE' })
        const dados = await resposta.json()
        if (resposta.ok) {
          mostrarMensagem('Retirada apagada com sucesso!', 'sucesso')
        } else {
          mostrarMensagem(dados.error || 'Erro ao apagar retirada.', 'erro')
        }
        buscarDadosDoDia()
      } catch {
        mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
      }
    }
  }

  async function salvarEdicaoVenda(id, amount, payment_method) {
    try {
      const resposta = await fetchComToken(`${API_URL}/sales/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, payment_method })
      })
      const dados = await resposta.json()

      if (resposta.ok) {
        mostrarMensagem('Venda editada com sucesso!', 'sucesso')
        setEditandoVendaId(null)
        buscarDadosDoDia()
      } else {
        mostrarMensagem(dados.error || 'Erro ao editar venda.', 'erro')
      }
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  async function salvarEdicaoRetirada(id, amount, reason) {
    try {
      const resposta = await fetchComToken(`${API_URL}/withdrawals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, reason })
      })
      const dados = await resposta.json()

      if (resposta.ok) {
        mostrarMensagem('Retirada editada com sucesso!', 'sucesso')
        setEditandoRetiradaId(null)
        buscarDadosDoDia()
      } else {
        mostrarMensagem(dados.error || 'Erro ao editar retirada.', 'erro')
      }
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  return (
    <div className="app vendas">
      <header className="vendas-topo">
        <h1>Vendas</h1>
        <div className={`status status-${caixa.status}`}>
          Caixa {caixa.status}
        </div>
        {caixa.status === 'fechado' ? (
          <button onClick={abrirCaixa}>Abrir Caixa</button>
        ) : (
          <button onClick={fecharCaixa}>Fechar Caixa</button>
        )}
      </header>

      {mensagem && (
        <div className={`mensagem mensagem-${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </div>
      )}

      <div className="cartoes">
        {[
          ['Vendas', dadosDoDia.total_sales],
          ['Retiradas', dadosDoDia.total_withdrawals],
          ['Líquido', dadosDoDia.net_total]
        ].map(([titulo, total]) => (
          <div className="cartao" key={titulo}>
            <span>{titulo} {caixa.status === 'aberto' ? 'do caixa' : 'do dia'}</span>
            <strong><Valor numero={total ?? 0} /></strong>
          </div>
        ))}
      </div>

      <div className="formularios">
      <form onSubmit={(e) => { e.preventDefault(); registrarVenda() }}>
        <h3>Registrar Venda</h3>
        <NumericFormat
          aria-label="Valor da venda"
          value={valor}
          onValueChange={(values) => setValor(values.floatValue)}
          thousandSeparator="."
          decimalSeparator=","
          decimalScale={2}
          fixedDecimalScale
          prefix="R$ "
          placeholder="R$ 0,00"
        />
        <select aria-label="Forma de pagamento" value={formaPagamento} onChange={(e) => setFormaPagamento(e.target.value)}>
          <option value="pix">Pix</option>
          <option value="debito">Débito</option>
          <option value="credito">Crédito</option>
          <option value="dinheiro">Dinheiro</option>
        </select>
        <button type="submit">Registrar Venda</button>
      </form>

      <form onSubmit={(e) => { e.preventDefault(); registrarRetirada() }}>
        <h3>Registrar Retirada</h3>
        <NumericFormat
          aria-label="Valor da retirada"
          value={valorRetirada}
          onValueChange={(values) => setValorRetirada(values.floatValue)}
          thousandSeparator="."
          decimalSeparator=","
          decimalScale={2}
          fixedDecimalScale
          prefix="R$ "
          placeholder="R$ 0,00"
        />
        <input
          type="text"
          placeholder="Motivo"
          aria-label="Motivo da retirada"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
        />
        <button type="submit">Registrar Retirada</button>
      </form>

      </div>

      {/* --- LISTA DE VENDAS --- */}
      <div className="lista-dados">
        <h3>Vendas do Dia</h3>
        {dadosDoDia.sales.length === 0 ? (
          <p>Nenhuma venda registrada hoje.</p>
        ) : (
          <ul>
            {dadosDoDia.sales.map((venda) => (
              <LinhaVenda
                key={venda.id}
                venda={venda}
                podeAlterar={caixa.status === 'aberto'}
                editando={editandoVendaId === venda.id}
                onEditar={() => setEditandoVendaId(venda.id)}
                onCancelar={() => setEditandoVendaId(null)}
                onSalvar={salvarEdicaoVenda}
                onApagar={apagarVenda}
              />
            ))}
          </ul>
        )}
      </div>

      {/* --- LISTA DE RETIRADAS --- */}
      <div className="lista-dados">
        <h3>Retiradas do Dia</h3>
        {dadosDoDia.withdrawals.length === 0 ? (
          <p>Nenhuma retirada registrada hoje.</p>
        ) : (
          <ul>
            {dadosDoDia.withdrawals.map((retirada) => (
              <LinhaRetirada
                key={retirada.id}
                retirada={retirada}
                podeAlterar={caixa.status === 'aberto'}
                editando={editandoRetiradaId === retirada.id}
                onEditar={() => setEditandoRetiradaId(retirada.id)}
                onCancelar={() => setEditandoRetiradaId(null)}
                onSalvar={salvarEdicaoRetirada}
                onApagar={apagarRetirada}
              />
            ))}
          </ul>
        )}
      </div>

      {/* --- PENDENTES (sem caixa) --- */}
      {(dadosDoDia.pending_sales?.length > 0 || dadosDoDia.pending_withdrawals?.length > 0) && (
        <div className="lista-dados pendentes">
          <h3>Aguardando abertura do caixa</h3>
          <ul>
            {dadosDoDia.pending_sales.map((venda) => (
              <LinhaVenda
                key={`ps-${venda.id}`}
                venda={venda}
                prefixo="Venda "
                podeAlterar={true}
                editando={editandoVendaId === venda.id}
                onEditar={() => setEditandoVendaId(venda.id)}
                onCancelar={() => setEditandoVendaId(null)}
                onSalvar={salvarEdicaoVenda}
                onApagar={apagarVenda}
              />
            ))}
            {dadosDoDia.pending_withdrawals.map((retirada) => (
              <LinhaRetirada
                key={`pw-${retirada.id}`}
                retirada={retirada}
                prefixo="Retirada "
                podeAlterar={true}
                editando={editandoRetiradaId === retirada.id}
                onEditar={() => setEditandoRetiradaId(retirada.id)}
                onCancelar={() => setEditandoRetiradaId(null)}
                onSalvar={salvarEdicaoRetirada}
                onApagar={apagarRetirada}
              />
            ))}
          </ul>
        </div>
      )}

      {resumo && (
        <div className="resumo">
          <h2>Resumo do dia</h2>
          <p>Vendas: <Valor numero={resumo.total_sales} /></p>
          <p>Retiradas: <Valor numero={resumo.total_withdrawals} /></p>
          <p><strong>Total líquido: <Valor numero={resumo.net_total} /></strong></p>
        </div>
      )}
    </div>
  )
}

export default Caixa