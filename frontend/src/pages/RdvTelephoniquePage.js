import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import {
  Phone, Plus, Search, Filter, Edit2, Trash2, Send, Check, X,
  Calendar, Building, User, MapPin, Clock, MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

const FILTER_OPTIONS = [
  { value: 'day', label: 'Aujourd\'hui' },
  { value: 'week', label: 'Cette semaine' },
  { value: 'month', label: 'Ce mois' },
  { value: 'year', label: 'Cette année' },
];

export default function RdvTelephoniquePage() {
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
    date: new Date().toISOString().split('T')[0],
    heure: '09:00',
    produit_service: '',
    domaine_activite: '',
    nom_entreprise: '',
    personne_contact: '',
    adresse: '',
    numero: '',
    rdv_pris: false,
    date_rdv_etablie: '',
    commentaires: '',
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
        api.get(`/rdv-telephonique?date_start=${start}&date_end=${end}`),
        api.get('/domaines-activite'),
        api.get('/products-services'),
        api.get('/users/commerciaux'),
      ]);
      setRdvs(rdvRes.data);
      setDomaines(domainesRes.data);
      setProducts(productsRes.data);
      setCommerciaux(usersRes.data);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.commentaires && !formData.rdv_pris) {
      toast.error('Veuillez ajouter un commentaire');
      return;
    }
    
    try {
      if (editingRdv) {
        await api.put(`/rdv-telephonique/${editingRdv.id}`, formData);
        toast.success('RDV mis à jour');
      } else {
        await api.post('/rdv-telephonique', formData);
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
    if (!window.confirm('Supprimer ce RDV téléphonique?')) return;
    try {
      await api.delete(`/rdv-telephonique/${id}`);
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
        rdv_type: 'telephonique',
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
      date: rdv.date,
      heure: rdv.heure,
      produit_service: rdv.produit_service,
      domaine_activite: rdv.domaine_activite,
      nom_entreprise: rdv.nom_entreprise,
      personne_contact: rdv.personne_contact,
      adresse: rdv.adresse,
      numero: rdv.numero,
      rdv_pris: rdv.rdv_pris,
      date_rdv_etablie: rdv.date_rdv_etablie || '',
      commentaires: rdv.commentaires,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingRdv(null);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      heure: '09:00',
      produit_service: '',
      domaine_activite: '',
      nom_entreprise: '',
      personne_contact: '',
      adresse: '',
      numero: '',
      rdv_pris: false,
      date_rdv_etablie: '',
      commentaires: '',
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
              RDV Téléphoniques
            </h1>
            <p className="text-slate-500">{filteredRdvs.length} appels planifiés</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Filters */}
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
              data-testid="add-rdv-btn"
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
            placeholder="Rechercher une entreprise ou contact..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input pl-10"
            data-testid="search-input"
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
              <Phone className="w-16 h-16" />
              <p className="text-lg font-medium">Aucun RDV téléphonique</p>
              <p className="text-sm">Commencez par créer un nouveau RDV</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredRdvs.map((rdv) => (
                <div key={rdv.id} className="whatsapp-item group">
                  <div className={`avatar ${rdv.rdv_pris ? 'bg-emerald-500' : 'bg-slate-400'}`}>
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="content">
                    <div className="title">{rdv.nom_entreprise}</div>
                    <div className="subtitle">
                      {rdv.personne_contact} • {rdv.numero}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {rdv.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {rdv.heure}
                      </span>
                      <span className="flex items-center gap-1">
                        <Building className="w-3 h-3" />
                        {rdv.domaine_activite}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {rdv.rdv_pris ? (
                      <span className="badge badge-success">RDV Obtenu</span>
                    ) : (
                      <span className="badge badge-warning">En attente</span>
                    )}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setSelectedRdv(rdv); setShowSuggestModal(true); }}
                        className="p-2 hover:bg-blue-50 rounded-lg text-blue-600"
                        title="Suggérer"
                        data-testid={`suggest-${rdv.id}`}
                      >
                        <Send className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEdit(rdv)}
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"
                        title="Modifier"
                        data-testid={`edit-${rdv.id}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(rdv.id)}
                        className="p-2 hover:bg-red-50 rounded-lg text-red-500"
                        title="Supprimer"
                        data-testid={`delete-${rdv.id}`}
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
              {editingRdv ? 'Modifier le RDV' : 'Nouveau RDV Téléphonique'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="form-input"
                  required
                  data-testid="form-date"
                />
              </div>
              <div>
                <label className="form-label">Heure</label>
                <input
                  type="time"
                  value={formData.heure}
                  onChange={(e) => setFormData({...formData, heure: e.target.value})}
                  className="form-input"
                  required
                  data-testid="form-heure"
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
                data-testid="form-entreprise"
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
                data-testid="form-contact"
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
                  data-testid="form-produit"
                >
                  <option value="">Sélectionner</option>
                  {products.map(p => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Domaine d'activité</label>
                <select
                  value={formData.domaine_activite}
                  onChange={(e) => setFormData({...formData, domaine_activite: e.target.value})}
                  className="form-select"
                  required
                  data-testid="form-domaine"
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
                data-testid="form-adresse"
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
                data-testid="form-numero"
              />
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <input
                type="checkbox"
                id="rdv_pris"
                checked={formData.rdv_pris}
                onChange={(e) => setFormData({...formData, rdv_pris: e.target.checked})}
                className="w-4 h-4 text-blue-600 rounded"
                data-testid="form-rdv-pris"
              />
              <label htmlFor="rdv_pris" className="text-sm font-medium text-slate-700">
                RDV client obtenu
              </label>
            </div>

            {formData.rdv_pris && (
              <div>
                <label className="form-label">Date du RDV établie</label>
                <input
                  type="date"
                  value={formData.date_rdv_etablie}
                  onChange={(e) => setFormData({...formData, date_rdv_etablie: e.target.value})}
                  className="form-input"
                  data-testid="form-date-rdv"
                />
              </div>
            )}

            <div>
              <label className="form-label">Commentaires *</label>
              <textarea
                value={formData.commentaires}
                onChange={(e) => setFormData({...formData, commentaires: e.target.value})}
                className="form-input min-h-[100px]"
                placeholder="Résumé de l'appel, raisons si non concluant..."
                required
                data-testid="form-commentaires"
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
              <button type="submit" className="btn-primary" data-testid="form-submit">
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
              <button onClick={handleSuggest} className="btn-primary" data-testid="suggest-submit">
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
