import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import { Target, Plus, Calendar, Check, X, TrendingUp, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

const FILTER_OPTIONS = [
  { value: 'day', label: 'Journalier' },
  { value: 'month', label: 'Mensuel' },
];

export default function ObjectifsPage() {
  const { api } = useAuth();
  const [objectifs, setObjectifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('day');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    type: 'journalier',
    date: new Date().toISOString().split('T')[0],
    objectif_ventes: 0,
    objectif_rdv: 0,
  });

  useEffect(() => {
    fetchObjectifs();
  }, [filter]);

  const fetchObjectifs = async () => {
    setLoading(true);
    try {
      const today = new Date();
      let start, end;
      
      if (filter === 'day') {
        start = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        end = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
      } else {
        start = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
        end = new Date(today.getFullYear(), 11, 31).toISOString().split('T')[0];
      }
      
      const type = filter === 'day' ? 'journalier' : 'mensuel';
      const response = await api.get(`/objectifs?type=${type}&date_start=${start}&date_end=${end}`);
      setObjectifs(response.data);
    } catch (error) {
      console.error('Error fetching objectifs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/objectifs', formData);
      toast.success('Objectif créé');
      setShowModal(false);
      fetchObjectifs();
    } catch (error) {
      toast.error('Erreur lors de la création');
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const todayObjectif = objectifs.find(o => o.date === today && o.type === 'journalier');

  // Stats
  const totalObjectifs = objectifs.length;
  const atteints = objectifs.filter(o => o.atteint).length;
  const tauxReussite = totalObjectifs > 0 ? Math.round((atteints / totalObjectifs) * 100) : 0;

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Objectifs
            </h1>
            <p className="text-slate-500">Définissez et suivez vos objectifs</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="filter-group">
              {FILTER_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFilter(opt.value)}
                  className={`filter-btn ${filter === opt.value ? 'active' : ''}`}
                  data-testid={`obj-filter-${opt.value}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => {
                setFormData({
                  type: filter === 'day' ? 'journalier' : 'mensuel',
                  date: new Date().toISOString().split('T')[0],
                  objectif_ventes: 0,
                  objectif_rdv: 0,
                });
                setShowModal(true);
              }}
              className="btn-primary"
              data-testid="add-objectif-btn"
            >
              <Plus className="w-4 h-4" />
              Nouvel objectif
            </button>
          </div>
        </div>

        {/* Today's Objective Alert */}
        {filter === 'day' && !todayObjectif && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600" />
            <span className="text-yellow-800">
              Vous n'avez pas encore défini votre objectif journalier pour aujourd'hui!
            </span>
            <button
              onClick={() => {
                setFormData({
                  type: 'journalier',
                  date: today,
                  objectif_ventes: 0,
                  objectif_rdv: 0,
                });
                setShowModal(true);
              }}
              className="ml-auto btn-primary text-sm py-2"
            >
              Définir maintenant
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="stat-card">
            <div className="stat-icon bg-blue-500">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div className="stat-value">{totalObjectifs}</div>
            <div className="stat-label">Objectifs définis</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon bg-emerald-500">
              <Check className="w-6 h-6 text-white" />
            </div>
            <div className="stat-value">{atteints}</div>
            <div className="stat-label">Objectifs atteints</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon bg-purple-500">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="stat-value">{tauxReussite}%</div>
            <div className="stat-label">Taux de réussite</div>
          </div>
        </div>

        {/* Objectives List */}
        <div className="card">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Historique des objectifs {filter === 'day' ? 'journaliers' : 'mensuels'}
            </h3>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : objectifs.length === 0 ? (
            <div className="empty-state">
              <Target className="w-16 h-16" />
              <p className="text-lg font-medium">Aucun objectif</p>
              <p className="text-sm">Commencez par définir vos premiers objectifs</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {objectifs.map((obj) => (
                <div key={obj.id} className="p-4 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    obj.atteint ? 'bg-emerald-100' : 'bg-slate-100'
                  }`}>
                    {obj.atteint ? (
                      <Check className="w-6 h-6 text-emerald-600" />
                    ) : (
                      <Target className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">
                        {obj.type === 'journalier' ? 'Objectif du' : 'Objectif de'} {obj.date}
                      </span>
                      {obj.atteint ? (
                        <span className="badge badge-success">Atteint</span>
                      ) : (
                        <span className="badge badge-warning">En cours</span>
                      )}
                    </div>
                    <div className="flex gap-4 mt-1 text-sm text-slate-500">
                      <span>Ventes: {obj.realise_ventes}/{obj.objectif_ventes}</span>
                      <span>RDV: {obj.realise_rdv}/{obj.objectif_rdv}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-slate-900">
                      {obj.objectif_ventes > 0 
                        ? Math.round((obj.realise_ventes / obj.objectif_ventes) * 100)
                        : 0}%
                    </div>
                    <div className="text-xs text-slate-500">Progression</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Définir un objectif</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Type d'objectif</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="form-select"
                data-testid="obj-type"
              >
                <option value="journalier">Journalier</option>
                <option value="mensuel">Mensuel</option>
              </select>
            </div>

            <div>
              <label className="form-label">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="form-input"
                required
                data-testid="obj-date"
              />
            </div>

            <div>
              <label className="form-label">Objectif de ventes (nombre)</label>
              <input
                type="number"
                value={formData.objectif_ventes}
                onChange={(e) => setFormData({...formData, objectif_ventes: parseInt(e.target.value) || 0})}
                className="form-input"
                min="0"
                data-testid="obj-ventes"
              />
            </div>

            <div>
              <label className="form-label">Objectif de RDV (nombre)</label>
              <input
                type="number"
                value={formData.objectif_rdv}
                onChange={(e) => setFormData({...formData, objectif_rdv: parseInt(e.target.value) || 0})}
                className="form-input"
                min="0"
                data-testid="obj-rdv"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button type="submit" className="btn-primary" data-testid="obj-submit">
                Créer
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
