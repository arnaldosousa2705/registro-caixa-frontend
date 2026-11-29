export async function fetchComToken(url, opcoes = {}) {
  const token = localStorage.getItem('token')
  const resposta = await fetch(url, {
    ...opcoes,
    headers: {
      ...opcoes.headers,
      Authorization: `Bearer ${token}`
    }
  })

  if (resposta.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    window.location.href = '/login'
    return new Promise(() => {})
  }

  return resposta
}