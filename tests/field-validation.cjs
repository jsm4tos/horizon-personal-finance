const assert = require('node:assert/strict');
module.exports = async (p) => {
  const checks = [];
  await p.evaluate(() => {
    page = 'Planejamento';
    render();
    entryForm('expense', '2026-11-05');
  });
  await p.locator('#field-name').fill('Despesa de teste');
  await p.locator('#field-value').fill('20');
  await p.locator('#field-date').fill('31022026');
  await p.locator('#field-name').click();
  assert.equal(await p.locator('#field-date').getAttribute('aria-invalid'), 'true');
  assert.ok((await p.locator('#field-date-error').textContent()).includes('inválida'));
  await p.locator('#form button.primary').click();
  assert.equal(await p.locator('#modal').evaluate((el) => el.open), true);
  await p.locator('#field-date').fill('28022026');
  await p.locator('#field-name').click();
  assert.equal(await p.locator('#field-date').getAttribute('aria-invalid'), 'false');
  await p.evaluate(() => closeModal());
  checks.push('Data impossível mostra aviso vermelho e não salva; data corrigida remove o erro');
  await p.evaluate(() => {
    page = 'Cartão';
    render();
    purchaseForm(null, S.cards[0].id);
  });
  await p.locator('#payment-mode').selectOption('installments');
  await p.locator('#field-value').fill('120');
  await p.locator('#field-installmentCount').fill('0');
  await p.locator('#field-value').click();
  assert.equal(await p.locator('#field-installmentCount').getAttribute('aria-invalid'), 'true');
  assert.equal(
    await p.evaluate(() => {
      try {
        installmentAmounts(100, 0);
        return false;
      } catch {
        return true;
      }
    }),
    true
  );
  await p.evaluate(() => closeModal());
  checks.push('Zero parcelas é sinalizado em vermelho e a divisão é recusada');
  await p.evaluate(() => salaryForm());
  await p.locator('#field-total').fill('100');
  await p.evaluate(() => document.querySelectorAll('.salary-part').forEach((el) => el.remove()));
  await p.getByRole('button', { name: 'Dividir igualmente', exact: true }).click();
  assert.ok((await p.locator('.form-error').textContent()).includes('ao menos um dia'));
  await p.evaluate(() => closeModal());
  checks.push('Divisão de salário sem dias mostra aviso em vez de dividir por zero');
  const stats = await p.evaluate(() => {
    const g = { ...S.goals[0], target: 0 };
    return { percent: goalPosition(g).percent, color: goalBalanceColor(-1) };
  });
  assert.equal(stats.percent, 0);
  assert.equal(stats.color, 'balance-negative');
  checks.push('Objetivo zerado mantém percentual finito e saldo negativo continua válido');
  await p.evaluate(() =>
    modal('Nome <img id="unsafe-marker" src=x>', '<p>Conteúdo de teste</p>', async () => {})
  );
  assert.equal(await p.locator('#unsafe-marker').count(), 0);
  assert.ok((await p.locator('#modal h2').textContent()).includes('<img'));
  await p.evaluate(() => closeModal());
  checks.push('Título com marcação é exibido como texto, sem criar elementos injetados');
  await p.evaluate(() => purchaseForm(null, S.cards[0].id));
  await p.locator('#field-name').fill('Compra sintética de segurança');
  await p.locator('#payment-mode').selectOption('installments');
  await p.locator('#field-value').fill('100');
  await p.locator('#field-installmentCount').fill('3');
  await p.locator('#form button.primary').click();
  await p.waitForFunction(() => !document.querySelector('#modal').open);
  const parts = await p.evaluate(() =>
    S.purchases.filter((x) => x.name === 'Compra sintética de segurança').map((x) => x.value)
  );
  assert.deepEqual(parts, [33.34, 33.33, 33.33]);
  await p.evaluate(async () => {
    S.purchases = S.purchases.filter((x) => x.name !== 'Compra sintética de segurança');
    await save();
  });
  checks.push('Compra válida em três parcelas continua salvando os centavos corretamente');
  return checks;
};
