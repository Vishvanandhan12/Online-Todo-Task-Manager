const mongoose = require('mongoose');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  parseValidDate,
} = require('../utils/validators');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeDueDateInput(value) {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return new Date(`${value.trim()}T23:59:59.999Z`);
  }
  return parseValidDate(value);
}

function getDayRange(baseDate = new Date()) {
  const start = new Date(baseDate);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(baseDate);
  end.setUTCHours(23, 59, 59, 999);
  return { start, end, now: new Date() };
}

async function ensureTaskOwnership(userId, taskId) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  if (task.userId.toString() !== userId.toString()) {
    throw new ApiError(403, 'You do not have permission to access or modify this task.');
  }
  return task;
}

async function createTask(userId, payload) {
  const dueDate = normalizeDueDateInput(payload.dueDate);
  const task = await Task.create({
    userId,
    title: payload.title.trim(),
    description: payload.description ? payload.description.trim() : '',
    category: payload.category || 'Personal',
    priority: payload.priority || 'Medium',
    status: payload.status || 'Pending',
    dueDate: dueDate === undefined ? null : dueDate,
  });
  return task;
}

async function getTasks(userId, query = {}) {
  const { search, status, priority, category, dueDate, view, sortBy = 'newest' } = query;
  const { start: startOfToday, end: endOfToday, now } = getDayRange();

  const match = {
    userId: new mongoose.Types.ObjectId(userId),
  };

  if (search && typeof search === 'string' && search.trim()) {
    match.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  if (status && TASK_STATUSES.includes(status)) {
    match.status = status;
  }

  if (priority && TASK_PRIORITIES.includes(priority)) {
    match.priority = priority;
  }

  if (category && TASK_CATEGORIES.includes(category)) {
    match.category = category;
  }

  const activeView = view || dueDate;

  if (activeView === 'today') {
    match.dueDate = { $gte: startOfToday, $lte: endOfToday };
  } else if (activeView === 'upcoming') {
    match.dueDate = { $gt: endOfToday };
    if (!match.status) {
      match.status = { $ne: 'Completed' };
    }
  } else if (activeView === 'completed') {
    match.status = 'Completed';
  } else if (activeView === 'pending') {
    match.status = 'Pending';
  } else if (activeView === 'overdue') {
    match.dueDate = { $ne: null, $lt: now };
    if (!match.status) {
      match.status = { $ne: 'Completed' };
    }
  } else if (activeView === 'high-priority') {
    match.priority = 'High';
  } else if (dueDate === 'no-date') {
    match.dueDate = null;
  } else if (dueDate && /^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    const dayStart = new Date(`${dueDate}T00:00:00.000Z`);
    const dayEnd = new Date(`${dueDate}T23:59:59.999Z`);
    match.dueDate = { $gte: dayStart, $lte: dayEnd };
  }

  const pipeline = [{ $match: match }];

  if (sortBy === 'priority') {
    pipeline.push({
      $addFields: {
        priorityWeight: {
          $switch: {
            branches: [
              { case: { $eq: ['$priority', 'High'] }, then: 3 },
              { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
              { case: { $eq: ['$priority', 'Low'] }, then: 1 },
            ],
            default: 0,
          },
        },
      },
    });
    pipeline.push({ $sort: { priorityWeight: -1, createdAt: -1 } });
    pipeline.push({ $project: { priorityWeight: 0, __v: 0 } });
  } else if (sortBy === 'dueDate') {
    pipeline.push({
      $addFields: {
        hasDueDate: { $cond: [{ $ne: ['$dueDate', null] }, 0, 1] },
      },
    });
    pipeline.push({ $sort: { hasDueDate: 1, dueDate: 1, createdAt: -1 } });
    pipeline.push({ $project: { hasDueDate: 0, __v: 0 } });
  } else if (sortBy === 'oldest') {
    pipeline.push({ $sort: { createdAt: 1 } });
    pipeline.push({ $project: { __v: 0 } });
  } else {
    pipeline.push({ $sort: { createdAt: -1 } });
    pipeline.push({ $project: { __v: 0 } });
  }

  const tasks = await Task.aggregate(pipeline);
  return tasks;
}

async function getTaskById(userId, taskId) {
  return ensureTaskOwnership(userId, taskId);
}

async function updateTask(userId, taskId, payload) {
  const task = await ensureTaskOwnership(userId, taskId);

  if (payload.title !== undefined) task.title = payload.title.trim();
  if (payload.description !== undefined) task.description = payload.description.trim();
  if (payload.category !== undefined) task.category = payload.category;
  if (payload.priority !== undefined) task.priority = payload.priority;
  if (payload.status !== undefined) task.status = payload.status;
  if (payload.dueDate !== undefined) {
    task.dueDate = normalizeDueDateInput(payload.dueDate);
  }

  await task.save();
  return task;
}

async function updateTaskStatus(userId, taskId, status) {
  const task = await ensureTaskOwnership(userId, taskId);
  task.status = status;
  await task.save();
  return task;
}

async function deleteTask(userId, taskId) {
  const task = await ensureTaskOwnership(userId, taskId);
  await task.deleteOne();
  return { _id: task._id };
}

async function getDashboardStats(userId) {
  const ownerId = new mongoose.Types.ObjectId(userId);
  const { start: startOfToday, end: endOfToday, now } = getDayRange();
  const soonThreshold = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  const [
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    overdueTasks,
    dueTodayTasks,
    dueSoonTasks,
    categoryAgg,
    priorityAgg,
    recentTasks,
    upcomingDeadlines,
    overdueList,
  ] = await Promise.all([
    Task.countDocuments({ userId: ownerId }),
    Task.countDocuments({ userId: ownerId, status: 'Completed' }),
    Task.countDocuments({ userId: ownerId, status: 'Pending' }),
    Task.countDocuments({ userId: ownerId, status: 'In Progress' }),
    Task.countDocuments({
      userId: ownerId,
      status: { $ne: 'Completed' },
      dueDate: { $ne: null, $lt: now },
    }),
    Task.countDocuments({
      userId: ownerId,
      status: { $ne: 'Completed' },
      dueDate: { $gte: startOfToday, $lte: endOfToday },
    }),
    Task.countDocuments({
      userId: ownerId,
      status: { $ne: 'Completed' },
      dueDate: { $gte: now, $lte: soonThreshold },
    }),
    Task.aggregate([
      { $match: { userId: ownerId } },
      {
        $group: {
          _id: '$category',
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
        },
      },
    ]),
    Task.aggregate([
      { $match: { userId: ownerId } },
      {
        $group: {
          _id: '$priority',
          total: { $sum: 1 },
        },
      },
    ]),
    Task.find({ userId: ownerId }).sort({ createdAt: -1 }).limit(5).lean(),
    Task.find({
      userId: ownerId,
      status: { $ne: 'Completed' },
      dueDate: { $ne: null, $gte: now },
    })
      .sort({ dueDate: 1 })
      .limit(5)
      .lean(),
    Task.find({
      userId: ownerId,
      status: { $ne: 'Completed' },
      dueDate: { $ne: null, $lt: now },
    })
      .sort({ dueDate: 1 })
      .limit(5)
      .lean(),
  ]);

  const completionPercentage =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const byCategory = TASK_CATEGORIES.map((category) => {
    const found = categoryAgg.find((c) => c._id === category);
    return {
      category,
      total: found ? found.total : 0,
      completed: found ? found.completed : 0,
    };
  });

  const byPriority = TASK_PRIORITIES.map((priority) => {
    const found = priorityAgg.find((p) => p._id === priority);
    return {
      priority,
      total: found ? found.total : 0,
    };
  });

  return {
    summary: {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      overdueTasks,
      dueTodayTasks,
      dueSoonTasks,
      completionPercentage,
    },
    byCategory,
    byPriority,
    recentTasks,
    upcomingDeadlines,
    overdueList,
  };
}

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getDashboardStats,
};
