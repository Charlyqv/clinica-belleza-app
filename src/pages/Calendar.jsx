import { useState, useEffect } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { es } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import Swal from 'sweetalert2';
import Modal from '../components/ui/Modal';
import { obtenerCitas, crearCita, actualizarCita, eliminarCita } from '../services/appointmentsService';

// --- 1. NUEVO: Importamos el servicio de pacientes ---
import { obtenerPacientes } from '../services/clientsService'; 
import { obtenerServicios } from '../services/servicesService'; 

const locales = { 'es': es };
const localizer = dateFnsLocalizer({
  format, parse, startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }), getDay, locales,
});

export default function Calendar() {
  const [citas, setCitas] = useState([]);
  
  // --- 2. NUEVO: Estado para guardar la lista de pacientes ---
  const [listaPacientes, setListaPacientes] = useState([]); 
  const [listaServicios, setListaServicios] = useState([]); 
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [vistaActual, setVistaActual] = useState('week');
  const [fechaActual, setFechaActual] = useState(new Date()); 
  const [citaSeleccionada, setCitaSeleccionada] = useState(null);
  const [formData, setFormData] = useState({ paciente: '', servicio: '', duracionMinutos: 60 });

  useEffect(() => {
    // Cargamos las citas
    const cargarDatos = async () => {
      try {
        const datosBD = await obtenerCitas();
        const citasFormateadas = datosBD.map(cita => ({
          id: cita.id,
          title: `${cita.servicio.nombre} - ${cita.cliente.nombre}`,
          start: new Date(cita.fecha_hora_inicio),
          end: new Date(cita.fecha_hora_fin),
          paciente: cita.cliente.nombre,
          servicio: cita.servicio.nombre,
          duracionMinutos: cita.servicio.duracion_minutos
        }));
        setCitas(citasFormateadas);
      } catch (error) {
        console.error("Error al cargar las citas", error);
      }
    };

    // --- 3. NUEVO: Cargamos los pacientes al abrir el calendario ---
    const cargarPacientes = async () => {
      try {
        const pacientesBD = await obtenerPacientes();
        setListaPacientes(pacientesBD);
      } catch (error) {
        console.error("Error al cargar pacientes", error);
      }
    };

    const cargarServicios = async () => {
      try {
        const serviciosBD = await obtenerServicios();
        setListaServicios(serviciosBD);
      } catch (error) {
        console.error("Error al cargar servicios", error);
      }
    };

    cargarDatos();
    cargarPacientes(); // Ejecutamos la carga
    cargarServicios(); // Ejecutamos la carga
    
    const ajustarVistaPorPantalla = () => {
      if (window.innerWidth < 768) setVistaActual('day');
      else setVistaActual('week');
    };
    ajustarVistaPorPantalla();
    window.addEventListener('resize', ajustarVistaPorPantalla);
    return () => window.removeEventListener('resize', ajustarVistaPorPantalla);
  }, []);

  const handleSelectSlot = (slotInfo) => {
    setCitaSeleccionada(null);
    setFormData({ paciente: '', servicio: '', duracionMinutos: 60 });
    setSelectedDate(slotInfo.start);
    setIsModalOpen(true);
  };

  const handleOpenModal = () => {
    setCitaSeleccionada(null);
    setFormData({ paciente: '', servicio: '', duracionMinutos: 60 });
    setSelectedDate(new Date());
    setIsModalOpen(true);
  };

  const handleSelectEvent = (evento) => {
    setCitaSeleccionada(evento.id);
    setFormData({
      paciente: evento.paciente,
      servicio: evento.servicio,
      duracionMinutos: evento.duracionMinutos
    });
    setSelectedDate(evento.start);
    setIsModalOpen(true);
  };

  const handleGuardarCita = async (e) => {
    e.preventDefault();
    if (!formData.paciente || !formData.servicio || !selectedDate) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos incompletos',
        text: 'Por favor, selecciona al paciente y el servicio.',
        confirmButtonColor: '#0d9488'
      });
      return;
    }

    const fechaInicio = new Date(selectedDate);
    const fechaFin = new Date(fechaInicio.getTime() + formData.duracionMinutos * 60000);

    const datosAEnviar = {
      paciente: formData.paciente,
      servicio: formData.servicio,
      duracion_minutos: formData.duracionMinutos,
      fecha_hora_inicio: format(fechaInicio, 'yyyy-MM-dd HH:mm:ss'),
      fecha_hora_fin: format(fechaFin, 'yyyy-MM-dd HH:mm:ss'),
    };

    try {
      if (citaSeleccionada) {
        const citaActualizadaBD = await actualizarCita(citaSeleccionada, datosAEnviar);
        const citaVisual = {
          id: citaActualizadaBD.id,
          title: `${citaActualizadaBD.servicio.nombre} - ${citaActualizadaBD.cliente.nombre}`,
          start: new Date(citaActualizadaBD.fecha_hora_inicio),
          end: new Date(citaActualizadaBD.fecha_hora_fin),
          paciente: citaActualizadaBD.cliente.nombre,
          servicio: citaActualizadaBD.servicio.nombre,
          duracionMinutos: citaActualizadaBD.servicio.duracion_minutos
        };
        setCitas(citas.map(c => c.id === citaSeleccionada ? citaVisual : c));
        
        Swal.fire({ icon: 'success', title: 'Cita actualizada', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
      } else {
        const nuevaCitaBD = await crearCita(datosAEnviar);
        const citaVisual = {
          id: nuevaCitaBD.id,
          title: `${nuevaCitaBD.servicio.nombre} - ${nuevaCitaBD.cliente.nombre}`,
          start: new Date(nuevaCitaBD.fecha_hora_inicio),
          end: new Date(nuevaCitaBD.fecha_hora_fin),
          paciente: nuevaCitaBD.cliente.nombre,
          servicio: nuevaCitaBD.servicio.nombre,
          duracionMinutos: nuevaCitaBD.servicio.duracion_minutos
        };
        setCitas([...citas, citaVisual]);

        Swal.fire({ icon: 'success', title: '¡Cita Agendada!', text: 'La cita se guardó correctamente.', confirmButtonColor: '#0d9488' });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error al guardar:", error);
      Swal.fire({ icon: 'error', title: 'Oops...', text: 'Hubo un problema al guardar en el servidor.', confirmButtonColor: '#0d9488' });
    }
  };

  const handleEliminarCita = async () => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: "Se eliminará esta cita de forma permanente.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await eliminarCita(citaSeleccionada);
        setCitas(citas.filter(c => c.id !== citaSeleccionada));
        setIsModalOpen(false);
        Swal.fire({ title: 'Eliminada', text: 'La cita ha sido cancelada.', icon: 'success', confirmButtonColor: '#0d9488' });
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar la cita.', 'error');
      }
    }
  };

  return (
    <div className="p-4 md:p-8 h-screen flex flex-col relative overflow-hidden">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Calendario de Citas</h1>
          <p className="mt-1 text-sm md:text-base text-slate-600">Gestiona la agenda de la clínica</p>
        </div>
        <button onClick={handleOpenModal} className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg shadow transition-colors font-medium">
          + Nueva Cita
        </button>
      </div>

      <div className="flex-1 bg-white p-2 md:p-6 rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <BigCalendar 
          localizer={localizer} 
          events={citas} 
          startAccessor="start" 
          endAccessor="end" 
          culture="es" 
          messages={{ next: "Sig", previous: "Ant", today: "Hoy", month: "Mes", week: "Semana", day: "Día", event: "Cita", noEventsInRange: "No hay citas en este rango." }} 
          date={fechaActual} 
          onNavigate={(nuevaFecha) => setFechaActual(nuevaFecha)} 
          view={vistaActual} 
          onView={(nuevaVista) => setVistaActual(nuevaVista)} 
          views={['month', 'week', 'day']} 
          min={new Date(0, 0, 0, 8, 0, 0)} 
          max={new Date(0, 0, 0, 20, 0, 0)} 
          selectable={true} 
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent} 
        />
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={citaSeleccionada ? "Editar Cita" : "Agendar Nueva Cita"}>
        <form className="space-y-4" onSubmit={handleGuardarCita}>
          
          {/* --- 4. NUEVO: Cambiamos el <input> por un <select> --- */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-slate-700">Paciente</label>
            </div>
            <select 
              value={formData.paciente} 
              onChange={(e) => setFormData({...formData, paciente: e.target.value})} 
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
            >
              <option value="">Selecciona un paciente registrado...</option>
              {listaPacientes.map(paciente => (
                <option key={paciente.id} value={paciente.nombre}>
                  {paciente.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-slate-700">Servicios</label>
            </div>
            <select 
              value={formData.servicio} 
              onChange={(e) => setFormData({...formData, servicio: e.target.value})} 
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
            >
              <option value="">Selecciona un servicio registrado...</option>
              {listaServicios.map(servicio => (
                <option key={servicio.id} value={servicio.nombre}>
                  {servicio.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Fecha y Hora de Inicio</label>
            <input type="datetime-local" value={selectedDate ? format(selectedDate, "yyyy-MM-dd'T'HH:mm") : ''} onChange={(e) => setSelectedDate(new Date(e.target.value))} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          
          <div className={`pt-4 flex ${citaSeleccionada ? 'justify-between' : 'justify-end'}`}>
            {citaSeleccionada && (
              <button type="button" onClick={handleEliminarCita} className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium">
                Eliminar
              </button>
            )}
            <div className="space-x-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
              <button type="submit" className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors font-medium shadow-sm">
                {citaSeleccionada ? "Actualizar Cita" : "Guardar Cita"}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}