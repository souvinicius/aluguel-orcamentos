import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Rota antiga, que dependia de dados no localStorage.
      { source: "/equipamentos/resumao", destination: "/historico", permanent: false },
    ];
  },
};

export default nextConfig;
