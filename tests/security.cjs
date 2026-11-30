'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os'),
  assert = require('node:assert/strict'),
  crypto = require('node:crypto');
module.exports = () => {
  const { empty, validate, Vault, open } = require('../src/vault.cjs'),
    { validDate } = require('../src/state-validation.cjs');
  const checks = [];
  const fixture = require('./demo.cjs');
  assert.deepEqual(validate(fixture()), fixture());
  checks.push('Base válida preserva nomes, valores, datas e referências sem migração destrutiva');
  for (const [field, value] of [
    ['day', '<img src=x onerror=alert(1)>'],
    ['value', '<input autofocus onfocus=alert(1)>'],
  ]) {
    const s = fixture();
    s.incomeSchedules[0].parts[0][field] = value;
    assert.throws(() => validate(s), /inválid/);
  }
  for (const field of ['close', 'due', 'planningDay']) {
    const s = fixture();
    s.cards[0][field] = '<img src=x onerror=alert(1)>';
    assert.throws(() => validate(s), /inválid/);
  }
  checks.push('Campos numéricos com HTML são rejeitados antes de entrar no cofre');
  for (const d of ['2026-02-31', '2025-02-29', '2026-00-01', '2026-13-01', 'data2026-11-01']) {
    assert.equal(validDate(d), false);
    const s = fixture();
    s.entries[0].date = d;
    assert.throws(() => validate(s), /inválid/);
  }
  assert.ok(validDate('2024-02-29'));
  checks.push('Datas impossíveis são rejeitadas e ano bissexto válido é aceito');
  for (const count of [0, -1, 1.5, 121]) {
    const s = fixture();
    s.purchases[0].installmentCount = count;
    assert.throws(() => validate(s), /inválid/);
  }
  const legacy = fixture();
  legacy.incomeSchedules[0].parts[0].day = '5';
  legacy.entries[0].value = '3000';
  const normalized = validate(legacy);
  assert.equal(normalized.incomeSchedules[0].parts[0].day, 5);
  assert.equal(normalized.entries[0].value, 3000);
  checks.push(
    'Números antigos em texto são compatíveis; zero parcelas e quantidades inválidas são rejeitados'
  );
  const invalid = fixture();
  invalid.entries.push({ ...invalid.entries[0] });
  assert.throws(() => validate(invalid), /duplicado/);
  const extreme = fixture();
  extreme.entries[0].value = Number.MAX_SAFE_INTEGER;
  assert.throws(() => validate(extreme), /precisão/);
  const signed = fixture();
  signed.openingBalance = -20;
  signed.goals[0].target = 0;
  assert.equal(validate(signed).openingBalance, -20);
  checks.push(
    'Precisão monetária e IDs são verificados, preservando saldo negativo e objetivo zerado'
  );
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'horizon-security-')),
    pw = crypto.randomBytes(24).toString('base64url'),
    vault = new Vault(dir);
  try {
    const state = fixture();
    delete state.securitySchemaVersion;
    vault.create(pw, state);
    const original = fs.readFileSync(vault.file);
    const before = vault.read();
    vault.save(before.state, before.revision);
    const backups = fs.readdirSync(dir).filter((f) => f.startsWith('antes-atualizacao-seguranca'));
    assert.equal(backups.length, 1);
    assert.deepEqual(fs.readFileSync(path.join(dir, backups[0])), original);
    const previous = open(path.join(dir, backups[0]), pw, true);
    try {
      assert.deepEqual(
        JSON.parse(previous.prepare('SELECT data FROM app WHERE id=1').get().data),
        state
      );
    } finally {
      previous.close();
    }
    const current = vault.read();
    vault.save(current.state, current.revision);
    assert.equal(fs.readdirSync(dir).filter((f) => f.startsWith('antes-atualizacao-seguranca')).length, 1);
    checks.push(
      'Primeira gravação cria backup criptografado idêntico ao cofre anterior, sem repetir a cada salvamento'
    );
    const hash = crypto.createHash('sha256').update(fs.readFileSync(vault.file)).digest('hex');
    const bad = fixture();
    bad.entries[0].date = '2026-02-31';
    assert.throws(() => vault.save(bad, vault.read().revision), /inválid/);
    assert.equal(
      crypto.createHash('sha256').update(fs.readFileSync(vault.file)).digest('hex'),
      hash
    );
    const huge = path.join(dir, 'oversized.enc'),
      fd = fs.openSync(huge, 'w');
    fs.ftruncateSync(fd, 65 * 1024 * 1024);
    fs.closeSync(fd);
    assert.throws(() => vault.restore(huge, pw), /64 MB/);
    assert.equal(
      crypto.createHash('sha256').update(fs.readFileSync(vault.file)).digest('hex'),
      hash
    );
    checks.push('Dados inválidos e backup excessivo são recusados sem alterar o cofre atual');
  } finally {
    vault.lock();
    if (!path.resolve(dir).startsWith(path.resolve(os.tmpdir()) + path.sep))
      throw Error('Pasta inesperada');
    fs.rmSync(dir, { recursive: true, force: true });
  }
  return checks;
};
