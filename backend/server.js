const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const todosFile = path.join(__dirname, 'todos.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

function readTodos() {
  try {
    return JSON.parse(fs.readFileSync(todosFile, 'utf8'));
  } catch (error) {
    return [];
  }
}

function writeTodos(todos) {
  fs.writeFileSync(todosFile, JSON.stringify(todos, null, 2));
}

app.get('/api/todos', (req, res) => {
  res.json(readTodos());
});

app.post('/api/todos', (req, res) => {
  const title = String(req.body.title || '').trim();

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const todos = readTodos();
  const todo = {
    id: Date.now().toString(),
    title,
    completed: false,
  };

  todos.push(todo);
  writeTodos(todos);
  res.status(201).json(todo);
});

app.put('/api/todos/:id', (req, res) => {
  const todos = readTodos();
  const todo = todos.find((item) => item.id === req.params.id);

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  todo.completed = Boolean(req.body.completed);

  if (req.body.title) {
    todo.title = String(req.body.title).trim();
  }

  writeTodos(todos);
  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const todos = readTodos();
  const filteredTodos = todos.filter((item) => item.id !== req.params.id);

  if (filteredTodos.length === todos.length) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  writeTodos(filteredTodos);
  res.status(204).send();
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
