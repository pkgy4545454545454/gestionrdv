import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone, MapPin, Calendar, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

// Logo Titelli - Image
const LOGO_URL = "https://customer-assets.emergentagent.com/job_salonpro-scheduler/artifacts/fdino6lr_logoorgi.png";

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  // Login form
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');

  // Register form
  const [registerData, setRegisterData] = useState({
    email: '',
    nom: '',
    prenom: '',
    telephone: '',
    adresse: '',
    date_naissance: '',
    permis_sejour: '',
    compte_bancaire: '',
    date_entree: new Date().toISOString().split('T')[0],
    poste: 'commercial',
    type_contrat: 'CDI',
    code_connexion: '',
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, code);
      toast.success(`Bienvenue ${user.prenom}!`);
      navigate(user.poste === 'manager' ? '/manager' : '/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(registerData);
      toast.success('Inscription envoyée! En attente de validation par un manager.');
      setIsLogin(true);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  const updateRegisterData = (field, value) => {
    setRegisterData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <img 
            src={LOGO_URL} 
            alt="Titelli" 
            className="w-24 h-24 mx-auto mb-4 object-contain"
          />
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Playfair Display, serif' }}>
            Titelli Management
          </h1>
          <p className="text-gray-400 mt-2">Gestion commerciale</p>
        </div>

        {/* Card */}
        <div className="bg-[#111] rounded-2xl border border-[#262626] overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-[#262626]">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                isLogin ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-gray-300'
              }`}
              data-testid="login-tab"
            >
              Connexion
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                !isLogin ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-gray-300'
              }`}
              data-testid="register-tab"
            >
              Inscription
            </button>
          </div>

          <div className="p-6">
            {isLogin ? (
              /* Login Form */
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-3 pl-11 pr-4 text-white placeholder-gray-600 focus:border-gray-500 focus:outline-none"
                      placeholder="votre@email.com"
                      required
                      data-testid="login-email"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Code de connexion</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-3 pl-11 pr-11 text-white placeholder-gray-600 focus:border-gray-500 focus:outline-none"
                      placeholder="Votre code personnel"
                      required
                      data-testid="login-code"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white text-black py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                  data-testid="login-submit"
                >
                  {loading ? 'Connexion...' : 'Se connecter'}
                </button>
              </form>
            ) : (
              /* Register Form */
              <form onSubmit={handleRegister} className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Prénom</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        value={registerData.prenom}
                        onChange={(e) => updateRegisterData('prenom', e.target.value)}
                        className="w-full bg-black border border-[#262626] rounded-lg py-2.5 pl-10 pr-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                        required
                        data-testid="register-prenom"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Nom</label>
                    <input
                      type="text"
                      value={registerData.nom}
                      onChange={(e) => updateRegisterData('nom', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 px-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                      required
                      data-testid="register-nom"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="email"
                      value={registerData.email}
                      onChange={(e) => updateRegisterData('email', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 pl-10 pr-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                      required
                      data-testid="register-email"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Téléphone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="tel"
                      value={registerData.telephone}
                      onChange={(e) => updateRegisterData('telephone', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 pl-10 pr-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                      required
                      data-testid="register-telephone"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Adresse</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      value={registerData.adresse}
                      onChange={(e) => updateRegisterData('adresse', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 pl-10 pr-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                      required
                      data-testid="register-adresse"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Date de naissance</label>
                    <input
                      type="date"
                      value={registerData.date_naissance}
                      onChange={(e) => updateRegisterData('date_naissance', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 px-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                      data-testid="register-dob"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Permis de séjour</label>
                    <input
                      type="text"
                      value={registerData.permis_sejour}
                      onChange={(e) => updateRegisterData('permis_sejour', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 px-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                      data-testid="register-permis"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Compte bancaire (IBAN)</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      value={registerData.compte_bancaire}
                      onChange={(e) => updateRegisterData('compte_bancaire', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 pl-10 pr-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                      data-testid="register-iban"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Poste</label>
                    <select
                      value={registerData.poste}
                      onChange={(e) => updateRegisterData('poste', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 px-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                      data-testid="register-poste"
                    >
                      <option value="commercial">Commercial</option>
                      <option value="manager">Manager</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Type de contrat</label>
                    <select
                      value={registerData.type_contrat}
                      onChange={(e) => updateRegisterData('type_contrat', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 px-3 text-white text-sm focus:border-gray-500 focus:outline-none"
                      data-testid="register-contrat"
                    >
                      <option value="CDI">CDI</option>
                      <option value="CDD">CDD</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Code de connexion personnel</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={registerData.code_connexion}
                      onChange={(e) => updateRegisterData('code_connexion', e.target.value)}
                      className="w-full bg-black border border-[#262626] rounded-lg py-2.5 pl-10 pr-10 text-white text-sm focus:border-gray-500 focus:outline-none"
                      placeholder="Choisissez un code sécurisé"
                      required
                      data-testid="register-code"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white text-black py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors mt-6"
                  data-testid="register-submit"
                >
                  {loading ? 'Inscription...' : "S'inscrire"}
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-gray-600 text-sm mt-6">
          © 2024 Titelli Management. Tous droits réservés.
        </p>
      </div>
    </div>
  );
}
