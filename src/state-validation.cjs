'use strict';
const ID = /^[a-zA-Z0-9:_-]{1,200}$/;
const MONEY_MAX = Math.floor(Number.MAX_SAFE_INTEGER / 100);
const idFields = new Set([
  'id',
  'goal',
  'card',
  'templateId',
  'bankId',
  'defaultBankId',
  'salaryKey',
  'scheduleId',
  'seriesId',
  'expenseSeriesKey',
  'expenseKey',
  'installmentGroupId',
]);
const dayDates = new Set(['date', 'planningDate', 'realizedDate']);
const monthDates = new Set([
  'start',
  'end',
  'from',
  'to',
  'invoiceMonth',
  'expenseMonth',
  'installmentFirstMonth',
]);
const amounts = new Set([
  'value',
  'actual',
  'target',
  'limit',
  'total',
  'installmentTotal',
  'planned',
  'balance',
  'openingBalance',
  'adjustment',
]);
const signed = new Set(['balance', 'openingBalance', 'adjustment']);
function validDate(s, month = false) {
  if (typeof s !== 'string' || !(month ? /^\d{4}-\d{2}$/ : /^\d{4}-\d{2}-\d{2}$/).test(s))
    return false;
  const [y, m, d] = s.split('-').map(Number);
  return (
    y >= 1900 &&
    y <= 2199 &&
    m >= 1 &&
    m <= 12 &&
    (month || (d >= 1 && d <= new Date(Date.UTC(y, m, 0)).getUTCDate()))
  );
}
function fail(path, message) {
  throw Error('Dados inválidos em ' + path + ': ' + message + '. Nenhum registro foi alterado.');
}
function numberValue(value, path) {
  if (typeof value === 'string' && /^-?\d+(?:\.\d+)?$/.test(value)) value = Number(value);
  if (typeof value !== 'number' || !Number.isFinite(value)) fail(path, 'informe um número válido');
  return value;
}
function validateData(state) {
  function visit(object, path = 'base', depth = 0) {
    if (depth > 30) fail(path, 'estrutura muito profunda');
    if (!object || typeof object !== 'object') return;
    if (Array.isArray(object)) {
      if (object.length > 100000) fail(path, 'coleção grande demais');
      object.forEach((x, i) => visit(x, path + '[' + i + ']', depth + 1));
      return;
    }
    for (const [key, original] of Object.entries(object)) {
      const p = path + '.' + key;
      let value = original;
      if (typeof value === 'string' && value.length > 100000) fail(p, 'texto grande demais');
      if (
        idFields.has(key) &&
        value != null &&
        value !== '' &&
        (typeof value !== 'string' || !ID.test(value))
      )
        fail(p, 'identificador inválido');
      if (
        (dayDates.has(key) || monthDates.has(key)) &&
        value != null &&
        value !== '' &&
        !validDate(value, monthDates.has(key))
      )
        fail(p, 'data inválida');
      if (amounts.has(key) && value != null && value !== '') {
        value = numberValue(value, p);
        if (Math.abs(value) > MONEY_MAX || !Number.isSafeInteger(Math.round(value * 100)))
          fail(p, 'valor fora da precisão segura em centavos');
        if (!signed.has(key) && value < 0)
          fail(p, 'este campo representa um valor positivo; use o tipo entrada ou saída');
        object[key] = value;
      }
      if (['day', 'close', 'due', 'planningDay'].includes(key) && value != null && value !== '') {
        value = numberValue(value, p);
        if (!Number.isInteger(value) || value < 1 || value > 31)
          fail(p, 'dia deve estar entre 1 e 31');
        object[key] = value;
      }
      if (['installmentCount', 'installmentNumber'].includes(key) && value != null) {
        value = numberValue(value, p);
        if (!Number.isInteger(value) || value < 1 || value > 120)
          fail(p, 'parcelas devem estar entre 1 e 120');
        object[key] = value;
      }
      if (['name', 'category'].includes(key) && (typeof value !== 'string' || value.length > 500))
        fail(p, 'texto inválido');
      if (
        ['recurring', 'excluded', 'archived', 'expenseDeleted'].includes(key) &&
        typeof value !== 'boolean'
      )
        fail(p, 'marcação inválida');
      if (key === 'paid' && typeof value !== 'boolean' && !Array.isArray(value))
        fail(p, 'marcação inválida');
      if (key === 'parts' && (!Array.isArray(value) || value.length > 31))
        fail(p, 'dias de recebimento inválidos');
      if (
        ['colors'].includes(key) &&
        (!Array.isArray(value) ||
          value.length !== 2 ||
          !value.every((c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)))
      )
        fail(p, 'cores inválidas');
      if (
        key === 'theme' &&
        (typeof value !== 'string' ||
          !['black', 'orange', 'purple', 'red', 'wine', 'yellow', 'blue', 'green', 'teal'].includes(
            value
          ))
      )
        fail(p, 'tema inválido');
      visit(object[key], p, depth + 1);
    }
    if (object.start && object.end && object.start > object.end)
      fail(path, 'o fim precisa ser igual ou posterior ao início');
    if (object.from && object.to && object.from > object.to) fail(path, 'período invertido');
    if (object.installmentNumber > object.installmentCount)
      fail(path, 'número da parcela maior que a quantidade');
  }
  visit(state);
  for (const key of [
    'cycles',
    'entries',
    'templates',
    'cards',
    'purchases',
    'goals',
    'contributions',
    'withdrawals',
    'banks',
    'incomeSchedules',
  ]) {
    if (state[key] === undefined) continue;
    if (!Array.isArray(state[key])) fail(key, 'coleção inválida');
    const ids = new Set();
    for (const [index, row] of state[key].entries()) {
      const p = key + '[' + index + ']';
      if (
        !row ||
        typeof row !== 'object' ||
        Array.isArray(row) ||
        typeof row.id !== 'string' ||
        !ID.test(row.id)
      )
        fail(p, 'registro sem identificador válido');
      if (ids.has(row.id)) fail(p, 'identificador duplicado');
      ids.add(row.id);
      if (key === 'entries' && !['income', 'expense'].includes(row.kind))
        fail(p, 'tipo de lançamento inválido');
      if (
        ['entries', 'contributions', 'withdrawals'].includes(key) &&
        row.paid !== undefined &&
        typeof row.paid !== 'boolean'
      )
        fail(p, 'confirmação inválida');
      if (['cycles', 'entries', 'contributions'].includes(key) && !validDate(row.date))
        fail(p, 'data obrigatória inválida');
      if (
        ['entries', 'templates', 'purchases', 'contributions', 'withdrawals'].includes(key) &&
        typeof row.value !== 'number'
      )
        fail(p, 'valor obrigatório inválido');
      if (
        [
          'entries',
          'templates',
          'cards',
          'goals',
          'withdrawals',
          'incomeSchedules',
          'banks',
        ].includes(key) &&
        (typeof row.name !== 'string' || !row.name.trim())
      )
        fail(p, 'nome obrigatório');
      if (key === 'cards') {
        if (typeof row.limit !== 'number' || row.limit < 0) fail(p, 'limite inválido');
        if (
          row.paid !== undefined &&
          (!Array.isArray(row.paid) || !row.paid.every((m) => validDate(m, true)))
        )
          fail(p, 'competências pagas inválidas');
        for (const field of ['invoiceBudgets', 'bankByDate']) {
          if (
            row[field] !== undefined &&
            (!row[field] || typeof row[field] !== 'object' || Array.isArray(row[field]))
          )
            fail(p, 'mapa de faturas inválido');
        }
        for (const [m, b] of Object.entries(row.invoiceBudgets || {}))
          if (
            !validDate(m, true) ||
            !b ||
            !validDate(b.date) ||
            b.date.slice(0, 7) !== m ||
            typeof b.value !== 'number'
          )
            fail(p, 'orçamento mensal inválido');
        for (const [d, id] of Object.entries(row.bankByDate || {}))
          if (!validDate(d) || typeof id !== 'string' || (id && !ID.test(id)))
            fail(p, 'banco da fatura inválido');
      }
      if (
        key === 'goals' &&
        (typeof row.target !== 'number' ||
          row.target < 0 ||
          !validDate(row.start, true) ||
          !validDate(row.end, true))
      )
        fail(p, 'objetivo ou período inválido');
      if (['contributions', 'withdrawals'].includes(key) && (!row.goal || !ID.test(row.goal)))
        fail(p, 'meta inválida');
      if (key === 'purchases' && (!row.card || !ID.test(row.card))) fail(p, 'cartão inválido');
      if (key === 'incomeSchedules') {
        if (!validDate(row.start, true) || !Array.isArray(row.parts) || !row.parts.length)
          fail(p, 'programação inválida');
        const days = new Set();
        for (const part of row.parts) {
          if (
            !part ||
            !Number.isInteger(part.day) ||
            part.day < 1 ||
            part.day > 31 ||
            typeof part.value !== 'number' ||
            days.has(part.day)
          )
            fail(p, 'dia ou valor de recebimento inválido');
          days.add(part.day);
        }
      }
    }
  }
  if (!state.categories.every((c) => typeof c === 'string' && c.trim() && c.length <= 500))
    fail('categories', 'categorias inválidas');
  for (const key of ['expenseSchedules', 'imports'])
    if (state[key] !== undefined && !Array.isArray(state[key])) fail(key, 'coleção inválida');
  for (const row of state.expenseSchedules || [])
    if (
      !row ||
      typeof row.key !== 'string' ||
      !ID.test(row.key) ||
      !validDate(row.start, true) ||
      !Number.isInteger(row.day) ||
      row.day < 1 ||
      row.day > 31 ||
      typeof row.value !== 'number'
    )
      fail('expenseSchedules', 'programação inválida');
  if (
    state.expenseRecurrenceRules !== undefined &&
    (!state.expenseRecurrenceRules ||
      typeof state.expenseRecurrenceRules !== 'object' ||
      Array.isArray(state.expenseRecurrenceRules))
  )
    fail('expenseRecurrenceRules', 'regras inválidas');
  for (const [key, rule] of Object.entries(state.expenseRecurrenceRules || {}))
    if (
      !ID.test(key) ||
      !rule ||
      (rule.all !== undefined && typeof rule.all !== 'boolean') ||
      (rule.ranges !== undefined &&
        (!Array.isArray(rule.ranges) ||
          !rule.ranges.every((r) => r && validDate(r.from, true) && validDate(r.to, true))))
    )
      fail('expenseRecurrenceRules', 'regra inválida');
  for (const row of state.imports || [])
    if (!row || !Array.isArray(row.notes) || !row.notes.every((x) => typeof x === 'string'))
      fail('imports', 'histórico inválido');
  return state;
}
module.exports = { validateData, validDate, MONEY_MAX };
