import api from './api.js';

export async function fetchTasks(filters = {}) {
  const { data } = await api.get('/tasks', { params: filters });
  return data.tasks;
}

export async function fetchTask(taskId) {
  const { data } = await api.get(`/tasks/${taskId}`);
  return data.task;
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload);
  return data.task;
}

export async function updateTask(taskId, payload) {
  const { data } = await api.put(`/tasks/${taskId}`, payload);
  return data.task;
}

export async function updateTaskStatus(taskId, status) {
  const { data } = await api.patch(`/tasks/${taskId}/status`, { status });
  return data.task;
}

export async function deleteTask(taskId) {
  await api.delete(`/tasks/${taskId}`);
}

export async function fetchTaskComments(taskId) {
  const { data } = await api.get(`/tasks/${taskId}/comments`);
  return data.comments;
}

export async function createTaskComment(taskId, body) {
  const { data } = await api.post(`/tasks/${taskId}/comments`, { body });
  return data.comment;
}

export async function deleteTaskComment(commentId) {
  await api.delete(`/comments/${commentId}`);
}
