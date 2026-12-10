# Auditoria de segurança: damaceno.dev (primeira passada)

O servidor de produção tem **12 rotas e montagens** (14 contando as duas que só existem no modo de desenvolvimento). **4 exigem login, e nas 4 a guarda é efetiva**: o `requireAuth` roda antes de qualquer efeito, inclusive antes do multer gravar o arquivo. A situação mais grave é uma cadeia que não depende do painel. Os simuladores em `/mapas` perdem a CSP do site e carregam um script de CDN de terceiro sem versão nem SRI, na mesma origem do painel (DMC-02). Some-se a isso o rate limit do login: é contornável por espaços no e-mail e, com `TRUST_PROXY` errado, deixa de valer por completo (DMC-01).

Data: 2026-12-10. Somente leitura: nenhum arquivo de código foi alterado, nada foi escrito no banco e não houve conexão com banco nenhum. Os testes rodaram em harness local, a partir de `/tmp/claude-1000/s/346148544179/scratchpad/`, importando os módulos do próprio repositório, sem banco e sem rede externa. A exceção é o `npm audit`, que consulta o registry.

Legenda: **MEDIDO** = li no código ou executei · **DEDUZIDO** = inferido, não verificado.

## Status das correções (2026-12-10, mesmo dia, depois da auditoria)

| Achado | Status | O que mudou | Verificação |
|---|---|---|---|
| DMC-01 | corrigido | `security.ts`: chave por e-mail normalizado (trim + minúsculas); limites por IP (20/15 min), por e-mail+IP (10/15 min) e por e-mail (100/h). `index.ts`: `TRUST_PROXY=true` (ou `*`) recusa o boot | harness: espaços → 10 aceitas (antes 20); XFF falsificado → teto de 100/h por e-mail (antes ilimitado); o boot do bundle com `TRUST_PROXY=true` falha |
| DMC-02 | corrigido | CDN do Tailwind trocado por CSS compilado (v3.4, mesma config) nos 3 `defesa.html`; `MAPAS_CSP` completa, com `sandbox allow-scripts` e sem script externo | Chrome headless: 4 simuladores × 2 larguras sem violação de CSP nem erro; captura de tela igual à original (a diferença é a mesma de duas capturas seguidas do original, por causa de animação) |
| DMC-03 | corrigido | `replace` com função em `html.ts` e `ssr.ts`; e-mail e links sociais recusam aspas, `<`, `>`, crase, `$`, `\` e espaços | harness: `$'`/`` $` ``/`$&` ficam literais; `"><img…` → recusado; links normais aceitos |
| DMC-04 | **não alterado** | risco aceito por desenho (o GTM é o recurso). Recomendado: 2FA na conta Google do container | — |
| DMC-05 | corrigido | `sameOriginOnly` em `/api` (métodos que alteram exigem `Sec-Fetch-Site: same-origin`, ou `Origin` igual ao `Host`); cookie `sameSite: "strict"` | harness: same-site, cross-site, outro Origin e `Origin: null` → 403; same-origin e curl → passam |
| DMC-06 | corrigido | cookie `secure: true` em produção; o login responde 500 explicando o problema se o Node não enxergar HTTPS (falta de `TRUST_PROXY`) | `tsc` |
| DMC-07 | corrigido | sem `SESSION_SECRET` (ou com menos de 32 caracteres), produção não sobe | o boot do bundle sem segredo falha com a mensagem |
| DMC-08 | parcial | `db.ts` aceita um usuário sem `CREATE` (só confere se as tabelas existem); `.env.example` traz o `GRANT` mínimo. **Restringir o usuário no MySQL é ação manual** | `tsc` (sem banco para testar) |
| DMC-09 | corrigido | `/api/public/settings` usa o cache de 30 s | `tsc` |
| DMC-10 | corrigido | o logout responde 500 se não conseguir apagar a sessão | `tsc` |

Ressalva do DMC-05: um navegador antigo, sem `Sec-Fetch-Site`, atrás de um proxy que reescreve o `Host` (ex.: `proxy_pass` sem `proxy_set_header Host $host`) teria os POST do painel recusados.

---

## Inventário de rotas

