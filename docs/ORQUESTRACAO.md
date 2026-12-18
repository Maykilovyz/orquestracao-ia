# Como eu orquestro os agentes de IA

A IA escreve a maior parte do código. O meu trabalho é a **organização por trás**: dividir o projeto
em etapas, dizer onde cada agente pode mexer, controlar as versões e decidir o que entra no ar.

## Ferramentas

| Papel | Ferramenta |
|---|---|
| Orquestração (worktrees, terminais e tarefas de cada agente) | **Orca** |
| Agentes que programam, testam e revisam | **Claude Code**, **Codex** e **Antigravity** |
| Controle das mudanças | Git + GitHub (ramos, Pull Requests, tags e Releases) |
| Travas automáticas | Hooks do git e GitHub Actions (os arquivos deste repositório) |

## O ciclo de uma mudança

```
 1. Planejo      Leio o CONTEXTO.md, quebro o pedido em mudanças pequenas e dou um tamanho a cada uma
       │
 2. Distribuo    No Orca, cada mudança vira uma tarefa num ramo/worktree próprio (feat/…, fix/…)
       │         → agentes diferentes não mexem nos mesmos arquivos ao mesmo tempo
       │
 3. O agente     Segue o CLAUDE.md/AGENTS.md: stack e versões reais, testa antes de dizer
    trabalha     que acabou e diz o que NÃO foi verificado
       │
 4. Revisão      Outro agente (ou eu) revisa o PR; os hooks e o CI conferem
       │         título, segredos, dados pessoais e testes
       │
 5. Integro      PR com título [PEQUENA|MÉDIA|GRANDE] entra na dev (squash)
       │
 6. Lanço        Várias mudanças viram UMA versão na main, só com a minha aprovação
       │         explícita; o número sai sozinho do maior tamanho (versao.js)
       │
 7. Registro     CONTEXTO.md atualizado, CHANGELOG, tag e Release no GitHub
```

## As regras que eu dou aos agentes

1. **Memória do projeto.** Antes de começar, ler o `CONTEXTO.md` (estado, pendências, dívidas). Ao terminar, atualizar. Nenhuma sessão começa do zero.
2. **Fonte da verdade da stack.** O `CLAUDE.md`/`AGENTS.md` traz as versões instaladas e as armadilhas conhecidas ("não presuma APIs antigas").
3. **Pronto é testado.** Testar antes de dizer que está pronto e dizer o que não foi verificado.
4. **Pontos de risco pedem a minha aprovação com uma frase exata** ("Sim, publicar" / "Sim, aplicar"): banco de produção, `main`, tags e Releases, apagar dados, configurações de hospedagem. "Faça o que achar melhor" **não** vale como aprovação.
5. **Um PR = uma mudança de um tamanho.** Duas coisas são dois PRs.
6. **Nada direto na `main` nem na `dev`.** Os hooks bloqueiam; o escape existe só para emergência minha.
7. **Sempre ter como desfazer.** Migração do banco tem a inversa, backup vem antes do lançamento e o deploy anterior volta em um clique.

## Por que funciona

- **Risco pequeno por mudança:** cada agente trabalha num ramo isolado, e o erro de um não derruba o projeto.
- **Rastreabilidade:** cada versão lista o que mudou, com o PR de origem. Dá para saber quando e por que algo entrou.
- **As travas não dependem da memória da IA:** hooks e CI conferem as regras toda vez, mesmo quando o agente esquece.
- **Eu decido o que importa:** os agentes aceleram o trabalho, mas o que vai para o ar passa por mim.

Projeto novo: o primeiro agente recebe o [prompt de novo projeto](../modelos/PROMPT-NOVO-PROJETO.md) e monta a estrutura inteira; os seguintes já trabalham dentro das regras.

Modelos prontos para copiar: [`modelos/`](../modelos). Fluxo do git: [FLUXO.md](FLUXO.md). Regra das versões: [VERSOES.md](VERSOES.md).
