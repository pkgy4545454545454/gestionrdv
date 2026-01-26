import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Phone, Calendar, TrendingUp, FileText, GraduationCap,
  MessageSquare, Target, ClipboardList, Users, UserPlus, FolderOpen,
  Bell, Menu, X, LogOut, ChevronDown, Settings, Building
} from 'lucide-react';

// Titelli Logo Component
const TitelliLogo = ({ className = "w-10 h-10" }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="45" fill="url(#gradientSidebar)" />
    <path d="M30 35H70V42H54V70H46V42H30V35Z" fill="white" />
    <path d="M58 50H70V57H58V50Z" fill="white" opacity="0.8" />
    <path d="M58 60H66V67H58V60Z" fill="white" opacity="0.6" />
    <defs>
      <linearGradient id="gradientSidebar" x1="0" y1="0" x2="100" y2="100">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="100%" stopColor="#8B5CF6" />
      </linearGradient>
    </defs>
  </svg>
);

const NotificationDot = () => (
  <span className="relative flex h-2.5 w-2.5">
    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
  </span>
);

export const MainLayout = ({ children }) => {
  const { user, logout, api, isManager } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const [notifsRes, countRes] = await Promise.all([
        api.get('/notifications'),
        api.get('/notifications/unread-count')
      ]);
      setNotifications(notifsRes.data.slice(0, 10));
      setUnreadCount(countRes.data.count);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const commercialNav = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
    { path: '/rdv-telephonique', icon: Phone, label: 'RDV Téléphoniques' },
    { path: '/rdv-client', icon: Calendar, label: 'Planning Clients' },
    { path: '/performances', icon: TrendingUp, label: 'Performances' },
    { path: '/objectifs', icon: Target, label: 'Objectifs' },
    { path: '/suggestions', icon: Users, label: 'Suggestions RDV' },
    { path: '/messagerie', icon: MessageSquare, label: 'Messagerie' },
    { path: '/comptes-rendus', icon: ClipboardList, label: 'Comptes Rendus' },
    { path: '/documents', icon: FolderOpen, label: 'Documents' },
    { path: '/formations', icon: GraduationCap, label: 'Formations' },
    { path: '/clients-potentiels', icon: Building, label: 'Clients Potentiels' },
  ];

  const managerNav = [
    { path: '/manager', icon: LayoutDashboard, label: 'Tableau de bord' },
    { path: '/manager/inscriptions', icon: UserPlus, label: 'Inscriptions' },
    { path: '/manager/commerciaux', icon: Users, label: 'Commerciaux' },
    { path: '/manager/rdv-telephonique', icon: Phone, label: 'RDV Téléphoniques' },
    { path: '/manager/planning', icon: Calendar, label: 'Planning Global' },
    { path: '/manager/performances', icon: TrendingUp, label: 'Performances' },
    { path: '/manager/reprises', icon: ClipboardList, label: 'Reprises RDV' },
    { path: '/manager/objectifs', icon: Target, label: 'Objectifs' },
    { path: '/messagerie', icon: MessageSquare, label: 'Messagerie' },
    { path: '/manager/comptes-rendus', icon: FileText, label: 'Comptes Rendus' },
    { path: '/manager/documents', icon: FolderOpen, label: 'Documents' },
    { path: '/manager/formations', icon: GraduationCap, label: 'Formations' },
    { path: '/clients-potentiels', icon: Building, label: 'Clients Potentiels' },
  ];

  const navItems = isManager ? managerNav : commercialNav;

  // Check for notifications in each section
  const getNotificationForPath = (path) => {
    const pathNotifs = {
      '/suggestions': notifications.filter(n => n.type === 'suggestion' && !n.read).length,
      '/messagerie': notifications.filter(n => (n.type === 'message' || n.type === 'mission') && !n.read).length,
      '/formations': notifications.filter(n => n.type === 'formation' && !n.read).length,
      '/manager/inscriptions': notifications.filter(n => n.type === 'inscription' && !n.read).length,
      '/manager/comptes-rendus': notifications.filter(n => n.type === 'compte_rendu' && !n.read).length,
    };
    return pathNotifs[path] || 0;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <Building className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                SalesFlow Pro
              </h2>
              <p className="text-xs text-slate-500">{isManager ? 'Manager' : 'Commercial'}</p>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const notifCount = getNotificationForPath(item.path);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-item ${isActive ? 'active' : ''}`
                }
                onClick={() => setSidebarOpen(false)}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="flex-1">{item.label}</span>
                {notifCount > 0 && <NotificationDot />}
              </NavLink>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-blue-600 font-semibold">
                {user?.prenom?.[0]}{user?.nom?.[0]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">
                {user?.prenom} {user?.nom}
              </p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              data-testid="logout-btn"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="header">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
              data-testid="mobile-menu-btn"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              {navItems.find(item => location.pathname === item.path)?.label || 'SalesFlow Pro'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors"
                data-testid="notifications-btn"
              >
                <Bell className="w-5 h-5 text-slate-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-50 animate-slideUp">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900">Notifications</h3>
                    <button
                      onClick={async () => {
                        await api.post('/notifications/read-all');
                        fetchNotifications();
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700"
                    >
                      Tout marquer lu
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-slate-500 text-sm">Aucune notification</p>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer ${
                            !notif.read ? 'bg-blue-50/50' : ''
                          }`}
                          onClick={async () => {
                            await api.post(`/notifications/${notif.id}/read`);
                            fetchNotifications();
                            if (notif.link) navigate(notif.link);
                            setShowNotifications(false);
                          }}
                        >
                          <p className="text-sm font-medium text-slate-900">{notif.title}</p>
                          <p className="text-xs text-slate-500 mt-1">{notif.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
