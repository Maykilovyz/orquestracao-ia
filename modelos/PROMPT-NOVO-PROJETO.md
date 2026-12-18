# Prompt — montar um projeto novo já no método

> É com este prompt que levo o método para cada projeto novo: o primeiro agente monta a estrutura, e os seguintes já trabalham dentro das regras.
> Copie tudo abaixo da linha e cole no assistente (ou entregue à equipe) que vai montar o novo projeto.
> Troque o que está entre `[colchetes]`.

---

Você vai montar o projeto **[NOME DO PROJETO]** seguindo **exatamente** a estrutura, o fluxo de atualizações e as regras de versão descritas abaixo. Isso vale desde o primeiro commit. Se algo não estiver descrito, siga o espírito: **produção só muda em lançamento revisado, toda mudança tem tamanho, nada de segredo ou dado pessoal no repositório, tudo documentado em português.**

## 0. Como você (assistente) deve trabalhar

- Responda em **português do Brasil**, direto e em tópicos.
- **Antes de continuar qualquer sessão, leia o `CONTEXTO.md`** na raiz. Ao terminar algo relevante, atualize-o (data absoluta, o que mudou, o que ficou pendente).
- **Peça aprovação explícita** do dono antes de:
  - alterar o banco de **produção** (aplicar migração, rodar SQL que grava);
  - mesclar ou gravar na `main`;
  - criar tag/Release, apagar dados, mudar configurações de serviços (GitHub, hospedagem, banco).
  "Faça o que achar melhor" **não** é aprovação para esses itens; "Sim, publicar" / "Sim, aplicar" é.
- Teste antes de dizer que está pronto. Diga o que **não** foi verificado (ex.: "não conferi o deploy").
- Nunca teste com a sessão real do usuário; use dados simulados ou ambiente de teste.

## 1. Stack e hospedagem (ajuste se necessário)

| Peça | Escolha padrão |
|---|---|
| Front-end | HTML/CSS/JS puro, sem build (`index.html` + `assets/css`, `assets/js`, `assets/img`) |
| Banco, login, arquivos | Supabase (Postgres com RLS em **todas** as tabelas) |
| Hospedagem | Render, Static Site, deploy automático **só da `main`** |
| Repositório | GitHub **privado** (`[usuario]/[repo]`) |
| Testes do banco | Postgres descartável em Docker |
| Ferramentas | Node 22 (scripts), `gh` CLI |

Servidor local: `python3 -m http.server [PORTA] --directory [pasta-do-site]`.

## 2. Estrutura de pastas

```
[raiz]/
├── CONTEXTO.md                 ← memória do projeto para continuar (fora do git do site, se tiver dados sensíveis)
├── [site]/                     ← ESTE é o repositório git
│   ├── index.html
│   ├── assets/{css,js,img}/
│   │   └── js/versoes.js       ← histórico de versões (fonte única; tela Versões + rodapé)
│   ├── CHANGELOG.md            ← GERADO a partir de versoes.js; nunca editar à mão
│   ├── README.md
│   ├── docs/
│   │   ├── VERSOES.md          ← regra dos números e dos títulos
│   │   ├── FLUXO_ATUALIZACOES.md ← ramos, lançamento, proteções, emergência
│   │   └── PROMPT_*.md         ← prompts reaproveitáveis
│   ├── scripts/
│   │   ├── versao.js           ← checar | titulo | proxima | lancar | changelog
│   │   ├── verificar.js        ← segurança e integridade (CI + hooks)
│   │   └── dados-pessoais-permitidos.txt ← exceções conhecidas (dívida)
│   ├── .githooks/{pre-commit,pre-push,commit-msg}
│   └── .github/
│       ├── workflows/{ci.yml,auditar-main.yml}
│       ├── pull_request_template.md
│       ├── PULL_REQUEST_TEMPLATE/lancamento.md
│       └── CODEOWNERS
└── supabase/                   ← FORA do git do site
    ├── migrations/0001_….sql   ← numeradas, nunca editadas depois de aplicadas
    ├── tests/{00_stubs_supabase.sql, 01_…sql, rodar.sh, LEIAME.md}
    ├── functions/              ← Edge Functions
    ├── backup/{backup.sh, backup.env.example}
    └── docs/                   ← plano de backup/restauração, login etc.
```

