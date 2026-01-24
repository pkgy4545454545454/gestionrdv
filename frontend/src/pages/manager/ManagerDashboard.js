import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MainLayout } from '../../layouts/MainLayout';
import {
  Users, Calendar, TrendingUp, UserPlus, ClipboardList, MessageSquare,
  ArrowRight, CheckCircle, Clock, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value, color, onClick }) => (
  <div
    onClick={onClick}
    className={`stat-card ${onClick ? 'card-interactive' : ''}`}
    data-testid={`manager-stat-${label.toLowerCase().replace(/\s+/g, '-')}`}
  >
    <div className={`stat-icon ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

export default function ManagerDashboard() {
  const { api, user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    pendingInscriptions: 0,
    totalCommerciaux: 0,
    todayRdv: 0,
    pendingReports: 0,
  });
  const [pendingUsers, setPendingUsers] = useState([]);
  const [performances, setPerformances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
      const monthEnd = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0];

      const [pendingRes, usersRes, perfRes] = await Promise.all([
        api.get('/users/pending'),
        api.get('/users/commerciaux'),
        api.get(`/performances/all?date_start=${monthStart}&date_end=${monthEnd}`),
      ]);

      setPendingUsers(pendingRes.data);
      setPerformances(perfRes.data);
      setStats({
        pendingInscriptions: pendingRes.data.length,
        totalCommerciaux: usersRes.data.length,
        todayRdv: perfRes.data.reduce((sum, p) => sum + (p.rdv_client?.total || 0), 0),
        pendingReports: 0, // Could be calculated
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Welcome */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl p-6 text-white">
          <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Tableau de bord Manager
          </h2>
          <p className="text-purple-100">
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={UserPlus}
            label="Inscriptions en attente"
            value={stats.pendingInscriptions}
            color="bg-orange-500"
            onClick={() => navigate('/manager/inscriptions')}
          />
          <StatCard
            icon={Users}
            label="Commerciaux actifs"
            value={stats.totalCommerciaux}
            color="bg-blue-500"
            onClick={() => navigate('/manager/commerciaux')}
          />
          <StatCard
            icon={Calendar}
            label="RDV ce mois"
            value={stats.todayRdv}
            color="bg-emerald-500"
            onClick={() => navigate('/manager/planning')}
          />
          <StatCard
            icon={TrendingUp}
            label="Ventes conclues"
            value={performances.reduce((sum, p) => sum + (p.rdv_client?.conclus || 0), 0)}
            color="bg-purple-500"
            onClick={() => navigate('/manager/performances')}
          />
        </div>

        {/* Pending Inscriptions */}
        {pendingUsers.length > 0 && (
          <div className="card">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Inscriptions en attente
                </h3>
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              </div>
              <button
                onClick={() => navigate('/manager/inscriptions')}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Voir tout
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {pendingUsers.slice(0, 3).map((user) => (
                <div key={user.id} className="whatsapp-item">
                  <div className="avatar bg-orange-500">
                    {user.prenom[0]}{user.nom[0]}
                  </div>
                  <div className="content">
                    <div className="title">{user.prenom} {user.nom}</div>
                    <div className="subtitle">{user.email} - {user.poste}</div>
                  </div>
                  <span className="badge badge-warning">En attente</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Performers */}
        <div className="card">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Performances de l'équipe (ce mois)
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {performances.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                Aucune donnée de performance
              </div>
            ) : (
              performances.map((perf) => (
                <div key={perf.user_id} className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">
                      {perf.prenom?.[0]}{perf.nom?.[0]}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{perf.prenom} {perf.nom}</p>
                    <div className="flex gap-4 text-sm text-slate-500">
                      <span>{perf.rdv_telephonique?.total || 0} appels</span>
                      <span>{perf.rdv_client?.conclus || 0} ventes</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">{perf.benefice?.brut || 0} CHF</p>
                    <p className="text-xs text-slate-500">Commission</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            onClick={() => navigate('/manager/reprises')}
            className="card card-interactive p-4 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Reprises RDV</p>
              <p className="text-sm text-slate-500">RDV non conclus à redistribuer</p>
            </div>
          </div>

          <div
            onClick={() => navigate('/manager/comptes-rendus')}
            className="card card-interactive p-4 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <ClipboardList className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Comptes rendus</p>
              <p className="text-sm text-slate-500">Rapports journaliers</p>
            </div>
          </div>

          <div
            onClick={() => navigate('/messagerie')}
            className="card card-interactive p-4 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Envoyer une mission</p>
              <p className="text-sm text-slate-500">Assigner des tâches</p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
