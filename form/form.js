const form = document.getElementById('contactForm');
const success = document.getElementById('formSuccess');

const rules = {
  name: (v) => v.trim().length >= 2 ? '' : 'Please enter at least 2 characters.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.',
  message: (v) => v.trim().length >= 10 ? '' : 'Message must be at least 10 characters.'
};

function showError(field, message) {
  const row = field.closest('.form-row');
  const error = row.querySelector('.form-error');
  if (message) {
    row.classList.add('is-invalid');
    field.classList.add('is-invalid');
    error.textContent = message;
  } else {
    row.classList.remove('is-invalid');
    field.classList.remove('is-invalid');
    error.textContent = '';
  }
}

form.addEventListener('input', (e) => {
  const field = e.target;
  if (rules[field.name]) {
    showError(field, rules[field.name](field.value));
  }
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  let valid = true;

  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    const message = rules[name](field.value);
    showError(field, message);
    if (message) valid = false;
  });

  if (valid) {
    success.classList.add('is-visible');
    form.reset();
    setTimeout(() => { success.classList.remove('is-visible'); }, 4000);
  } else {
    success.classList.remove('is-visible');
  }
});
