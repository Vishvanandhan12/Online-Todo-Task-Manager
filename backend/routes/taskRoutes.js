const express = require('express');
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateObjectIdParam,
  validateTaskPayload,
  validateTaskStatus,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

// Dashboard stats route must be registered before /:id
router.get('/dashboard/stats', taskController.getDashboardStats);

router
  .route('/')
  .post(validateTaskPayload(false), taskController.createTask)
  .get(taskController.getTasks);

router
  .route('/:id')
  .get(validateObjectIdParam('id'), taskController.getTaskById)
  .put(validateObjectIdParam('id'), validateTaskPayload(true), taskController.updateTask)
  .delete(validateObjectIdParam('id'), taskController.deleteTask);

router.patch(
  '/:id/status',
  validateObjectIdParam('id'),
  validateTaskStatus,
  taskController.updateTaskStatus
);

module.exports = router;
