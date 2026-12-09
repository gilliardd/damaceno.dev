export function NotFound() {
  return (
    <main className="nao-encontrada">
      <span className="barra" aria-hidden="true"></span>
      <div className="rotulo">Erro 404</div>
      <h1>Página não encontrada.</h1>
      <a className="botao botao-destaque" href="/">Voltar para o início</a>
    </main>
  );
}
