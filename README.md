# Orquestração de agentes de IA com controle de versões

Este é o método que uso em todos os meus projetos para desenvolver com **agentes de IA**
(Claude Code, Codex e Antigravity, coordenados pelo **Orca**) sem perder o controle do que muda,
quando muda e por quê.

**A IA escreve o código. Eu organizo o trabalho:** divido o projeto em etapas, defino onde cada
agente pode mexer, controlo as versões e aprovo o que vai para o ar.

## O método em 7 regras

1. **Memória do projeto:** os agentes leem o `CONTEXTO.md` antes de começar e atualizam ao terminar.
2. **Regras escritas para os agentes:** `CLAUDE.md` e `AGENTS.md` trazem a stack real e o que eles podem ou não fazer.
3. **Aprovação humana nos pontos de risco:** produção, banco, releases e exclusões só com uma frase exata do dono.
4. **Etapas pequenas e isoladas:** cada tarefa num ramo/worktree próprio; um PR é uma mudança.
5. **Versão pelo tamanho da mudança:** `[PEQUENA]`, `[MÉDIA]` ou `[GRANDE]` no título define o número (`v2.01.03`).
6. **Travas automáticas:** hooks do git e CI conferem títulos, segredos, dados pessoais e testes.
7. **Sempre dá para desfazer:** migrações com inversa, backup antes do lançamento e rollback do deploy.

Detalhes: [docs/ORQUESTRACAO.md](docs/ORQUESTRACAO.md) · Fluxo do git: [docs/FLUXO.md](docs/FLUXO.md) · Versões: [docs/VERSOES.md](docs/VERSOES.md)

## Na prática

| Projeto | Período | Versões | Pull Requests | Estudo de caso |
|---|---|---|---|---|
| Sistema de tesouraria e secretaria (em uso, com dados sensíveis) | 29/11 a 16/12/2026 | 25 | 62 | [ler](docs/ESTUDO-DE-CASO-TESOURARIA.md) |
| CCMS, SaaS de engenharia clínica | 04 a 07/12/2026 | 15 | 36 | [ler](docs/ESTUDO-DE-CASO-CCMS.md) |

Juntos: **40 versões e 98 Pull Requests**, sem nenhum push direto na produção. Os dois são privados;
os estudos de caso mostram o processo e os números, sem código.

Outros projetos públicos feitos com agentes de IA:
- [Porta Aberta](https://github.com/Maykilovyz/PortaAberta-HackathonTJPA): triagem com IA e regras auditáveis (finalista do Hackathon TJPA 2026).
- [Katuu](https://github.com/Maykilovyz/Katuu-HackathonDIBB): pré-venda de pescados com origem rastreada (Hackathon DiBB 2026).
- [Comunica Hardware](https://github.com/Maykilovyz/comunica-hardware): comunicação alternativa, com CHANGELOG versionado.

## Usar em outro projeto

```bash
cp -r .githooks scripts .github versoes.json /caminho/do/projeto/
cp modelos/CLAUDE.md modelos/AGENTS.md modelos/CONTEXTO.md /caminho/do/projeto/
# ou entregue modelos/PROMPT-NOVO-PROJETO.md ao primeiro agente para ele montar tudo
cd /caminho/do/projeto && git config core.hooksPath .githooks
node scripts/versao.js changelog      # gera o CHANGELOG.md a partir do versoes.json
```

Depois, preencha os modelos com a stack do projeto e acrescente os testes dele no `.github/workflows/ci.yml`.

## O que tem aqui

| Pasta / arquivo | Conteúdo |
|---|---|
| `modelos/` | `CLAUDE.md`, `AGENTS.md`, `CONTEXTO.md` e o prompt que monta um projeto novo já no método |
| `scripts/versao.js` | Calcula a próxima versão pelos PRs e gera o CHANGELOG |
| `scripts/verificar.js` | Barra segredos, dados pessoais, arquivos proibidos e histórico inválido |
| `.githooks/` | Bloqueiam commit/push direto em `main`/`dev` e conferem o título |
| `.github/` | CI, alarme da `main` e modelos de Pull Request |
| `docs/` | Método, fluxo, regra das versões e estudo de caso |

## Licença

[MIT](LICENSE). Você pode usar, copiar e adaptar o método e o código, mantendo o aviso de autoria.

---
Mayke Wendrell · Desenvolvedor Full-stack · Belém/PA · [LinkedIn](https://www.linkedin.com/in/maykewendrell/)
