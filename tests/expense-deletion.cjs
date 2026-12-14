const assert = require('node:assert/strict');
module.exports = async (p) => {
  const snapshot = await p.evaluate(() => JSON.stringify(S));
  const checks = [];
  async function setup() {
    await p.evaluate(async () => {
      month = '2026-11';
      page = 'Planejamento';
      S.entries = [
        {
          id: 'income-test',
          kind: 'income',
          name: 'Receita',
          date: '2026-11-05',
          value: 900,
          paid: true,
        },
        {
          id: 'one-off',
          kind: 'expense',
          name: 'Avulsa',
          date: '2026-11-05',
          value: 10,
          paid: false,
        },
      ];
      S.templates = [
        {
          id: 'routine',
          name: 'Recorrência A',
          category: 'Outros',
          value: 40,
          recurring: true,
          day: 5,
          start: '2026-10',
          end: '2027-01',
        },
      ];
      S.expenseSchedules = [];
      S.expenseRecurrenceRules = {};
      S.incomeSchedules = [];
      S.cycles = [{ id: 'nov-cycle', date: '2026-11-05' }];
      S.cards = [];
      S.purchases = [];
      await save();
    });
  }
  try {
    await setup();
    await p.evaluate(() => expenseSearch('2026-11-05'));
    await p.getByRole('button', { name: 'Excluir cadastro Recorrência A', exact: true }).click();
    assert.ok((await p.locator('#modal').textContent()).includes('Excluir do cadastro padrão'));
    await p.locator('#form button.primary').click();
    await p.waitForFunction(() => !document.querySelector('#modal').open);
    assert.equal(
      await p.evaluate(() => S.templates.find((t) => t.id === 'routine').expenseDeleted),
      true
    );
    assert.equal(await p.evaluate(() => expenseSeries().length), 0);
    assert.equal(
      await p.evaluate(
        () => expenseRows('2026-11').filter((e) => e.name === 'Recorrência A').length
      ),
      1
    );
    assert.equal(
      await p.evaluate(
        () => expenseRows('2027-01').filter((e) => e.name === 'Recorrência A').length
      ),
      1
    );
    assert.equal(
      await p.evaluate(
        () => expenseRows('2027-02').filter((e) => e.name === 'Recorrência A').length
      ),
      0
    );
    await p.evaluate(async () => {
      await loadState();
      render();
    });
    assert.equal(
      await p.evaluate(
        () => expenseRows('2026-11').filter((e) => e.name === 'Recorrência A').length
      ),
      1
    );
    checks.push(
      'Excluir cadastro preserva meses previstos e encerra geração, inclusive após reabrir'
    );
    await setup();
    await p.evaluate(() => removePlanningEntry('one-off'));
    await p.locator('#form button.primary').click();
    await p.waitForFunction(() => !document.querySelector('#modal').open);
    assert.equal(await p.evaluate(() => S.entries.some((e) => e.id === 'one-off')), false);
    assert.equal(await p.evaluate(() => S.entries.find((e) => e.id === 'income-test').value), 900);
    checks.push('Despesa avulsa exige apenas uma confirmação e preserva recebimentos');
    await setup();
    await p.evaluate(() =>
      removePlanningEntry(expenseRows(month).find((e) => e.name === 'Recorrência A').id)
    );
    assert.equal(await p.locator('#expense-delete-scope').count(), 1);
    await p.locator('#form button.primary').click();
    await p.waitForFunction(() => !document.querySelector('#modal').open);
    assert.equal(
      await p.evaluate(() => expenseRows('2026-11').some((e) => e.name === 'Recorrência A')),
      false
    );
    assert.equal(
      await p.evaluate(() => expenseRows('2026-12').some((e) => e.name === 'Recorrência A')),
      true
    );
    assert.equal(await p.evaluate(() => S.templates[0].expenseDeleted || false), false);
    checks.push('Recorrência: escolha e confirmação em uma janela, sem remover o cadastro');
    await setup();
    await p.evaluate(() =>
      removePlanningEntry(expenseRows(month).find((e) => e.name === 'Recorrência A').id)
    );
    await p.locator('#expense-delete-scope').selectOption('period');
    await p.locator('#field-from').fill('112026');
    await p.locator('#field-to').fill('122026');
    await p.locator('#form button.primary').click();
    await p.waitForFunction(() => !document.querySelector('#modal').open);
    assert.equal(
      await p.evaluate(() => expenseRows('2026-11').some((e) => e.name === 'Recorrência A')),
      false
    );
    assert.equal(
      await p.evaluate(() => expenseRows('2026-12').some((e) => e.name === 'Recorrência A')),
      false
    );
    assert.equal(
      await p.evaluate(() => expenseRows('2027-01').some((e) => e.name === 'Recorrência A')),
      true
    );
    checks.push('Excluir período respeita os meses escolhidos');
    await setup();
    await p.evaluate(() => {
      S.templates.push({ ...S.templates[0], id: 'routine-b', name: 'Recorrência B' });
      startExpenseDelete();
    });
    await p.locator('#form button.primary').click();
    await p.waitForFunction(() =>
      document.querySelector('#modal').textContent.includes('Recorrência B')
    );
    await p.evaluate(() => closeModal());
    assert.equal(await p.evaluate(() => expenseRows(month).filter((e) => e.recurring).length), 2);
    assert.equal(await p.evaluate(() => S.entries.some((e) => e.id === 'one-off')), true);
    checks.push('Cancelar uma limpeza com várias recorrências preserva toda a seleção');
    await p.evaluate(() => startExpenseDelete());
    await p.locator('#expense-delete-scope').selectOption('all');
    await p.locator('#form button.primary').click();
    await p.waitForFunction(() =>
      document.querySelector('#modal').textContent.includes('Recorrência B')
    );
    await p.locator('#expense-delete-scope').selectOption('keep');
    await p.locator('#form button.primary').click();
    await p.waitForFunction(() => !document.querySelector('#modal').open);
    assert.equal(
      await p.evaluate(() => expenseRows('2027-01').some((e) => e.name === 'Recorrência A')),
      false
    );
    assert.equal(
      await p.evaluate(() => expenseRows('2027-01').some((e) => e.name === 'Recorrência B')),
      true
    );
    checks.push('Limpeza aplica escolhas individuais de todas ou manter sem confirmação extra');
    return checks;
  } finally {
    await p.evaluate(async (raw) => {
      closeModal();
      S = JSON.parse(raw);
      await save();
    }, snapshot);
  }
};
