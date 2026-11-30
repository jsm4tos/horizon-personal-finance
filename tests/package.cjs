'use strict';
const { _electron } = require('playwright'),
  fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os'),
  crypto = require('node:crypto'),
  assert = require('node:assert/strict');
(async () => {
  let app;
  const root = path.resolve(__dirname, '..'),
    exe = path.join(root, 'release/Horizon-win32-x64/Horizon.exe'),
    profile = fs.mkdtempSync(path.join(os.tmpdir(), 'horizon-package-profile-'));
  try {
    app = await _electron.launch({
      executablePath: exe,
      args: ['--horizon-smoke-test', '--user-data-dir=' + profile],
      timeout: 30000,
    });
    const p = await app.firstWindow();
    await p.waitForSelector('#title');
    const status = await p.evaluate(() => window.horizon.status());
    assert.ok(status.path.includes('HorizonPersonalFinance'));
    assert.ok(!status.path.includes('HorizonCriptografado'));
    const before = status.exists
      ? crypto.createHash('sha256').update(fs.readFileSync(status.path)).digest('hex')
      : null;
    const native = await app.evaluate(({ app }) => {
      const require = process
          .getBuiltinModule('node:module')
          .createRequire(app.getAppPath() + '/package.json'),
        fs = require('node:fs'),
        path = require('node:path'),
        os = require('node:os'),
        crypto = require('node:crypto'),
        { Vault, empty } = require(path.join(app.getAppPath(), 'src/vault.cjs'));
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'horizon-packaged-vault-')),
        pw = crypto.randomBytes(32).toString('base64url'),
        v = new Vault(dir);
      try {
        v.create(pw, empty());
        const r = v.read();
        r.state.entries.push({
          id: 'synthetic',
          kind: 'income',
          date: '2026-01-01',
          name: 'Teste sintético',
          value: 1,
          paid: false,
        });
        v.save(r.state, r.revision);
        v.lock();
        v.unlock(pw);
        return {
          packaged: app.isPackaged,
          version: app.getVersion(),
          encrypted: fs.readFileSync(v.file).subarray(0, 16).toString() !== 'SQLite format 3\0',
          persisted: v.read().state.entries[0].value === 1,
        };
      } finally {
        v.lock();
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
    assert.ok(native.packaged && native.encrypted && native.persisted);
    assert.equal(native.version, require('../package.json').version);
    const after = fs.existsSync(status.path)
      ? crypto.createHash('sha256').update(fs.readFileSync(status.path)).digest('hex')
      : null;
    assert.equal(before, after);
    const asar = await import('@electron/asar'),
      archive = path.join(root, 'release/Horizon-win32-x64/resources/app.asar'),
      files = asar.listPackage(archive);
    assert.ok(!files.some((f) => /\\(?:tests|docs|\.git|test-results)\\/.test(f)));
    for (const f of ['ui/app.js', 'src/main.cjs']) {
      const source = asar.extractFile(archive, f).toString('utf8');
      assert.ok(!/applyRequestedBanks|BEGIN requested bank classification/.test(source));
      assert.ok(!/[A-Z]:[\\/]Users[\\/]/i.test(source));
    }
    assert.ok(!files.some((f) => /\.(?:sqlite|sqlite3|enc|lnk)$/i.test(f)));
    const report = {
      ...native,
      gateOpens: true,
      personalRulesRemoved: true,
      noVaultBundled: true,
      existingVaultUntouched: true,
      exeSHA256: crypto.createHash('sha256').update(fs.readFileSync(exe)).digest('hex'),
    };
    fs.mkdirSync(path.join(root, 'test-results'), { recursive: true });
    fs.writeFileSync(path.join(root, 'test-results/package.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    if (app) await app.close();
    if (!path.resolve(profile).startsWith(path.resolve(os.tmpdir()) + path.sep))
      throw Error('Pasta fora do temporário');
    fs.rmSync(profile, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
