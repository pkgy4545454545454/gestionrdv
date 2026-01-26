import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone, MapPin, Building, Calendar, CreditCard, Briefcase } from 'lucide-react';
import { toast } from 'sonner';

// Titelli Logo Component
const TitelliLogo = ({ className = "w-12 h-12" }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="45" fill="url(#gradient)" />
    <path d="M30 35H70V42H54V70H46V42H30V35Z" fill="white" />
    <path d="M58 50H70V57H58V50Z" fill="white" opacity="0.8" />
    <path d="M58 60H66V67H58V60Z" fill="white" opacity="0.6" />
    <defs>
      <linearGradient id="gradient" x1="0" y1="0" x2="100" y2="100">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="100%" stopColor="#8B5CF6" />
      </linearGradient>
    </defs>
  </svg>
);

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <Building className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
            SalesFlow Pro
          </h1>
          <p className="text-slate-600 mt-2">Gestion commerciale intelligente</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                isLogin ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'
              }`}
              data-testid="login-tab"
            >
              Connexion
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                !isLogin ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'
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
                  <label className="form-label">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input pl-11"
                      placeholder="votre@email.com"
                      required
                      data-testid="login-email"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Code de connexion</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="form-input pl-11 pr-11"
                      placeholder="Votre code personnel"
                      required
                      data-testid="login-code"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary py-3 justify-center"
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
                    <label className="form-label">Prénom</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={registerData.prenom}
                        onChange={(e) => updateRegisterData('prenom', e.target.value)}
                        className="form-input pl-10 text-sm"
                        required
                        data-testid="register-prenom"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Nom</label>
                    <input
                      type="text"
                      value={registerData.nom}
                      onChange={(e) => updateRegisterData('nom', e.target.value)}
                      className="form-input text-sm"
                      required
                      data-testid="register-nom"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={registerData.email}
                      onChange={(e) => updateRegisterData('email', e.target.value)}
                      className="form-input pl-10 text-sm"
                      required
                      data-testid="register-email"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Téléphone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      value={registerData.telephone}
                      onChange={(e) => updateRegisterData('telephone', e.target.value)}
                      className="form-input pl-10 text-sm"
                      required
                      data-testid="register-telephone"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Adresse</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={registerData.adresse}
                      onChange={(e) => updateRegisterData('adresse', e.target.value)}
                      className="form-input pl-10 text-sm"
                      required
                      data-testid="register-adresse"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Date de naissance</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="date"
                        value={registerData.date_naissance}
                        onChange={(e) => updateRegisterData('date_naissance', e.target.value)}
                        className="form-input pl-10 text-sm"
                        data-testid="register-dob"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Permis de séjour</label>
                    <input
                      type="text"
                      value={registerData.permis_sejour}
                      onChange={(e) => updateRegisterData('permis_sejour', e.target.value)}
                      className="form-input text-sm"
                      data-testid="register-permis"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Compte bancaire (IBAN)</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={registerData.compte_bancaire}
                      onChange={(e) => updateRegisterData('compte_bancaire', e.target.value)}
                      className="form-input pl-10 text-sm"
                      data-testid="register-iban"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Poste</label>
                    <select
                      value={registerData.poste}
                      onChange={(e) => updateRegisterData('poste', e.target.value)}
                      className="form-select text-sm"
                      data-testid="register-poste"
                    >
                      <option value="commercial">Commercial</option>
                      <option value="manager">Manager</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Type de contrat</label>
                    <select
                      value={registerData.type_contrat}
                      onChange={(e) => updateRegisterData('type_contrat', e.target.value)}
                      className="form-select text-sm"
                      data-testid="register-contrat"
                    >
                      <option value="CDI">CDI</option>
                      <option value="CDD">CDD</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label">Code de connexion personnel</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={registerData.code_connexion}
                      onChange={(e) => updateRegisterData('code_connexion', e.target.value)}
                      className="form-input pl-10 pr-10 text-sm"
                      placeholder="Choisissez un code sécurisé"
                      required
                      data-testid="register-code"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary py-3 justify-center mt-6"
                  data-testid="register-submit"
                >
                  {loading ? 'Inscription...' : "S'inscrire"}
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-slate-500 text-sm mt-6">
          © 2024 SalesFlow Pro. Tous droits réservés.
        </p>
      </div>
    </div>
  );
}