| # | Método e caminho | Onde | Middleware | Login | Observação |
|---|---|---|---|---|---|
| 1 | `POST /api/auth/login` | routes.ts:73 | helmet, json, tablesReady, session, `loginLimiters` | não | rate limit (DMC-01) |
| 2 | `GET /api/auth/me` | routes.ts:96 | idem, sem limiter | não | responde 401 sem sessão |
| 3 | `POST /api/auth/logout` | routes.ts:108 | idem | não | destrói a sessão no banco |
| 4 | `GET /api/public/settings` | routes.ts:124 | idem | não | público por desenho (DMC-09) |
| 5 | `GET /api/settings` | routes.ts:126 | + `requireAuth` | **sim** | efetiva |
| 6 | `POST /api/settings` | routes.ts:129 | + `requireAuth` | **sim** | efetiva; allowlist de chaves |
| 7 | `POST /api/upload/foto` | routes.ts:179 | + `requireAuth` → multer | **sim** | efetiva; o multer só roda depois da guarda |
| 8 | `DELETE /api/upload/foto` | routes.ts:191 | + `requireAuth` | **sim** | efetiva |
| 9 | `ALL /api/*` (404) | routes.ts:201 | idem | não | só responde 404 em JSON |
| 10 | `GET /uploads/*` | routes.ts:48-57 | helmet + `express.static` | não | nosniff + CSP `sandbox` |
| 11 | `GET` de arquivos de `dist/public` (`/assets`, `/mapas`, `/robots.txt`, `/index.html`) | static.ts:46 | helmet + `express.static` | não | em `/mapas` a CSP é substituída (DMC-02) |
| 12 | `GET /{*path}` (SPA: `/`, `/en`, `/es`, `/login`, `/admin`, 404) | static.ts:82 | helmet + carregador de settings (routes.ts:206) | não | `/admin` é só a casca; os dados vêm das rotas 5-8 |
| dev | `vite.middlewares` e `/{*path}` | vite.ts:34, 36 | — | não | ausentes no bundle: 0 ocorrências de `setupVite`/`createViteServer` em `dist/index.cjs` (MEDIDO) |

Middleware global (index.ts): `helmet` (17), `express.json` com limite de 100 kB (19), log (32), handler de erro (49). Em `/api`: `tablesReady` (routes.ts:60) e a sessão (session.ts:88). **O middleware da linha 60 só verifica se o banco está de pé**: não confere Origin, token nem `Sec-Fetch-Site` (ver DMC-05).

---

## Achados (por severidade)

### DMC-01: rate limit do login contornável (MÉDIA)

- **Impacto:** ALTO. Força bruta na senha do único usuário do painel, ou bloqueio do login do dono.
- **Alcançabilidade:** anônimo. O bypass parcial vale em qualquer configuração. O bypass total depende de `TRUST_PROXY` errado.
- **Pontos:**
  - Entrada: `server/routes.ts:73-84` (normaliza com `username.trim().toLowerCase()` na linha 80).
  - Controle: `server/security.ts:57-63` (`usernameKey` só faz `toLowerCase()`, **sem trim**) e `server/security.ts:65-79` (20 falhas por IP e 10 por usuário a cada 15 min).
  - Origem do IP: `server/index.ts:11-14` (`trust proxy` vem direto de `TRUST_PROXY`) e `.env.example:23-27`.

Medido em harness (`t2.mts`, que importa `loginLimiters` reais; cada cenário num processo; 60 tentativas erradas):

| Cenário | Tentativas aceitas (401) | Bloqueadas (429) | Leitura | Marca |
|---|---|---|---|---|
| A. mesmo e-mail, mesmo IP | 10 | 50 | o limite por usuário funciona | MEDIDO |
| B. e-mail com 0-14 espaços à esquerda, mesmo IP | 20 | 40 | **o limite por usuário some**; sobra só o de IP | MEDIDO |
| C. `trust proxy=true`, `X-Forwarded-For` rotativo + espaços | **60** | 0 | **sem limite nenhum** | MEDIDO |
| D. `trust proxy=1` sem proxy real na frente, XFF rotativo + espaços | **60** | 0 | **sem limite nenhum** | MEDIDO |
| E. sem `trust proxy`, XFF rotativo + espaços | 20 | 40 | o IP visto é o do socket | MEDIDO |

Consequências:

