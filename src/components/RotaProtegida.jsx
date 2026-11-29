import { Navigate } from 'react-router-dom'

function RotaProtegida({ children, apenasAdmin = false }) {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (apenasAdmin && role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}

export default RotaProtegida