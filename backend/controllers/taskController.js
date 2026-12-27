const taskService = require('../services/taskService');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, req.body);
  return sendResponse(res, 201, {
    message: 'Task created successfully.',
    data: { task },
  });
});

const getTasks = asyncHandler(async (req, res) => {
  const tasks = await taskService.getTasks(req.user._id, req.query);
  return sendResponse(res, 200, {
    message: 'Tasks retrieved successfully.',
    data: { tasks },
    meta: { count: tasks.length },
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.user._id, req.params.id);
  return sendResponse(res, 200, {
    message: 'Task retrieved successfully.',
    data: { task },
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.user._id, req.params.id, req.body);
  return sendResponse(res, 200, {
    message: 'Task updated successfully.',
    data: { task },
  });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await taskService.updateTaskStatus(req.user._id, req.params.id, req.body.status);
  return sendResponse(res, 200, {
    message: `Task marked as ${task.status}.`,
    data: { task },
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const deleted = await taskService.deleteTask(req.user._id, req.params.id);
  return sendResponse(res, 200, {
    message: 'Task deleted successfully.',
    data: deleted,
  });
});

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await taskService.getDashboardStats(req.user._id);
  return sendResponse(res, 200, {
    message: 'Dashboard statistics retrieved successfully.',
    data: stats,
  });
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getDashboardStats,
};
