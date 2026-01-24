import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import { MessageSquare, Send, Users, User, Check, X, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

const MISSION_TEMPLATES = [
  { category: 'prospection', text: 'Pouvez-vous prospecter aujourd\'hui uniquement en présentiel ?' },
  { category: 'prospection', text: 'Pouvez-vous prospecter aujourd\'hui par téléphone ?' },
  { category: 'liste', text: 'Pouvez-vous m\'établir une liste de clients potentiels avec leurs coordonnées précises ?' },
  { category: 'recrutement', text: 'Pouvez-vous recruter de nouveaux commerciaux ?' },
  { category: 'formation', text: 'Pouvez-vous prendre en charge la formation des nouveaux commerciaux ?' },
  { category: 'marketing', text: 'Pouvez-vous vous occuper de la promotion sur les réseaux ?' },
  { category: 'appui', text: 'Pouvez-vous accompagner votre collègue dans sa journée de prospect ?' },
];

export default function MessageriePage() {
  const { api, user, isManager } = useAuth();
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeGroup, setActiveGroup] = useState('equipe');
  const [selectedUser, setSelectedUser] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [isMission, setIsMission] = useState(false);
  const [showMissionTemplates, setShowMissionTemplates] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchMessages, 10000);
    return () => clearInterval(interval);
  }, [activeGroup, selectedUser]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes] = await Promise.all([
        api.get('/users/commerciaux'),
      ]);
      setUsers(usersRes.data);
      await fetchMessages();
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      let url = '/messages';
      if (activeGroup === 'private' && selectedUser) {
        url = `/messages?group_type=private&recipient_id=${selectedUser.id}`;
      } else {
        url = `/messages?group_type=${activeGroup}`;
      }
      const response = await api.get(url);
      setMessages(response.data);
      scrollToBottom();
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSend = async () => {
    if (!newMessage.trim()) return;

    try {
      await api.post('/messages', {
        group_type: activeGroup === 'private' ? 'private' : activeGroup,
        recipient_id: selectedUser?.id,
        content: newMessage,
        is_mission: isMission,
        mission_category: isMission ? 'custom' : null,
      });
      setNewMessage('');
      setIsMission(false);
      fetchMessages();
    } catch (error) {
      toast.error('Erreur lors de l\'envoi');
    }
  };

  const handleAcceptMission = async (msgId) => {
    try {
      const response = await api.post(`/messages/${msgId}/accept-mission`);
      toast.success(response.data.message);
      fetchMessages();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const handleDeclineMission = async (msgId) => {
    try {
      await api.post(`/messages/${msgId}/decline-mission`);
      fetchMessages();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const selectMissionTemplate = (template) => {
    setNewMessage(template.text);
    setIsMission(true);
    setShowMissionTemplates(false);
  };

  return (
    <MainLayout>
      <div className="h-[calc(100vh-140px)] flex gap-4 animate-fadeIn">
        {/* Sidebar */}
        <div className="w-80 flex-shrink-0 card flex flex-col">
          {/* Groups */}
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900 mb-3" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Groupes
            </h3>
            <div className="space-y-1">
              <button
                onClick={() => { setActiveGroup('equipe'); setSelectedUser(null); }}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  activeGroup === 'equipe' ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-50'
                }`}
                data-testid="group-equipe"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">L'équipe</p>
                  <p className="text-xs text-slate-500">Groupe commerciaux</p>
                </div>
              </button>

              <button
                onClick={() => { setActiveGroup('manager'); setSelectedUser(null); }}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  activeGroup === 'manager' ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-50'
                }`}
                data-testid="group-manager"
              >
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">Manager</p>
                  <p className="text-xs text-slate-500">Communications officielles</p>
                </div>
              </button>
            </div>
          </div>

          {/* Direct Messages */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4">
              <h3 className="font-semibold text-slate-900 mb-3" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Messages directs
              </h3>
              <div className="space-y-1">
                {users.filter(u => u.id !== user?.id).map((u) => (
                  <button
                    key={u.id}
                    onClick={() => { setActiveGroup('private'); setSelectedUser(u); }}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                      selectedUser?.id === u.id ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-50'
                    }`}
                    data-testid={`dm-${u.id}`}
                  >
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                      <span className="font-medium text-slate-600">
                        {u.prenom[0]}{u.nom[0]}
                      </span>
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-medium">{u.prenom} {u.nom}</p>
                      <p className="text-xs text-slate-500">{u.poste}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 card flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-100 flex items-center gap-3">
            {activeGroup === 'equipe' && (
              <>
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold">L'équipe</p>
                  <p className="text-xs text-slate-500">Groupe de discussion des commerciaux</p>
                </div>
              </>
            )}
            {activeGroup === 'manager' && (
              <>
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-semibold">Manager</p>
                  <p className="text-xs text-slate-500">Communications et missions</p>
                </div>
              </>
            )}
            {activeGroup === 'private' && selectedUser && (
              <>
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                  <span className="font-medium">{selectedUser.prenom[0]}{selectedUser.nom[0]}</span>
                </div>
                <div>
                  <p className="font-semibold">{selectedUser.prenom} {selectedUser.nom}</p>
                  <p className="text-xs text-slate-500">Message privé</p>
                </div>
              </>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <MessageSquare className="w-12 h-12 mb-3 opacity-30" />
                <p>Aucun message</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[70%] ${msg.sender_id === user?.id ? 'order-2' : ''}`}>
                    {msg.sender_id !== user?.id && (
                      <p className="text-xs text-slate-500 mb-1 ml-1">{msg.sender_name}</p>
                    )}
                    <div className={`rounded-2xl p-3 ${
                      msg.sender_id === user?.id 
                        ? 'bg-blue-600 text-white' 
                        : msg.is_mission 
                          ? 'bg-purple-100 border border-purple-200'
                          : 'bg-slate-100'
                    }`}>
                      {msg.is_mission && (
                        <span className="text-xs font-medium text-purple-600 block mb-1">
                          MISSION
                        </span>
                      )}
                      <p className={msg.sender_id === user?.id ? 'text-white' : 'text-slate-900'}>
                        {msg.content}
                      </p>
                      
                      {msg.is_mission && msg.sender_id !== user?.id && msg.mission_accepted === null && (
                        <div className="mt-3 pt-3 border-t border-purple-200">
                          <p className="text-sm font-medium text-purple-700 mb-2">
                            Acceptez-vous cette mission ?
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAcceptMission(msg.id)}
                              className="btn-success text-sm py-1.5"
                              data-testid={`accept-mission-${msg.id}`}
                            >
                              <Check className="w-4 h-4" />
                              Accepter
                            </button>
                            <button
                              onClick={() => handleDeclineMission(msg.id)}
                              className="btn-secondary text-sm py-1.5"
                              data-testid={`decline-mission-${msg.id}`}
                            >
                              <X className="w-4 h-4" />
                              Refuser
                            </button>
                          </div>
                        </div>
                      )}
                      
                      {msg.is_mission && msg.mission_accepted === true && (
                        <div className="mt-2 p-2 bg-emerald-50 rounded-lg text-emerald-700 text-sm">
                          Mission acceptée! Nous vous remercions de votre coopération.
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 ml-1">
                      {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          {((activeGroup === 'manager' && isManager) || activeGroup !== 'manager') && (
            <div className="p-4 border-t border-slate-100">
              {/* Mission Templates (Manager only) */}
              {isManager && activeGroup === 'manager' && (
                <div className="mb-3">
                  <button
                    onClick={() => setShowMissionTemplates(!showMissionTemplates)}
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <ChevronRight className={`w-4 h-4 transition-transform ${showMissionTemplates ? 'rotate-90' : ''}`} />
                    Modèles de missions
                  </button>
                  
                  {showMissionTemplates && (
                    <div className="mt-2 max-h-40 overflow-y-auto bg-slate-50 rounded-lg p-2 space-y-1">
                      {MISSION_TEMPLATES.map((template, idx) => (
                        <button
                          key={idx}
                          onClick={() => selectMissionTemplate(template)}
                          className="w-full text-left p-2 text-sm hover:bg-white rounded transition-colors"
                        >
                          {template.text}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Écrire un message..."
                  className="form-input flex-1"
                  data-testid="message-input"
                />
                
                {isManager && activeGroup === 'manager' && (
                  <label className="flex items-center gap-2 px-3 bg-purple-50 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isMission}
                      onChange={(e) => setIsMission(e.target.checked)}
                      className="w-4 h-4 text-purple-600 rounded"
                    />
                    <span className="text-sm text-purple-700 whitespace-nowrap">Mission</span>
                  </label>
                )}
                
                <button
                  onClick={handleSend}
                  className="btn-primary"
                  data-testid="send-message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {activeGroup === 'manager' && !isManager && (
            <div className="p-4 border-t border-slate-100 bg-slate-50 text-center text-slate-500 text-sm">
              Seul le manager peut envoyer des messages dans ce groupe
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
