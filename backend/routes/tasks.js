const express = require('express');
const Task = require('../models/Task');
const router = express.Router();

// Middleware to check if user is authenticated
const authMiddleware = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ success: false, message: 'Please login first' });
  }
  next();
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Apply auth middleware to all routes
router.use(authMiddleware);

// Create a task
router.post('/', asyncHandler(async (req, res) => {
  const { title, description, priority, status, dueDate } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Task title is required'
    });
  }

  const task = new Task({
    title,
    description,
    priority,
    status: status || 'pending',
    dueDate,
    userId: req.session.userId
  });

  await task.save();

  return res.status(201).json({
    success: true,
    message: 'Task created successfully',
    task
  });
}));

// Get all tasks for current user
router.get('/', asyncHandler(async (req, res) => {
  const { status, priority, sort } = req.query;

  // Build filter object
  const filter = { userId: req.session.userId };

  if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  // Fetch tasks with sorting
  let query = Task.find(filter);

  if (sort === 'dueDate') {
    query = query.sort({ dueDate: 1 });
  } else if (sort === 'priority') {
    query = query.sort({ priority: -1 });
  } else {
    query = query.sort({ createdAt: -1 });
  }

  const tasks = await query;

  return res.status(200).json({
    success: true,
    count: tasks.length,
    tasks
  });
}));

// Get a single task
router.get('/:id', asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,
    userId: req.session.userId
  });

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  return res.status(200).json({
    success: true,
    task
  });
}));

// Update a task
router.put('/:id', asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  const task = await Task.findOne({
    _id: req.params.id,
    userId: req.session.userId
  });

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  // Update fields if provided
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();

  return res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    task
  });
}));

// Delete a task
router.delete('/:id', asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    userId: req.session.userId
  });

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Task deleted successfully'
  });
}));

module.exports = router;