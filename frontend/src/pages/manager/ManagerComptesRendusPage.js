import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MainLayout } from '../../layouts/MainLayout';
import { ClipboardList, Calendar, Search, User } from 'lucide-react';

const FILTER_OPTIONS = [
  { value: 'day', label: 'Aujourd\'hui' },
  { value: 'week', label: 'Cette semaine' },
  { value: 'month', label: 'Ce mois' },
  { value: 'year', label: 'Cette année' },
];

export default function ManagerComptesRendusPage() {
  const { api } = useAuth();
  const [comptesRendus, setComptesRendus] = useState([]);
  const [commerciaux, setCommerciaux] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('month');
  const [selectedUser, setSelectedUser] = useState('');

  useEffect(() => {
    fetchData();
  }, [filter, selectedUser]);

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

  const fetchData = async () => {
    setLoading(true);
    try {
      const { start, end } = getDateRange();
      let url = `/comptes-rendus?date_start=${start}&date_end=${end}`;
      if (selectedUser) {
        url += `&user_id=${selectedUser}`;
      }
      
      const [crRes, usersRes] = await Promise.all([
        api.get(url),
        api.get('/users/commerciaux'),
      ]);
      setComptesRendus(crRes.data);
      setCommerciaux(usersRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get user name by ID
  const getUserName = (userId) => {
    const user = commerciaux.find(u => u.id === userId);
    return user ? `${user.prenom} ${user.nom}` : 'Inconnu';
  };

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Comptes Rendus
            </h1>
            <p className="text-slate-500">{comptesRendus.length} rapports</p>
          </div>
          
          <div className="flex items-center gap-3">
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="form-select"
              data-testid="filter-commercial"
            >
              <option value="">Tous les commerciaux</option>
              {commerciaux.map(u => (
                <option key={u.id} value={u.id}>{u.prenom} {u.nom}</option>
              ))}
            </select>
            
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
        </div>

        <div className="card">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : comptesRendus.length === 0 ? (
            <div className="empty-state">
              <ClipboardList className="w-16 h-16" />
              <p className="text-lg font-medium">Aucun compte rendu</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {comptesRendus.map((cr) => (
                <div key={cr.id} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900">{cr.date}</p>
                          <span className="badge badge-info">
                            {getUserName(cr.user_id)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">
                          {cr.rdv_effectues} RDV effectués, {cr.rdv_conclus} conclus
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500 mb-1">Résumé</p>
                      <p className="text-sm text-slate-700">{cr.contenu}</p>
                    </div>
                    {cr.reussites && (
                      <div>
                        <p className="text-xs font-medium text-emerald-600 mb-1">Réussites</p>
                        <p className="text-sm text-slate-700">{cr.reussites}</p>
                      </div>
                    )}
                    {cr.difficultes && (
                      <div>
                        <p className="text-xs font-medium text-red-600 mb-1">Difficultés</p>
                        <p className="text-sm text-slate-700">{cr.difficultes}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
