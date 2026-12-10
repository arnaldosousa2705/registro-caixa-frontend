import { useState, useRef, useEffect } from 'react'

export function useMensagem(duracao = 3000) {
  const [mensagem, setMensagem] = useState(null)
  const timer = useRef(null)

  function mostrarMensagem(texto, tipo) {
    setMensagem({ tipo, texto })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMensagem(null), duracao)
  }

  // Limpa o timer se a tela for fechada antes dos 3 segundos
  useEffect(() => {
    return () => clearTimeout(timer.current)
  }, [])

  return { mensagem, mostrarMensagem }
}