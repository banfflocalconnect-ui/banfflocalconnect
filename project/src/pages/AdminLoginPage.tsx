import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useLanguage } from '../i18n/LanguageContext';

export function AdminLoginPage() {
  const { signIn, isAdmin } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/admin';

  // If already logged in as admin, redirect
  if (isAdmin) {
    navigate(from, { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      setError(
        error.message === 'Invalid login credentials'
          ? (language === 'en' ? 'Invalid email or password' : '邮箱或密码错误')
          : error.message
      );
      setLoading(false);
      return;
    }

    // Check if user is admin - redirect will happen via useEffect
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gray-900 px-6 py-8 text-center">
            <div className="mx-auto w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">
              {language === 'en' ? 'Admin Login' : '管理登录'}
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              {language === 'en'
                ? 'Sign in to access the admin panel'
                : '登录访问管理后台'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="admin@banfflocal.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {language === 'en' ? 'Password' : '密码'}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? (language === 'en' ? 'Signing in...' : '登录中...')
                : (language === 'en' ? 'Sign In' : '登录')
              }
            </button>

            <div className="text-center pt-4 border-t border-gray-200">
              <a
                href="/"
                className="text-sm text-emerald-600 hover:text-emerald-700"
              >
                {language === 'en' ? 'Back to website' : '返回网站'}
              </a>
            </div>
          </form>
        </div>

        <p className="text-center text-xs text-gray-500 mt-4">
          {language === 'en'
            ? 'Default admin: admin@banfflocal.com'
            : '默认管理员：admin@banfflocal.com'}
        </p>
      </div>
    </div>
  );
}
