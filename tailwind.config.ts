import type { Config } from "tailwindcss";

// O Tailwind só é usado no painel (/login e /admin, client/src/admin.css).
// O site público usa o CSS original (client/src/site.css) sem nenhuma alteração do Tailwind.
export default {
  content: ["./client/src/pages/Admin.tsx", "./client/src/pages/Login.tsx"],
  // Sem o reset global: ele mudaria o visual do site público
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        fundo: "#111111",
        superficie: "#1A1C20",
        superficie2: "#26292E",
        borda: "#353940",
        borda2: "#4B5058",
        texto: "#F5F5F7",
        texto2: "#C1C3C7",
        texto3: "#9A9DA3",
        destaque: "#FF6A00",
        "destaque-texto": "#FF8A3A",
      },
      fontFamily: {
        mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
} satisfies Config;
