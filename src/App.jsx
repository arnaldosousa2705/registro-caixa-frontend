import { Routes, Route } from 'react-router-dom'
import Caixa from './pages/Caixa.jsx'
import Relatorios from './pages/Relatorios.jsx'
import Login from './pages/Login.jsx'


function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Caixa />} />
      <Route path="/relatorios" element={<Relatorios />} />
    </Routes>
  )
}

export default App