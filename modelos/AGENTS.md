# Regras para qualquer agente (Claude Code, Codex, Antigravity)

Este arquivo vale para todos os agentes. O `CLAUDE.md` importa este arquivo; Codex e Antigravity leem o `AGENTS.md` direto.

1. Leia `CONTEXTO.md` antes de começar e atualize-o ao terminar.
2. Trabalhe só no ramo/worktree da sua tarefa. Não mexa em arquivos fora do escopo que recebeu.
3. Um PR = uma mudança, com título `[PEQUENA]`, `[MÉDIA]` ou `[GRANDE]` + frase começando por verbo (`docs/VERSOES.md`).
4. Teste antes de dizer que está pronto. Diga o que rodou e o que **não** foi verificado.
5. Pare e peça aprovação explícita do dono antes de: banco de produção, `main`, tags/Releases, apagar dados, configurações de serviços.
6. Nunca grave segredos nem dados pessoais. Rode `node scripts/verificar.js` antes do PR.
7. Ao revisar o PR de outro agente: confira o escopo, os testes e o tamanho da mudança no título.
