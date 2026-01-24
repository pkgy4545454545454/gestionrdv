import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import { ClipboardList, Plus, Calendar, Search } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

const FILTER_OPTIONS = [
  { value: 'day', label: 'Aujourd\'hui' },
  { value: 'week', label: 'Cette semaine' },
  { value: 'month', label: 'Ce mois' },
  { value: 'year', label: 'Cette année' },
];

export default function ComptesRendusPage() {
  const { api } = useAuth();
  const [comptesRendus, setComptesRendus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('month');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    contenu: '',
    rdv_effectues: 0,
    rdv_conclus: 0,
    difficultes: '',
    reussites: '',
  });

  useEffect(() => {
    fetchComptesRendus();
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

  const fetchComptesRendus = async () => {
    setLoading(true);
    try {
      const { start, end } = getDateRange();
      const response = await api.get(`/comptes-rendus?date_start=${start}&date_end=${end}`);
      setComptesRendus(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/comptes-rendus', formData);
      toast.success('Compte rendu envoyé');
      setShowModal(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        contenu: '',
        rdv_effectues: 0,
        rdv_conclus: 0,
        difficultes: '',
        reussites: '',
      });
      fetchComptesRendus();
    } catch (error) {
      toast.error('Erreur lors de l\'envoi');
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Comptes Rendus
            </h1>
            <p className="text-slate-500">Soumettez vos rapports journaliers</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="filter-group">
              {FILTER_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFilter(opt.value)}
                  className={`filter-btn ${filter === opt.value ? 'active' : ''}`}
                  data-testid={`cr-filter-${opt.value}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setShowModal(true)}
              className="btn-primary"
              data-testid="add-cr-btn"
            >
              <Plus className="w-4 h-4" />
              Nouveau
            </button>
          </div>
        </div>

        {/* List */}
        <div className="card">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : comptesRendus.length === 0 ? (
            <div className="empty-state">
              <ClipboardList className="w-16 h-16" />
              <p className="text-lg font-medium">Aucun compte rendu</p>
              <p className="text-sm">Soumettez votre premier compte rendu de la journée</p>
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
                        <p className="font-semibold text-slate-900">{cr.date}</p>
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

      {/* Create Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouveau compte rendu</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="form-input"
                required
                data-testid="cr-date"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">RDV effectués</label>
                <input
                  type="number"
                  value={formData.rdv_effectues}
                  onChange={(e) => setFormData({...formData, rdv_effectues: parseInt(e.target.value) || 0})}
                  className="form-input"
                  min="0"
                  data-testid="cr-rdv-effectues"
                />
              </div>
              <div>
                <label className="form-label">RDV conclus</label>
                <input
                  type="number"
                  value={formData.rdv_conclus}
                  onChange={(e) => setFormData({...formData, rdv_conclus: parseInt(e.target.value) || 0})}
                  className="form-input"
                  min="0"
                  data-testid="cr-rdv-conclus"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Résumé de la journée</label>
              <textarea
                value={formData.contenu}
                onChange={(e) => setFormData({...formData, contenu: e.target.value})}
                className="form-input min-h-[100px]"
                required
                placeholder="Décrivez votre journée..."
                data-testid="cr-contenu"
              />
            </div>

            <div>
              <label className="form-label">Réussites</label>
              <textarea
                value={formData.reussites}
                onChange={(e) => setFormData({...formData, reussites: e.target.value})}
                className="form-input min-h-[60px]"
                placeholder="Vos succès du jour..."
                data-testid="cr-reussites"
              />
            </div>

            <div>
              <label className="form-label">Difficultés rencontrées</label>
              <textarea
                value={formData.difficultes}
                onChange={(e) => setFormData({...formData, difficultes: e.target.value})}
                className="form-input min-h-[60px]"
                placeholder="Obstacles ou problèmes..."
                data-testid="cr-difficultes"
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
              <button type="submit" className="btn-primary" data-testid="cr-submit">
                Envoyer
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
