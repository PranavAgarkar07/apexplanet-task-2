const STORAGE_KEY = 'task2-todos';

const form = document.getElementById('todoForm');
const input = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const charCount = document.getElementById('charCount');
const list = document.getElementById('todoList');
const empty = document.getElementById('todoEmpty');
const clearDoneBtn = document.getElementById('clearDone');
const filters = document.querySelectorAll('.filter');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const toastAction = document.getElementById('toastAction');

const counts = {
  all: document.querySelector('[data-count="all"]'),
  active: document.querySelector('[data-count="active"]'),
  done: document.querySelector('[data-count="done"]')
};

const emptyMessages = {
  all: 'No tasks yet. Add one above.',
  active: 'No active tasks. Everything is done.',
  done: 'No completed tasks. Get to work.'
};

let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let currentFilter = 'all';
let editingId = null;
let deleteTimer = null;

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return mins + 'm ago';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + 'h ago';
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'yesterday';
  if (days < 30) return days + 'd ago';
  return new Date(ts).toLocaleDateString();
}

function updateCounts() {
  counts.all.textContent = todos.length;
  counts.active.textContent = todos.filter(t => !t.done).length;
  counts.done.textContent = todos.filter(t => t.done).length;
}

function visibleTodos() {
  if (currentFilter === 'active') return todos.filter(t => !t.done);
  if (currentFilter === 'done') return todos.filter(t => t.done);
  return todos;
}

function startEdit(id) {
  if (editingId !== null) cancelEdit();
  editingId = id;
  render();
  const input = document.querySelector(`.todo-text[data-id="${id}"]`);
  if (input) {
    input.focus();
    const len = input.value.length;
    input.setSelectionRange(len, len);
  }
}

function commitEdit(id, value) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;
  const text = value.trim();
  if (text) {
    todo.text = text;
    save();
  }
  editingId = null;
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

function render() {
  const items = visibleTodos();

  list.innerHTML = '';
  items.forEach((todo, i) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' is-done' : '');
    li.dataset.id = todo.id;
    li.style.animationDelay = (i * 30) + 'ms';

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.className = 'todo-check';
    check.checked = todo.done;
    check.addEventListener('change', () => toggle(todo.id));

    const star = document.createElement('button');
    star.className = 'todo-star' + (todo.priority ? ' is-priority' : '');
    star.setAttribute('aria-label', todo.priority ? 'Remove priority' : 'Mark priority');
    star.innerHTML = '<i class="fa-solid fa-star"></i>';
    star.addEventListener('click', () => togglePriority(todo.id));

    const body = document.createElement('div');
    body.className = 'todo-body';

    const text = document.createElement(editingId === todo.id ? 'input' : 'span');
    text.className = 'todo-text' + (editingId === todo.id ? ' is-editing' : '');
    text.dataset.id = todo.id;
    text.textContent = todo.text;
    if (editingId === todo.id) {
      text.value = todo.text;
      text.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') commitEdit(todo.id, text.value);
        if (e.key === 'Escape') cancelEdit();
      });
      text.addEventListener('blur', () => {
        setTimeout(() => { if (editingId === todo.id) commitEdit(todo.id, text.value); }, 100);
      });
    } else {
      text.addEventListener('dblclick', () => startEdit(todo.id));
    }

    const time = document.createElement('span');
    time.className = 'todo-time';
    time.textContent = timeAgo(todo.created);

    body.append(text, time);

    const del = document.createElement('button');
    del.className = 'todo-delete';
    del.setAttribute('aria-label', 'Delete task');
    del.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
    del.addEventListener('click', () => remove(todo.id));

    li.append(check, star, body, del);
    list.appendChild(li);
  });

  empty.textContent = emptyMessages[currentFilter];
  empty.classList.toggle('is-visible', items.length === 0);
  updateCounts();
}

function add(text) {
  todos.unshift({
    id: Date.now() + Math.random(),
    text: text.trim(),
    done: false,
    priority: false,
    created: Date.now()
  });
  save();
  render();
}

function toggle(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.done = !todo.done;
    save();
    render();
  }
}

function togglePriority(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.priority = !todo.priority;
    if (todo.priority) {
      const idx = todos.indexOf(todo);
      todos.splice(idx, 1);
      todos.unshift(todo);
    }
    save();
    render();
  }
}

function remove(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  const removed = { ...todo };
  todos = todos.filter(t => t.id !== id);
  save();
  render();

  const undone = { id: removed.id, text: removed.text };
  toastMessage.textContent = 'Task deleted.';
  toastAction.textContent = 'Undo';
  toast.classList.add('is-visible');

  clearTimeout(deleteTimer);
  toastAction.onclick = () => {
    todos.push(removed);
    save();
    render();
    toast.classList.remove('is-visible');
  };
  deleteTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 4000);
}

function updateAddBtn() {
  const text = input.value.trim();
  addBtn.disabled = text.length === 0;
  const len = input.value.length;
  if (len > 0) {
    const remaining = 120 - len;
    charCount.textContent = remaining + ' remaining';
    charCount.className = 'todo-count' + (remaining <= 15 ? ' is-near' : '');
  } else {
    charCount.textContent = '';
    charCount.className = 'todo-count';
  }
}

input.addEventListener('input', updateAddBtn);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (addBtn.disabled) return;
  const text = input.value.trim();
  if (text) {
    add(text);
    input.value = '';
    updateAddBtn();
    input.focus();

    addBtn.classList.add('is-success');
    addBtn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
    setTimeout(() => {
      addBtn.classList.remove('is-success');
      addBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add';
    }, 900);
  }
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    input.value = '';
    updateAddBtn();
    input.blur();
  }
});

clearDoneBtn.addEventListener('click', () => {
  const done = todos.filter(t => t.done);
  if (done.length === 0) return;
  todos = todos.filter(t => !t.done);
  save();
  render();

  toastMessage.textContent = done.length + ' completed task' + (done.length > 1 ? 's' : '') + ' cleared.';
  toastAction.textContent = 'Undo';
  toast.classList.add('is-visible');

  clearTimeout(deleteTimer);
  toastAction.onclick = () => {
    todos.push(...done);
    save();
    render();
    toast.classList.remove('is-visible');
  };
  deleteTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 4000);
});

filters.forEach((btn) => {
  btn.addEventListener('click', () => {
    filters.forEach(b => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    currentFilter = btn.dataset.filter;
    render();
  });
});

render();
