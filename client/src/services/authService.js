import api from './api.js';

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data;
}

export async function verifyRegistrationCode(payload) {
  const { data } = await api.post('/auth/register/verify', payload);
  return data;
}

export async function loginUser(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data;
}

export async function verifyLoginCode(payload) {
  const { data } = await api.post('/auth/login/verify', payload);
  return data;
}

export async function forgotPasswordRequest(email) {
  const { data } = await api.post('/auth/forgot-password', { email });
  return data;
}

export async function resetPasswordRequest(payload) {
  const { data } = await api.post('/auth/reset-password', payload);
  return data;
}

export async function linkGoogleAccountRequest(password) {
  const { data } = await api.post('/auth/google/link', { password });
  return data;
}

export function getGoogleAuthUrl() {
  const baseUrl = import.meta.env.VITE_API_URL || '/api';
  return `${baseUrl}/auth/google`;
}

export async function logoutUser() {
  const { data } = await api.post('/auth/logout');
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data;
}

export async function updateUserProfile(payload) {
  const { data } = await api.patch('/auth/profile', payload);
  return data;
}
