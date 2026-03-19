import api from './api';

export const obtenerCitas = async () => {
  try {
    const response = await api.get('/citas');
    return response.data; 
  } catch (error) {
    console.error("Error al obtener las citas:", error);
    throw error;
  }
};

export const crearCita = async (datosCita) => {
  try {
    const response = await api.post('/citas', datosCita);
    return response.data;
  } catch (error) {
    console.error("Error al crear la cita:", error);
    throw error;
  }
};

export const actualizarCita = async (id, datosCita) => {
  const response = await api.put(`/citas/${id}`, datosCita);
  return response.data;
};

export const eliminarCita = async (id) => {
  const response = await api.delete(`/citas/${id}`);
  return response.data;
};