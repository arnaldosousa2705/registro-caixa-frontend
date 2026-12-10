import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../config.js'

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(null)
  const navigate = useNavigate()

  async function entrar(e) {
    e.preventDefault()
    setErro(null)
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
    }
  }

  return (
    <div className="app">
      <h1>Registro de Caixa</h1>
      <form onSubmit={entrar}>
        <h3>Entrar</h3>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        <button type="submit">Entrar</button>
      </form>
      {erro && <div className="mensagem mensagem-erro">{erro}</div>}
    </div>
  )
}

export default Login