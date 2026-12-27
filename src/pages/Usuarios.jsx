import { useState, useEffect } from 'react'
import { fetchComToken } from '../api.js'
import { API_URL } from '../config.js'
import { useMensagem } from '../hooks/useMensagem.js'
import './caixa.css'
import './paginas.css'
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
    <div className="app pagina">
      <h1>Usuários</h1>

      {mensagem && (
        <div className={`mensagem mensagem-${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); criarUsuario() }}>
        <h3>Novo usuário</h3>
        <div className="filtros">
          <input type="email" aria-label="E-mail" placeholder="E-mail" autoComplete="off"
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" aria-label="Senha" placeholder="Senha (mínimo 6 caracteres)" autoComplete="new-password"
            value={senha} onChange={(e) => setSenha(e.target.value)} />
          <select aria-label="Perfil" value={perfil} onChange={(e) => setPerfil(e.target.value)}>
            <option value="funcionario">Funcionário</option>
            <option value="admin">Administrador</option>
          </select>
          <button type="submit">Criar usuário</button>
        </div>
      </form>

      <section className="bloco">
        <h3>Usuários cadastrados</h3>
        {usuarios.length === 0 ? (
          <p>Nenhum usuário encontrado.</p>
        ) : (
          <ul className="usuarios">
            {usuarios.map((u) => (
              <li key={u.id}>
                <span className="email">{u.email}</span>
                <span className={`etiqueta ${u.role === 'admin' ? 'etiqueta-admin' : ''}`}>
                  {u.role === 'admin' ? 'Administrador' : 'Funcionário'}
                </span>
                <span className={`etiqueta ${u.active ? 'status-aberto' : 'status-fechado'}`}>
                  {u.active ? 'Ativo' : 'Desativado'}
                </span>
                <button className={u.active ? 'btn-desativar' : 'btn-reativar'} onClick={() => alternarAtivo(u)}>
                  {u.active ? 'Desativar' : 'Reativar'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default Usuarios