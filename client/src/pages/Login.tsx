import { useState } from "react";
import { useLocation } from "wouter";
import "@/admin.css";

const campo =
  "h-12 w-full rounded-xl border border-borda2 bg-fundo px-4 text-[15px] text-texto outline-none transition-colors focus:border-destaque";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message || "Erro ao fazer login");
        return;
      }
      setLocation("/admin");
    } catch {
      setError("Erro de conexão com o servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="painel flex min-h-[100dvh] items-center justify-center px-5 py-10">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center gap-3">
          <a className="marca text-[26px]" href="/" aria-label="damaceno.dev, voltar ao site">damaceno<span>.</span>dev</a>
          <span className="rotulo">Painel administrativo</span>
        </div>

        <form onSubmit={handleSubmit} className="cartao flex flex-col gap-5 sm:p-8">
          {error && (
            <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-300">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-2">
            <span className="rotulo">E-mail</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              className={campo}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="rotulo">Senha</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className={campo}
            />
          </label>

          <button type="submit" disabled={loading} className="botao botao-destaque w-full justify-center disabled:opacity-50">
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}
