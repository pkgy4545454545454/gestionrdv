import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import {
  Phone, Calendar, TrendingUp, Target, MessageSquare, AlertCircle,
  ArrowRight, CheckCircle, Clock, Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value, color, onClick }) => (
  <div
    onClick={onClick}
    className={`stat-card ${onClick ? 'card-interactive' : ''}`}
    data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}
  >
    <div className={`stat-icon ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const QuickAction = ({ icon: Icon, label, description, onClick, hasNotification }) => (
  <div
    onClick={onClick}
    className="card card-interactive p-4 flex items-center gap-4"
    data-testid={`action-${label.toLowerCase().replace(/\s+/g, '-')}`}
  >
    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center relative">
      <Icon className="w-6 h-6 text-blue-600" />
      {hasNotification && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
        </span>
      )}
    </div>
    <div className="flex-1">
      <p className="font-semibold text-slate-900">{label}</p>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
    <ArrowRight className="w-5 h-5 text-slate-400" />
  </div>
);

export default function DashboardPage() {
  const { api, user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [performances, setPerformances] = useState(null);
  const [todayRdv, setTodayRdv] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [statsRes, perfRes, rdvRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get(`/performances?date_start=${today}&date_end=${today}`),
        api.get(`/rdv-client?date_start=${today}&date_end=${today}`)
      ]);
      setStats(statsRes.data);
      setPerformances(perfRes.data);
      setTodayRdv(rdvRes.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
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
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
          <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Bonjour, {user?.prenom}! 👋
          </h2>
          <p className="text-blue-100">
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          
          {/* Daily Objective Alert */}
          {!stats?.objective && (
            <div className="mt-4 bg-white/10 rounded-xl p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-300" />
              <span className="text-sm">N'oubliez pas de définir votre objectif journalier!</span>
              <button
                onClick={() => navigate('/objectifs')}
                className="ml-auto btn-secondary bg-white/20 border-white/30 text-white hover:bg-white/30"
              >
                Définir
              </button>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Calendar}
            label="RDV Aujourd'hui"
            value={stats?.rdv_today || 0}
            color="bg-blue-500"
            onClick={() => navigate('/rdv-client')}
          />
          <StatCard
            icon={Users}
            label="Suggestions en attente"
            value={stats?.pending_suggestions || 0}
            color="bg-emerald-500"
            onClick={() => navigate('/suggestions')}
          />
          <StatCard
            icon={MessageSquare}
            label="Messages non lus"
            value={stats?.unread_messages || 0}
            color="bg-purple-500"
            onClick={() => navigate('/messagerie')}
          />
          <StatCard
            icon={TrendingUp}
            label="RDV conclus (mois)"
            value={performances?.rdv_client?.conclus || 0}
            color="bg-orange-500"
            onClick={() => navigate('/performances')}
          />
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-lg font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Actions rapides
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <QuickAction
              icon={Phone}
              label="Nouveau RDV Téléphonique"
              description="Planifier un appel prospect"
              onClick={() => navigate('/rdv-telephonique')}
            />
            <QuickAction
              icon={Calendar}
              label="Nouveau RDV Client"
              description="Ajouter un rendez-vous client"
              onClick={() => navigate('/rdv-client')}
            />
            <QuickAction
              icon={Target}
              label="Mes Objectifs"
              description="Voir et définir vos objectifs"
              onClick={() => navigate('/objectifs')}
              hasNotification={!stats?.objective}
            />
            <QuickAction
              icon={MessageSquare}
              label="Messagerie"
              description="Consulter vos messages"
              onClick={() => navigate('/messagerie')}
              hasNotification={stats?.unread_messages > 0}
            />
          </div>
        </div>

        {/* Today's Appointments */}
        <div className="card">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              RDV Clients du jour
            </h3>
            <button
              onClick={() => navigate('/rdv-client')}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Voir tout
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {todayRdv.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Aucun rendez-vous prévu aujourd'hui</p>
              </div>
            ) : (
              todayRdv.slice(0, 5).map((rdv) => (
                <div key={rdv.id} className="whatsapp-item">
                  <div className={`avatar ${rdv.conclu ? 'bg-emerald-500' : 'bg-blue-500'}`}>
                    {rdv.nom_entreprise.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="content">
                    <div className="title">{rdv.nom_entreprise}</div>
                    <div className="subtitle">{rdv.personne_contact} - {rdv.adresse}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="meta">{rdv.heure_rdv}</span>
                    {rdv.conclu ? (
                      <span className="badge badge-success">Conclu</span>
                    ) : (
                      <span className="badge badge-info">En attente</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Performance Summary */}
        {performances && (
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Résumé des performances
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-slate-50 rounded-xl">
                <p className="text-2xl font-bold text-blue-600">{performances.rdv_telephonique?.total || 0}</p>
                <p className="text-sm text-slate-500">Appels totaux</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-xl">
                <p className="text-2xl font-bold text-emerald-600">{performances.rdv_telephonique?.pris || 0}</p>
                <p className="text-sm text-slate-500">RDV obtenus</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-xl">
                <p className="text-2xl font-bold text-purple-600">{performances.rdv_client?.conclus || 0}</p>
                <p className="text-sm text-slate-500">Ventes conclues</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-xl">
                <p className="text-2xl font-bold text-orange-600">{performances.benefice?.brut || 0} CHF</p>
                <p className="text-sm text-slate-500">Commission</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
