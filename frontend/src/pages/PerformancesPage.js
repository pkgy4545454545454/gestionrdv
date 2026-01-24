import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import { TrendingUp, Calendar, Phone, Users, DollarSign, ArrowUp, ArrowDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const FILTER_OPTIONS = [
  { value: 'day', label: 'Aujourd\'hui' },
  { value: 'week', label: 'Cette semaine' },
  { value: 'month', label: 'Ce mois' },
  { value: 'year', label: 'Cette année' },
];

const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444'];

export default function PerformancesPage() {
  const { api } = useAuth();
  const [performances, setPerformances] = useState(null);
  const [filter, setFilter] = useState('month');
  const [loading, setLoading] = useState(true);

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
      const response = await api.get(`/performances?date_start=${start}&date_end=${end}`);
      setPerformances(response.data);
    } catch (error) {
      console.error('Error fetching performances:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = performances ? [
    { name: 'Appels', value: performances.rdv_telephonique?.total || 0, color: '#2563EB' },
    { name: 'RDV obtenus', value: performances.rdv_telephonique?.pris || 0, color: '#10B981' },
    { name: 'Ventes', value: performances.rdv_client?.conclus || 0, color: '#F59E0B' },
    { name: 'Non conclus', value: performances.rdv_client?.non_conclus || 0, color: '#EF4444' },
  ] : [];

  const pieData = performances ? [
    { name: 'Conclus', value: performances.rdv_client?.conclus || 0 },
    { name: 'Non conclus', value: performances.rdv_client?.non_conclus || 0 },
  ] : [];

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Performances
            </h1>
            <p className="text-slate-500">Suivez vos résultats commerciaux</p>
          </div>
          
          <div className="filter-group">
            {FILTER_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={`filter-btn ${filter === opt.value ? 'active' : ''}`}
                data-testid={`perf-filter-${opt.value}`}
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
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="stat-card">
                <div className="stat-icon bg-blue-500">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <div className="stat-value">{performances?.rdv_telephonique?.total || 0}</div>
                <div className="stat-label">Appels effectués</div>
                <div className="flex items-center mt-2 text-sm">
                  <span className="text-emerald-600 flex items-center">
                    <ArrowUp className="w-4 h-4" />
                    {performances?.rdv_telephonique?.pris || 0} RDV obtenus
                  </span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon bg-emerald-500">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div className="stat-value">{performances?.rdv_client?.total || 0}</div>
                <div className="stat-label">RDV clients</div>
                <div className="flex items-center mt-2 text-sm">
                  <span className="text-emerald-600 flex items-center">
                    <ArrowUp className="w-4 h-4" />
                    {performances?.rdv_client?.conclus || 0} conclus
                  </span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon bg-orange-500">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div className="stat-value">{performances?.benefice?.brut || 0} CHF</div>
                <div className="stat-label">Commission brute</div>
                <div className="text-sm text-slate-500 mt-2">
                  Net: {performances?.benefice?.net || 0} CHF
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon bg-purple-500">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div className="stat-value">
                  {performances?.rdv_telephonique?.total > 0 
                    ? Math.round((performances?.rdv_telephonique?.pris / performances?.rdv_telephonique?.total) * 100)
                    : 0}%
                </div>
                <div className="stat-label">Taux de conversion</div>
                <div className="text-sm text-slate-500 mt-2">
                  Appels → RDV
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart */}
              <div className="card p-6">
                <h3 className="font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Vue d'ensemble
                </h3>
                <div className="h-64">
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
                      <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Chart */}
              <div className="card p-6">
                <h3 className="font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Répartition des RDV clients
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#10B981" />
                        <Cell fill="#EF4444" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-6 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <span className="text-sm text-slate-600">Conclus ({performances?.rdv_client?.conclus || 0})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-sm text-slate-600">Non conclus ({performances?.rdv_client?.non_conclus || 0})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Commission Details */}
            <div className="card p-6">
              <h3 className="font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Détail des commissions
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-slate-500">Produit/Service</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-slate-500">Taux</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-slate-500">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 px-4 font-medium">Standard</td>
                      <td className="py-3 px-4 text-center">
                        <span className="badge badge-success">16%</span>
                      </td>
                      <td className="py-3 px-4 text-right text-slate-500">Prestation standard</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 px-4 font-medium">Guest</td>
                      <td className="py-3 px-4 text-center">
                        <span className="badge badge-success">16%</span>
                      </td>
                      <td className="py-3 px-4 text-right text-slate-500">Prestation Guest</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 px-4 font-medium">Optimisation Starter</td>
                      <td className="py-3 px-4 text-center">
                        <span className="badge badge-info">8%</span>
                      </td>
                      <td className="py-3 px-4 text-right text-slate-500">Optimisation d'entreprise</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium">Optimisation Elite</td>
                      <td className="py-3 px-4 text-center">
                        <span className="badge badge-info">8%</span>
                      </td>
                      <td className="py-3 px-4 text-right text-slate-500">Optimisation avancée</td>
                    </tr>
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
