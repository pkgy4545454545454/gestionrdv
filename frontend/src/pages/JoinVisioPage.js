import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Video, Calendar, Clock, User, ExternalLink, Building } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function JoinVisioPage() {
  const { roomId } = useParams();
  const [meetingInfo, setMeetingInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMeetingInfo();
  }, [roomId]);

  const fetchMeetingInfo = async () => {
    try {
      const response = await axios.get(`${API}/visio/join/${roomId}`);
      setMeetingInfo(response.data);
    } catch (err) {
      setError('Réunion non trouvée ou lien invalide');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Video className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Réunion non trouvée</h1>
          <p className="text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Video className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Visioconférence</h1>
              <p className="text-purple-100 text-sm">SalesFlow Pro</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Meeting Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Entreprise</p>
                <p className="font-semibold text-slate-900">{meetingInfo.entreprise}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Votre conseiller</p>
                <p className="font-semibold text-slate-900">{meetingInfo.commercial}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Date et heure</p>
                <p className="font-semibold text-slate-900">
                  {meetingInfo.date} à {meetingInfo.heure}
                </p>
              </div>
            </div>
          </div>

          {/* Join Button */}
          <a
            href={meetingInfo.visio_link}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full btn-primary py-4 justify-center text-lg"
            style={{ display: 'flex' }}
          >
            <Video className="w-5 h-5 mr-2" />
            Rejoindre la réunion
            <ExternalLink className="w-4 h-4 ml-2" />
          </a>

          {/* Instructions */}
          <div className="bg-slate-50 rounded-xl p-4">
            <h3 className="font-medium text-slate-900 mb-2">Comment rejoindre ?</h3>
            <ol className="text-sm text-slate-600 space-y-2">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                <span>Cliquez sur le bouton "Rejoindre la réunion"</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                <span>Autorisez l'accès à votre caméra et microphone</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                <span>Entrez votre nom et rejoignez la salle</span>
              </li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-center">
          <p className="text-sm text-slate-500">
            Propulsé par <span className="font-medium text-slate-700">SalesFlow Pro</span>
          </p>
        </div>
      </div>
    </div>
  );
}
