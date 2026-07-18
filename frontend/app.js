const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');

let todos = [];
let editingId = null;

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadTodos() {
  try {
    const saved = localStorage.getItem('simple-todo-app');
    todos = saved ? JSON.parse(saved) : [];
  } catch (error) {
    todos = [];
  }

  renderTodos();
}

function saveTodos() {
  localStorage.setItem('simple-todo-app', JSON.stringify(todos));
}

function renderTodos() {
  list.innerHTML = '';

  if (!todos.length) {
    list.innerHTML = '<li class="empty">No tasks yet. Add one above.</li>';
    return;
  }

  todos.forEach((todo) => {
    const item = document.createElement('li');
    item.className = 'todo-item';

    if (todo.completed) {
      item.classList.add('completed');
    }

    if (editingId === todo.id) {
      item.innerHTML = `
        <div class="todo-main">
          <input class="edit-input" value="${escapeHtml(todo.title)}" />
        </div>
        <div class="actions">
          <button class="save-btn" data-action="save-edit" data-id="${todo.id}">Save</button>
          <button data-action="cancel-edit" data-id="${todo.id}">Cancel</button>
        </div>
      `;
    } else {
      item.innerHTML = `
        <div class="todo-main">
          <label class="todo-label">
            <input type="checkbox" class="todo-checkbox" data-action="toggle" data-id="${todo.id}" ${todo.completed ? 'checked' : ''} />
            <span class="todo-text ${todo.completed ? 'completed' : ''}">${escapeHtml(todo.title)}</span>
          </label>
        </div>
        <div class="actions">
          <button class="edit-btn" data-action="edit" data-id="${todo.id}">Edit</button>
          <button class="delete-btn" data-action="delete" data-id="${todo.id}">Delete</button>
        </div>
      `;
    }

    list.appendChild(item);
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = input.value.trim();
  if (!title) return;

  todos.unshift({
    id: Date.now().toString(),
    title,
    completed: false,
  });

  saveTodos();
  input.value = '';
  renderTodos();
});

list.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === 'delete') {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    renderTodos();
    return;
  }

  if (action === 'edit') {
    editingId = id;
    renderTodos();
    const inputBox = list.querySelector('.edit-input');
    if (inputBox) {
      inputBox.focus();
      inputBox.select();
    }
    return;
  }

  if (action === 'cancel-edit') {
    editingId = null;
    renderTodos();
    return;
  }

  if (action === 'save-edit') {
    const item = button.closest('li');
    const editInput = item?.querySelector('.edit-input');
    const newTitle = editInput?.value.trim();

    if (newTitle) {
      todos = todos.map((todo) => (todo.id === id ? { ...todo, title: newTitle } : todo));
      saveTodos();
    }

    editingId = null;
    renderTodos();
  }
});

list.addEventListener('change', (event) => {
  if (event.target.matches('.todo-checkbox')) {
    const id = event.target.dataset.id;
    todos = todos.map((todo) => (todo.id === id ? { ...todo, completed: event.target.checked } : todo));
    saveTodos();
    renderTodos();
  }
});

list.addEventListener('keydown', (event) => {
  if (event.target.matches('.edit-input') && event.key === 'Enter') {
    event.preventDefault();
    const button = event.target.closest('li')?.querySelector('.save-btn');
    if (button) {
      button.click();
    }
  }
});

loadTodos();
