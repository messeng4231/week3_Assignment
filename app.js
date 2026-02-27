require('dotenv').config()

const express = require('express');
const cors = require('cors');
const logRequest = require('./middleware/logger.js')
const validateTodo = require('./middleware/validator.js');
const validateTodoPatch =require('./middleware/validatePatch.js');
const errorhandler = require('./middleware/errorHandler.js');
const connectDB = require('./database/db.js');
const Todo = require('./models/todoModel.js')

const app = express();

app.use(express.json()); // Parse JSON bodies
app.use(cors('*'));

connectDB();

app.use(logRequest)

// GET All – Read
app.get('/todos', async (req, res, next) => {

  const todos = await Todo.find({})
  res.status(200).json(todos); // Send array as JSON
  next()
});


// POST New – Create
app.post('/todos', validateTodo, async (req, res, next) => {
  try {
    const {task, completed} = req.body

    const newTodo = new Todo({
    task,
    completed
  });

  await newTodo.save()

    res.status(201).json(newTodo); // Echo back
  } catch (error) {
    next(error)
  }
});

// // Completed Todo
// app.get('/todos/completed', async (req, res, next) => {
//   try {
//     const completed = await Todo.find({completed: true})
//     res.json(completed); // Custom Read!
//   } catch (error) {
//     next(error)
//   }
// });

app.get('/todos', async (req, res, next) => {
  try {
    const { completed } = req.query;

    let filter = {};

    if (completed !== undefined) {
      filter.completed = completed === 'true';
    }

    const todos = await Todo.find(filter);

    res.json(todos);
  } catch (error) {
    next(error);
  }
});

// GET a single Todo 
app.get('/todos/:id', async (req, res, next) => {
  try {
    const todo = await Todo.findById(req.params.id)

    if (!todo) {
      return res.status(404).json({ Message: 'Todo not found'});
    }

    res.status(200).json(todo)
  } catch (error) {
    next(error)
  }
});


// PATCH Update – Partial
app.patch('/todos/:id', validateTodoPatch, async (req, res, next) => {
  try {
    const todo = await Todo.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    })

    if (!todo) {
      return res.status(404).json({ Message: 'Todo not found'});
    }
      res.status(200).json(todo)
    } catch (error) {
    next(error)
  }
});


// DELETE Remove
app.delete('/todos/:id', async(req, res, next) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id)

    if (!todo) {
      return res.status(404).json({ Message: 'Todo not found'});
    }
    res.status(200).json({message: `Todo ${req.params.id} deleted`})
  } catch (error) {
    next(error)
  }
});



app.use(errorhandler) 
  

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
