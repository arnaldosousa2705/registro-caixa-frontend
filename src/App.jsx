import { Routes, Route } from 'react-router-dom'
import Caixa from './pages/Caixa.jsx'
import Relatorios from './pages/Relatorios.jsx'
import Usuarios from './pages/Usuarios.jsx'
import Login from './pages/Login.jsx'
import RotaProtegida from './components/RotaProtegida.jsx'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <RotaProtegida>
            <Caixa />
          </RotaProtegida>
        }
      />
      <Route
        path="/relatorios"
        element={
          <RotaProtegida apenasAdmin>
            <Relatorios />
          </RotaProtegida>
        }
      />
      <Route
        path="/usuarios"
        element={
          <RotaProtegida apenasAdmin>
            <Usuarios />
          </RotaProtegida>
        }
      />
    </Routes>
  )
}

export default App