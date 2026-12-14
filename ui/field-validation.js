function showFieldError(input, message) {
  input.setCustomValidity(message || '');
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  let note = document.getElementById(input.id + '-error');
  if (!note) {
    note = document.createElement('small');
    note.id = input.id + '-error';
    note.className = 'field-error';
    note.setAttribute('role', 'status');
    (input.closest('.date-control') || input).after(note);
  }
  note.textContent = message || '';
  note.hidden = !message;
  if (message) input.setAttribute('aria-describedby', note.id);
  else input.removeAttribute('aria-describedby');
}
function showFormError(message) {
  const form = document.querySelector('#form');
  if (!form) return;
  let note = form.querySelector('.form-error');
  if (!note) {
    note = document.createElement('p');
    note.className = 'form-error';
    note.setAttribute('role', 'alert');
    form.querySelector('.actions')?.before(note);
  }
  note.textContent = message || '';
  note.hidden = !message;
}
function validateInput(input, complete = false) {
  if (input.disabled || !input.matches('input')) return true;
  let message = '';
  input.setCustomValidity('');
  if (input.dataset.date) {
    const digits = input.value.replace(/\D/g, '').length,
      ready = digits === (input.dataset.date === 'month' ? 6 : 8);
    if ((complete || ready) && input.value && parseDate(input.value, input.dataset.date) === null)
      message =
        'Data inválida. Use ' + (input.dataset.date === 'month' ? 'MM/AAAA.' : 'DD/MM/AAAA.');
    if (complete && input.required && !input.value) message = 'Preencha esta data.';
  } else if (input.type === 'number') {
    if (input.validity.badInput) message = 'Informe um número válido.';
    else if (input.value) {
      const n = Number(input.value);
      if (!Number.isFinite(n) || !Number.isSafeInteger(Math.round(n * 100)))
        message = 'Valor fora da precisão segura.';
      else if (input.min !== '' && n < Number(input.min))
        message = 'Valor inválido. O mínimo é ' + input.min + '.';
      else if (input.max !== '' && n > Number(input.max))
        message = 'Valor inválido. O máximo é ' + input.max + '.';
      else if (input.validity.stepMismatch) message = 'Informe um valor válido para este campo.';
    } else if (complete && input.required) message = 'Preencha este valor.';
  } else if (complete && input.required && !input.value.trim()) message = 'Preencha este campo.';
  if (!input.id) input.id = 'validation-' + crypto.randomUUID();
  showFieldError(input, message);
  return !message;
}
document.addEventListener(
  'input',
  (e) => {
    if (e.target.matches('input')) {
      validateInput(e.target);
      showFormError('');
    }
  },
  false
);
document.addEventListener(
  'blur',
  (e) => {
    if (e.target.matches('input') && (e.target.value || e.target.validity.badInput)) validateInput(e.target, true);
  },
  true
);
document.addEventListener(
  'invalid',
  (e) => {
    if (e.target.matches('input')) {
      e.preventDefault();
      validateInput(e.target, true);
      if (!e.target.validationMessage) showFieldError(e.target, 'Confira este campo.');
      showFormError('Confira os campos destacados em vermelho.');
    }
  },
  true
);
