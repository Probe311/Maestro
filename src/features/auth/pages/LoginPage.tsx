import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../shared/store/authStore';
import { ROUTES } from '../../../shared/constants/routes';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await login(email, password);
      if (success) {
        navigate(ROUTES.HOME);
      } else {
        setError('Email ou mot de passe incorrect');
      }
    } catch (err) {
      setError('Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 flex items-center justify-center p-4">
      <div className="glass-strong rounded-2xl shadow-2xl p-8 md:p-10 w-full max-w-md animate-scale-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30 mx-auto mb-4">
            <i className="fas fa-music text-white text-2xl" />
          </div>
          <h1 className="text-3xl font-bold text-gradient-primary mb-2">
            Maestro
          </h1>
          <p className="text-gray-600 text-lg">
            Gestion de Conservatoire
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-modern w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
              placeholder="votre@email.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-modern w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="bg-error-50 border-2 border-error-200 text-error-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2 animate-slide-up">
              <i className="fas fa-exclamation-circle text-error-600" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-modern w-full bg-gradient-to-r from-primary-500 via-primary-600 to-primary-600 hover:from-primary-600 hover:via-primary-700 hover:to-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg shadow-primary-500/30"
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2" />
                Connexion...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt mr-2" />
                Se connecter
              </>
            )}
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-xs text-gray-600 text-center font-medium">
            <i className="fas fa-info-circle mr-1.5 text-primary-600" />
            Démo : admin@conservatoire.fr / admin123
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;