1. **Espaços no e-mail** (B): `" admin@x"`, `"  admin@x"`… são chaves diferentes no limiter, mas o mesmo usuário no banco. Cada IP ganha 20 tentativas por janela, em vez de 10. MEDIDO.
2. **`TRUST_PROXY` permissivo** (C, D): com `true`, ou com um número maior que a quantidade real de proxies, o `req.ip` vem do `X-Forwarded-For` que o cliente envia. Força bruta ilimitada. O express-rate-limit 8 só registra `ERR_ERL_PERMISSIVE_TRUST_PROXY` no log e **não bloqueia**. MEDIDO.
3. **`TRUST_PROXY` vazio atrás de nginx/Cloudflare** (E, na prática): todo mundo divide o IP do proxy. 20 falhas de qualquer pessoa em 15 min travam o login **de todos**, inclusive o dono. DEDUZIDO da topologia; o comportamento do limiter está MEDIDO.
4. **Bloqueio do dono**: qualquer anônimo que conheça o e-mail do painel trava esse usuário com 10 tentativas a cada 15 min, de qualquer IP (A). MEDIDO.

Atenuantes: bcrypt custo 10; senha mínima de 8 caracteres (`script/create-admin.ts:22`); `ipKeyGenerator` agrupa IPv6 por /56. MEDIDO.

**PoC (cenário B, 20 tentativas por IP por janela, sem chegar ao 429 do limite por usuário):**

```bash
for i in $(seq 0 19); do
  u="$(printf '%*s' "$i" '')admin@exemplo.test"
  curl -s -o /dev/null -w '%{http_code}\n' -H 'content-type: application/json' \
    --data "{\"username\":\"$u\",\"password\":\"tentativa$i\"}" https://<site>/api/auth/login
done
```

**Correção proposta:** em `usernameKey`, normalizar como na rota (`trim().toLowerCase()`). Fixar `TRUST_PROXY` no número exato de saltos, ou na lista de IPs/CIDRs do proxy (da Cloudflare, se ela estiver na frente), e recusar `true`. Trocar o bloqueio duro por usuário por atraso progressivo (backoff), para que um anônimo não consiga trancar o dono para fora.

---

### DMC-02: `/mapas` sem CSP efetiva e com CDN de terceiro na origem do painel (MÉDIA)

- **Impacto:** ALTO. Script de terceiro roda em `https://<site>`, a mesma origem de `/api/settings`. Com o dono logado no mesmo navegador, ele chama a API como o dono: troca `gtm_id`, links e foto, e com isso ganha persistência no site público.
- **Alcançabilidade:** BAIXA. Exige comprometimento do `cdn.tailwindcss.com` (ou de quem responde por ele) e o dono logado abrindo o simulador. DEDUZIDO.
- **Pontos:**
  - Sink: `client/public/mapas/defesa.html:7`, `mapas/en/defesa.html:7` e `mapas/es/defesa.html:7`: `<script src="https://cdn.tailwindcss.com"></script>`, sem versão fixa e sem `integrity`. MEDIDO.
  - Controle anulado: `server/static.ts:41-43` faz `res.setHeader("Content-Security-Policy", MAPAS_CSP)`, que **substitui** a CSP do helmet. `server/security.ts:55` define `MAPAS_CSP = "frame-ancestors 'self'"`. Resultado: nenhuma restrição de `script-src` nos simuladores. MEDIDO em réplica (`t3.mts`): `GET /mapas/defesa.html` → `content-security-policy: frame-ancestors 'self'`.
  - Mesma origem: `client/src/pages/Home.tsx:664` abre o simulador em `<iframe>` sem `sandbox`. O cookie de sessão usa o path padrão `/` (session.ts:95-100 não define path), e a chamada same-origin não passa por nenhuma checagem de CSRF. MEDIDO.
  - Os outros simuladores (`esteira_*`, `mapa_microservicos`) só têm script inline. Usam `innerHTML` com dados fixos do próprio arquivo, sem entrada externa. MEDIDO.

**Cadeia:** CDN comprometido → script em `/mapas/defesa.html` → `fetch("/api/settings", {method:"POST", headers:{"content-type":"application/json"}, body:'{"values":{"gtm_id":"GTM-ATACANTE"}}'})` com o cookie do dono → container GTM do atacante carregado para todo visitante (ver DMC-04). DEDUZIDO.

**Correção proposta:** tirar o `cdn.tailwindcss.com` (gerar o CSS no build ou embutir o CSS compilado). Se ficar, fixar a versão e usar `integrity`. Dar a `/mapas` uma CSP completa em vez de só `frame-ancestors`: `default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'none'; frame-ancestors 'self'`. Melhor ainda: adicionar `sandbox allow-scripts` na CSP ou `sandbox="allow-scripts"` no iframe, o que tira os simuladores da origem do painel.

