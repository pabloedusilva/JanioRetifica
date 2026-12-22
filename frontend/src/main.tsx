import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App'
import './styles/global.css'

const elementoRaiz = document.getElementById('root')

if (!elementoRaiz) {
  throw new Error('Elemento raiz do aplicativo não encontrado.')
}

createRoot(elementoRaiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
