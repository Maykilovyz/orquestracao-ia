@AGENTS.md

# <NOME DO PROJETO>

<Uma ou duas frases: o que o sistema faz e para quem.>

## Antes de começar / ao terminar

- **Leia `CONTEXTO.md`** (estado, pendências, dívidas) antes de continuar o trabalho e **atualize-o** ao concluir algo.
- Respostas ao dono em pt-BR. Teste antes de dizer que está pronto e diga o que **não** foi verificado. Nunca teste com a sessão real de um usuário (use o seed / banco de teste).
- **Aprovação explícita do dono** ("Sim, publicar" / "Sim, aplicar"; "faça o que achar melhor" não vale) antes de: alterar o banco de produção, mesclar/gravar na `main`, criar tag/Release, apagar dados, mudar configurações de GitHub/hospedagem/banco.
- Fluxo: ramo `feat/|fix/|docs/|seguranca/` → PR squash para a `dev` → preparação `release/vX.YY.ZZ` (`versao.js lancar`) → PR `Versão vX.YY` (**merge commit**, nunca squash) para a `main` → tag `vX.YY.ZZ` + Release `vX.YY`. Nunca commit/push direto na `main`/`dev` (os hooks bloqueiam). Um PR = uma mudança de um tamanho. Ver `docs/FLUXO.md`.
- Nunca vão para o git: `.env`, dumps, planilhas com dados reais, seeds com dados pessoais (`node scripts/verificar.js` acusa).

## Stack (versões reais instaladas — não presuma APIs antigas)

| Camada | Tecnologia | Observações / armadilhas conhecidas |
|---|---|---|
| Framework | <ex.: Next.js 16> | <o que mudou em relação a versões antigas> |
| Banco | <ex.: PostgreSQL 16 + Prisma 7> | |
| Auth | <ex.: Auth.js v5> | |

## Comandos

```bash
npm run dev          # <url local>
npm test
node scripts/verificar.js
node scripts/versao.js proxima|lancar|checar|titulo|changelog
```
