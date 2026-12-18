#!/usr/bin/env node
/* Verificações de segurança e integridade, usadas pelos hooks e pelo CI.
 * Falha (código 1) se encontrar: arquivo proibido, erro de sintaxe em JS, segredo,
 * dado pessoal (e-mail, telefone, CPF) ou histórico de versões inválido.
 * Adapte as listas PROIBIDOS e SEGREDOS à stack de cada projeto. */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

process.chdir(path.resolve(__dirname, '..'));
const erros = [];

const arquivos = cp
  .execSync('git ls-files -co --exclude-standard', { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && fs.existsSync(f) && fs.statSync(f).isFile());

// 1) Arquivos que nunca devem ir para o repositório.
const PROIBIDOS = [
  [/(^|\/)\.env($|\.(?!example$)[^/]*$)/, 'arquivo .env com valores reais (use .env.example)'],
  [/\.(pem|key|p12|pfx)$/i, 'chave ou certificado'],
  [/(^|\/)id_(rsa|ed25519|ecdsa)(\.pub)?$/, 'chave SSH'],
  [/\.(dump|backup|bak|sql\.gz)$/i, 'dump ou backup de banco'],
  [/\.(csv|xlsx?)$/i, 'planilha (pode conter dados reais)'],
];
for (const f of arquivos)
  for (const [re, desc] of PROIBIDOS) if (re.test(f)) erros.push(`${f}: arquivo proibido (${desc}).`);

// 2) Sintaxe dos scripts JavaScript.
for (const f of arquivos.filter((x) => /\.(js|mjs|cjs)$/.test(x))) {
  try {
    cp.execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (e) {
    erros.push(`${f}: erro de sintaxe.`);
  }
}

// 3) Segredos e dados pessoais nos arquivos de texto.
const SEGREDOS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
  [/\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}/, 'token do GitHub'],
  [/\bsk-(ant-|proj-)?[A-Za-z0-9_-]{24,}/, 'chave de API (sk-…)'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'chave de acesso AWS'],
  [/\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^:\s/@]+:(?!senha@|<)[^@\s]{6,}@/i, 'string de conexão com senha'],
];
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const EMAIL_OK = /@([a-z0-9-]+\.)*(example|test|invalid|localhost)$|@example\.(com|org|net)$|^(noreply|no-reply)@/i;
const FONE = /(?:\+55\s?)?\(\d{2}\)\s?9?\d{4}-?\d{4}|\b\d{2}\s9\d{4}-\d{4}\b/g;
const CPF = /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g;
const TEXTO = /\.(js|mjs|cjs|ts|tsx|json|md|txt|ya?ml|sh|html|css)$|(^|\/)\.githooks\//i;
for (const f of arquivos.filter((x) => TEXTO.test(x) && x !== 'scripts/verificar.js')) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((linha, i) => {
    if (linha.includes('verificar:ignorar')) return; // escape pontual, revisado no PR
    const onde = `${f}:${i + 1}`;
    for (const [re, desc] of SEGREDOS) if (re.test(linha)) erros.push(`${onde}: ${desc}.`);
    const achados = [
      ...[...linha.matchAll(EMAIL)].map((m) => m[0]).filter((v) => !EMAIL_OK.test(v)),
      ...[...linha.matchAll(FONE)].map((m) => m[0]),
      ...[...linha.matchAll(CPF)].map((m) => m[0]),
    ];
    if (achados.length) erros.push(`${onde}: dado pessoal no código: ${achados[0]}`);
  });
}

// 4) Histórico de versões e CHANGELOG em dia (docs/VERSOES.md).
if (fs.existsSync('scripts/versao.js')) require('./versao.js').checar().forEach((e) => erros.push(e));

if (erros.length) {
  erros.forEach((e) => console.error('ERRO   ' + e));
  console.error(`\n${erros.length} problema(s). Corrija antes de continuar.`);
  process.exit(1);
}
console.log(`OK     ${arquivos.length} arquivos verificados, sem problemas.`);
