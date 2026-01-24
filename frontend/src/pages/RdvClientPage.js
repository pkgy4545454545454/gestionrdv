import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import {
  Calendar, Plus, Search, Edit2, Trash2, Send, Check, X,
  Building, User, MapPin, Clock, DollarSign
} from 'lucide-react';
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

export default function RdvClientPage() {
  const { api } = useAuth();
  const [rdvs, setRdvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('month');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingRdv, setEditingRdv] = useState(null);
  const [domaines, setDomaines] = useState([]);
  const [products, setProducts] = useState([]);
  const [commerciaux, setCommerciaux] = useState([]);
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [selectedRdv, setSelectedRdv] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);

  const [formData, setFormData] = useState({
    date_rdv: new Date().toISOString().split('T')[0],
    heure_rdv: '09:00',
    produit_service: '',
    domaine_activite: '',
    nom_entreprise: '',
    personne_contact: '',
    adresse: '',
    numero: '',
    conclu: false,
    commentaires: '',
    montant: '',
  });

  useEffect(() => {
    fetchData();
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

  const fetchData = async () => {
    setLoading(true);
    try {
      const { start, end } = getDateRange();
      const [rdvRes, domainesRes, productsRes, usersRes] = await Promise.all([
        api.get(`/rdv-client?date_start=${start}&date_end=${end}`),
        api.get('/domaines-activite'),
        api.get('/products-services'),
        api.get('/users/commerciaux'),
      ]);
      setRdvs(rdvRes.data);
      setDomaines(domainesRes.data);
      setProducts(productsRes.data);
      setCommerciaux(usersRes.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.commentaires) {
      toast.error('Veuillez ajouter un commentaire');
      return;
    }
    
    try {
      const data = {
        ...formData,
        montant: formData.montant ? parseFloat(formData.montant) : null,
      };
      
      if (editingRdv) {
        await api.put(`/rdv-client/${editingRdv.id}`, data);
        toast.success('RDV mis à jour');
      } else {
        await api.post('/rdv-client', data);
        toast.success('RDV créé');
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce RDV?')) return;
    try {
      await api.delete(`/rdv-client/${id}`);
      toast.success('RDV supprimé');
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleSuggest = async () => {
    if (selectedUsers.length === 0) {
      toast.error('Sélectionnez au moins un collègue');
      return;
    }
    try {
      await api.post('/suggestions', {
        rdv_id: selectedRdv.id,
        rdv_type: 'client',
        to_user_ids: selectedUsers,
      });
      toast.success('Suggestion envoyée');
      setShowSuggestModal(false);
      setSelectedUsers([]);
    } catch (error) {
      toast.error('Erreur lors de l\'envoi');
    }
  };

  const openEdit = (rdv) => {
    setEditingRdv(rdv);
    setFormData({
      date_rdv: rdv.date_rdv,
      heure_rdv: rdv.heure_rdv,
      produit_service: rdv.produit_service,
      domaine_activite: rdv.domaine_activite,
      nom_entreprise: rdv.nom_entreprise,
      personne_contact: rdv.personne_contact,
      adresse: rdv.adresse,
      numero: rdv.numero,
      conclu: rdv.conclu,
      commentaires: rdv.commentaires,
      montant: rdv.montant || '',
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingRdv(null);
    setFormData({
      date_rdv: new Date().toISOString().split('T')[0],
      heure_rdv: '09:00',
      produit_service: '',
      domaine_activite: '',
      nom_entreprise: '',
      personne_contact: '',
      adresse: '',
      numero: '',
      conclu: false,
      commentaires: '',
      montant: '',
    });
  };

  const filteredRdvs = rdvs.filter(rdv => 
    rdv.nom_entreprise.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rdv.personne_contact.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Planning RDV Clients
            </h1>
            <p className="text-slate-500">{filteredRdvs.length} rendez-vous</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="filter-group">
              {FILTER_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFilter(opt.value)}
                  className={`filter-btn ${filter === opt.value ? 'active' : ''}`}
                  data-testid={`filter-${opt.value}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => { resetForm(); setShowModal(true); }}
              className="btn-primary"
              data-testid="add-rdv-client-btn"
            >
              <Plus className="w-4 h-4" />
              Nouveau
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input pl-10"
            data-testid="search-rdv-client"
          />
        </div>

        {/* RDV List */}
        <div className="card">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : filteredRdvs.length === 0 ? (
            <div className="empty-state">
              <Calendar className="w-16 h-16" />
              <p className="text-lg font-medium">Aucun RDV client</p>
              <p className="text-sm">Planifiez votre premier rendez-vous</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredRdvs.map((rdv) => (
                <div key={rdv.id} className="whatsapp-item group">
                  <div className={`avatar ${rdv.conclu ? 'bg-emerald-500' : 'bg-blue-500'}`}>
                    {rdv.nom_entreprise.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="content">
                    <div className="title">{rdv.nom_entreprise}</div>
                    <div className="subtitle">
                      {rdv.personne_contact} • {rdv.produit_service}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {rdv.date_rdv}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {rdv.heure_rdv}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {rdv.adresse}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {rdv.conclu ? (
                      <span className="badge badge-success">Conclu</span>
                    ) : (
                      <span className="badge badge-info">En attente</span>
                    )}
                    {rdv.montant && (
                      <span className="text-sm font-medium text-emerald-600">
                        {rdv.montant} CHF
                      </span>
                    )}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setSelectedRdv(rdv); setShowSuggestModal(true); }}
                        className="p-2 hover:bg-blue-50 rounded-lg text-blue-600"
                        title="Suggérer"
                        data-testid={`suggest-client-${rdv.id}`}
                      >
                        <Send className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEdit(rdv)}
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"
                        title="Modifier"
                        data-testid={`edit-client-${rdv.id}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(rdv.id)}
                        className="p-2 hover:bg-red-50 rounded-lg text-red-500"
                        title="Supprimer"
                        data-testid={`delete-client-${rdv.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingRdv ? 'Modifier le RDV' : 'Nouveau RDV Client'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Date du RDV</label>
                <input
                  type="date"
                  value={formData.date_rdv}
                  onChange={(e) => setFormData({...formData, date_rdv: e.target.value})}
                  className="form-input"
                  required
                  data-testid="form-date-rdv"
                />
              </div>
              <div>
                <label className="form-label">Heure</label>
                <input
                  type="time"
                  value={formData.heure_rdv}
                  onChange={(e) => setFormData({...formData, heure_rdv: e.target.value})}
                  className="form-input"
                  required
                  data-testid="form-heure-rdv"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Nom de l'entreprise</label>
              <input
                type="text"
                value={formData.nom_entreprise}
                onChange={(e) => setFormData({...formData, nom_entreprise: e.target.value})}
                className="form-input"
                required
                data-testid="form-entreprise-client"
              />
            </div>

            <div>
              <label className="form-label">Personne de contact</label>
              <input
                type="text"
                value={formData.personne_contact}
                onChange={(e) => setFormData({...formData, personne_contact: e.target.value})}
                className="form-input"
                required
                data-testid="form-contact-client"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Produit/Service</label>
                <select
                  value={formData.produit_service}
                  onChange={(e) => setFormData({...formData, produit_service: e.target.value})}
                  className="form-select"
                  required
                  data-testid="form-produit-client"
                >
                  <option value="">Sélectionner</option>
                  {products.map(p => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Domaine</label>
                <select
                  value={formData.domaine_activite}
                  onChange={(e) => setFormData({...formData, domaine_activite: e.target.value})}
                  className="form-select"
                  required
                  data-testid="form-domaine-client"
                >
                  <option value="">Sélectionner</option>
                  {domaines.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">Adresse</label>
              <input
                type="text"
                value={formData.adresse}
                onChange={(e) => setFormData({...formData, adresse: e.target.value})}
                className="form-input"
                required
                data-testid="form-adresse-client"
              />
            </div>

            <div>
              <label className="form-label">Numéro de téléphone</label>
              <input
                type="tel"
                value={formData.numero}
                onChange={(e) => setFormData({...formData, numero: e.target.value})}
                className="form-input"
                required
                data-testid="form-numero-client"
              />
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <input
                type="checkbox"
                id="conclu"
                checked={formData.conclu}
                onChange={(e) => setFormData({...formData, conclu: e.target.checked})}
                className="w-4 h-4 text-blue-600 rounded"
                data-testid="form-conclu"
              />
              <label htmlFor="conclu" className="text-sm font-medium text-slate-700">
                RDV conclu (vente réalisée)
              </label>
            </div>

            {formData.conclu && (
              <div>
                <label className="form-label">Montant de la vente (CHF)</label>
                <input
                  type="number"
                  value={formData.montant}
                  onChange={(e) => setFormData({...formData, montant: e.target.value})}
                  className="form-input"
                  placeholder="0.00"
                  data-testid="form-montant"
                />
              </div>
            )}

            <div>
              <label className="form-label">Commentaires *</label>
              <textarea
                value={formData.commentaires}
                onChange={(e) => setFormData({...formData, commentaires: e.target.value})}
                className="form-input min-h-[100px]"
                placeholder="Compte rendu du RDV..."
                required
                data-testid="form-commentaires-client"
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
              <button type="submit" className="btn-primary" data-testid="form-submit-client">
                {editingRdv ? 'Mettre à jour' : 'Créer'}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Suggest Modal */}
      <Dialog open={showSuggestModal} onOpenChange={setShowSuggestModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Suggérer ce RDV</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Sélectionnez les collègues à qui suggérer ce RDV avec <strong>{selectedRdv?.nom_entreprise}</strong>
            </p>
            
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {commerciaux.map(user => (
                <label key={user.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedUsers([...selectedUsers, user.id]);
                      } else {
                        setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                      }
                    }}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-medium text-blue-600">
                    {user.prenom[0]}{user.nom[0]}
                  </div>
                  <span className="text-sm font-medium">{user.prenom} {user.nom}</span>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowSuggestModal(false); setSelectedUsers([]); }}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button onClick={handleSuggest} className="btn-primary" data-testid="suggest-client-submit">
                <Send className="w-4 h-4" />
                Envoyer
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
