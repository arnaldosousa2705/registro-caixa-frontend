import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../config.js'

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(null)
  const [entrando, setEntrando] = useState(false)
  const navigate = useNavigate()

  async function entrar(e) {
    e.preventDefault()
    setErro(null)
    setEntrando(true)
    try {
      const resposta = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: senha })
      })
      const dados = await resposta.json()

      if (resposta.ok) {
        localStorage.setItem('token', dados.token)
        localStorage.setItem('role', dados.role)
        navigate('/')
      } else {
        setErro(dados.error || 'Erro ao entrar.')
      }
    } catch {
      setErro('Não foi possível conectar ao servidor.')
    } finally {
      setEntrando(false)
    }
  }

  return (
    <main className="login">
      <section className="login-marca">
        <h1><small>Loja</small> Carinho <span>de Mãe</span></h1>
        <p>Moda infantil com muito amor</p>
      </section>

      <section className="login-conteudo">
        <h2>Bem-vindo(a)!</h2>
        <p>Faça login para acessar o sistema</p>

        <form onSubmit={entrar}>
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            autoComplete="current-password"
            placeholder="••••••"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          <button type="submit" disabled={entrando}>
            {entrando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        {erro && <div className="mensagem mensagem-erro" role="alert">{erro}</div>}
      </section>
    </main>
  )
}

export default Login