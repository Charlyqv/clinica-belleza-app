import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import Modal from '../components/ui/Modal'; // Asegúrate de que esta ruta sea correcta
import { obtenerPacientes, crearPaciente, actualizarPaciente, eliminarPaciente } from '../services/clientsService';

export default function Clients() {
  const [pacientes, setPacientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);

  // Estados para el Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', telefono: '', email: '', notas: '' });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const data = await obtenerPacientes();
      setPacientes(data);
    } catch (error) {
      console.error("Error cargando pacientes", error);
    } finally {
      setCargando(false);
    }
  };

  const handleAbrirModalCrear = () => {
    setPacienteSeleccionado(null);
    setFormData({ nombre: '', telefono: '', email: '', notas: '' });
    setIsModalOpen(true);
  };

  const handleAbrirModalEditar = (paciente) => {
    setPacienteSeleccionado(paciente.id);
    setFormData({
      nombre: paciente.nombre,
      telefono: paciente.telefono || '',
      email: paciente.email || '',
      notas: paciente.notas || ''
    });
    setIsModalOpen(true);
  };

  const handleGuardarPaciente = async (e) => {
    e.preventDefault();
    if (!formData.nombre) {
      Swal.fire({ icon: 'warning', title: 'Nombre obligatorio', text: 'Por favor ingresa al menos el nombre del paciente.', confirmButtonColor: '#0d9488' });
      return;
    }

    try {
      if (pacienteSeleccionado) {
        // Actualizar
        const pacienteActualizado = await actualizarPaciente(pacienteSeleccionado, formData);
        setPacientes(pacientes.map(p => p.id === pacienteSeleccionado ? pacienteActualizado : p));
        Swal.fire({ icon: 'success', title: 'Paciente actualizado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
      } else {
        // Crear
        const nuevoPaciente = await crearPaciente(formData);
        setPacientes([...pacientes, nuevoPaciente].sort((a, b) => a.nombre.localeCompare(b.nombre))); // Mantenemos orden alfabético
        Swal.fire({ icon: 'success', title: 'Paciente registrado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error al guardar:", error);
      Swal.fire({ icon: 'error', title: 'Error', text: 'Hubo un problema al guardar el paciente.', confirmButtonColor: '#0d9488' });
    }
  };

  const handleEliminar = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar paciente?',
      text: "Se borrará su historial. Esta acción no se puede deshacer.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await eliminarPaciente(id);
        setPacientes(pacientes.filter(p => p.id !== id));
        Swal.fire({ title: 'Eliminado', text: 'El paciente ha sido borrado.', icon: 'success', confirmButtonColor: '#0d9488' });
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar al paciente. Revisa si tiene citas activas.', 'error');
      }
    }
  };

  const pacientesFiltrados = pacientes.filter(paciente => 
    paciente.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 h-full flex flex-col relative">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Directorio de Pacientes</h1>
          <p className="mt-1 text-sm md:text-base text-slate-600">Gestiona la información y el historial de tus clientes.</p>
        </div>
        <button onClick={handleAbrirModalCrear} className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg shadow transition-colors font-medium">
          + Nuevo Paciente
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
            <input type="text" className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 sm:text-sm" placeholder="Buscar paciente..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
        </div>

        {/* Tabla */}
        <div className="overflow-hidden flex-1 flex flex-col">
          {/* VISTA MÓVIL (Pantallas pequeñas: < 768px) */}
          <div className="md:hidden divide-y divide-slate-200 overflow-y-auto">
            {cargando ? (
              <div className="p-6 text-center text-slate-500">Cargando directorio...</div>
            ) : pacientesFiltrados.length === 0 ? (
              <div className="p-6 text-center text-slate-500">No se encontraron pacientes.</div>
            ) : (
              pacientesFiltrados.map((paciente) => (
                <div key={paciente.id} className="p-4 bg-white hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-bold text-lg flex-shrink-0">
                        {paciente.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{paciente.nombre}</div>
                        <div className="text-xs text-slate-500">{paciente.telefono || 'Sin teléfono'}</div>
                      </div>
                    </div>
                    {/* Botones de acción versión móvil */}
                    <div className="flex space-x-2">
                      <button onClick={() => handleAbrirModalEditar(paciente)} className="text-teal-600 p-2 bg-teal-50 rounded-lg">
                        Editar
                      </button>
                    </div>
                  </div>
                  
                  {paciente.notas && (
                    <div className="mt-2 text-xs text-slate-500 italic bg-slate-50 p-2 rounded">
                      "{paciente.notas}"
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {paciente.citas_count} citas
                    </span>
                    <button onClick={() => handleEliminar(paciente.id)} className="text-red-500 text-xs font-medium">
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* VISTA ESCRITORIO (Pantallas medianas y grandes: >= 768px) */}
          <div className="hidden md:block overflow-x-auto flex-1">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 sticky top-0">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Nombre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Contacto</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total Citas</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {cargando ? (
                  <tr><td colSpan="4" className="px-6 py-12 text-center text-slate-500">Cargando directorio...</td></tr>
                ) : pacientesFiltrados.length === 0 ? (
                  <tr><td colSpan="4" className="px-6 py-12 text-center text-slate-500">No se encontraron pacientes.</td></tr>
                ) : (
                  pacientesFiltrados.map((paciente) => (
                    <tr key={paciente.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-bold text-lg">
                            {paciente.nombre.charAt(0).toUpperCase()}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-slate-900">{paciente.nombre}</div>
                            {paciente.notas && <div className="text-xs text-slate-500 truncate max-w-[150px]">{paciente.notas}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">{paciente.telefono || '---'}</div>
                        <div className="text-sm text-slate-500">{paciente.email || '---'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          {paciente.citas_count} citas
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => handleAbrirModalEditar(paciente)} className="text-teal-600 hover:text-teal-900 mr-4">Editar</button>
                        <button onClick={() => handleEliminar(paciente.id)} className="text-red-600 hover:text-red-900">Eliminar</button>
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
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={pacienteSeleccionado ? "Editar Paciente" : "Nuevo Paciente"}>
        <form className="space-y-4" onSubmit={handleGuardarPaciente}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nombre Completo *</label>
            <input type="text" required value={formData.nombre} onChange={(e) => setFormData({...formData, nombre: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-teal-500 focus:border-teal-500" placeholder="Ej. Ana Pérez" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Teléfono</label>
              <input type="tel" value={formData.telefono} onChange={(e) => setFormData({...formData, telefono: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-teal-500 focus:border-teal-500" placeholder="Ej. 443 123 4567" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Correo Electrónico</label>
              <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-teal-500 focus:border-teal-500" placeholder="correo@ejemplo.com" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notas / Alergias</label>
            <textarea value={formData.notas} onChange={(e) => setFormData({...formData, notas: e.target.value})} rows="3" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-teal-500 focus:border-teal-500" placeholder="Observaciones médicas importantes..."></textarea>
          </div>
          <div className="pt-4 flex justify-end space-x-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors font-medium">
              {pacienteSeleccionado ? "Actualizar" : "Guardar Paciente"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}