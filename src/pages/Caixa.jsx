import { useState, useEffect } from 'react'
import { NumericFormat } from 'react-number-format'
import { Link, useNavigate } from 'react-router-dom'
import { fetchComToken } from '../api.js'
import { API_URL } from '../config.js'
import { useMensagem } from '../hooks/useMensagem.js'

function Valor({ numero }) {
  return (
    <NumericFormat
      value={numero}
      displayType="text"
      thousandSeparator="."
      decimalSeparator=","
      decimalScale={2}
      fixedDecimalScale
      prefix="R$ "
    />
  )
}

function Caixa() {
  const [caixa, setCaixa] = useState(null)
  const [valor, setValor] = useState('')
  const [formaPagamento, setFormaPagamento] = useState('pix')
  const [resumo, setResumo] = useState(null)
  const [valorRetirada, setValorRetirada] = useState('')
  const [motivo, setMotivo] = useState('')
  const [dadosDoDia, setDadosDoDia] = useState({ sales: [], withdrawals: [], pending_sales: [], pending_withdrawals: [] })
  const [editandoVendaId, setEditandoVendaId] = useState(null)
  const [editValor, setEditValor] = useState('')
  const [editForma, setEditForma] = useState('pix')
  const [editandoRetiradaId, setEditandoRetiradaId] = useState(null)
  const [editValorRetirada, setEditValorRetirada] = useState('')
  const [editMotivo, setEditMotivo] = useState('')
  const [erroCarregamento, setErroCarregamento] = useState(null)
  const { mensagem, mostrarMensagem } = useMensagem()

  const navigate = useNavigate()

  function sair() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    navigate('/login')
  }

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
    let url = `${API_URL}/sales`
    if (caixa && caixa.status === 'aberto') {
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

  async function salvarEdicaoVenda(id) {
    try {
      const resposta = await fetchComToken(`${API_URL}/sales/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: editValor,
          payment_method: editForma
        })
      })
      const dados = await resposta.json()

      if (resposta.ok) {
        mostrarMensagem('Venda editada com sucesso!', 'sucesso')
        setEditandoVendaId(null)
        setEditValor('')
        setEditForma('pix')
        buscarDadosDoDia()
      } else {
        mostrarMensagem(dados.error || 'Erro ao editar venda.', 'erro')
      }
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  async function salvarEdicaoRetirada(id) {
    try {
      const resposta = await fetchComToken(`${API_URL}/withdrawals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: editValorRetirada,
          reason: editMotivo
        })
      })
      const dados = await resposta.json()

      if (resposta.ok) {
        mostrarMensagem('Retirada editada com sucesso!', 'sucesso')
        setEditandoRetiradaId(null)
        setEditValorRetirada('')
        setEditMotivo('')
        buscarDadosDoDia()
      } else {
        mostrarMensagem(dados.error || 'Erro ao editar retirada.', 'erro')
      }
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  return (
    <div className="app">
      <h1>Registro de Caixa</h1>

      <button onClick={sair} style={{ background: '#6b7280', float: 'right' }}>
        Sair
      </button>

      {localStorage.getItem('role') === 'admin' && (
        <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
          <Link to="/relatorios">Ver Relatórios</Link>
          <Link to="/usuarios">Gerenciar Usuários</Link>
        </div>
      )}

      {mensagem && (
        <div className={`mensagem mensagem-${mensagem.tipo}`}>
          {mensagem.texto}
        </div>
      )}

      <div className={`status status-${caixa.status}`}>
        Status: {caixa.status}
      </div>

      {caixa.status === 'fechado' && (
        <button onClick={abrirCaixa}>Abrir Caixa</button>
      )}
      {caixa.status === 'aberto' && (
        <button onClick={fecharCaixa}>Fechar Caixa</button>
      )}

      <form onSubmit={(e) => { e.preventDefault(); registrarVenda() }}>
        <h3>Registrar Venda</h3>
        <NumericFormat
          value={valor}
          onValueChange={(values) => setValor(values.floatValue)}
          thousandSeparator="."
          decimalSeparator=","
          decimalScale={2}
          fixedDecimalScale
          prefix="R$ "
          placeholder="R$ 0,00"
        />
        <select value={formaPagamento} onChange={(e) => setFormaPagamento(e.target.value)}>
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
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
        />
        <button type="submit">Registrar Retirada</button>
      </form>

      {/* --- LISTA DE VENDAS --- */}
      <div className="lista-dados">
        <h3>Vendas do Dia</h3>
        {dadosDoDia.sales.length === 0 ? (
          <p>Nenhuma venda registrada hoje.</p>
        ) : (
          <ul>
            {dadosDoDia.sales.map((venda) => (
              <li key={venda.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'center' }}>
                {editandoVendaId === venda.id ? (
                  // --- MODO DE EDIÇÃO ---
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <NumericFormat
                      value={editValor}
                      onValueChange={(values) => setEditValor(values.floatValue)}
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      fixedDecimalScale
                      prefix="R$ "
                    />
                    <select value={editForma} onChange={(e) => setEditForma(e.target.value)}>
                      <option value="pix">Pix</option>
                      <option value="debito">Débito</option>
                      <option value="credito">Crédito</option>
                      <option value="dinheiro">Dinheiro</option>
                    </select>
                    <button onClick={() => salvarEdicaoVenda(venda.id)} style={{ background: '#10b981' }}>Salvar</button>
                    <button onClick={() => setEditandoVendaId(null)} style={{ background: '#6b7280' }}>Cancelar</button>
                  </div>
                ) : (
                  // --- MODO DE VISUALIZAÇÃO ---
                  <>
                    <span>
                      #{venda.id} | {venda.date} | <Valor numero={venda.amount} /> ({venda.payment_method})
                      {venda.user && ` | por ${venda.user}`}
                    </span>
                    {caixa.status === 'aberto' && (
                      <div>
                        <button
                          onClick={() => {
                            setEditandoVendaId(venda.id)
                            setEditValor(venda.amount)
                            setEditForma(venda.payment_method)
                          }}
                          style={{ background: '#3b82f6', marginRight: '5px' }}
                        >
                          Editar
                        </button>
                        <button onClick={() => apagarVenda(venda.id)} style={{ background: '#ef4444' }}>
                          Apagar
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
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
              <li key={retirada.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                {editandoRetiradaId === retirada.id ? (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <NumericFormat
                      value={editValorRetirada}
                      onValueChange={(values) => setEditValorRetirada(values.floatValue)}
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      fixedDecimalScale
                      prefix="R$ "
                    />
                    <input
                      type="text"
                      value={editMotivo}
                      onChange={(e) => setEditMotivo(e.target.value)}
                      placeholder="Motivo"
                    />
                    <button onClick={() => salvarEdicaoRetirada(retirada.id)} style={{ background: '#10b981' }}>
                      Salvar
                    </button>
                    <button onClick={() => setEditandoRetiradaId(null)} style={{ background: '#6b7280' }}>
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <>
                    <span>
                      #{retirada.id} | {retirada.date} | <Valor numero={retirada.amount} /> ({retirada.reason})
                      {retirada.user && ` | por ${retirada.user}`}
                    </span>
                    {caixa.status === 'aberto' && (
                      <div>
                        <button
                          onClick={() => {
                            setEditandoRetiradaId(retirada.id)
                            setEditValorRetirada(retirada.amount)
                            setEditMotivo(retirada.reason)
                          }}
                          style={{ background: '#3b82f6', padding: '5px 10px', marginLeft: '10px' }}
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => apagarRetirada(retirada.id)}
                          style={{ background: '#ef4444', padding: '5px 10px', marginLeft: '10px' }}
                        >
                          Apagar
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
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
              <li key={`ps-${venda.id}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                {editandoVendaId === venda.id ? (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <NumericFormat
                      value={editValor}
                      onValueChange={(values) => setEditValor(values.floatValue)}
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      fixedDecimalScale
                      prefix="R$ "
                    />
                    <select value={editForma} onChange={(e) => setEditForma(e.target.value)}>
                      <option value="pix">Pix</option>
                      <option value="debito">Débito</option>
                      <option value="credito">Crédito</option>
                      <option value="dinheiro">Dinheiro</option>
                    </select>
                    <button onClick={() => salvarEdicaoVenda(venda.id)} style={{ background: '#10b981' }}>Salvar</button>
                    <button onClick={() => setEditandoVendaId(null)} style={{ background: '#6b7280' }}>Cancelar</button>
                  </div>
                ) : (
                  <>
                    <span>
                      Venda #{venda.id} | {venda.date} | <Valor numero={venda.amount} /> ({venda.payment_method})
                      {venda.user && ` | por ${venda.user}`}
                    </span>
                    <div>
                      <button
                        onClick={() => {
                          setEditandoVendaId(venda.id)
                          setEditValor(venda.amount)
                          setEditForma(venda.payment_method)
                        }}
                        style={{ background: '#3b82f6', marginRight: '5px' }}
                      >
                        Editar
                      </button>
                      <button onClick={() => apagarVenda(venda.id)} style={{ background: '#ef4444' }}>
                        Apagar
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
            {dadosDoDia.pending_withdrawals.map((retirada) => (
              <li key={`pw-${retirada.id}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                {editandoRetiradaId === retirada.id ? (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <NumericFormat
                      value={editValorRetirada}
                      onValueChange={(values) => setEditValorRetirada(values.floatValue)}
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      fixedDecimalScale
                      prefix="R$ "
                    />
                    <input
                      type="text"
                      value={editMotivo}
                      onChange={(e) => setEditMotivo(e.target.value)}
                      placeholder="Motivo"
                    />
                    <button onClick={() => salvarEdicaoRetirada(retirada.id)} style={{ background: '#10b981' }}>Salvar</button>
                    <button onClick={() => setEditandoRetiradaId(null)} style={{ background: '#6b7280' }}>Cancelar</button>
                  </div>
                ) : (
                  <>
                    <span>
                      Retirada #{retirada.id} | {retirada.date} | <Valor numero={retirada.amount} /> ({retirada.reason})
                      {retirada.user && ` | por ${retirada.user}`}
                    </span>
                    <div>
                      <button
                        onClick={() => {
                          setEditandoRetiradaId(retirada.id)
                          setEditValorRetirada(retirada.amount)
                          setEditMotivo(retirada.reason)
                        }}
                        style={{ background: '#3b82f6', marginRight: '5px' }}
                      >
                        Editar
                      </button>
                      <button onClick={() => apagarRetirada(retirada.id)} style={{ background: '#ef4444' }}>
                        Apagar
                      </button>
                    </div>
                  </>
                )}
              </li>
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