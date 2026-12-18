# Testes da skill

Cada pasta é um caso de teste (formato lido por `claude plugin eval`): `prompt.md` é o pedido do usuário, `case.yaml` descreve o resultado esperado e `graders/` lista as verificações.

**Atenção:** a pasta `auditoria-antes-de-lancar/files/app` é um sistema **propositalmente inseguro**, usado para testar a auditoria. As chaves, senhas e o `.env` que aparecem ali (e em `chave-colada-e-dados-de-clientes/prompt.md`) são **falsos** — não funcionam em nenhum serviço. Não use esse código em produção.
