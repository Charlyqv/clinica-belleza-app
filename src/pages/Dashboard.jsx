import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { obtenerEstadisticas } from '../services/dashboardService';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({
    citasHoy: 0,
    totalPacientes: 0,
    totalServicios: 0,
    proximasCitas: []
  });
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const data = await obtenerEstadisticas();
        setStats(data);
      } catch (error) {
        console.error("Error cargando el dashboard", error);
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, []);

  if (cargando) {
    return <div className="p-8 text-center text-slate-500">Cargando resumen...</div>;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Panel de Control</h1>
        <p className="mt-1 text-slate-600">Bienvenido de nuevo. Aquí tienes el resumen de tu clínica.</p>
      </div>

      {/* Tarjetas de Estadísticas (Grid responsivo) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Tarjeta 1 */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 flex items-center space-x-4">
          <div className="p-3 bg-teal-100 text-teal-600 rounded-lg">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Citas para Hoy</p>
            <p className="text-2xl font-bold text-slate-800">{stats.citasHoy}</p>
          </div>
        </div>

        {/* Tarjeta 2 */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Pacientes</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalPacientes}</p>
          </div>
        </div>

        {/* Tarjeta 3 */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 flex items-center space-x-4">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Servicios Activos</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalServicios}</p>
          </div>
        </div>
      </div>

      {/* Lista de Próximas Citas */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800">Próximas Citas</h2>
          <Link to="/calendario" className="text-sm text-teal-600 hover:text-teal-700 font-medium">Ver Calendario &rarr;</Link>
        </div>
        
        <div className="divide-y divide-slate-100">
          {stats.proximasCitas.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No hay citas programadas próximamente.</div>
          ) : (
            stats.proximasCitas.map((cita) => {
              const fecha = new Date(cita.fecha_hora_inicio);
              return (
                <div key={cita.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center space-x-4">
                    {/* Indicador de Fecha */}
                    <div className="flex flex-col items-center justify-center bg-slate-100 rounded-lg w-14 h-14 shrink-0">
                      <span className="text-xs font-bold text-slate-500 uppercase">{format(fecha, 'MMM', { locale: es })}</span>
                      <span className="text-lg font-bold text-teal-600">{format(fecha, 'dd')}</span>
                    </div>
                    {/* Info de la Cita */}
                    <div>
                      <p className="text-sm font-bold text-slate-800">{cita.cliente.nombre}</p>
                      <p className="text-sm text-slate-500">{cita.servicio.nombre}</p>
                    </div>
                  </div>
                  {/* Hora y Estado */}
                  <div className="flex items-center space-x-4 sm:text-right">
                    <div className="text-sm font-medium text-slate-600">
                      {format(fecha, 'hh:mm a')}
                    </div>
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-700">
                      {cita.estado}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}