const express = require('express');
const { body } = require('express-validator');
const {
  getTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  addComment,
} = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const { requireProjectMember, requireProjectAdmin } = require('../middleware/projectAuth');

const router = express.Router({ mergeParams: true });

router.use(authenticate);

// All task routes require project membership
router.get('/:projectId/tasks', requireProjectMember, getTasks);

router.post(
  '/:projectId/tasks',
  requireProjectMember,
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('description').optional().trim(),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Invalid priority'),
    body('dueDate').optional().isISO8601().withMessage('Invalid date format'),
  ],
  createTask
);

router.get('/:projectId/tasks/:taskId', requireProjectMember, getTask);

router.put(
  '/:projectId/tasks/:taskId',
  requireProjectMember,
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'DONE']).withMessage('Invalid status'),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Invalid priority'),
    body('dueDate').optional().isISO8601().withMessage('Invalid date format'),
  ],
  updateTask
);

router.delete('/:projectId/tasks/:taskId', requireProjectAdmin, deleteTask);

router.post('/:projectId/tasks/:taskId/comments', requireProjectMember, addComment);

module.exports = router;
