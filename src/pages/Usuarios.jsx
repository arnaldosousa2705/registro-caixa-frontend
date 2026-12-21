import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { fetchComToken } from '../api.js'
import { API_URL } from '../config.js'
import { useMensagem } from '../hooks/useMensagem.js'
function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [perfil, setPerfil] = useState('funcionario')
  const { mensagem, mostrarMensagem } = useMensagem()

  async function buscarUsuarios() {
    try {
      const resposta = await fetchComToken(`${API_URL}/users`)
      const dados = await resposta.json()
      if (resposta.ok) {
        setUsuarios(dados)
      } else {
        mostrarMensagem(dados.error || 'Erro ao carregar usuários.', 'erro')
      }
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  async function criarUsuario() {
    try {
      const resposta = await fetchComToken(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          password: senha,
          role: perfil
        })
      })
      const dados = await resposta.json()
      if (resposta.ok) {
        mostrarMensagem('Usuário criado com sucesso!', 'sucesso')
        setEmail('')
        setSenha('')
        setPerfil('funcionario')
        buscarUsuarios()
      } else {
        mostrarMensagem(dados.error || 'Erro ao criar usuário.', 'erro')
      }
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  async function alternarAtivo(usuario) {
    if (usuario.active) {
      if (!window.confirm(`Desativar ${usuario.email}? A pessoa perde o acesso na hora.`)) {
        return
      }
    }
    const acao = usuario.active ? 'deactivate' : 'activate'
    try {
      const resposta = await fetchComToken(`${API_URL}/users/${usuario.id}/${acao}`, {
        method: 'POST'
      })
      const dados = await resposta.json()
      if (resposta.ok) {
        mostrarMensagem(usuario.active ? 'Usuário desativado.' : 'Usuário reativado.', 'sucesso')
        buscarUsuarios()
      } else {
        mostrarMensagem(dados.error || 'Erro ao atualizar usuário.', 'erro')
      }
    } catch {
      mostrarMensagem('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  useEffect(() => {
    buscarUsuarios()
  }, [])

  return (
    <div className="app">
      <h1>Usuários</h1>

      <Link to="/">Voltar para o Caixa</Link>

      {mensagem && (
        <div className={`mensagem mensagem-${mensagem.tipo}`} style={{ marginTop: '16px' }}>
          {mensagem.texto}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); criarUsuario() }} style={{ marginTop: '20px' }}>
        <h3>Novo usuário</h3>
        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Senha (mínimo 6 caracteres)"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        <select value={perfil} onChange={(e) => setPerfil(e.target.value)}>
          <option value="funcionario">Funcionário</option>
          <option value="admin">Administrador</option>
        </select>
        <button type="submit">Criar usuário</button>
      </form>

      <div className="lista-dados">
        <h3>Usuários cadastrados</h3>
        {usuarios.length === 0 ? (
          <p>Nenhum usuário encontrado.</p>
        ) : (
          <ul>
            {usuarios.map((u) => (
              <li
                key={u.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px',
                  opacity: u.active ? 1 : 0.55
                }}
              >
                <span>
                  {u.email} | {u.role === 'admin' ? 'Administrador' : 'Funcionário'}
                  {!u.active && ' (desativado)'}
                </span>
                <button
                  onClick={() => alternarAtivo(u)}
                  style={{ background: u.active ? '#ef4444' : '#10b981' }}
                >
                  {u.active ? 'Desativar' : 'Reativar'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default Usuarios