#!/usr/bin/env node
/* Padrão de versões (explicado em docs/VERSOES.md). O histórico fica em versoes.json
 * (ou no arquivo apontado por VERSOES_ARQUIVO) e o CHANGELOG.md é gerado a partir dele.
 *
 *   node scripts/versao.js checar                 confere versoes.json e CHANGELOG.md (CI e hooks)
 *   node scripts/versao.js titulo "[MÉDIA] ..."   confere se um título de PR/commit segue o padrão
 *   node scripts/versao.js proxima                mostra a próxima versão, calculada pelos PRs desde a última
 *   node scripts/versao.js lancar --titulo "..."  grava a próxima versão em versoes.json e no CHANGELOG.md
 *   node scripts/versao.js changelog              recria o CHANGELOG.md a partir de versoes.json
 */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const RAIZ = path.resolve(__dirname, '..');
const NOME_VERSOES = process.env.VERSOES_ARQUIVO || 'versoes.json';
const ARQ_VERSOES = path.join(RAIZ, NOME_VERSOES);
const ARQ_CHANGELOG = path.join(RAIZ, 'CHANGELOG.md');

const NIVEIS = ['pequena', 'media', 'grande']; // do menor para o maior
const ROTULO = { grande: 'Grande', media: 'Média', pequena: 'Pequena' };
const TITULO_OK = /^\[(GRANDE|MÉDIA|MEDIA|PEQUENA)\] \S.{8,}$/u;
const VERSAO_OK = /^\d+\.\d{2}\.\d{2}$/;

/* ---------- leitura e escrita ---------- */
function lerHistorico() {
  return JSON.parse(fs.readFileSync(ARQ_VERSOES, 'utf8'));
}
function gravarHistorico(hist) {
  fs.writeFileSync(ARQ_VERSOES, JSON.stringify(hist, null, 2) + '\n');
}

/* ---------- regras ---------- */
function nivelDoTitulo(titulo) {
  const m = /^\[(GRANDE|MÉDIA|MEDIA|PEQUENA)\]/u.exec(titulo);
  if (!m) return null;
  return { GRANDE: 'grande', MÉDIA: 'media', MEDIA: 'media', PEQUENA: 'pequena' }[m[1]];
}
function maior(niveis) {
  return niveis.reduce((x, n) => (NIVEIS.indexOf(n) > NIVEIS.indexOf(x) ? n : x), 'pequena');
}
function partes(v) {
  return v.split('.').map(Number);
}
function proximaVersao(atual, nivel) {
  const [M, m, p] = partes(atual);
  const f = (n) => String(n).padStart(2, '0');
  if (nivel === 'grande') return `${M + 1}.00.00`;
  if (nivel === 'media') return `${M}.${f(m + 1)}.00`;
  return `${M}.${f(m)}.${f(p + 1)}`;
}
function nivelDoSalto(de, para) {
  const [M1, m1, p1] = partes(de);
  const [M2, m2, p2] = partes(para);
  if (M2 === M1 + 1 && m2 === 0 && p2 === 0) return 'grande';
  if (M2 === M1 && m2 === m1 + 1 && p2 === 0) return 'media';
  if (M2 === M1 && m2 === m1 && p2 === p1 + 1) return 'pequena';
  return null;
}
function dataBR(iso) {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}
/** 2.01.00 → v2.01 · 2.00.00 → v2 (zeros no fim não aparecem). */
function formatar(v) {
  const p = v.split('.');
  while (p.length > 1 && /^0+$/.test(p[p.length - 1])) p.pop();
  return 'v' + p.join('.');
}

/* ---------- CHANGELOG ---------- */
function gerarChangelog(hist) {
  const L = [
    '# Histórico de versões',
    '',
    `> Gerado por \`node scripts/versao.js changelog\` a partir de \`${NOME_VERSOES}\`. **Não edite à mão.**`,
    '> A regra dos números está em [docs/VERSOES.md](docs/VERSOES.md): **Grande** troca o primeiro número (v1 → v2),',
    '> **Média** troca o segundo (v2 → v2.01) e **Pequena** troca o terceiro (v2.01 → v2.01.01).',
    '',
  ];
  for (const e of hist) {
    L.push(`## ${formatar(e.v)} · ${ROTULO[e.nivel]} · ${dataBR(e.data)}`);
    L.push('', `**${e.titulo}** (versão completa \`${e.v}\`)`, '');
    for (const i of e.itens) L.push(`- **${ROTULO[i.n]}:** ${i.t}${i.ref ? ` (${i.ref})` : ''}`);
    L.push('');
  }
  return L.join('\n');
}

