import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MainLayout } from '../../layouts/MainLayout';
import { TrendingUp, Users, DollarSign, Phone, Calendar, ArrowUp, ArrowDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const FILTER_OPTIONS = [
  { value: 'day', label: 'Aujourd\'hui' },
  { value: 'week', label: 'Cette semaine' },
  { value: 'month', label: 'Ce mois' },
  { value: 'year', label: 'Cette année' },
];

export default function ManagerPerformancesPage() {
  const { api } = useAuth();
  const [performances, setPerformances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('month');

  useEffect(() => {
    fetchPerformances();
  }, [filter]);

  const getDateRange = () => {
    const today = new Date();
    let start, end;
    
    switch (filter) {
      case 'day':
        start = end = today.toISOString().split('T')[0];
        break;
      case 'week':
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        start = weekStart.toISOString().split('T')[0];
        end = weekEnd.toISOString().split('T')[0];
        break;
      case 'month':
        start = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        end = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
        break;
      case 'year':
        start = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
        end = new Date(today.getFullYear(), 11, 31).toISOString().split('T')[0];
        break;
      default:
        start = end = today.toISOString().split('T')[0];
    }
    return { start, end };
  };

  const fetchPerformances = async () => {
    setLoading(true);
    try {
      const { start, end } = getDateRange();
      const response = await api.get(`/performances/all?date_start=${start}&date_end=${end}`);
      setPerformances(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalStats = performances.reduce((acc, p) => ({
    appels: acc.appels + (p.rdv_telephonique?.total || 0),
    rdvPris: acc.rdvPris + (p.rdv_telephonique?.pris || 0),
    rdvClients: acc.rdvClients + (p.rdv_client?.total || 0),
    conclus: acc.conclus + (p.rdv_client?.conclus || 0),
    benefice: acc.benefice + (p.benefice?.brut || 0),
  }), { appels: 0, rdvPris: 0, rdvClients: 0, conclus: 0, benefice: 0 });

  const chartData = performances.map(p => ({
    name: `${p.prenom} ${p.nom?.[0] || ''}`,
    appels: p.rdv_telephonique?.total || 0,
    ventes: p.rdv_client?.conclus || 0,
    commission: p.benefice?.brut || 0,
  }));

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Performances Globales
            </h1>
            <p className="text-slate-500">Vue d'ensemble de l'équipe commerciale</p>
          </div>
          
          <div className="filter-group">
            {FILTER_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={`filter-btn ${filter === opt.value ? 'active' : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {/* Global Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="stat-card">
                <div className="stat-icon bg-blue-500">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <div className="stat-value">{totalStats.appels}</div>
                <div className="stat-label">Appels totaux</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon bg-emerald-500">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div className="stat-value">{totalStats.rdvPris}</div>
                <div className="stat-label">RDV obtenus</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon bg-purple-500">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div className="stat-value">{totalStats.rdvClients}</div>
                <div className="stat-label">RDV clients</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon bg-orange-500">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div className="stat-value">{totalStats.conclus}</div>
                <div className="stat-label">Ventes conclues</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon bg-green-500">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div className="stat-value">{totalStats.benefice} CHF</div>
                <div className="stat-label">Commissions totales</div>
              </div>
            </div>

            {/* Chart */}
            <div className="card p-6">
              <h3 className="font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Comparatif par commercial
              </h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#64748B', fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="appels" name="Appels" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ventes" name="Ventes" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Detailed Table */}
            <div className="card">
              <div className="p-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Détail par commercial
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-500">Commercial</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-slate-500">Appels</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-slate-500">RDV obtenus</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-slate-500">RDV clients</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-slate-500">Conclus</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-slate-500">Taux</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-slate-500">Commission</th>
                    </tr>
                  </thead>
                  <tbody>
                    {performances.map((p) => {
                      const taux = p.rdv_client?.total > 0 
                        ? Math.round((p.rdv_client?.conclus / p.rdv_client?.total) * 100)
                        : 0;
                      return (
                        <tr key={p.user_id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                <span className="text-blue-600 font-medium text-sm">
                                  {p.prenom?.[0]}{p.nom?.[0]}
                                </span>
                              </div>
                              <span className="font-medium">{p.prenom} {p.nom}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">{p.rdv_telephonique?.total || 0}</td>
                          <td className="py-3 px-4 text-center">{p.rdv_telephonique?.pris || 0}</td>
                          <td className="py-3 px-4 text-center">{p.rdv_client?.total || 0}</td>
                          <td className="py-3 px-4 text-center">
                            <span className="text-emerald-600 font-medium">{p.rdv_client?.conclus || 0}</span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`badge ${taux >= 50 ? 'badge-success' : taux >= 25 ? 'badge-warning' : 'badge-danger'}`}>
                              {taux}%
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-medium text-emerald-600">
                            {p.benefice?.brut || 0} CHF
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}
