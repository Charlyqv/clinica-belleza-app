import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';

// Importación de las páginas
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Clients from './pages/Clients';
import Services from './pages/Services';

const MainLayout = ({ isSidebarOpen, setIsSidebarOpen }) => {

  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center shadow-md z-20">
          <h1 className="text-xl font-bold text-teal-400 tracking-wider">CLÍNICA</h1>
          <button onClick={() => setIsSidebarOpen(true)} className="p-1 text-slate-300 hover:text-white focus:outline-none">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </header>

        <main className="flex-1 overflow-y-auto relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// 2. TU COMPONENTE APP PRINCIPAL
export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <Router>
      <Routes>
        
        {/* RUTA PÚBLICA: Totalmente sola, sin Layout */}
        <Route path="/" element={<Login />} />

        {/* RUTAS PRIVADAS: Envueltas en el MainLayout para que tengan Sidebar */}
        <Route element={<MainLayout isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/calendario" element={<Calendar />} />
          <Route path="/pacientes" element={<Clients />} />
          <Route path="/servicios" element={<Services />} />
        </Route>

      </Routes>
    </Router>
  );
}