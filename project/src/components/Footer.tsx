import { Link } from 'react-router-dom';
import { Mountain, Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export function Footer() {
  const { t, language } = useLanguage();

  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 text-white mb-4">
              <Mountain className="w-6 h-6 text-emerald-400" />
              <span className="font-bold text-lg">Banff Local Connect</span>
            </Link>
            <p className="text-gray-400 text-sm mb-4">
              {language === 'en'
                ? 'Your trusted outdoor gear rental and proxy buying service in Banff, Canada.'
                : '您在加拿大班夫值得信赖的户外装备租赁和代购服务。'}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">
              {language === 'en' ? 'Quick Links' : '快速链接'}
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/gear" className="hover:text-emerald-400 transition">{t.nav.gear}</Link></li>
              <li><Link to="/packages" className="hover:text-emerald-400 transition">{t.nav.packages}</Link></li>
              <li><Link to="/proxy-buying" className="hover:text-emerald-400 transition">{t.nav.proxyBuying}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-white mb-4">
              {language === 'en' ? 'Contact' : '联系我们'}
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>Banff, Alberta, Canada</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400" />
                <span>info@banfflocal.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>+1 (403) 123-4567</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Banff Local Connect. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
