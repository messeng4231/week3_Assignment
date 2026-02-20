require('dotenv').config()

const express = require('express');
const cors = require('cors')
const logRequest = require('./middleware/logger.js')
const validateTodo = require('./middleware/validator.js');
const validateTodoPatch =require('./middleware/validatePatch.js')
const { trace } = require('joi');
const errorhandler = require('./middleware/errorHandler.js')
const app = express();

app.use(express.json()); // Parse JSON bodies
app.use(cors('*'))

app.use(logRequest)

let todos = [
  { id: 1, task: 'Learn Node.js', completed: false },
  { id: 2, task: 'Build CRUD API', completed: false },
  { id: 3, task: 'Learn Javasript', completed: true },
  { id: 4, task: 'Build React App', completed: true }
];



// GET All – Read
app.get('/todos', (req, res, next) => {
    res.status(200).json(todos); // Send array as JSON
    next()
});

// POST New – Create
app.post('/todos', validateTodo, (req, res, next) => {
  try {
    const { task, completed } = req.body;
  
    if (typeof task !== 'string' || task.trim() === '') {
      return res
        .status(400)
        .json({message: 'Task is required and must be a non empty string'});
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
      return res
        .status(400)
        .json({error: 'Completed must be a boolean value'})
    }
    
    const newTodo = { id: todos.length + 1, ...req.body }; // Auto-ID
    todos.push(newTodo);
    res.status(201).json(newTodo); // Echo back
  } catch (error) {
    next(error)
  }

});

// GET a single Todo 
app.get('/todos/:id', (req, res, next) => {
  const id = parseInt(req.params.id)
    if(isNaN(id)) {
      throw new Error('Invalid ID')
    }
    const todo = todos.find((t) => t.id === id) 

    if (!todo) {
      return res.status(404).json({ Message: 'Todo not found'});
    }
    res.status(200).json(todo)
  
    next()
  })


// PATCH Update – Partial
app.patch('/todos/:id', validateTodoPatch, (req, res, next) => {
  try {
    const todo = todos.find((t) => t.id === parseInt(req.params.id)); // Array.find()
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    Object.assign(todo, req.body); // Merge: e.g., {completed: true}
    res.status(200).json(todo);
  } catch (error) {

    next(error)
  }
});

// DELETE Remove
app.delete('/todos/:id', (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const initialLength = todos.length;
    todos = todos.filter((t) => t.id !== id); // Array.filter() – non-destructive
    if (todos.length === initialLength)
    return res.status(404).json({ error: 'Not found' });
    res.status(204).send(); // Silent success
  } catch (error) {
    
    next(error)
  }
});

// app.get('/todos/completed', (req, res) => {
//   const completed = todos.filter((t) => t.completed);
//   res.json(completed); // Custom Read!
// });

// GET Active Todos (not completed)
app.get('/todos/active', (req, res, next) => {
  
    const activeTodos = todos.filter((t) => !t.completed);
    res.status(200).json(activeTodos);
  
    next()
  });


app.use(errorhandler) 
  

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
