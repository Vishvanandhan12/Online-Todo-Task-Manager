import api from './api';

export async function register(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data.data;
}

export async function login(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data.data;
}

export async function getProfile() {
  const { data } = await api.get('/auth/profile');
  return data.data.user;
}

export async function updateProfile(payload) {
  const { data } = await api.put('/auth/profile', payload);
  return data;
}