**Nunca vão para o git:** seeds com dados pessoais, CSVs/PDFs de dados reais, `.env`/`backup.env`, chave `service_role`, senha do banco.

## 3. Ramos e fluxo

```
feat/…  fix/…  docs/…  seguranca/…   (vida curta, saem da dev)
        │  PR → dev  (Squash and merge; o TÍTULO do PR vira o commit)
        ▼
       dev     ← linha de atualização: acumula o que já foi revisado e testado
        │  PR de lançamento "Versão vX.YY"  (Create a merge commit)
        ▼
       main    ← produção (a hospedagem publica daqui)
```

- **Nunca** commit ou push direto em `main` ou `dev`.
- Só a `dev` abre PR para a `main` (o CI confere).
- Um PR = **uma** mudança com **um** tamanho. Duas coisas = dois PRs.
- PRs empilhados que conflitam: atualize o ramo com a `dev` recém-buscada (`git fetch` antes) e feche o PR que ficou incluído em outro, explicando.

## 4. Padrão de versões

Número em três partes com dois dígitos nas duas últimas: **`v2.01.03` = grande.média.pequena** (forma completa `2.01.03` em arquivos e tags; na tela, zeros finais somem: `2.01.00` → `v2.01`, `2.00.00` → `v2`).

| Tamanho | Quando | Número |
|---|---|---|
| **GRANDE** | Muda o jeito de usar, troca a base, migração que quebra o que existia | 1º sobe, os outros zeram (`v1` → `v2`) |
| **MÉDIA** | Função ou tela nova | 2º sobe, 3º zera (`v2.01` → `v2.02`) |
| **PEQUENA** | Correção, texto, valor, visual, documentação, processo | 3º sobe (`v2.01` → `v2.01.01`) |

- Dúvida entre dois tamanhos: **o maior**.
- Lançamento com várias mudanças vale pela **maior**, e o número sobe **uma vez só**.
- Histórico antigo não se reescreve: marque commits antigos com tags retroativas.

### Título de commit e PR

```
[GRANDE|MÉDIA|PEQUENA] Frase curta começando com verbo no presente
```
Regex: `^\[(GRANDE|MÉDIA|MEDIA|PEQUENA)\] \S.{8,}$`. Até ~70 caracteres, em português, para quem usa o sistema ("Adiciona…", "Corrige…", "Remove…", "Muda…"). Detalhe (o quê e por quê) no corpo, após linha em branco. Exceções aceitas: `Merge …`, `Revert …`, `fixup!`, `squash!`, `Atualiza com a dev…`. PR de lançamento se chama **`Versão vX.YY`** ou **`Versão vX.YY.ZZ`**.

## 5. Scripts a criar

### `scripts/versao.js` (Node, sem dependências)
- `versoes.js` guarda o histórico como **JSON estrito** entre os marcadores `/*HISTORICO-INICIO*/` e `/*HISTORICO-FIM*/`, mais novo primeiro. Cada versão: `{ v, data (AAAA-MM-DD), nivel, titulo, itens: [{ n, t, ref? }], reconstruida? }`. Expõe `T.versoes = { atual, historico, niveis, formatar }` para a tela.
- `checar`: número no padrão; data válida e não anterior à versão anterior; nível = maior dos itens; salto correto (+1 em uma só parte, zerando as seguintes) e coerente com o nível; `CHANGELOG.md` idêntico ao gerado. Sai com código 1 se houver erro.
- `titulo "<texto>"`: valida o título (usado por hook e CI).
- `proxima`: lê `git log --first-parent v<atual>..HEAD`, ignora merges/sincronizações/preparação de versão, exige tamanho em todo título, extrai `(#NN)` como `ref`, calcula e mostra a próxima versão.
- `lancar --titulo "resumo"`: faz o mesmo e **grava** a nova versão em `versoes.js` e no `CHANGELOG.md`.
- `changelog`: normaliza `versoes.js` e regera o `CHANGELOG.md` (cabeçalho "Gerado por… Não edite à mão", seção `## vX.YY · Nível · DD/MM/AAAA`, itens `- **Nível:** texto (#ref)`).

