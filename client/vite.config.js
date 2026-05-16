import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ["VITE_", "REACT_APP_"]);

  return {
    plugins: [react()],
    define: {
      "import.meta.env.REACT_APP_API_URL": JSON.stringify(env.REACT_APP_API_URL)
    },
    server: {
      port: 5173
    }
  };
});
