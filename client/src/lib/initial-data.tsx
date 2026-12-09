import { createContext, useContext } from "react";

/** Configurações do painel (contatos, redes sociais, foto, rastreadores) com que a página foi renderizada. */
export type Settings = Record<string, string>;

// No servidor, entry-server.tsx entrega as configurações por contexto
const SettingsContext = createContext<Settings | null>(null);
export const SettingsProvider = SettingsContext.Provider;

// No navegador, o servidor deixou as mesmas configurações no HTML (server/html.ts):
// a hidratação parte exatamente do que foi renderizado
function fromHtml(): Settings {
  try {
    const el = document.getElementById("public-settings");
    return el?.textContent ? JSON.parse(el.textContent) : {};
  } catch {
    return {};
  }
}
const browserSettings: Settings = typeof document === "undefined" ? {} : fromHtml();

export function useSettings(): Settings {
  return useContext(SettingsContext) ?? browserSettings;
}
