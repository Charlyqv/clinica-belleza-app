import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import Modal from '../components/ui/Modal';
import { obtenerServicios, crearServicio, actualizarServicio, eliminarServicio } from '../services/servicesService';

export default function Services() {
  const [servicios, setServicios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [servicioSeleccionado, setServicioSeleccionado] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', duracion_minutos: 60, precio: '' });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const data = await obtenerServicios();
      setServicios(data);
    } catch (error) {
      console.error("Error cargando servicios", error);
    } finally {
      setCargando(false);
    }
  };

  const handleAbrirModalCrear = () => {
    setServicioSeleccionado(null);
    setFormData({ nombre: '', duracion_minutos: 60, precio: '' });
    setIsModalOpen(true);
  };

  const handleAbrirModalEditar = (servicio) => {
    setServicioSeleccionado(servicio.id);
    setFormData({
      nombre: servicio.nombre,
      duracion_minutos: servicio.duracion_minutos,
      precio: servicio.precio || ''
    });
    setIsModalOpen(true);
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (!formData.nombre || !formData.duracion_minutos) {
      Swal.fire({ icon: 'warning', title: 'Campos incompletos', text: 'El nombre y la duración son obligatorios.', confirmButtonColor: '#0d9488' });
      return;
    }

    try {
      if (servicioSeleccionado) {
        const servicioActualizado = await actualizarServicio(servicioSeleccionado, formData);
        setServicios(servicios.map(s => s.id === servicioSeleccionado ? servicioActualizado : s));
        Swal.fire({ icon: 'success', title: 'Servicio actualizado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
      } else {
        const nuevoServicio = await crearServicio(formData);
        setServicios([...servicios, nuevoServicio].sort((a, b) => a.nombre.localeCompare(b.nombre)));
        Swal.fire({ icon: 'success', title: 'Servicio creado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error al guardar:", error);
      Swal.fire({ icon: 'error', title: 'Error', text: 'Hubo un problema al guardar el servicio.', confirmButtonColor: '#0d9488' });
    }
  };

  const handleEliminar = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar servicio?',
      text: "Si eliminas este servicio, también se borrarán las citas asociadas a él.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await eliminarServicio(id);
        setServicios(servicios.filter(s => s.id !== id));
        Swal.fire({ title: 'Eliminado', text: 'El servicio ha sido borrado.', icon: 'success', confirmButtonColor: '#0d9488' });
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar el servicio.', 'error');
      }
    }
  };

  const serviciosFiltrados = servicios.filter(servicio => 
    servicio.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 h-full flex flex-col relative">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Catálogo de Servicios</h1>
          <p className="mt-1 text-sm md:text-base text-slate-600">Administra los tratamientos, duraciones y precios.</p>
        </div>
        <button onClick={handleAbrirModalCrear} className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg shadow transition-colors font-medium">
          + Nuevo Servicio
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
        {/* Buscador */}
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input type="text" className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 sm:text-sm" placeholder="Buscar tratamiento..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
        </div>

        {/* Contenedor Responsivo */}
        <div className="overflow-hidden flex-1 flex flex-col">
          
          {/* VISTA MÓVIL */}
          <div className="md:hidden divide-y divide-slate-200 overflow-y-auto">
            {cargando ? (
              <div className="p-6 text-center text-slate-500">Cargando catálogo...</div>
            ) : serviciosFiltrados.length === 0 ? (
              <div className="p-6 text-center text-slate-500">No hay servicios registrados.</div>
            ) : (
              serviciosFiltrados.map((servicio) => (
                <div key={servicio.id} className="p-4 bg-white hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-center mb-2">
                    <div className="text-sm font-bold text-slate-900">{servicio.nombre}</div>
                    <div className="text-sm font-bold text-emerald-600">
                      {servicio.precio ? `$${servicio.precio}` : '---'}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex space-x-2">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-600">
                        ⏱ {servicio.duracion_minutos} min
                      </span>
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                        {servicio.citas_count} citas
                      </span>
                    </div>
                    <div className="flex space-x-3">
                      <button onClick={() => handleAbrirModalEditar(servicio)} className="text-purple-600 text-xs font-medium">Editar</button>
                      <button onClick={() => handleEliminar(servicio.id)} className="text-red-500 text-xs font-medium">Eliminar</button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* VISTA ESCRITORIO */}
          <div className="hidden md:block overflow-x-auto flex-1">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 sticky top-0">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Tratamiento</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Duración</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Precio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Popularidad</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {cargando ? (
                  <tr><td colSpan="5" className="px-6 py-12 text-center text-slate-500">Cargando catálogo...</td></tr>
                ) : serviciosFiltrados.length === 0 ? (
                  <tr><td colSpan="5" className="px-6 py-12 text-center text-slate-500">No hay servicios registrados.</td></tr>
                ) : (
                  serviciosFiltrados.map((servicio) => (
                    <tr key={servicio.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">{servicio.nombre}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-600">⏱ {servicio.duracion_minutos} minutos</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-emerald-600">
                          {servicio.precio ? `$${servicio.precio}` : '---'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                          {servicio.citas_count} citas
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => handleAbrirModalEditar(servicio)} className="text-purple-600 hover:text-purple-900 mr-4">Editar</button>
                        <button onClick={() => handleEliminar(servicio.id)} className="text-red-600 hover:text-red-900">Eliminar</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal CRUD */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={servicioSeleccionado ? "Editar Servicio" : "Nuevo Servicio"}>
        <form className="space-y-4" onSubmit={handleGuardar}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nombre del Tratamiento *</label>
            <input type="text" required value={formData.nombre} onChange={(e) => setFormData({...formData, nombre: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500" placeholder="Ej. Limpieza Facial Profunda" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duración (minutos) *</label>
              <input type="number" min="15" step="15" required value={formData.duracion_minutos} onChange={(e) => setFormData({...formData, duracion_minutos: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Precio ($)</label>
              <input type="number" min="0" step="0.50" value={formData.precio} onChange={(e) => setFormData({...formData, precio: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500" placeholder="Ej. 500.00" />
            </div>
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors font-medium">
              {servicioSeleccionado ? "Actualizar" : "Guardar Servicio"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}