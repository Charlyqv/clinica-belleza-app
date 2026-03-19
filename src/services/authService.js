import api from './api';

export const loginUsuario = async (credenciales) => {
  // credenciales será un objeto: { email, password }
  const response = await api.post('/login', credenciales);
  return response.data;
};

export const logoutUsuario = async () => {
  const response = await api.post('/logout');
  return response.data;
};