import { Outlet, NavLink } from 'react-router-dom';
import { Backpack, Package, ClipboardList, ShoppingBag, ArrowLeft, LogOut } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';

export function AdminLayout() {
  const { t, language } = useLanguage();
  const { user, signOut } = useAuth();

  const navItems = [
    { path: '/admin/gear', icon: Backpack, label: t.admin.sidebar.gearItems },
    { path: '/admin/packages', icon: Package, label: t.admin.sidebar.packages },
    { path: '/admin/rental-orders', icon: ClipboardList, label: t.admin.sidebar.rentalOrders },
    { path: '/admin/proxy-orders', icon: ShoppingBag, label: t.admin.sidebar.proxyOrders },
  ];

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-xl font-bold">{t.admin.title}</h1>
          {user && (
            <p className="text-xs text-gray-400 mt-1 truncate">{user.email}</p>
          )}
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/admin'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-800 space-y-1">
          <NavLink
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition"
          >
            <ArrowLeft className="w-5 h-5" />
            {t.admin.sidebar.backToSite}
          </NavLink>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition"
          >
            <LogOut className="w-5 h-5" />
            {language === 'en' ? 'Sign Out' : '退出登录'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
