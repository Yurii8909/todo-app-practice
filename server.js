const express = require('express');
const path = require('path');
const Joi = require('joi');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Правильная настройка статических файлов
app.use(express.static(path.join(__dirname, 'public')));

// Set view engine
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// In-memory storage for tasks
let tasks = [
  { id: 1, title: 'Вивчити Express.js', completed: false },
  { id: 2, title: 'Створити To-Do додаток', completed: true }
];

// Joi validation schema
const taskSchema = Joi.object({
  title: Joi.string()
    .min(3)
    .max(100)
    .required()
    .messages({
      'string.min': 'Назва задачі повинна містити мінімум 3 символи',
      'string.max': 'Назва задачі повинна містити максимум 100 символів',
      'string.empty': 'Назва задачі обовʼязкова',
      'any.required': 'Назва задачі обовʼязкова'
    })
});

// Routes
app.get('/', (req, res) => {
  res.render('tasks', { tasks });
});

// API Routes
// GET all tasks
app.get('/api/tasks', (req, res) => {
  res.json({
    success: true,
    data: tasks,
    message: 'Завдання успішно отримані'
  });
});

// POST new task
app.post('/api/tasks', (req, res) => {
  const { error, value } = taskSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message,
      error: error.details[0]
    });
  }

  const newTask = {
    id: tasks.length + 1,
    title: value.title,
    completed: false
  };

  tasks.push(newTask);

  res.status(201).json({
    success: true,
    data: newTask,
    message: 'Завдання успішно створене'
  });
});

// PUT update task
app.put('/api/tasks/:id', (req, res) => {
  const { error, value } = taskSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message,
      error: error.details[0]
    });
  }

  const taskId = parseInt(req.params.id);
  const task = tasks.find(t => t.id === taskId);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Завдання не знайдено'
    });
  }

  task.title = value.title;
  task.completed = req.body.completed || task.completed;

  res.json({
    success: true,
    data: task,
    message: 'Завдання успішно оновлене'
  });
});

// DELETE task
app.delete('/api/tasks/:id', (req, res) => {
  const taskId = parseInt(req.params.id);
  const taskIndex = tasks.findIndex(t => t.id === taskId);

  if (taskIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Завдання не знайдено'
    });
  }

  tasks.splice(taskIndex, 1);

  res.json({
    success: true,
    message: 'Завдання успішно видалене'
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущено на http://localhost:${PORT}`);
});