---

### DMC-03: padrões `$` do `String.replace` deixam um valor do painel reescrever o HTML público (BAIXA)

- **Impacto:** MÉDIO para a integridade e a disponibilidade da página pública: trechos do documento duplicados, JSON de configurações quebrado, hidratação refeita. **Não vira XSS**: `<` sai escapado no JSON e o React escapa o SSR. MEDIDO.
- **Alcançabilidade:** só o admin, ou quem tiver a sessão dele.
- **Pontos:**
  - Entrada: `server/settings-rules.ts:37` (o regex de e-mail aceita `$`, `'`, `` ` ``, `&`) e `server/settings-rules.ts:39-45`/`101-106` (`isHttpsUrl` só confere o protocolo e guarda o texto cru, aceitando até `"><img …>`).
  - Sinks: `server/html.ts:13`, `html.replace("</head>", `…${json}…`)`, e `server/ssr.ts:34`, `html.replace('<div id="root"></div>', `…${app}…`)`. Quando o segundo argumento é string, `$'`, `` $` `` e `$&` são interpretados.

Medido (`t1.mts`, que importa `html.ts`, `ssr.ts` e `settings-rules.ts` reais):

```
prepareSetting("contact_email", "a$'b@x.co")             → ok
prepareSetting("social_github", "https://github.com/$`") → ok
prepareSetting("social_github", "https://x.com/\"><img src=x onerror=alert(1)>") → ok (não executa: React escapa)

withInlineSettings(tpl, {contact_email:"a$'b@x.co"}) →
  <script type="application/json" id="public-settings">{"contact_email":"a<body><div id="root"></div></body></html>b@x.co"}</script>
withSsr(…, {social_github:"https://github.com/$`"}) →
  <a href="https://github.com/<!DOCTYPE html><html lang="pt-BR"><head>…<script type="module" src="/assets/index.js"></script></head><body>">gh</a>
```

No navegador, o `JSON.parse` falha. `initial-data.tsx:13-18` devolve `{}` e a hidratação diverge do HTML. NÃO MEDIDO em navegador.

**Correção proposta:** trocar a string de substituição por uma função (`html.replace("</head>", () => …)`) em `html.ts:13`, `ssr.ts:34` e `html.ts:68/70`. Por defesa em profundidade, recusar `"`, `<`, `>`, `` ` `` e `$` nos links sociais, e normalizar a URL com `new URL(value).href` antes de salvar.

---

### DMC-04: o GTM liberado em `script-src` dá ao painel JavaScript arbitrário no site público (BAIXA, risco aceito por desenho)

- **Impacto:** ALTO. Quem controla o `gtm_id` ou o container GTM cadastrado roda JS em todo visitante. Se o dono visitar o site logado, esse JS pode usar a API do painel (mesma origem).
- **Alcançabilidade:** BAIXA. Exige sessão de admin (ou DMC-02), ou o comprometimento da conta Google dona do container.
- **Pontos:**
  - Entrada: `server/settings-rules.ts:124-130` (o formato `GTM-XXXX` é validado, mas qualquer container é aceito).
  - Sink: `client/src/components/TrackingScripts.tsx:89-94` injeta `https://www.googletagmanager.com/gtm.js?id=…`.
  - Controle: `server/security.ts:18-22` libera o host inteiro `https://www.googletagmanager.com`.
- **O que segura:** o ID não injeta nada além de um container (regex no servidor e no cliente, mais `encodeURIComponent`; MEDIDO). Tags "HTML personalizado" do GTM inserem `<script>` inline, e a CSP bloqueia, porque não há `'unsafe-inline'` (MEDIDO na política). Os rastreadores não carregam em `/login` nem em `/admin` (`TrackingScripts.tsx:65`, MEDIDO).
- **O que não segura:** as variáveis "JavaScript personalizado" e os templates do GTM vêm dentro do próprio `gtm.js`, servido pelo host liberado. A CSP não limita o que o container faz, e o host liberado serve o container de qualquer pessoa (`?id=` arbitrário). Se surgir uma injeção de HTML, esse host funciona como gadget para escapar da CSP. DEDUZIDO (comportamento do GTM, não testado com container real).

**Correção proposta:** aceitar e documentar o risco, ou trocar o host por uma CSP com nonce (`strict-dynamic`). Proteger com 2FA a conta Google dona do container. Se o GTM não for indispensável, ficar só com o GA4/Pixel.

---

### DMC-05: CSRF protegido só pelo `sameSite=lax` (BAIXA)

- **Impacto:** BAIXO. A partir de um site *same-site* (outro subdomínio do mesmo domínio registrável), dá para trocar a foto do hero por uma imagem do atacante e deslogar o dono.
- **Alcançabilidade:** depende de existir um subdomínio controlável ou com XSS. DEDUZIDO, porque os subdomínios não foram verificados.
- **Pontos:**
  - Cookie: `server/session.ts:95-100` (`sameSite: "lax"`).
  - `server/routes.ts:60-68` não confere `Origin` nem `Sec-Fetch-Site`.
  - Rotas afetadas: `POST /api/upload/foto` (routes.ts:179) e `POST /api/auth/logout` (routes.ts:108). Um `<form enctype="multipart/form-data">` é *simple request*, não passa por preflight, e o cookie *lax* vai em POST same-site.

**Situação de cada rota pedida:**

| Rota | Situação | Por quê | Marca |
|---|---|---|---|
| `POST /api/settings` | não explorável | `express.json` só lê `application/json` (index.ts:19), que exige preflight cross-origin, e não há CORS; um form `text/plain` deixa `req.body` indefinido → 400 (routes.ts:130-132) | MEDIDO no código |
| `DELETE /api/upload/foto` | não explorável | DELETE sempre exige preflight | MEDIDO no código |
| Cross-site (outro domínio) | bloqueado | o `lax` não envia o cookie em POST | MEDIDO no código |

**Correção proposta:** em `app.use("/api")`, recusar métodos diferentes de GET/HEAD quando `Sec-Fetch-Site` não for `same-origin`, ou quando `Origin` for diferente do host. Considerar `sameSite: "strict"`, já que o painel não depende de navegação vinda de fora.

---

### DMC-06: flag `Secure` do cookie depende de `TRUST_PROXY` (BAIXA)

- **Impacto:** BAIXO. Atrás de um proxy HTTPS com `TRUST_PROXY` vazio, `req.secure` é `false` e `secure: "auto"` emite o cookie sem `Secure`. O cookie pode sair em texto claro numa primeira requisição `http://`.
- **Alcançabilidade:** atacante na rede e dono sem HSTS em cache. O helmet manda `Strict-Transport-Security: max-age=31536000; includeSubDomains` (MEDIDO na réplica), o que reduz bastante a janela.
- **Pontos:** `server/session.ts:98` e `server/index.ts:11-14`. O comportamento do `auto` está MEDIDO no código. A topologia real é DEDUZIDA.

**Correção proposta:** em produção, `secure: true` fixo; se não houver HTTPS, o login deve falhar de forma visível.

---

### DMC-07: `SESSION_SECRET` vazio é aceito (fail-open) (BAIXA)

- **Impacto real:** **não abre falsificação de cookie**: a chave gerada tem 32 bytes aleatórios por processo (`server/session.ts:11-18`, MEDIDO). Os efeitos são operacionais:
  - todas as sessões caem a cada restart;
  - com mais de um processo (cluster do PM2, `reusePort: true` em `index.ts:84`), cada worker assina com uma chave diferente e o login funciona de forma intermitente (DEDUZIDO);
  - o aviso fica só no `console.error`, e o erro de configuração passa despercebido.
- **Alcançabilidade:** só por configuração errada.

**Correção proposta:** com `NODE_ENV=production`, recusar o boot sem `SESSION_SECRET`, ou com menos de 32 caracteres.

---

### DMC-08: o usuário do banco provavelmente tem privilégio sobre o banco inteiro (BAIXA)

- **Impacto:** ALTO, se a aplicação for comprometida (dependência, RCE). Nesse caso, as tabelas dos outros sites do mesmo banco poderiam ser lidas, alteradas ou apagadas.
- **Alcançabilidade:** exige comprometimento prévio do processo Node.
- **Pontos:**
  - `server/db.ts:25` roda `CREATE TABLE IF NOT EXISTS` a cada boot, então o usuário precisa de `CREATE`.
  - `.env.example:9` diz: "quem tem esta URL lê e altera o banco inteiro".
  - Positivo (MEDIDO): o código só cria `damaceno_*` (db.ts:14-18); o único SQL cru é esse DDL constante; todo o resto passa pelo drizzle, com parâmetros.
  - Privilégios reais: DEDUZIDO, porque não houve conexão com o banco.

**Correção proposta:** usuário dedicado, com `SELECT, INSERT, UPDATE, DELETE` só em `damaceno_users`, `damaceno_settings` e `damaceno_sessions`. O DDL roda uma vez com outro usuário, e o boot passa a só verificar se as tabelas existem.

---

### DMC-09: `/api/public/settings` consulta o banco a cada requisição anônima (BAIXA)

- **Impacto:** BAIXO. Amplifica carga num banco compartilhado com outros sites (vizinho barulhento). O conteúdo devolvido não é sensível: contatos, IDs de rastreador, verificação do Search Console e foto, que a página já publica. MEDIDO.
- **Alcançabilidade:** anônimo, sem rate limit.
- **Pontos:** `server/routes.ts:124` usa `loadSettings()`, sem cache, em vez de `loadPageSettings()` (routes.ts:32-37, cache de 30 s).

**Correção proposta:** usar `loadPageSettings()` nessa rota, ou removê-la, já que o HTML já leva as configurações embutidas.

---

### DMC-10: o logout ignora falha ao apagar a sessão (BAIXA, informativo)

- `server/routes.ts:109`: o callback de `req.session.destroy` descarta o `err`. Com o banco fora do ar, o cookie é limpo e a resposta diz "Logout realizado", mas a linha da sessão continua válida por até 24 h. MEDIDO no código.

**Correção proposta:** se houver `err`, responder 500 e não dizer ao usuário que o logout foi feito.

---

## Refutados (com o motivo)

| Hipótese | Motivo | Marca |
|---|---|---|
| Enumeração de usuário no login | mesma mensagem "Credenciais inválidas" e bcrypt contra `DUMMY_PASSWORD_HASH` de custo 10, igual ao custo do `create-admin` (routes.ts:15, 80-84; create-admin.ts:25) | MEDIDO |
| Session fixation | `req.session.regenerate` no login (routes.ts:86) | MEDIDO |
| Logout só limpa o cookie | `destroy` apaga a linha em `damaceno_sessions` (session.ts:44-49); ressalva em DMC-10 | MEDIDO |
| Chave extra ou `foto` pelo `POST /api/settings` | allowlist em `settings-rules.ts:72`; `prepareSetting("foto", …)` → recusado; validação de tudo antes de gravar | MEDIDO (executado) |
| Injeção via `pixel_id`/`gtm_id`/`ga_id` | regex no servidor (settings-rules.ts:117-138), de novo no cliente (TrackingScripts.tsx:5-7) e `encodeURIComponent` (93, 99); `GTM-ABCD"></script>` → recusado | MEDIDO (executado) |
| `google_site_verification` quebrando o atributo | regex `[A-Za-z0-9_-]{10,100}` e `escapeAttr` (html.ts:30, 67); `abc"><x` → recusado | MEDIDO (executado) |
| Fechar o `<script>` do JSON | `<`, U+2028 e U+2029 escapados (html.ts:9-12); a ressalva dos padrões `$` está em DMC-03, sem execução | MEDIDO |
| Link de vídeo fora do YouTube | `youtubeId` extrai e regrava como `https://youtu.be/<id>`; `youtube.com.evil.com` → recusado; o cliente confere de novo (Home.tsx:125) | MEDIDO (executado) |
| `javascript:` nos links sociais | `isHttpsUrl` no servidor e `httpsUrl` no cliente (Home.tsx:76-79) | MEDIDO |
| Upload de SVG/HTML que executa | extensão de allowlist (routes.ts:159-160); o arquivo sai com o `Content-Type` da extensão, mais `nosniff` e `CSP: default-src 'none'; sandbox`. Um HTML gravado como `foto-1.png` saiu como `image/png` com sandbox. Resíduo: não há checagem de magic bytes, então um poliglota pode ser guardado, mas não executa | MEDIDO (réplica) |
| Path traversal no DELETE da foto | `path.basename` + `^foto-\d+\.\w+$` (routes.ts:166-169); o valor só vem do banco, gravado pela própria rota de upload | MEDIDO |
| Path traversal nos estáticos | `/../package.json`, `/%2e%2e/…` e `/mapas/..%2f..%2f…` → 404 | MEDIDO (réplica) |
| Source map no build | não há `.map` em `dist/public/assets`; o Vite não gera por padrão e `build.ts` não liga | MEDIDO |
| Dotfiles e `.env` servidos | serve-static ignora dotfiles por padrão e `dist/public` não tem nenhum | MEDIDO |
| Vite de desenvolvimento em produção | o `define` de `NODE_ENV` no esbuild (build.ts:42-44) e 0 ocorrências de `setupVite`/`createViteServer` em `dist/index.cjs` | MEDIDO |
| Handler de erro vazando stack | 5xx → mensagem genérica; 4xx só repete `err.message` quando `expose` está ligado, o que na prática é o erro de JSON do body-parser, inofensivo (index.ts:49-66). A stack vai só para o log | MEDIDO |
| `/mapas` embutido por site de fora | `frame-ancestors 'self'` e `X-Frame-Options: SAMEORIGIN` | MEDIDO (réplica) |
| `postMessage` nos simuladores | os listeners sem checagem de origem só fazem `setAttribute('data-theme', …)`, que não tem sink; o `takeSeed` exige `event.source === window.parent` (mapa_microservicos.html:379-392, 2200-2204, 3164-3172) | MEDIDO |
| `.env` ou credencial versionada | `.gitignore` cobre `.env*`; nas árvores dos 6 commits só aparece `.env.example`; nenhum `SECRET`/`PASSWORD`/`DATABASE_URL=` com valor | MEDIDO |
| `create-admin` com senha fixa ou exibida | lê do stdin, exige no mínimo 8 caracteres e só imprime o e-mail (create-admin.ts:15-32) | MEDIDO |
| SQL montado por concatenação | só o DDL constante de `db.ts:25`; o resto passa pelo drizzle, com parâmetros | MEDIDO |
| Dependências vulneráveis | `npm audit --package-lock-only`: 0 vulnerabilidades (345 pacotes, prod e dev), em 2026-12-10 | MEDIDO |
| `/api/public/settings` expõe segredo | devolve só o que a página já publica; nenhum segredo fica em `damaceno_settings` | MEDIDO |

## NÃO MEDIDO, e por quê

- **`.env` real e topologia de produção** (`TRUST_PROXY`, `SESSION_SECRET`, Cloudflare e/ou nginx, PM2 em cluster): o `.env` local não foi lido, porque a leitura foi bloqueada pelo filtro de privacidade da sessão, e o servidor de produção está fora do escopo (proibido). Isso decide se DMC-01, DMC-06 e DMC-07 são teóricos ou reais.
- **Privilégios do usuário do `DATABASE_URL`:** conectar no banco é proibido (DMC-08).
- **Headers do bundle real:** não rodei `dist/index.cjs`. Os headers foram medidos numa réplica fiel de `static.ts:34-46` e `routes.ts:48-57`, com o `security.ts` real. O `dist/` local pode estar desatualizado em relação ao código-fonte.
- **Comportamento real do GTM** com um container de teste (DMC-04).
- **Existência de subdomínios** do mesmo domínio registrável (DMC-05).
- **Renderização no navegador** da página corrompida (DMC-03).
- **Lockfile efetivo:** o `npm audit` olhou o `package-lock.json`, mas o `node_modules` local foi instalado pelo pnpm (`pnpm-lock.yaml`, não versionado; o esbuild do pnpm é 0.28.2, o do package-lock é 0.25.12). A árvore instalada em produção pode ser diferente da auditada. Vale escolher um gerenciador só.

## Ordem de correção proposta (nada foi corrigido)

1. **DMC-01:** `trim()` no `usernameKey`, conferir o `TRUST_PROXY` de produção e trocar o bloqueio por usuário por backoff.
2. **DMC-02:** remover o CDN do Tailwind dos 3 `defesa.html` e dar a `/mapas` uma CSP completa com `sandbox allow-scripts`.
3. **DMC-05:** checar `Origin`/`Sec-Fetch-Site` em todo método que não seja GET em `/api`.
4. **DMC-07 e DMC-06:** recusar o boot sem `SESSION_SECRET` em produção e usar `secure: true` fixo.
5. **DMC-03:** substituição por função nos `replace` de `html.ts` e `ssr.ts`, e validação mais estrita dos links sociais.
6. **DMC-08:** usuário de banco restrito às tabelas `damaceno_*`.
7. **DMC-09 e DMC-10:** cache em `/api/public/settings` e tratamento de erro no logout.
8. **DMC-04:** decidir entre aceitar o risco do GTM (com 2FA na conta Google) e migrar para CSP com nonce.
