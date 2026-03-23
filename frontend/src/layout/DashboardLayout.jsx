import { motion } from 'framer-motion';
import { Activity, Bell, LogOut, Menu, User } from 'lucide-react';
import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Chatbot from '../components/Chatbot';
import Sidebar from '../components/Sidebar';

const DashboardLayout = ({ setIsAuthenticated }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    navigate('/login');
  };

  const user = JSON.parse(localStorage.getItem('user') || '{"name":"Doctor"}');

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary via-white to-blue-50/30 flex">
      {/* Sidebar - Fixed position */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Content Area - with left margin for sidebar */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-72">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-20 bg-white/80 backdrop-blur-md border-b border-gray-100">
          <div className="flex items-center justify-between h-full px-4 lg:px-6">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2.5 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-6 h-6 text-gray-700" />
            </button>

            {/* Logo (Mobile) */}
            <div className="lg:hidden flex items-center space-x-2">
              <div className="p-2 bg-primary rounded-xl">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">MediTB AI</span>
            </div>

            {/* Spacer */}
            <div className="hidden lg:block" />

            {/* Right Side */}
            <div className="flex items-center space-x-3">
              {/* Notifications */}
              <button className="p-2.5 rounded-xl hover:bg-gray-100 transition-colors relative">
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              </button>

              {/* User Menu */}
              <div className="flex items-center space-x-3 pl-3 border-l border-gray-200">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-gray-900">{user.name || 'Doctor'}</p>
                  <p className="text-xs text-gray-500">Healthcare Provider</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-lg shadow-primary/30">
                  <User className="w-5 h-5 text-white" />
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2.5 rounded-xl hover:bg-red-50 text-gray-600 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 lg:p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet context={{ setIsAuthenticated }} />
          </motion.div>
        </main>
      </div>

      {/* Chatbot */}
      <Chatbot />
    </div>
  );
};

export default DashboardLayout;

