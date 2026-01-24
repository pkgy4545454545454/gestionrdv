import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import { FolderOpen, FileText, Download } from 'lucide-react';

const CATEGORIES = [
  { id: 'contrat', name: 'Contrats de travail', icon: FileText },
  { id: 'fiche_salariale', name: 'Fiches salariales', icon: FileText },
  { id: 'document_interne', name: 'Documents internes', icon: FileText },
];

export default function DocumentsPage() {
  const { api } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('contrat');

  useEffect(() => {
    fetchDocuments();
  }, [activeCategory]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/documents?category=${activeCategory}`);
      setDocuments(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const response = await api.get(`/documents/${doc.id}`);
      const content = response.data.content;
      const byteCharacters = atob(content);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.filename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Documents
          </h1>
          <p className="text-slate-500">Accédez à vos documents personnels</p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar Categories */}
          <div className="w-64 flex-shrink-0">
            <div className="card p-4">
              <h3 className="font-semibold text-slate-900 mb-3" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Catégories
              </h3>
              <div className="space-y-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                      activeCategory === cat.id ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-50 text-slate-600'
                    }`}
                    data-testid={`cat-${cat.id}`}
                  >
                    <cat.icon className="w-5 h-5" />
                    <span className="font-medium text-sm">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Documents List */}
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
              ) : documents.length === 0 ? (
                <div className="empty-state">
                  <FolderOpen className="w-16 h-16" />
                  <p className="text-lg font-medium">Aucun document</p>
                  <p className="text-sm">Aucun document n'est disponible dans cette catégorie</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {documents.map((doc) => (
                    <div key={doc.id} className="p-4 flex items-center gap-4 hover:bg-slate-50">
                      <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">{doc.title}</p>
                        <p className="text-sm text-slate-500">{doc.filename}</p>
                      </div>
                      <button
                        onClick={() => handleDownload(doc)}
                        className="btn-secondary"
                        data-testid={`download-${doc.id}`}
                      >
                        <Download className="w-4 h-4" />
                        Télécharger
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