### `scripts/verificar.js`
Falha (código 1) se encontrar, nos arquivos do git (`git ls-files -co --exclude-standard`):
1. arquivo proibido (`.env`, seeds, CSVs, backups, chaves);
2. segredo (chave `service_role`/secreta, JWT de serviço, senha de banco, token);
3. dado pessoal (e-mail, telefone) fora de `dados-pessoais-permitidos.txt`;
4. erro de sintaxe JS (`vm.Script`);
5. referência quebrada em `index.html` (scripts, estilos, imagens).

## 6. Hooks locais (`.githooks/`, ativar com `git config core.hooksPath .githooks`)

- `pre-commit`: bloqueia commit em `main`/`dev`; roda `verificar.js`.
- `pre-push`: bloqueia push para `main`/`dev`; roda `verificar.js`.
- `commit-msg`: valida a 1ª linha com `versao.js titulo` (aceita as exceções acima), mostrando exemplos se falhar.
- Escape de emergência em todos: `PERMITIR_PUSH_DIRETO=1`.

## 7. CI (GitHub Actions)

`ci.yml`, em PR para `dev`/`main` e push na `dev`:
- **`verificar`**: `node scripts/verificar.js` (e `node scripts/versao.js checar`).
- **`origem-da-main`**: se a base é `main`, a origem tem que ser `dev`.
- **`padrao-de-versao`**: título do PR (para `main`: `^Versão v[0-9]+(\.[0-9]{2}){0,2}$`; para `dev`: `versao.js titulo`) e títulos de todos os commits do PR para a `dev` (exceto PR de sincronização `main → dev`).

`auditar-main.yml`, em push na `main`: se o commit não veio de um PR (`gh api repos/…/commits/SHA/pulls`), abre uma *issue* de alerta e falha.

Sem GitHub Pro, o CI só **avisa**. Com Pro: ruleset para `main` e `dev` exigindo PR e as verificações, bloqueando push forçado e exclusão. `CODEOWNERS` aponta o dono para tudo, com destaque para `.github/`, `scripts/` e os arquivos de conexão com o banco.

## 8. Modelos de PR

**`pull_request_template.md`** (PR para a `dev`): o que muda (1–2 frases); tamanho (checkbox com o exemplo de número); mexe no banco? (migração nº __ já aplicada e testada no ambiente de TESTE); segurança (sem segredos/dados pessoais, `verificar.js` passou, não afrouxa login/permissões); como testei; risco e como desfazer.

**`PULL_REQUEST_TEMPLATE/lancamento.md`** (PR `dev → main`): versão e nível; data; lista dos PRs incluídos; banco (migrações na ordem, primeiro no teste, **backup antes**); conferência (CI verde, `versoes.js`/`CHANGELOG.md` já com a versão, fluxos principais testados, dados existentes abrem, usuários avisados); se der errado (rollback na hospedagem, `git revert -m 1 <merge>`, migração inversa).

## 9. Procedimento de lançamento

