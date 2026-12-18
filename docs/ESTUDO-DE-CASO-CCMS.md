# Estudo de caso: CCMS

> O código do CCMS é privado. Aqui estão só o processo e os números.

## O projeto

SaaS de engenharia clínica e assistência técnica: a empresa prestadora gerencia os equipamentos
médicos dos clientes, as ordens de serviço, a metrologia e os laudos, o estoque e o financeiro.
Os clientes acompanham tudo por um portal, e os técnicos usam um app de campo que funciona sem internet.

**Stack:** Next.js 16, React 19, TypeScript, Tailwind 4, PostgreSQL 16, Prisma 7, Auth.js v5, Vitest e Playwright.

## Como foi feito

Todo o código foi escrito por agentes de IA (Claude Code, Codex e Antigravity), coordenados pelo Orca.
O meu papel foi planejar as etapas, distribuir as tarefas, revisar e aprovar cada lançamento,
seguindo o método descrito em [ORQUESTRACAO.md](ORQUESTRACAO.md).

## Números (de 04 a 07/12/2026)

| Item | Quantidade |
|---|---|
| Commits | 44 |
| Pull Requests | 36 |
| Versões lançadas | 15 (v1 a v1.13) |
| Tags no GitHub | 25 |
| Verificações automáticas no CI | 4 (verificar, origem-da-main, padrao-de-versao, testes) |

As primeiras versões (v1 a v1.06) foram reconstruídas a partir do histórico do git quando o padrão
de versões foi criado. Da v1.07 em diante, toda mudança já entrou com o tamanho no título.

## Exemplos de mudanças e seus tamanhos

| Mudança | Tamanho |
|---|---|
| Primeira versão: cadastros, login e perfis | GRANDE |
| App de campo que funciona sem internet | MÉDIA |
| Painel gerencial (MTTR, MTBF, SLA, disponibilidade) | MÉDIA |
| Tela de versões para o administrador | MÉDIA |
| Login com Google liberado pelo administrador | MÉDIA |
| Testes automatizados, proteção contra abuso e Docker | PEQUENA |

## O que o método evitou

- **Nenhum push direto na `main`:** tudo entrou por PR, e o alarme `auditar-main` avisaria se não entrasse.
- **Banco reversível:** cada migração tem a inversa e é testada num Postgres descartável antes do PR.
- **Sem segredos no repositório:** o `verificar.js` roda no commit, no push e no CI.
- **Contexto preservado entre sessões:** o `CONTEXTO.md` registra a versão atual, as pendências e as dívidas, e cada agente começa lendo esse arquivo.
