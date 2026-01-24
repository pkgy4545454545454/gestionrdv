import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MainLayout } from '../../layouts/MainLayout';
import { UserPlus, Check, X, Mail, Phone, MapPin, Calendar, Briefcase } from 'lucide-react';
import { toast } from 'sonner';

export default function InscriptionsPage() {
  const { api } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const fetchPendingUsers = async () => {
    try {
      const response = await api.get('/users/pending');
      setUsers(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async (userId) => {
    try {
      await api.post(`/users/${userId}/validate`);
      toast.success('Utilisateur validé');
      fetchPendingUsers();
    } catch (error) {
      toast.error('Erreur lors de la validation');
    }
  };

  const handleReject = async (userId) => {
    if (!window.confirm('Rejeter cette inscription?')) return;
    try {
      await api.delete(`/users/${userId}`);
      toast.success('Inscription rejetée');
      fetchPendingUsers();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Inscriptions en attente
          </h1>
          <p className="text-slate-500">{users.length} demandes à traiter</p>
        </div>

        <div className="card">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : users.length === 0 ? (
            <div className="empty-state">
              <UserPlus className="w-16 h-16" />
              <p className="text-lg font-medium">Aucune inscription en attente</p>
              <p className="text-sm">Les nouvelles demandes apparaîtront ici</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {users.map((user) => (
                <div key={user.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center">
                        <span className="text-orange-600 font-bold text-lg">
                          {user.prenom[0]}{user.nom[0]}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-slate-900">
                          {user.prenom} {user.nom}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className={`badge ${user.poste === 'manager' ? 'badge-info' : 'badge-success'}`}>
                            {user.poste}
                          </span>
                          <span className="badge badge-warning">{user.type_contrat}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleValidate(user.id)}
                        className="btn-success"
                        data-testid={`validate-${user.id}`}
                      >
                        <Check className="w-4 h-4" />
                        Valider
                      </button>
                      <button
                        onClick={() => handleReject(user.id)}
                        className="btn-danger"
                        data-testid={`reject-${user.id}`}
                      >
                        <X className="w-4 h-4" />
                        Rejeter
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 rounded-xl p-4">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-600">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-600">{user.telephone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-600">{user.adresse}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-600">{user.date_naissance || 'N/A'}</span>
                    </div>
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
