// Configuração do Vite (servidor de desenvolvimento e empacotador do React).
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Protótipo: a tela lê os JSON gerados em ../resultados (fora da pasta frontend).
    // Na versão final esses dados virão da API REST (camada Controller).
    fs: { allow: ['..'] },
  },
})
