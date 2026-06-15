import { defineConfig } from "astro/config";
import icon from "astro-icon";

export default defineConfig({
  integrations: [icon()],
  server: {
    port: 4321,
    // host: true enlaza en 0.0.0.0 → Astro también imprime la URL de red
    // (ej. http://192.168.1.66:4321) para probar en el celular en la LAN.
    host: true,
  },
  vite: {
    server: {
      proxy: {
        "/api": {
          target: "http://localhost:8000",
          changeOrigin: true,
        },
      },
    },
  },
});
