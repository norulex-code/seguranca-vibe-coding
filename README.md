# seguranca-vibe-coding

Skill para o Claude que aplica regras de segurança em tudo que você constrói com IA — sites, apps, automações, scripts, integrações — pensada para quem faz **vibe coding sem experiência em segurança ou hacking**.

Com a skill ativa, o Claude:

- nunca coloca senha, chave ou token no código e, se você colar uma no chat, avisa para revogar e trocar;
- trata dados de clientes (CPF, e-mail, documentos) conforme a LGPD e **pede seu ok** antes de enviá-los a qualquer serviço externo;
- valida entradas, protege login, sessão e upload, e mantém dependências e configurações seguras;
- faz isso na medida do pedido, sem inflar um script simples em um projeto enorme;
- termina toda entrega com **"O que depende de você"** (incluindo o lembrete de ativar 2FA) e o que não conseguiu testar;
- quando você pede *"está seguro?"*, *"posso publicar?"* ou *"audite"*, testa as proteções de verdade e entrega um relatório em linguagem simples.

## Conteúdo

| Arquivo | Para quê |
|---|---|
| `SKILL.md` | As regras e o comportamento da skill |
| `references/checklist-auditoria.md` | Passo a passo e comandos da auditoria |
| `references/prompt-universal.md` | Versões completa e curta do prompt, para colar em outras IAs (ChatGPT, Gemini, Cursor, Lovable…) |
| `evals/` | Casos de teste usados para validar a skill |

## Como instalar

- **Claude.ai / app do Claude:** baixe este repositório como ZIP (botão *Code → Download ZIP*) e envie em *Configurações → Capacidades → Skills*. Se preferir, gere o pacote `.skill` com o skill-creator.
- **Claude Code:** copie a pasta para `~/.claude/skills/seguranca-vibe-coding/` (ou `.claude/skills/` dentro do projeto).

```bash
git clone https://github.com/norulex-code/seguranca-vibe-coding ~/.claude/skills/seguranca-vibe-coding
```

- **Outras IAs:** cole o conteúdo de `references/prompt-universal.md` como instrução do projeto.

## Créditos

Baseada no checklist de segurança para vibe coding de @nicola.om, adaptado em 18/12/2026.
