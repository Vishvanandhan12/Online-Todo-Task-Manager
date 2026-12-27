process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_integration_tests_123456';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const { connectDB, disconnectDB } = require('../config/db');

let mongod;
let dbPath;

let userAToken;
let userAId;
let userBToken;
let createdTaskId;

describe('Online To-Do & Task Management API & Database Integration Tests', { concurrency: 1 }, () => {
  before(async () => {
    dbPath = fs.mkdtempSync(path.join(os.tmpdir(), 'taskflow-test-db-'));
    mongod = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });
    await connectDB(mongod.getUri('taskflow_test'));
  });

  after(async () => {
    await disconnectDB();
    if (mongod) {
      await mongod.stop();
    }
    fs.rmSync(dbPath, { recursive: true, force: true });
  });

  describe('Health Check & Error Handling', () => {
    it('GET /api/health returns 200 OK', async () => {
      const res = await request(app).get('/api/health');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.status, 'ok');
    });

    it('Unknown route returns 404 JSON error', async () => {
      const res = await request(app).get('/api/non-existent-endpoint');
      assert.equal(res.status, 404);
      assert.equal(res.body.success, false);
    });
  });

  describe('Authentication & Validation (/api/auth)', () => {
    it('rejects invalid registration payload with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'invalid-email',
        password: 'weak',
      });
      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.ok(res.body.errors.name);
      assert.ok(res.body.errors.email);
      assert.ok(res.body.errors.password);
    });

    it('registers User A successfully and hides password', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Carter',
        email: 'alice@example.com',
        password: 'Password123',
      });
      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.ok(res.body.data.token);
      assert.equal(res.body.data.user.email, 'alice@example.com');
      assert.equal(res.body.data.user.password, undefined);
      userAToken = res.body.data.token;
      userAId = res.body.data.user._id;
    });

    it('rejects duplicate email registration with 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Clone',
        email: 'ALICE@example.com',
        password: 'Password123',
      });
      assert.equal(res.status, 409);
      assert.equal(res.body.success, false);
    });

    it('rejects invalid login credentials with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'WrongPassword1',
      });
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    });

    it('logs in User A with valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'Password123',
      });
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(res.body.data.token);
      assert.equal(res.body.data.user.password, undefined);
      userAToken = res.body.data.token;
    });

    it('blocks unauthenticated and tampered JWT requests to profile', async () => {
      const noToken = await request(app).get('/api/auth/profile');
      assert.equal(noToken.status, 401);

      const badToken = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid.jwt.token');
      assert.equal(badToken.status, 401);
    });

    it('retrieves and updates profile and password securely', async () => {
      const profileRes = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(profileRes.status, 200);
      assert.equal(profileRes.body.data.user.name, 'Alice Carter');

      const updateRes = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          name: 'Alice M. Carter',
          bio: 'Engineering Lead',
        });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.body.data.user.name, 'Alice M. Carter');
      assert.equal(updateRes.body.data.user.bio, 'Engineering Lead');

      const badPwdRes = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          currentPassword: 'WrongPassword1',
          newPassword: 'NewPassword456',
        });
      assert.equal(badPwdRes.status, 400);

      const pwdRes = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          currentPassword: 'Password123',
          newPassword: 'NewPassword456',
        });
      assert.equal(pwdRes.status, 200);

      const loginNewPwd = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'NewPassword456',
      });
      assert.equal(loginNewPwd.status, 200);
    });
  });

  describe('Task CRUD, Validation, Filtering, Sorting & Authorization (/api/tasks)', () => {
    it('rejects unauthenticated task requests with 401', async () => {
      const res = await request(app).get('/api/tasks');
      assert.equal(res.status, 401);
    });

    it('validates task creation inputs', async () => {
      const emptyRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          title: '   ',
          category: 'InvalidCategory',
          priority: 'Urgent',
          dueDate: 'not-a-date',
        });
      assert.equal(emptyRes.status, 400);
      assert.ok(emptyRes.body.errors.title);
      assert.ok(emptyRes.body.errors.category);
      assert.ok(emptyRes.body.errors.priority);
      assert.ok(emptyRes.body.errors.dueDate);
    });

    it('creates multiple tasks with real DB persistence', async () => {
      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
      const todayIso = now.toISOString().slice(0, 10);

      const tasksToCreate = [
        {
          title: 'Submit tax documents',
          description: 'Upload annual tax paperwork',
          category: 'Personal',
          priority: 'High',
          status: 'Pending',
          dueDate: yesterday, // Overdue
        },
        {
          title: 'Finish REST API review',
          description: 'Review Express routes and Mongoose schemas',
          category: 'Work',
          priority: 'High',
          status: 'In Progress',
          dueDate: todayIso, // Today
        },
        {
          title: 'Study distributed systems',
          description: 'Read chapter 4 notes',
          category: 'Education',
          priority: 'Medium',
          status: 'Pending',
          dueDate: tomorrow, // Upcoming
        },
        {
          title: 'Ship portfolio project',
          description: 'Deploy React + Node app',
          category: 'Projects',
          priority: 'Low',
          status: 'Completed',
          dueDate: null,
        },
      ];

      for (const item of tasksToCreate) {
        const res = await request(app)
          .post('/api/tasks')
          .set('Authorization', `Bearer ${userAToken}`)
          .send(item);
        assert.equal(res.status, 201);
        assert.equal(res.body.data.task.title, item.title);
        assert.equal(res.body.data.task.userId, userAId);
        if (!createdTaskId) {
          createdTaskId = res.body.data.task._id;
        }
      }
    });

    it('retrieves single task and rejects invalid/missing IDs', async () => {
      const badId = await request(app)
        .get('/api/tasks/not-a-valid-id')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(badId.status, 400);

      const notFoundId = new mongoose.Types.ObjectId().toString();
      const missingRes = await request(app)
        .get(`/api/tasks/${notFoundId}`)
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(missingRes.status, 404);

      const okRes = await request(app)
        .get(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(okRes.status, 200);
      assert.equal(okRes.body.data.task._id, createdTaskId);
    });

    it('supports search, category/priority/status/view filters, and sorting', async () => {
      const searchRes = await request(app)
        .get('/api/tasks?search=REST')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(searchRes.status, 200);
      assert.equal(searchRes.body.data.tasks.length, 1);
      assert.equal(searchRes.body.data.tasks[0].title, 'Finish REST API review');

      const overdueRes = await request(app)
        .get('/api/tasks?view=overdue')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(overdueRes.status, 200);
      assert.equal(overdueRes.body.data.tasks.length, 1);
      assert.equal(overdueRes.body.data.tasks[0].title, 'Submit tax documents');

      const todayRes = await request(app)
        .get('/api/tasks?view=today')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(todayRes.status, 200);
      assert.equal(todayRes.body.data.tasks.length, 1);

      const upcomingRes = await request(app)
        .get('/api/tasks?view=upcoming')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(upcomingRes.status, 200);
      assert.equal(upcomingRes.body.data.tasks.length, 1);
      assert.equal(upcomingRes.body.data.tasks[0].title, 'Study distributed systems');

      const completedRes = await request(app)
        .get('/api/tasks?view=completed')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(completedRes.status, 200);
      assert.equal(completedRes.body.data.tasks.length, 1);

      const sortedByPriority = await request(app)
        .get('/api/tasks?sortBy=priority')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(sortedByPriority.status, 200);
      assert.equal(sortedByPriority.body.data.tasks[0].priority, 'High');
      assert.equal(sortedByPriority.body.data.tasks[3].priority, 'Low');
    });

    it('returns accurate dashboard statistics from DB', async () => {
      const statsRes = await request(app)
        .get('/api/tasks/dashboard/stats')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(statsRes.status, 200);

      const { summary, byCategory } = statsRes.body.data;
      assert.equal(summary.totalTasks, 4);
      assert.equal(summary.completedTasks, 1);
      assert.equal(summary.pendingTasks, 2);
      assert.equal(summary.inProgressTasks, 1);
      assert.equal(summary.overdueTasks, 1);
      assert.equal(summary.completionPercentage, 25);
      assert.equal(byCategory.length, 5);
    });

    it('updates task details and status', async () => {
      const updateRes = await request(app)
        .put(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          title: 'Submit tax documents (Updated)',
          priority: 'Medium',
        });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.body.data.task.title, 'Submit tax documents (Updated)');
      assert.equal(updateRes.body.data.task.priority, 'Medium');

      const patchRes = await request(app)
        .patch(`/api/tasks/${createdTaskId}/status`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ status: 'Completed' });
      assert.equal(patchRes.status, 200);
      assert.equal(patchRes.body.data.task.status, 'Completed');
    });

    it('prevents another user from viewing, modifying, or deleting User A tasks', async () => {
      const regB = await request(app).post('/api/auth/register').send({
        name: 'Bob Miller',
        email: 'bob@example.com',
        password: 'Password123',
      });
      assert.equal(regB.status, 201);
      userBToken = regB.body.data.token;

      const listB = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(listB.status, 200);
      assert.equal(listB.body.data.tasks.length, 0);

      const getRes = await request(app)
        .get(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(getRes.status, 403);

      const putRes = await request(app)
        .put(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ title: 'Hijacked' });
      assert.equal(putRes.status, 403);

      const patchRes = await request(app)
        .patch(`/api/tasks/${createdTaskId}/status`)
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ status: 'Pending' });
      assert.equal(patchRes.status, 403);

      const delRes = await request(app)
        .delete(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(delRes.status, 403);
    });

    it('deletes a task and confirms removal', async () => {
      const delRes = await request(app)
        .delete(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(delRes.status, 200);

      const getAfter = await request(app)
        .get(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(getAfter.status, 404);
    });
  });

  describe('Database Persistence Across Restart', () => {
    it('retains users and tasks after database restart', async () => {
      await disconnectDB();
      await mongod.stop();

      mongod = await MongoMemoryServer.create({
        instance: {
          dbPath,
          storageEngine: 'wiredTiger',
        },
      });
      await connectDB(mongod.getUri('taskflow_test'));

      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.data.tasks.length, 3);
    });
  });
});
