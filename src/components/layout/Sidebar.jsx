import { Link, useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { logoutUsuario } from '../../services/authService';

export default function Sidebar({ isOpen, setIsOpen }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Recuperamos el nombre del usuario logueado para mostrarlo en el menú
  const user = JSON.parse(localStorage.getItem('user')) || { name: 'Usuario' };

  const handleLogout = async () => {
    // 1. Confirmación visual para evitar clics accidentales
    const result = await Swal.fire({
      title: '¿Cerrar sesión?',
      text: "Saldrás del sistema de la clínica.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0d9488', // teal-600
      cancelButtonColor: '#ef4444',  // red-500
      confirmButtonText: 'Sí, salir',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        // 2. Le avisamos a Laravel que destruya el token en la base de datos
        await logoutUsuario();
      } catch (error) {
        console.error("El token ya estaba expirado o hubo un error en el servidor", error);
      } finally {
        // 3. Limpiamos la memoria del navegador (pase lo que pase en el servidor)
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // 4. El candado de App.jsx hará el resto, pero forzamos la navegación al Login
        navigate('/', { replace: true });
      }
    }
  };

  // Enlaces de navegación
  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { name: 'Calendario', path: '/calendario', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { name: 'Pacientes', path: '/pacientes', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
    { name: 'Servicios', path: '/servicios', icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z' },
  ];

  return (
    <>
      {/* Fondo oscuro para móviles cuando el menú está abierto */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-20 md:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Menú Lateral */}
      <aside className={`fixed md:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out flex flex-col h-full shadow-xl md:shadow-none`}>
        
        {/* Encabezado del Menú */}
        <div className="p-6 flex items-center justify-between border-b border-slate-100">
          <h2 className="text-2xl font-bold text-teal-600 tracking-wider">CLÍNICA</h2>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-400 hover:text-slate-600">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Info del Usuario Logueado */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center space-x-3">
          <div className="h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="text-sm font-medium text-slate-700 truncate">
            {user.name}
          </div>
        </div>

        {/* Enlaces */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${isActive ? 'bg-teal-50 text-teal-700 font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'}`}
              >
                <svg className={`w-5 h-5 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={link.icon} />
                </svg>
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Botón de Salir (Abajo) */}
        <div className="p-4 border-t border-slate-200">
          <button 
            onClick={handleLogout}
            className="flex items-center w-full space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-xl transition-colors font-medium"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Cerrar Sesión</span>
          </button>
        </div>
        
      </aside>
    </>
  );
}