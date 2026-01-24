import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import { Users, Check, X, Calendar, Building, MapPin, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function SuggestionsPage() {
  const { api, user } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const response = await api.get('/suggestions');
      setSuggestions(response.data);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (suggId) => {
    try {
      await api.post(`/suggestions/${suggId}/accept`);
      toast.success('Suggestion acceptée! Le RDV a été ajouté à votre planning.');
      fetchSuggestions();
    } catch (error) {
      toast.error('Erreur lors de l\'acceptation');
    }
  };

  const handleDecline = async (suggId) => {
    try {
      await api.post(`/suggestions/${suggId}/decline`);
      toast.success('Suggestion déclinée');
      fetchSuggestions();
    } catch (error) {
      toast.error('Erreur lors du refus');
    }
  };

  const receivedSuggestions = suggestions.filter(s => 
    s.to_user_ids?.includes(user?.id) && s.status === 'pending'
  );
  const sentSuggestions = suggestions.filter(s => s.from_user_id === user?.id);

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Suggestions de RDV
          </h1>
          <p className="text-slate-500">Gérez les suggestions de rendez-vous entre collègues</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {/* Received Suggestions */}
            <div className="card">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Suggestions reçues
                </h3>
                {receivedSuggestions.length > 0 && (
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                )}
              </div>

              {receivedSuggestions.length === 0 ? (
                <div className="empty-state">
                  <Users className="w-16 h-16" />
                  <p className="text-lg font-medium">Aucune suggestion en attente</p>
                  <p className="text-sm">Les suggestions de vos collègues apparaîtront ici</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {receivedSuggestions.map((sugg) => (
                    <div key={sugg.id} className="p-4">
                      <div className="bg-blue-50 rounded-xl p-4 mb-4">
                        <p className="text-blue-900">
                          <strong>{sugg.from_user_name}</strong> vous propose un rendez-vous client avec l'entreprise{' '}
                          <strong>{sugg.nom_entreprise}</strong> à <strong>{sugg.lieu}</strong> le{' '}
                          <strong>{sugg.date_heure}</strong>
                        </p>
                        <p className="text-blue-700 mt-2 font-medium">L'acceptez-vous ?</p>
                      </div>
                      
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Building className="w-4 h-4" />
                          {sugg.nom_entreprise}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <MapPin className="w-4 h-4" />
                          {sugg.lieu}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Clock className="w-4 h-4" />
                          {sugg.date_heure}
                        </div>
                      </div>

                      <div className="flex gap-3 mt-4">
                        <button
                          onClick={() => handleAccept(sugg.id)}
                          className="btn-success"
                          data-testid={`accept-${sugg.id}`}
                        >
                          <Check className="w-4 h-4" />
                          Accepter
                        </button>
                        <button
                          onClick={() => handleDecline(sugg.id)}
                          className="btn-danger"
                          data-testid={`decline-${sugg.id}`}
                        >
                          <X className="w-4 h-4" />
                          Refuser
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sent Suggestions */}
            <div className="card">
              <div className="p-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Suggestions envoyées
                </h3>
              </div>

              {sentSuggestions.length === 0 ? (
                <div className="empty-state py-8">
                  <p className="text-slate-500">Aucune suggestion envoyée</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {sentSuggestions.map((sugg) => (
                    <div key={sugg.id} className="whatsapp-item">
                      <div className={`avatar ${
                        sugg.status === 'accepted' ? 'bg-emerald-500' : 
                        sugg.status === 'declined' ? 'bg-red-500' : 'bg-slate-400'
                      }`}>
                        <Building className="w-5 h-5" />
                      </div>
                      <div className="content">
                        <div className="title">{sugg.nom_entreprise}</div>
                        <div className="subtitle">{sugg.lieu} - {sugg.date_heure}</div>
                      </div>
                      <div>
                        {sugg.status === 'pending' && (
                          <span className="badge badge-warning">En attente</span>
                        )}
                        {sugg.status === 'accepted' && (
                          <span className="badge badge-success">Acceptée</span>
                        )}
                        {sugg.status === 'declined' && (
                          <span className="badge badge-danger">Refusée</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}
