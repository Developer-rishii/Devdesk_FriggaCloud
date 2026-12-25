import api from './api.js';

export async function fetchProjects() {
  const { data } = await api.get('/projects');
  return data.projects;
}

export async function fetchProject(projectId) {
  const { data } = await api.get(`/projects/${projectId}`);
  return data.project;
}

export async function createProject(payload) {
  const { data } = await api.post('/projects', payload);
  return data.project;
}

export async function updateProject(projectId, payload) {
  const { data } = await api.put(`/projects/${projectId}`, payload);
  return data.project;
}

export async function deleteProject(projectId) {
  await api.delete(`/projects/${projectId}`);
}

export async function addProjectMember(projectId, email) {
  const { data } = await api.post(`/projects/${projectId}/members`, { email });
  return data.project;
}

export async function removeProjectMember(projectId, memberId) {
  const { data } = await api.delete(
    `/projects/${projectId}/members/${memberId}`,
  );
  return data.project;
}
