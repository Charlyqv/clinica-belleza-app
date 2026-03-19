import api from './api';

export const obtenerServicios = async () => {
  const response = await api.get('/servicios');
  return response.data;
};

export const crearServicio = async (datos) => {
  const response = await api.post('/servicios', datos);
  return response.data;
};

export const actualizarServicio = async (id, datos) => {
  const response = await api.put(`/servicios/${id}`, datos);
  return response.data;
};

export const eliminarServicio = async (id) => {
  const response = await api.delete(`/servicios/${id}`);
  return response.data;
};