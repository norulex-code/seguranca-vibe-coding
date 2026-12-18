# Checklist de auditoria

Use no modo auditoria. Adapte os comandos à stack do projeto; se algo não se aplica, registre "não se aplica" no relatório em vez de pular calado.

## 1. Segredos

Procure no código atual:

```bash
git grep -nIE '(api[_-]?key|secret|token|passw(or)?d|senha|private[_-]?key|bearer|authorization)\s*[:=]' -- ':!*.lock' ':!*.example'
git grep -nIE '(sk-[A-Za-z0-9_-]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36}|xox[bp]-[A-Za-z0-9-]+|-----BEGIN [A-Z ]*PRIVATE KEY-----)'
```

Procure no histórico do Git (o que já foi commitado continua lá mesmo apagado):

```bash
git log -p --all | grep -nIE '(sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(api[_-]?key|secret|password|senha)\s*[:=]\s*["'\''][^"'\'' ]{8,})' | head -50
git log --all --diff-filter=A --name-only --format= | grep -iE '(^|/)\.env($|\.)|\.pem$|\.key$|credentials|service[-_]?account.*\.json$'
```

Se `gitleaks` ou `trufflehog` estiverem disponíveis, prefira-os (`gitleaks detect --source . -v`).

Ao relatar um segredo encontrado: cite arquivo/commit e o **tipo** de chave, nunca o valor. Ação: revogar e trocar no painel do serviço; depois mover para variável de ambiente. Limpar o histórico (git filter-repo / BFG) é opcional e não substitui a revogação.

Confira também:
- `.gitignore` inclui `.env*` (exceto `.env.example`), `*.pem`, `*.key`, credenciais JSON.
- Front-end/bundle não contém chave privada (procure no build: `dist/`, `.next/`, `build/`). Variáveis com prefixo `NEXT_PUBLIC_`, `VITE_`, `REACT_APP_` vão para o navegador — só podem ser públicas.
- Logs não imprimem tokens, headers de Authorization ou corpo de requisição com senha.

## 2. Acessos
- Quais chaves/integrações existem e quais permissões cada uma tem? Há escopo maior que o necessário?
- Teste e produção usam bancos, chaves e contas diferentes?
- Toda rota de admin/ação destrutiva verifica login **e** perfil no servidor? Liste as rotas e confira uma a uma.
- IDOR: trocar o ID na URL/requisição (`/pedido/123` → `/pedido/124`) mostra dado de outra pessoa? Teste.
- Supabase/Firebase: RLS/security rules ligadas em todas as tabelas/coleções? Chave service_role/admin fora do front?

## 3. Dados pessoais (LGPD)
- Quais dados pessoais o sistema coleta? Todos são necessários?
- Aparecem em log, URL (query string), mensagem de erro, analytics, nome de arquivo?
- Para quais serviços externos vão? O usuário sabe e aprovou?
- Testes/seeds/prints usam dados fictícios?
- Existe forma de exportar e apagar os dados de uma pessoa?
- Backups e uploads com dados pessoais estão em local privado?

## 4. Entradas
- Validação no servidor em todos os endpoints (biblioteca de schema: zod, pydantic, joi etc.).
- SQL: procure concatenação/interpolação em queries (`"SELECT ... " +`, f-strings, template literals com `${` em SQL).
- XSS: procure `dangerouslySetInnerHTML`, `innerHTML`, `v-html`, `|safe`, `{!! !!}`, `eval(`.
- CSRF em formulários com cookie de sessão; CORS sem `*` quando há credenciais.
- Rate limit em login, cadastro, redefinição de senha, formulários de contato e APIs públicas.
- Upload: tipo/tamanho limitados, verificação do conteúdo real, renomeação, armazenamento fora de pasta executável.
- IA no produto: entradas de usuário/documentos isoladas de instruções; ferramentas perigosas exigem confirmação.

**Testes práticos** (quando o projeto roda localmente ou há URL de teste — nunca em sistema de terceiros):
- Enviar campo vazio, texto gigante (100 mil caracteres), tipo errado, número negativo, `' OR '1'='1`, `<script>alert(1)</script>` e conferir que é recusado ou exibido como texto.
- Repetir login errado 20+ vezes e conferir que bloqueia.
- Alterar preço/quantidade/papel na requisição e conferir que o servidor ignora.

## 5. Login e sessão
- Senhas com bcrypt/argon2 (procure `md5`, `sha1`, `sha256(` aplicados a senha, ou senha salva crua).
- Cookies: `HttpOnly`, `Secure`, `SameSite`. JWT: segredo forte, expiração, não guardado em localStorage se der para evitar.
- HTTPS forçado; cabeçalhos de segurança (CSP, HSTS, X-Content-Type-Options, frame-ancestors/X-Frame-Options, Referrer-Policy). Verificar: `curl -sI https://SITE | grep -iE 'strict-transport|content-security|x-content-type|x-frame|referrer'`.
- Redefinição de senha: uso único, expira, resposta igual para e-mail existente ou não.
- Logout invalida a sessão no servidor.

## 6. Dependências e configuração
- `npm audit --omit=dev` / `pnpm audit` / `pip-audit` / `bundle audit` — relatar críticas e altas.
- Pacotes sem uso, abandonados (sem release há anos) ou com nome suspeito.
- Debug desligado em produção (`DEBUG=False`, `NODE_ENV=production`, sem stack trace na tela).
- Arquivos expostos no site publicado — testar: `curl -s -o /dev/null -w '%{http_code}' https://SITE/.env` (idem `/.git/config`, `/backup.zip`, `/dump.sql`). Esperado: 404/403.
- Listagem de diretório desligada; painéis (phpMyAdmin, admin do framework) protegidos ou fora do ar.

## 7. Contas do usuário
Liste para o usuário as contas que precisam de 2FA: GitHub/GitLab, hospedagem (Vercel, Netlify, Render, servidor), registrador de domínio/DNS, e-mail usado nas contas, provedores de IA/API, banco de dados, Google Workspace/Microsoft 365.
