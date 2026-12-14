// Configuração do Vite (servidor de desenvolvimento e empacotador do React).
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Tudo que a tela pede em /api/... é repassado para a API (Controller) em Python.
    // Assim a View nunca lê arquivos do disco: ela só conversa com o Controller.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
})
