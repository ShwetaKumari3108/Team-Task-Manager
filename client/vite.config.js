import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ["VITE_", "REACT_APP_"]);
  const railwayHost = "client-production-797a.up.railway.app";
  const extraAllowedHosts = (env.VITE_ALLOWED_HOSTS || env.REACT_APP_ALLOWED_HOSTS || "")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean);

  return {
    plugins: [react()],
    define: {
      "import.meta.env.REACT_APP_API_URL": JSON.stringify(env.REACT_APP_API_URL)
    },
    server: {
      port: 5173
    },
    preview: {
      host: "0.0.0.0",
      allowedHosts: [railwayHost, ...extraAllowedHosts]
    }
  };
});
