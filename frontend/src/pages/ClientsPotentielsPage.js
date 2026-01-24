import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import { Building, Plus, Search, Send, Edit2, Trash2, Phone, Mail, MapPin, User } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

export default function ClientsPotentielsPage() {
  const { api } = useAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [domaines, setDomaines] = useState([]);

  const [formData, setFormData] = useState({
    nom_entreprise: '',
    domaine_activite: '',
    personne_contact: '',
    adresse: '',
    telephone: '',
    email: '',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [clientsRes, usersRes, domainesRes] = await Promise.all([
        api.get('/clients-potentiels'),
        api.get('/users/commerciaux'),
        api.get('/domaines-activite'),
      ]);
      setClients(clientsRes.data);
      setUsers(usersRes.data);
      setDomaines(domainesRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/clients-potentiels', formData);
      toast.success('Client potentiel ajouté');
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de l\'ajout');
    }
  };

  const handleShare = async () => {
    if (selectedUsers.length === 0) {
      toast.error('Sélectionnez au moins un collègue');
      return;
    }
    try {
      await api.post(`/clients-potentiels/${selectedClient.id}/share`, selectedUsers);
      toast.success('Client partagé');
      setShowShareModal(false);
      setSelectedUsers([]);
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce client potentiel?')) return;
    try {
      await api.delete(`/clients-potentiels/${id}`);
      toast.success('Client supprimé');
      fetchData();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const resetForm = () => {
    setFormData({
      nom_entreprise: '',
      domaine_activite: '',
      personne_contact: '',
      adresse: '',
      telephone: '',
      email: '',
      notes: '',
    });
  };

  const filteredClients = clients.filter(c =>
    c.nom_entreprise.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.personne_contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.domaine_activite.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Clients Potentiels
            </h1>
            <p className="text-slate-500">{clients.length} prospects enregistrés</p>
          </div>
          
          <button
            onClick={() => { resetForm(); setShowModal(true); }}
            className="btn-primary"
            data-testid="add-prospect-btn"
          >
            <Plus className="w-4 h-4" />
            Ajouter un prospect
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, contact ou domaine..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input pl-10"
            data-testid="search-prospects"
          />
        </div>

        {/* List */}
        <div className="card">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="empty-state">
              <Building className="w-16 h-16" />
              <p className="text-lg font-medium">Aucun client potentiel</p>
              <p className="text-sm">Ajoutez vos premiers prospects</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredClients.map((client) => (
                <div key={client.id} className="whatsapp-item group">
                  <div className="avatar bg-blue-500">
                    {client.nom_entreprise.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="content">
                    <div className="title">{client.nom_entreprise}</div>
                    <div className="subtitle flex items-center gap-2">
                      <User className="w-3 h-3" />
                      {client.personne_contact}
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {client.telephone}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {client.adresse}
                      </span>
                      <span className="badge badge-info text-xs">
                        {client.domaine_activite}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { setSelectedClient(client); setShowShareModal(true); }}
                      className="p-2 hover:bg-blue-50 rounded-lg text-blue-600"
                      title="Partager"
                      data-testid={`share-${client.id}`}
                    >
                      <Send className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(client.id)}
                      className="p-2 hover:bg-red-50 rounded-lg text-red-500"
                      title="Supprimer"
                      data-testid={`delete-prospect-${client.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Ajouter un client potentiel</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Nom de l'entreprise</label>
              <input
                type="text"
                value={formData.nom_entreprise}
                onChange={(e) => setFormData({...formData, nom_entreprise: e.target.value})}
                className="form-input"
                required
                data-testid="prospect-entreprise"
              />
            </div>

            <div>
              <label className="form-label">Domaine d'activité</label>
              <select
                value={formData.domaine_activite}
                onChange={(e) => setFormData({...formData, domaine_activite: e.target.value})}
                className="form-select"
                required
                data-testid="prospect-domaine"
              >
                <option value="">Sélectionner</option>
                {domaines.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Personne de contact</label>
              <input
                type="text"
                value={formData.personne_contact}
                onChange={(e) => setFormData({...formData, personne_contact: e.target.value})}
                className="form-input"
                required
                data-testid="prospect-contact"
              />
            </div>

            <div>
              <label className="form-label">Adresse</label>
              <input
                type="text"
                value={formData.adresse}
                onChange={(e) => setFormData({...formData, adresse: e.target.value})}
                className="form-input"
                required
                data-testid="prospect-adresse"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Téléphone</label>
                <input
                  type="tel"
                  value={formData.telephone}
                  onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                  className="form-input"
                  required
                  data-testid="prospect-telephone"
                />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="form-input"
                  data-testid="prospect-email"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                className="form-input min-h-[80px]"
                placeholder="Informations complémentaires..."
                data-testid="prospect-notes"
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
              <button type="submit" className="btn-primary" data-testid="prospect-submit">
                Ajouter
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Share Modal */}
      <Dialog open={showShareModal} onOpenChange={setShowShareModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Partager ce prospect</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Partagez <strong>{selectedClient?.nom_entreprise}</strong> avec vos collègues
            </p>
            
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {users.map(user => (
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
                onClick={() => { setShowShareModal(false); setSelectedUsers([]); }}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button onClick={handleShare} className="btn-primary" data-testid="share-prospect-submit">
                <Send className="w-4 h-4" />
                Partager
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
