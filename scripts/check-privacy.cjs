'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  cp = require('node:child_process');
const root = path.resolve(__dirname, '..'),
  skip = new Set(['.git', 'node_modules', 'dist', 'release', 'test-results']);
const failures = [];
function inspect(file) {
  const rel = path.relative(root, file).replaceAll('\\', '/');
  if (
    /\.(?:sqlite3?|db|enc|lnk|exe|zip|pdb)$/i.test(file) ||
    /(?:^|\/)(?:data|dados|backups)(?:\/|$)/i.test(rel)
  )
    failures.push(rel + ': arquivo privado ou artefato de distribuição');
  if (/\.(?:cjs|js|html|css|json|md|yml|txt)$/i.test(file)) {
    const text = fs.readFileSync(file, 'utf8');
    if (
      /\b(?:sk-proj-[A-Za-z0-9_-]{20,}|sk_live_[A-Za-z0-9]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16})\b/.test(
        text
      )
    )
      failures.push(rel + ': possível credencial [valor ocultado]');
    if (/[A-Z]:[\\/]Users[\\/][^\s"'<>]+/i.test(text))
      failures.push(rel + ': caminho pessoal absoluto');
    if (
      /BEGIN requested bank classification|applyRequestedBanks|bankClassificationVersion/.test(
        text
      ) &&
      /^(?:src|ui)\//.test(rel)
    )
      failures.push(rel + ': regra financeira pessoal');
    if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(text))
      failures.push(rel + ': chave privada');
  }
}
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isSymbolicLink()) {
      failures.push(path.relative(root, p) + ': link simbólico');
      continue;
    }
    e.isDirectory() ? walk(p) : inspect(p);
  }
}
walk(root);
try {
  for (const rel of cp
    .execFileSync('git', ['ls-files', '-z'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    .split('\0')
    .filter(Boolean)) {
    if (/^(?:node_modules|dist|release|test-results|data|dados|backups)\//.test(rel))
      failures.push(rel + ': pasta indevida versionada');
  }
} catch {}
try {
  const commits = cp
    .execFileSync('git', ['rev-list', '--all'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  const pattern =
    'sk-proj-[A-Za-z0-9_-]{20,}|sk_live_[A-Za-z0-9]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----';
  for (const commit of commits) {
    try {
      const files = cp
        .execFileSync('git', ['grep', '-l', '-I', '-E', pattern, commit, '--', '.'], {
          cwd: root,
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
        })
        .trim();
      if (files)
        failures.push(
          'Possível segredo no histórico ' + commit.slice(0, 7) + ' [valores ocultados]: ' + files
        );
    } catch (e) {
      if (e.status !== 1) throw e;
    }
    const files = cp
      .execFileSync('git', ['ls-tree', '-r', '--name-only', commit], {
        cwd: root,
        encoding: 'utf8',
      })
      .split(/\r?\n/);
    for (const file of files)
      if (/(^|\/)(\.env($|\.)|dados\/|backups\/)|\.(?:sqlite|sqlite3|db|enc|pem|key)$/.test(file))
        failures.push('Arquivo privado no histórico ' + commit.slice(0, 7) + ': ' + file);
  }
} catch (e) {
  if (e.status !== 128) {
    console.error('Não foi possível concluir a inspeção do histórico local.');
    process.exitCode = 1;
  }
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    'Verificação concluída: sem cofres, backups, caminhos pessoais ou regras financeiras particulares no código publicável.'
  );
