import api from './api';

export async function getDashboardStats() {
  const { data } = await api.get('/tasks/dashboard/stats');
  return data.data;
}

export async function getTasks(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
  );
  const { data } = await api.get('/tasks', { params: cleanParams });
  return data.data.tasks;
}

export async function getTaskById(id) {
  const { data } = await api.get(`/tasks/${id}`);
  return data.data.task;
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload);
  return data;
}

export async function updateTask(id, payload) {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data;
}

export async function updateTaskStatus(id, status) {
  const { data } = await api.patch(`/tasks/${id}/status`, { status });
  return data;
}

export async function deleteTask(id) {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
}