```bash
git fetch --tags && git switch dev && git pull
node scripts/versao.js proxima                         # mostra a próxima versão
git switch -c release/vX.YY.ZZ
node scripts/versao.js lancar --titulo "Resumo curto"
git add -A && git commit -m "[PEQUENA] Prepara a versão vX.YY"
git push -u origin release/vX.YY.ZZ && gh pr create --base dev    # squash
gh pr create --base main --head dev --title "Versão vX.YY" --template lancamento.md   # merge commit
git switch main && git pull
git tag -a vX.YY.ZZ -m "vX.YY — resumo" && git push origin vX.YY.ZZ
gh release create vX.YY.ZZ --title "vX.YY" --notes-file <(sed -n '/^## vX.YY /,/^## /p' CHANGELOG.md | sed '$d')
```
Depois: conferir o site no ar (o rodapé do perfil dev mostra a versão) e entrar com um usuário real.

## 10. Banco de dados

- Migrações numeradas (`0001_descricao.sql`), **aplicadas antes** do código que depende delas chegar à `main`, e **compatíveis com o código antigo** (adicione; remova só depois do lançamento). Para desfazer, escreva a migração inversa e guarde junto.
- Ordem: aplicar no projeto de **teste** → **backup** do real → aplicar no real (com aprovação).
- RLS em todas as tabelas; `anon` sem acesso; usuário novo nasce **inativo**; perfis por função (ex.: `dev`, `admin`, operador, `leitura`). Funções sensíveis como RPC `SECURITY DEFINER` com checagem de perfil e confirmação textual (ex.: `'ZERAR'`). Todo `DELETE` com `WHERE`.
- Registros financeiros/oficiais sem UPDATE/DELETE: correção só por estorno com motivo; auditoria por trigger; fechamento de período bloqueia alterações.
- Testes: `supabase/tests/rodar.sh` sobe Postgres em Docker, aplica `00_stubs_supabase.sql` (papéis `anon`/`authenticated`, `auth.uid()`), todas as migrações e os arquivos de teste. Cada teste imprime uma linha começando com `OK` ou `FALHA` (helpers `_t(nome, espera_falhar, comando)` e `_v(nome, condição)`), e o script termina com `Resultado: N OK, 0 FALHA`. **Toda migração nova entra no `rodar.sh` com seu arquivo de teste.**

## 11. Dentro do produto

- Tela **Configurações › Versões** e número da versão no rodapé, **visíveis só para o perfil dev**, lendo `versoes.js`.
- Perfil dev tem ferramentas de manutenção (limpeza seletiva com barra de progresso, contagem de acessos), protegidas no banco.
- Quem só visualiza não vê botões de lançar/editar (a regra real fica no RLS; a UI só reflete).

## 12. Emergência e backup

- Falha grave no ar: **rollback** na hospedagem e PR `fix/…` → `dev`.
- Gravar direto só se indispensável: `PERMITIR_PUSH_DIRETO=1 git push` (o alarme registra a *issue*, de propósito).
- Backup semanal automatizado para destino externo criptografado; plano de restauração documentado e **testado**.

## 13. Documentação obrigatória desde o início

`README.md` (o que é e como rodar), `docs/VERSOES.md`, `docs/FLUXO_ATUALIZACOES.md`, `CHANGELOG.md` (gerado), `supabase/tests/LEIAME.md`, `supabase/docs/PLANO_BACKUP_RESTAURACAO.md` e o `CONTEXTO.md` com: projeto, stack e IDs dos serviços (nunca segredos), arquivos-chave, regras de segurança implementadas, estado atual, pendências em ordem e dívidas conhecidas.

## 14. Critérios de aceite da montagem

1. Primeiro commit já no padrão `[TAMANHO] …`; `main` e `dev` criadas; hooks ativos.
2. `node scripts/versao.js checar` e `node scripts/verificar.js` passam; CI com os três jobs verdes num PR de teste.
3. Um PR de teste para a `main` vindo de outro ramo que não `dev` fica vermelho.
4. Primeira versão registrada em `versoes.js`, `CHANGELOG.md` gerado, tag e Release criados.
5. `rodar.sh` termina com `0 FALHA`.
6. Nenhum segredo ou dado pessoal no repositório.
