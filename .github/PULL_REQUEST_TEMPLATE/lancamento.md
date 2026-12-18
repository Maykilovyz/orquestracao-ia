<!-- TÍTULO deste PR: "Versão v1.10"  (a versão vem de `node scripts/versao.js proxima`; regras em docs/VERSOES.md) -->
## Lançamento em bloco: dev → main
Versão: v____ (completa: __.__.__)   Nível (o maior entre as mudanças): [ ] Pequena  [ ] Média  [ ] Grande
Data: ____/____/______

## Mudanças incluídas (PRs já aprovados na dev)
- [ ] #__ — título
- [ ] #__ — título

## Banco de dados
- [ ] Sem migrações
- [ ] Migrações aplicadas na ordem: ____ (primeiro num banco de TESTE, depois no real)
- [ ] Backup do banco feito ANTES (e conferido)

## Conferência antes de publicar
- [ ] Verificações (CI) verdes
- [ ] `versoes.json` e `CHANGELOG.md` já trazem esta versão (PR `release/…` mesclado na dev)
- [ ] Testei na dev: os fluxos principais do sistema
- [ ] Dados existentes continuam abrindo
- [ ] Avisei os usuários, se mudou algo que eles vão notar
- [ ] Vou mesclar com **Create a merge commit** (não squash)

## Se der errado
1. Hospedagem: voltar para o deploy anterior.
2. Reverter o merge: `git revert -m 1 <commit-do-merge>` em um PR.
3. Banco: aplicar a inversa da migração depois de conferir o backup (ver docs/FLUXO.md).
