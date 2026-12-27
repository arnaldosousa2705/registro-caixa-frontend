import { NavLink, useNavigate } from 'react-router-dom'
import './menu.css'

function Layout({ children }) {
  const navigate = useNavigate()
  const admin = localStorage.getItem('role') === 'admin'

  function sair() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    navigate('/login')
  }

  return (
    <div className="layout">
      <nav className="menu">
        <p className="menu-marca"><small>Loja</small> Carinho <span>de Mãe</span></p>
        <NavLink to="/" end>Vendas</NavLink>
        {admin && <NavLink to="/relatorios">Relatórios</NavLink>}
        {admin && <NavLink to="/usuarios">Usuários</NavLink>}
        <button className="menu-sair" onClick={sair}>Sair</button>
      </nav>
      <main className="conteudo">{children}</main>
    </div>
  )
}

export default Layout