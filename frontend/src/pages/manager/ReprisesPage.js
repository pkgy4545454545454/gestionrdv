import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MainLayout } from '../../layouts/MainLayout';
import { AlertCircle, Send, Phone, Calendar, Building, MapPin, User } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';

export default function ReprisesPage() {
  const { api } = useAuth();
  const [rdvNonConclus, setRdvNonConclus] = useState({ rdv_telephonique: [], rdv_client: [] });
  const [loading, setLoading] = useState(true);
  const [commerciaux, setCommerciaux] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedRdv, setSelectedRdv] = useState(null);
  const [selectedType, setSelectedType] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rdvRes, usersRes] = await Promise.all([
        api.get('/rdv-non-conclus'),
        api.get('/users/commerciaux'),
      ]);
      setRdvNonConclus(rdvRes.data);
      setCommerciaux(usersRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggest = async () => {
    if (selectedUsers.length === 0) {
      toast.error('Sélectionnez au moins un commercial');
      return;
    }
    try {
      await api.post('/suggestions', {
        rdv_id: selectedRdv.id,
        rdv_type: selectedType,
        to_user_ids: selectedUsers,
      });
      toast.success('RDV suggéré aux commerciaux sélectionnés');
      setShowModal(false);
      setSelectedUsers([]);
    } catch (error) {
      toast.error('Erreur lors de l\'envoi');
    }
  };

  const openSuggestModal = (rdv, type) => {
    setSelectedRdv(rdv);
    setSelectedType(type);
    setShowModal(true);
  };

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Reprises de RDV
          </h1>
          <p className="text-slate-500">Redistribuez les RDV non conclus aux commerciaux</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {/* RDV Téléphoniques non conclus */}
            <div className="card">
              <div className="p-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  <Phone className="w-5 h-5 text-blue-600" />
                  RDV Téléphoniques non conclus
                  <span className="text-sm font-normal text-slate-500">
                    ({rdvNonConclus.rdv_telephonique.length})
                  </span>
                </h3>
              </div>

              {rdvNonConclus.rdv_telephonique.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  Aucun appel non concluant
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {rdvNonConclus.rdv_telephonique.slice(0, 10).map((rdv) => (
                    <div key={rdv.id} className="whatsapp-item group">
                      <div className="avatar bg-slate-400">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div className="content">
                        <div className="title">{rdv.nom_entreprise}</div>
                        <div className="subtitle">{rdv.personne_contact} - {rdv.numero}</div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                          <span>{rdv.date} à {rdv.heure}</span>
                          <span>{rdv.domaine_activite}</span>
                        </div>
                        {rdv.commentaires && (
                          <p className="text-sm text-slate-500 mt-2 italic">
                            "{rdv.commentaires}"
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => openSuggestModal(rdv, 'telephonique')}
                        className="btn-primary opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid={`reprise-tel-${rdv.id}`}
                      >
                        <Send className="w-4 h-4" />
                        Redistribuer
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RDV Clients non conclus */}
            <div className="card">
              <div className="p-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  <Calendar className="w-5 h-5 text-orange-600" />
                  RDV Clients non conclus
                  <span className="text-sm font-normal text-slate-500">
                    ({rdvNonConclus.rdv_client.length})
                  </span>
                </h3>
              </div>

              {rdvNonConclus.rdv_client.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  Aucun RDV client non conclu
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {rdvNonConclus.rdv_client.slice(0, 10).map((rdv) => (
                    <div key={rdv.id} className="whatsapp-item group">
                      <div className="avatar bg-orange-500">
                        {rdv.nom_entreprise.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="content">
                        <div className="title">{rdv.nom_entreprise}</div>
                        <div className="subtitle">{rdv.personne_contact} - {rdv.produit_service}</div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                          <span>{rdv.date_rdv} à {rdv.heure_rdv}</span>
                          <span>{rdv.adresse}</span>
                        </div>
                        {rdv.commentaires && (
                          <p className="text-sm text-slate-500 mt-2 italic">
                            "{rdv.commentaires}"
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => openSuggestModal(rdv, 'client')}
                        className="btn-primary opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid={`reprise-client-${rdv.id}`}
                      >
                        <Send className="w-4 h-4" />
                        Redistribuer
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Suggest Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Redistribuer ce RDV</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="font-medium">{selectedRdv?.nom_entreprise}</p>
              <p className="text-sm text-slate-500">{selectedRdv?.personne_contact}</p>
              <p className="text-sm text-slate-500">
                {selectedRdv?.date_rdv || selectedRdv?.date} à {selectedRdv?.heure_rdv || selectedRdv?.heure}
              </p>
            </div>

            <p className="text-sm text-slate-600">
              Sélectionnez les commerciaux à qui suggérer ce RDV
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
                onClick={() => { setShowModal(false); setSelectedUsers([]); }}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button onClick={handleSuggest} className="btn-primary" data-testid="reprise-submit">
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
