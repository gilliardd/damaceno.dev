import { useLocation } from "wouter";
import { langFromPath, langPath } from "@shared/i18n";
import { conteudo } from "@/content";

export function NotFound() {
  const [location] = useLocation();
  const lang = langFromPath(location);
  const t = conteudo[lang].naoEncontrada;
  return (
    <main className="nao-encontrada">
      <span className="barra" aria-hidden="true"></span>
      <div className="rotulo">{t.rotulo}</div>
      <h1>{t.titulo}</h1>
      <a className="botao botao-destaque" href={langPath(lang)}>{t.voltar}</a>
    </main>
  );
}
