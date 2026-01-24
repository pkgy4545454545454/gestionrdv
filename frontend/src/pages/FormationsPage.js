import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import { GraduationCap, BookOpen, Video, FileText, ExternalLink } from 'lucide-react';

const CATEGORIES = [
  { id: 'prestations', name: 'Formation prestations', icon: BookOpen },
  { id: 'techniques_vente', name: 'Techniques de vente', icon: FileText },
  { id: 'gestion_application', name: 'Gestion de l\'application', icon: Video },
];

export default function FormationsPage() {
  const { api } = useAuth();
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('prestations');

  useEffect(() => {
    fetchFormations();
  }, [activeCategory]);

  const fetchFormations = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/formations?category=${activeCategory}`);
      setFormations(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getContentIcon = (type) => {
    switch (type) {
      case 'video': return Video;
      case 'fiche': return FileText;
      default: return BookOpen;
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Formations
          </h1>
          <p className="text-slate-500">Ressources de formation et documentation</p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar Categories */}
          <div className="w-64 flex-shrink-0">
            <div className="card p-4">
              <h3 className="font-semibold text-slate-900 mb-3" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Rubriques
              </h3>
              <div className="space-y-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                      activeCategory === cat.id ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-50 text-slate-600'
                    }`}
                    data-testid={`formation-cat-${cat.id}`}
                  >
                    <cat.icon className="w-5 h-5" />
                    <span className="font-medium text-sm">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Formations List */}
          <div className="flex-1">
            <div className="card">
              <div className="p-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  {CATEGORIES.find(c => c.id === activeCategory)?.name}
                </h3>
              </div>

              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : formations.length === 0 ? (
                <div className="empty-state">
                  <GraduationCap className="w-16 h-16" />
                  <p className="text-lg font-medium">Aucune formation</p>
                  <p className="text-sm">Les formations seront bientôt disponibles</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                  {formations.map((formation) => {
                    const Icon = getContentIcon(formation.content_type);
                    return (
                      <div key={formation.id} className="border border-slate-200 rounded-xl p-4 hover:border-blue-200 hover:shadow-md transition-all">
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            formation.content_type === 'video' ? 'bg-red-100' :
                            formation.content_type === 'fiche' ? 'bg-green-100' : 'bg-blue-100'
                          }`}>
                            <Icon className={`w-5 h-5 ${
                              formation.content_type === 'video' ? 'text-red-600' :
                              formation.content_type === 'fiche' ? 'text-green-600' : 'text-blue-600'
                            }`} />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-slate-900">{formation.title}</h4>
                            <p className="text-sm text-slate-500 mt-1">{formation.description}</p>
                            <div className="flex items-center gap-2 mt-3">
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                formation.content_type === 'video' ? 'bg-red-50 text-red-700' :
                                formation.content_type === 'fiche' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'
                              }`}>
                                {formation.content_type === 'video' ? 'Vidéo' :
                                 formation.content_type === 'fiche' ? 'Fiche' : 'Brochure'}
                              </span>
                              {formation.content_url && (
                                <a
                                  href={formation.content_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1"
                                >
                                  Accéder <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
