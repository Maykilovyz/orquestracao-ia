# Estudo de caso: sistema de tesouraria e secretaria

> Sistema privado, feito para uma associação sem fins lucrativos que tem dados pessoais dos membros.
> Por isso, aqui estão só o processo e os números, sem o nome da instituição e sem código.

## O projeto

Sistema web usado de verdade pela diretoria: tesouraria (mensalidades, entradas, saídas, despesas
fixas e parcelamentos), secretaria (fichas cadastrais, atas e comunicados numerados), convites de acesso,
perfis por função e um canal de sugestões dos usuários.

**Stack:** HTML, CSS e JavaScript puro (sem build), Supabase (Postgres com RLS, login com Google,
Edge Functions) e hospedagem no Render.

## Foi aqui que o método nasceu

Este foi o primeiro projeto com o padrão completo, criado em 29/11/2026. Dele saiu o
[prompt de novo projeto](../modelos/PROMPT-NOVO-PROJETO.md), que leva as mesmas regras para cada
sistema novo. O CCMS, por exemplo, adotou o mesmo padrão logo nos primeiros dias.

## Números (de 29/11 a 16/12/2026)

| Item | Quantidade |
|---|---|
| Pull Requests | 62 |
| Commits na linha `dev` | 54 |
| Versões lançadas | 25 (v1 a v2.18) |
| Tags no GitHub | 24 |
| Migrações do banco | 22, todas testadas antes de ir para produção |
| Testes do banco (permissões e RLS) | mais de 120, em Postgres descartável |

## O que a orquestração garantiu num sistema com dados sensíveis

- **Dados pessoais longe do git:** o `verificar.js` barra e-mail, telefone e CPF no código; fichas, planilhas e PDFs reais nunca entram no repositório.
- **Banco que protege a si mesmo:** RLS em todas as tabelas, usuário novo nasce inativo, lançamento financeiro não se edita nem se apaga (só estorno com motivo) e tudo é auditado por trigger.
- **Documento oficial não muda depois de registrado:** atas e comunicados ficam travados no próprio banco.
- **Produção só com aprovação:** migração no banco real só depois do teste, do backup e da frase "Sim, aplicar".

## Sugestões dos usuários fechando o ciclo

Os usuários mandam sugestões pelo próprio site. Cada sugestão vira uma lista de requisitos no PR que
a atende, e um workflow do GitHub marca a sugestão como **Feita** sozinho, só quando **todos** os
requisitos foram entregues **e** a versão está no ar. Quem sugeriu vê a resposta, a versão e o que foi entregue.
