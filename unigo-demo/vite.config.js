import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  // sockjs-client (dependencia transitiva de @stomp/stompjs vía nuestro
  // useChat) usa `global` de Node, que no existe en el navegador. Lo
  // polyfilleamos a `globalThis` para que la build de Vite no peté.
  define: {
    global: 'globalThis',
  },
})
