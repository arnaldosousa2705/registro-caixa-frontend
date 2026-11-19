export function fetchComToken(url, opcoes = {}) {
  const token = localStorage.getItem('token')
  return fetch(url, {
    ...opcoes,
    headers: {
      ...opcoes.headers,
      Authorization: `Bearer ${token}`
    }
  })
}