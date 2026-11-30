// Expense deletion: drafts are committed only on the final decision.
function startExpenseDelete(date = '', id = '', catalogId = '') {
  const m = date ? date.slice(0, 7) : month,
    defs = expenseSeries();
  const rows = entries(m).filter(
    (e) => e.kind === 'expense' && (id ? e.id === id : !date || e.date === date)
  );
  if (!rows.length) return notify('Não há despesas para excluir.');
  const ordinary = rows.filter((e) => !e.bill),
    cards = rows.filter((e) => e.bill);
  expenseDeleteDraft = {
    month: m,
    date,
    revision,
    ordinary: ordinary.map((e) => e.id),
    cards: cards.map((e) => e.bill),
    series: [
      ...new Map(
        ordinary
          .filter((e) => e.expenseSeriesKey)
          .map((e) => [e.expenseSeriesKey, defs.find((s) => s.key === e.expenseSeriesKey)])
      ).values(),
    ].filter(Boolean),
    decisions: [],
    index: 0,
    includeCards: false,
  };
  if (expenseDeleteDraft.series.length) return nextExpenseDeleteStep();
  const d = expenseDeleteDraft;
  modal(
    id ? 'Excluir despesa' : 'Limpar despesas ' + (date ? 'do ciclo' : 'do mês'),
    expenseDeleteSummary(d) +
      expenseDeleteCardOption(d) +
      '<p>Confirma a exclusão? Um backup criptografado será preservado.</p>',
    async (f) => {
      d.includeCards = !!f.cards;
      await commitExpenseDelete(d);
      expenseDeleteDraft = null;
    },
    'Excluir despesas'
  );
}
function expenseDeleteSummary(d) {
  return `<p>${d.ordinary.length} despesas selecionadas em ${fmtMonth(d.month)}. Entradas e aportes não serão alterados.</p>`;
}
function expenseDeleteCardOption(d) {
  return d.cards.length
    ? `<label><input type="checkbox" name="cards" ${d.includeCards ? 'checked' : ''}> Excluir também as compras de ${d.cards.length} faturas deste mês</label><p>Parcelas de outros meses serão preservadas.</p>`
    : '';
}
function nextExpenseDeleteStep() {
  const d = expenseDeleteDraft,
    s = d.series[d.index],
    last = d.index === d.series.length - 1;
  modal(
    'Excluir despesa recorrente · ' + (d.index + 1) + ' de ' + d.series.length,
    (d.index === 0 ? expenseDeleteSummary(d) + expenseDeleteCardOption(d) : '') +
      `<h3>${esc(s.name)} · dia ${String(s.day).padStart(2, '0')}</h3><p>Esta despesa é recorrente. Escolha o alcance da exclusão.</p><label for="expense-delete-scope">Excluir</label><select id="expense-delete-scope" name="scope" onchange="expenseScopeChanged()"><option value="month">Somente ${fmtMonth(d.month)}</option><option value="period">Um período de meses</option><option value="all">Todas as recorrências, inclusive meses anteriores</option><option value="keep">Manter esta recorrência</option></select><div id="expense-delete-period" hidden>` +
      field('De', 'from', d.month, 'month') +
      field('Até', 'to', d.month, 'month') +
      '</div><p>“Todas” inclui ocorrências pagas. Cancelar preserva a seleção inteira. Um backup criptografado será criado ao concluir.</p>',
    async (f) => {
      if (f.scope === 'period' && (!f.from || !f.to || f.from > f.to))
        throw Error('Selecione um período válido.');
      const decision = {
        key: s.key,
        name: s.name,
        scope: f.scope,
        from: f.scope === 'period' ? f.from : d.month,
        to: f.scope === 'period' ? f.to : d.month,
      };
      const next = {
        ...d,
        decisions: [...d.decisions, decision],
        includeCards: d.index === 0 ? !!f.cards : d.includeCards,
      };
      if (last) {
        await commitExpenseDelete(next);
        expenseDeleteDraft = null;
      } else {
        expenseDeleteDraft = { ...next, index: d.index + 1 };
        nextExpenseDeleteStep();
      }
    },
    last ? 'Confirmar exclusão' : 'Próxima recorrência'
  );
  expenseScopeChanged();
}
function removeExpenseCatalog(id) {
  const t = S.templates.find((t) => t.id === id);
  if (!t || t.expenseDeleted) return;
  modal(
    'Excluir do cadastro padrão',
    `<p>Excluir <b>${esc(t.name)}</b> da biblioteca?</p><p>Os lançamentos existentes nos meses serão preservados e poderão ser excluídos manualmente no planejamento.</p>${t.recurring ? '<p>A programação recorrente será encerrada. Ocorrências já previstas no período cadastrado serão preservadas como lançamentos individuais.</p>' : ''}<p>Um backup criptografado será criado.</p>`,
    async () => {
      await archiveExpenseCatalog(id);
    },
    'Excluir cadastro'
  );
}
async function archiveExpenseCatalog(id) {
  const next = structuredClone(S),
    model = next.templates.find((t) => t.id === id);
  if (!model || model.expenseDeleted) return;
  const defs = expenseSeries().filter((s) => s.templateId === id);
  const months = new Set([
    month,
    ...[-2, -1, 1, 2].map((n) => shift(month, n)),
    ...S.cycles.map((c) => c.date.slice(0, 7)),
    ...S.entries.map((e) => e.date.slice(0, 7)),
  ]);
  for (const s of defs) {
    if (s.end) {
      let m = s.start,
        count = 0;
      while (m <= s.end) {
        if (++count > 600)
          throw Error(
            'Recorrência superior a 600 meses. Ajuste o período antes de excluir o cadastro.'
          );
        months.add(m);
        m = shift(m, 1);
      }
    }
  }
  const preserved = [];
  for (const m of months)
    preserved.push(...expenseRows(m).filter((e) => defs.some((s) => s.key === e.expenseSeriesKey)));
  for (const e of preserved) {
    if (!next.entries.some((x) => x.id === e.id)) {
      const copy = { ...e };
      delete copy.virtual;
      next.entries.push(copy);
    }
  }
  const preservedIds = new Set(preserved.map((e) => e.id));
  for (const e of next.entries) {
    if (
      e.templateId === id ||
      preservedIds.has(e.id) ||
      defs.some((s) => e.expenseSeriesKey === s.key)
    ) {
      e.recurring = false;
      delete e.expenseSeriesKey;
      delete e.expenseKey;
      delete e.expenseMonth;
      delete e.templateId;
    }
  }
  next.expenseSchedules = (next.expenseSchedules || []).filter((s) => s.templateId !== id);
  model.recurring = false;
  model.expenseDeleted = true;
  const result = await window.horizon.destructiveSave(next, revision);
  S = next;
  revision = result.revision;
  render();
  notify('Cadastro excluído. Lançamentos dos meses preservados.');
}