/* ---------- verificação ---------- */
function checarHistorico(hist) {
  const erros = [];
  if (!Array.isArray(hist) || !hist.length) return [`${NOME_VERSOES}: histórico vazio.`];
  hist.forEach((e, i) => {
    const onde = `${NOME_VERSOES} v${e.v}`;
    if (!VERSAO_OK.test(e.v)) erros.push(`${onde}: número fora do padrão (use 2.01.03: três partes, as duas últimas com 2 dígitos).`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.data || '')) erros.push(`${onde}: data inválida (use AAAA-MM-DD).`);
    if (!NIVEIS.includes(e.nivel)) erros.push(`${onde}: nível inválido "${e.nivel}".`);
    if (!e.titulo) erros.push(`${onde}: sem título.`);
    if (!e.itens || !e.itens.length) erros.push(`${onde}: sem itens.`);
    else {
      e.itens.forEach((it) => {
        if (!NIVEIS.includes(it.n) || !it.t) erros.push(`${onde}: item inválido ${JSON.stringify(it)}.`);
      });
      const m = maior(e.itens.map((it) => it.n));
      if (m !== e.nivel) erros.push(`${onde}: o nível da versão deve ser o do maior item (${m}).`);
    }
    const anterior = hist[i + 1];
    if (anterior && VERSAO_OK.test(e.v) && VERSAO_OK.test(anterior.v)) {
      const salto = nivelDoSalto(anterior.v, e.v);
      if (!salto) erros.push(`${onde}: salto inválido a partir de v${anterior.v} (só vale +1 no primeiro número, no segundo ou no terceiro, zerando os seguintes).`);
      else if (salto !== e.nivel) erros.push(`${onde}: o salto desde v${anterior.v} é "${salto}", mas a versão está marcada como "${e.nivel}".`);
      if (e.data < anterior.data) erros.push(`${onde}: data anterior à da versão v${anterior.v}.`);
    }
  });
  return erros;
}
function checar() {
  let hist;
  try {
    hist = lerHistorico();
  } catch (e) {
    return [`${NOME_VERSOES}: ${e.message}`];
  }
  const erros = checarHistorico(hist);
  if (!Array.isArray(hist) || !hist.length) return erros;
  const atual = fs.existsSync(ARQ_CHANGELOG) ? fs.readFileSync(ARQ_CHANGELOG, 'utf8') : '';
  if (atual.trimEnd() !== gerarChangelog(hist).trimEnd()) erros.push('CHANGELOG.md desatualizado: rode `node scripts/versao.js changelog`.');
  return erros;
}

