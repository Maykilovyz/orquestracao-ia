# Fluxo de atualizações

Objetivo: a `main` (o que está no ar) só muda em **lançamentos em bloco**, depois de revisar e testar tudo junto.

## As linhas

```
feat/…  fix/…  docs/…  seguranca/…   (mudanças pequenas, vida curta, uma por agente)
      │  PR (squash)
      ▼
     dev        ← acumula o que já foi revisado e testado
      │  PR de lançamento "Versão vX.YY" (merge commit)
      ▼
     main       ← produção (o deploy sai daqui)
```

- **Nunca** se grava direto em `main` nem em `dev`.
- Só a `dev` pode abrir PR para a `main` (o CI confere).
- O ramo que grava a versão (`release/vX.YY.ZZ`) também entra na `dev` por PR, antes do lançamento.

## Dia a dia

```bash
git switch dev && git pull
git switch -c fix/filtro-clientes
# ...o agente edita e testa...
git add -A && git commit -m "[PEQUENA] Corrige o filtro de clientes inativos"   # o hook confere o título
git push -u origin fix/filtro-clientes
gh pr create --base dev --title "[PEQUENA] Corrige o filtro de clientes inativos"
```

Depois de verde e revisado: **Squash and merge** na `dev` e apague o ramo.

## Lançamento em bloco (dev → main)

1. Veja o que está pendente e o número da próxima versão: `node scripts/versao.js proxima`.
2. Grave a versão num ramo `release/vX.YY.ZZ` (`node scripts/versao.js lancar --titulo "..."`) e mescle na `dev`.
3. Se houver migração do banco: aplique primeiro num banco de **teste**, depois faça **backup** do real.
4. Abra o PR `Versão vX.YY`: `gh pr create --base main --head dev --title "Versão v1.10" --template lancamento.md`.
5. Com tudo marcado e o CI verde: **Create a merge commit**. Depois `git tag -a vX.YY.ZZ` e publique o Release.

## Camadas de proteção

| Camada | O que faz | Limite |
|---|---|---|
| Hooks `pre-commit` / `pre-push` / `commit-msg` | Bloqueiam commit e push direto em `main`/`dev`, rodam as verificações e conferem o título | Locais; podem ser pulados com `--no-verify` |
| CI `verificar` | Sintaxe, segredos, dados pessoais, arquivos proibidos e histórico de versões | Sem GitHub Pro, só avisa em repositório privado |
| CI `origem-da-main` | PR para a `main` só vem da `dev` | Idem |
| CI `padrao-de-versao` | Títulos com `[GRANDE]`, `[MÉDIA]` ou `[PEQUENA]`; lançamento se chama `Versão vX.YY` | Idem |
| Alarme `auditar-main` | Abre uma *issue* se algo entrar na `main` sem PR | Avisa depois do fato |

**Ative os hooks uma vez em cada computador:** `git config core.hooksPath .githooks`.

## Emergência

Falha grave no ar: volte o deploy anterior na hospedagem e abra um PR `fix/…` → `dev`.
