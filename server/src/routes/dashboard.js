const express = require('express');
const { getDashboardStats, getMyTasks, getOverdueTasks } = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/stats', getDashboardStats);
router.get('/my-tasks', getMyTasks);
router.get('/overdue', getOverdueTasks);

module.exports = router;
