const express = require('express');
const { body } = require('express-validator');
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getMembers,
} = require('../controllers/projectController');
const { authenticate } = require('../middleware/auth');
const { requireProjectMember, requireProjectAdmin } = require('../middleware/projectAuth');

const router = express.Router();

router.use(authenticate);

router.get('/', getProjects);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Project name is required'),
    body('description').optional().trim(),
  ],
  createProject
);

router.get('/:id', requireProjectMember, getProject);

router.put(
  '/:id',
  requireProjectAdmin,
  [
    body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty'),
    body('status').optional().isIn(['ACTIVE', 'ARCHIVED']).withMessage('Invalid status'),
  ],
  updateProject
);

router.delete('/:id', requireProjectAdmin, deleteProject);

router.get('/:id/members', requireProjectMember, getMembers);

router.post(
  '/:id/members',
  requireProjectAdmin,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('role').optional().isIn(['ADMIN', 'MEMBER']).withMessage('Role must be ADMIN or MEMBER'),
  ],
  addMember
);

router.delete('/:id/members/:userId', requireProjectAdmin, removeMember);

module.exports = router;
