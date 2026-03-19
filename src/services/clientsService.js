import api from './api';

export const obtenerPacientes = async () => {
  const response = await api.get('/clientes');
  return response.data;
};

export const crearPaciente = async (datos) => {
  const response = await api.post('/clientes', datos);
  return response.data;
};

export const actualizarPaciente = async (id, datos) => {
  const response = await api.put(`/clientes/${id}`, datos);
  return response.data;
};

export const eliminarPaciente = async (id) => {
  const response = await api.delete(`/clientes/${id}`);
  return response.data;
};