/* ---------- próxima versão ---------- */
function git(args) {
  return cp.execFileSync('git', args, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
function tagDaVersao(atual) {
  for (const tag of ['v' + atual, formatar(atual)]) {
    try {
      git(['rev-parse', '--verify', '--quiet', `refs/tags/${tag}`]);
      return tag;
    } catch {
      /* tenta a próxima forma */
    }
  }
  throw new Error(`a tag v${atual} não existe neste repositório. Rode: git fetch --tags`);
}
/** PR mesclado com merge commit: o título do PR vem no corpo. PR vindo da main é sincronização (null). */
function tituloDoCommit(assunto, corpo = '') {
  const m = /^Merge pull request #(\d+) from [^/\s]+\/(\S+)/.exec(assunto);
  if (!m) return assunto;
  if (m[2] === 'main') return null;
  const titulo = corpo.split('\n').map((l) => l.trim()).find(Boolean);
  return titulo ? `${titulo.replace(/\s*\(#\d+\)\s*$/, '')} (#${m[1]})` : assunto;
}
/** Títulos dos commits (mais novo primeiro) → itens da próxima versão. PR já lançado não entra de novo. */
function itensDosTitulos(linhas, hist = []) {
  const jaLancados = new Set(hist.flatMap((e) => e.itens.map((i) => i.ref).filter(Boolean)));
  const itens = [];
  for (const s of linhas) {
    if (/^Merge |^(\[[^\]]+\] )?Atualiza (com )?a (dev|main)|^(\[[^\]]+\] )?(Prepara a )?Vers[ãa]o v?\d/i.test(s)) continue;
    const nivel = nivelDoTitulo(s);
    if (!nivel) throw new Error(`mudança sem [GRANDE]/[MÉDIA]/[PEQUENA] no título: "${s}"`);
    const ref = /\(#(\d+)\)\s*$/.exec(s);
    if (ref && jaLancados.has('#' + ref[1])) continue;
    itens.push({
      n: nivel,
      t: s.replace(/^\[[^\]]+\]\s*/u, '').replace(/\s*\(#\d+\)\s*$/, '').replace(/\.?$/, '.'),
      ...(ref ? { ref: '#' + ref[1] } : {}),
    });
  }
  return itens;
}
function mudancasDesdeUltimaVersao(hist) {
  const tag = tagDaVersao(hist[0].v);
  const linhas = git(['log', '--first-parent', '--format=%s%x1f%b%x1e', `${tag}..HEAD`])
    .split('\x1e')
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => {
      const [assunto, corpo = ''] = r.split('\x1f');
      return tituloDoCommit(assunto.trim(), corpo);
    })
    .filter(Boolean);
  return itensDosTitulos(linhas, hist);
}
function cmdProxima(gravar, titulo) {
  const hist = lerHistorico();
  const atual = hist[0].v;
  const itens = mudancasDesdeUltimaVersao(hist);
  if (!itens.length) throw new Error(`nenhuma mudança desde v${atual}.`);
  const nivel = maior(itens.map((i) => i.n));
  const nova = proximaVersao(atual, nivel);
  console.log(`Versão atual:  ${formatar(atual)} (${atual})`);
  console.log(`Maior mudança: ${ROTULO[nivel]}`);
  console.log(`Próxima:       ${formatar(nova)} (${nova})\n`);
  itens.forEach((i) => console.log(`  [${ROTULO[i.n]}] ${i.t}${i.ref ? ' ' + i.ref : ''}`));
  if (!gravar) return;
  if (!titulo) throw new Error('informe --titulo "resumo curto da versão".');
  const h = new Date();
  const iso = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
  hist.unshift({ v: nova, data: iso, nivel, titulo, itens });
  gravarHistorico(hist);
  fs.writeFileSync(ARQ_CHANGELOG, gerarChangelog(hist));
  console.log(`\nGravado em ${NOME_VERSOES} e CHANGELOG.md. Depois do merge na main: git tag v${nova} && git push origin v${nova}`);
}

/* ---------- linha de comando ---------- */
if (require.main === module) {
  const [cmd, ...args] = process.argv.slice(2);
  try {
    if (cmd === 'checar') {
      const erros = checar();
      if (erros.length) {
        erros.forEach((e) => console.error('ERRO   ' + e));
        process.exit(1);
      }
      console.log('OK     versões e CHANGELOG conferem.');
    } else if (cmd === 'titulo') {
      const t = args.join(' ');
      if (!TITULO_OK.test(t)) {
        console.error(`ERRO   Título fora do padrão: "${t}"\n       Use: [GRANDE] ..., [MÉDIA] ... ou [PEQUENA] ... seguido de uma frase (veja docs/VERSOES.md).`);
        process.exit(1);
      }
      console.log(`OK     ${ROTULO[nivelDoTitulo(t)]}: ${t}`);
    } else if (cmd === 'proxima') {
      cmdProxima(false);
    } else if (cmd === 'lancar') {
      const i = args.indexOf('--titulo');
      cmdProxima(true, i >= 0 ? args[i + 1] : '');
    } else if (cmd === 'changelog') {
      const hist = lerHistorico();
      gravarHistorico(hist);
      fs.writeFileSync(ARQ_CHANGELOG, gerarChangelog(hist));
      console.log(`${NOME_VERSOES} normalizado e CHANGELOG.md atualizado.`);
    } else {
      console.error('Uso: node scripts/versao.js checar | titulo "<texto>" | proxima | lancar --titulo "<resumo>" | changelog');
      process.exit(2);
    }
  } catch (e) {
    console.error('ERRO   ' + e.message);
    process.exit(1);
  }
}

module.exports = { checar, checarHistorico, gerarChangelog, itensDosTitulos, tituloDoCommit, formatar, nivelDoTitulo, proximaVersao, TITULO_OK };
