# Versões e commits

Toda mudança no sistema tem um **tamanho**, e o tamanho decide qual número da versão muda.
O histórico fica em `versoes.json` e o `CHANGELOG.md` é gerado a partir dele.

## A regra em 30 segundos

O número tem três partes: **`v2.01.03`** = *grande* . *média* . *pequena*.

| Tamanho | Quando usar | O que muda no número | Exemplo |
|---|---|---|---|
| **GRANDE** | Muda o jeito de usar o sistema, troca a base (ex.: de banco próprio para outro serviço) ou exige migração do banco que quebra o que existia | 1º número sobe; os outros zeram | `v1` → `v2` |
| **MÉDIA** | Nova função ou nova tela que antes não existia | 2º número sobe; o 3º zera | `v2` → `v2.01` → `v2.02` |
| **PEQUENA** | Correção, ajuste de texto, valor, visual, documentação, processo | 3º número sobe | `v2.01` → `v2.01.01` → `v2.01.02` |

- Os dois últimos números têm **sempre 2 dígitos** (`01`, `02`… `10`), assim `v2.10` vem depois de `v2.09`.
- **Zeros no fim não aparecem** na tela: `v2.00.00` = **v2**, `v2.01.00` = **v2.01**, `v2.01.01` = **v2.01.01**. Nos arquivos e no GitHub a forma completa é `2.01.00`.
- É o padrão *versionamento semântico* (MAIOR.MENOR.CORREÇÃO), só que escrito com dois dígitos.
- **Dúvida entre dois tamanhos? Escolha o maior.**
- **Várias mudanças lançadas juntas** (lançamento em bloco) valem pela **maior** delas, e o número sobe **uma vez só**.

### Exemplos reais (do CCMS)

| Mudança | Tamanho | Por quê |
|---|---|---|
| Primeira versão: cadastros, login e perfis | GRANDE | Cria a base do sistema |
| App de campo que funciona sem internet | MÉDIA | Função nova |
| Painel gerencial (MTTR, MTBF, SLA, disponibilidade) | MÉDIA | Tela nova |
| Tela Administração › Versões | MÉDIA | Tela nova |
| Entrada rápida sem senha na demonstração | MÉDIA | Função nova |
| Ignorar na próxima versão os PRs já lançados | PEQUENA | Processo: nada muda para quem usa |
| Registrar a demonstração no ar | PEQUENA | Documentação |

## Como escrever o título (commit e PR)

```
[TAMANHO] Frase curta dizendo o que muda, começando com um verbo
```

| Certo | Errado |
|---|---|
| `[PEQUENA] Corrige o filtro de clientes inativos` | `ajustes` (sem tamanho, sem explicação) |
| `[MÉDIA] Adiciona exportação de laudos em lote` | `[MÉDIA] laudos` (curto demais) |
| `[GRANDE] Troca o login por certificado digital` | `Atualização` |

- Escreva em português, no presente, para quem usa o sistema: **Adiciona…, Corrige…, Remove…, Muda…**
- Até cerca de 70 caracteres. O detalhe vai no corpo do commit (uma linha em branco depois do título): **o que** e **por quê**.
- Um commit/PR = **uma** mudança com **um** tamanho. Se são duas coisas, são dois PRs.
- O **título do PR** é o que fica na `dev` (merge por *squash*). Por isso ele também segue o padrão. Se o PR for mesclado na `dev` com *Create a merge commit*, não tem problema: o `versao.js` lê o título do PR no corpo do commit "Merge pull request #n…" (o GitHub põe lá) e ignora os que vêm da `main` (sincronização).
- Quem confere: o hook `commit-msg` (no seu computador) e o CI `padrao-de-versao` (no PR). Se o título estiver fora do padrão, o CI fica vermelho.
- Aceitos sem tamanho, porque são gerados por ferramentas: `Merge …`, `Revert …`, `fixup! …`, `squash! …`, `Atualiza com a dev…` e o PR de lançamento `Versão vX.YY`.

## O que acontece com cada versão

```
PR [PEQUENA]  ┐
PR [MÉDIA]    ├─→ dev ──→ PR "Versão v1.10" ──→ main ──→ tag v1.10.00 + Release no GitHub
PR [PEQUENA]  ┘            (maior = MÉDIA)               (o deploy é feito a partir da main)
```

1. Cada mudança entra na `dev` com título no padrão (nada de número de versão no PR).
2. Na hora de lançar, veja quanto vai ser o número:
   ```bash
   git fetch --tags && git switch dev && git pull
   node scripts/versao.js proxima
   ```
   O script lê os PRs desde a última versão e diz a próxima, por exemplo `Próxima: v1.10 (1.10.00)`.
3. Grave a versão num ramo e abra PR para a `dev`:
   ```bash
   git switch -c release/v1.10.00
   node scripts/versao.js lancar --titulo "Resumo curto da versão"
   git add -A && git commit -m "[PEQUENA] Prepara a versão v1.10"
   git push -u origin release/v1.10.00 && gh pr create --base dev
   ```
   Isso atualiza o `versoes.json` e o `CHANGELOG.md`. Revise o texto dos itens, se quiser.
4. Mesclada a preparação, abra o PR de lançamento `dev` → `main` com o título **`Versão v1.10`** (modelo `lancamento.md`) e mescle com *Create a merge commit*.
5. Marque a versão e publique no GitHub:
   ```bash
   git switch main && git pull
   git tag -a v1.10.00 -m "v1.10 — resumo curto" && git push origin v1.10.00
   gh release create v1.10.00 --title "v1.10" --notes-file <(sed -n '/^## v1.10 /,/^## /p' CHANGELOG.md | sed '$d')
   ```
6. Confira o sistema no ar depois do deploy.

> **Não edite** `versoes.json` nem `CHANGELOG.md` à mão: o CI confere que um bate com o outro e que os saltos de número estão certos (`node scripts/versao.js checar`, que o `node scripts/verificar.js` também roda).

> **Mesclou o lançamento com *squash* sem querer?** O código fica certo, mas a `dev` perde a ligação com a `main`. Abra um PR `main` → `dev` (título `[PEQUENA] Atualiza a dev com a main da vX.YY`) e mescle com *Create a merge commit*. O `versao.js` ignora os PRs que já estão numa versão, então eles não voltam no próximo lançamento.
> Se esse PR der **conflito** (a `dev` mudou as mesmas linhas depois da preparação), sincronize por um ramo — só quando o conteúdo da `main` já estiver todo na `dev` (`git diff <commit da main> <commit da preparação>` vazio):
> `git switch -c fix/atualiza-dev-vX.YY origin/dev && git merge -s ours origin/main -m "Merge da main da vX.YY na dev"`, envie o ramo e abra o PR para a `dev` com o mesmo título, mesclando com *Create a merge commit*.

## Onde ver as versões

| Onde | O que mostra |
|---|---|
| [`CHANGELOG.md`](../CHANGELOG.md) | Todas as versões, com data, tamanho e o que mudou |
| GitHub › **Releases** e **Tags** | Cada versão ligada ao commit exato que a gerou |

> Em projetos web vale mostrar a versão também no rodapé, para o administrador (o CCMS faz isso). Para guardar o histórico em outro arquivo JSON, use a variável `VERSOES_ARQUIVO`.
