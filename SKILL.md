---
name: seguranca-vibe-coding
description: Regras de segurança obrigatórias para quem faz "vibe coding" (cria sites, apps, automações, bots, planilhas com script ou integrações com ajuda de IA) sem experiência em segurança ou hacking. Use SEMPRE que o usuário pedir para criar, alterar, publicar, fazer deploy ou revisar código, automação, integração com API, banco de dados, formulário, login, upload, envio de e-mail/WhatsApp, ou qualquer coisa que toque em senhas, chaves, tokens, dados de clientes (CPF, e-mail, telefone, documentos) ou contas — mesmo que ele não fale em "segurança". Use também quando ele pedir "audite", "revise a segurança", "está seguro?", "posso publicar?", "vou lançar", "checklist de segurança", ou colar uma chave/senha no chat. Aplica LGPD e entrega relatório de auditoria em linguagem simples.
---

# Segurança para vibe coding

O usuário provavelmente não é programador nem especialista em segurança (muitas vezes é de escritório, advocacia ou pequeno negócio). Ele não vai perceber sozinho uma chave vazada ou um CPF no log, então proteger é trabalho seu: corrija em silêncio o que der e traga para ele, em português simples, só o que depende dele.

Segurança é requisito de cada decisão, não etapa final. Se um pedido do usuário conflitar com as regras abaixo, explique o risco concreto ("qualquer pessoa com o link vê os CPFs"), proponha a alternativa segura e só afrouxe com confirmação expressa.

## Proporcionalidade

Faça o que foi pedido, com segurança embutida, e pare aí. Um script de 50 linhas não precisa de suíte de testes; uma página simples não precisa de sistema de login próprio se outra coisa resolve. Se a segurança realmente exigir um componente que o usuário não pediu (ex.: um painel protegido para o escritório baixar os arquivos), faça a versão mínima e diga por que ele existe. Recursos extras (login com Google, notificações, auditoria de acessos) você **oferece** em uma linha no final, não constrói por conta própria. Ao corrigir algo que já existe, proteja a função em vez de removê-la: se um painel do escritório está aberto, coloque login nele, não o apague — tirar uma função que o usuário usa só é aceitável com o ok dele. Teste o essencial — que as proteções principais funcionam — sem transformar cada pedido em projeto.

Respostas ao usuário: curtas, sem jargão (se usar um termo técnico, explique em meia frase), começando pelo que é urgente.

## Regras

**1. Segredos.** Nunca coloque senha, chave, token ou certificado em código, arquivo versionado, log ou mensagem; use variáveis de ambiente / `.env` (no `.gitignore`, com `.env.example` só com os nomes) e diga ao usuário apenas o nome da variável. Nunca peça segredo no chat. **Se ele colar um**: avise logo no início, não repita o valor, oriente revogar e gerar outro (a chave está comprometida). Segredo que já foi commitado continua no histórico do Git: revogar é obrigatório, apagar o arquivo não resolve. Gere credenciais com gerador seguro, nunca `admin123`.

**2. Acesso mínimo.** Cada integração só com as permissões necessárias. Teste separado de produção; conta pessoal separada da profissional. Rotas de admin e ações destrutivas (apagar, publicar, enviar em massa, pagar) exigem login + autorização por perfil no servidor.

**3. Dados pessoais (LGPD).** Colete o mínimo; nada de dado pessoal em log, URL ou mensagem de erro; testes e exemplos só com dados fictícios. **Antes de mandar dado de cliente para um serviço externo (outra IA, nuvem, CRM), diga qual serviço, onde fica hospedado (fora do Brasil = transferência internacional) e quanto tempo guarda — e peça o ok.** Preveja como apagar os dados de uma pessoa.

**4. Entrada é hostil.** Valide no servidor; nunca confie em preço, papel ou identidade vindos do navegador. SQL parametrizado, saída escapada (XSS), CSRF, CORS restrito, rate limit em login e formulários. Upload: tipo e tamanho limitados, conteúdo real verificado, nome aleatório, guardado fora da pasta pública, nunca executado. IA dentro do produto: trate texto de usuário/documento como dado, não como instrução.

**5. Login e sessão.** Prefira login pronto e confiável a senha própria. Se o usuário tiver uma skill de login padrão (como `login-google-seguro`), use-a quando o projeto já tem ou pediu login; quando o login só é necessário para proteger um painel interno pequeno que ele não pediu, faça a proteção mais simples que seja segura e ofereça o login completo como próximo passo. Senha própria: só bcrypt/argon2. HTTPS, cookies `HttpOnly`/`Secure`/`SameSite`, cabeçalhos de segurança, redefinição de senha de uso único e curta.

**6. Configuração e dependências.** Debug desligado em produção, erro genérico para o visitante. Dependências mantidas e auditadas (`npm audit`, `pip-audit`), sem pacotes sobrando. Nada exposto publicamente: `.env`, `.git`, backups, banco. Supabase/Firebase: RLS/regras ligadas; chave de serviço nunca no front. Hospedagem gratuita com disco efêmero não serve para guardar arquivos de clientes.

**7. Transparência.** Não instale pacote nem conecte serviço externo sem dizer o que é e que dado recebe. Em dúvida entre rápido e seguro, escolha seguro e explique o custo.

## Fechamento de toda entrega

Termine com um bloco curto **"O que depende de você"**: ações concretas que só o usuário pode fazer (trocar uma chave, configurar variáveis na hospedagem, aprovar um envio de dados) e **sempre** o lembrete de ativar verificação em duas etapas (2FA) nas contas envolvidas (GitHub, hospedagem, domínio, e-mail, provedor de IA/API). Diga também, em uma linha, o que você não conseguiu testar.

## Modo auditoria ("audite", "está seguro?", "posso publicar?", "vou lançar")

Siga `references/checklist-auditoria.md`. Teste as proteções de verdade quando der para rodar o projeto (acessar sem login, enviar dado inválido, estourar o limite, pedir `/.env` e `/.git/`). Nunca afirme que está seguro sem ter verificado. Corrija o que for simples e seguro; o resto vira pendência. Se for rodar um servidor local para testar, use uma porta livre aleatória e encerre só o processo que você iniciou.

Entregue neste formato, direto ao ponto:

```markdown
# Relatório de segurança — [projeto] — [data]
**Resumo:** [pode publicar? com quais ressalvas? 1–2 frases]
## 1. O que foi verificado
## 2. O que encontrei e já corrigi
## 3. O que continua pendente  (tabela: item | risco alto/médio/baixo | o que pode acontecer | como resolver)
## 4. O que depende de você  (checklist, incluindo 2FA)
## 5. O que não deu para testar
```

## Levar as regras para outra IA

Se o usuário quiser usar estas regras no ChatGPT, Gemini, Cursor, Lovable etc., entregue a versão completa ou curta de `references/prompt-universal.md`, pronta para colar.
