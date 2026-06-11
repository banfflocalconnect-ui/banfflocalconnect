import { Link } from 'react-router-dom';
import { ArrowRight, Mountain, ShoppingBag } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { supabase, GearItem, GearPackage } from '../lib/supabase';
import { useState, useEffect } from 'react';

export function HomePage() {
  const { t, language } = useLanguage();
  const [featuredGear, setFeaturedGear] = useState<GearItem[]>([]);
  const [featuredPackages, setFeaturedPackages] = useState<GearPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [gearRes, packagesRes] = await Promise.all([
          supabase.from('gear_items').select('*').eq('status', 'available').limit(4),
          supabase.from('gear_packages').select('*').limit(2),
        ]);

        if (gearRes.data) setFeaturedGear(gearRes.data);
        if (packagesRes.data) setFeaturedPackages(packagesRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              {t.home.heroTitle}
            </h1>
            <p className="text-xl md:text-2xl text-emerald-100 mb-8 leading-relaxed">
              {t.home.heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/gear"
                className="inline-flex items-center justify-center px-6 py-3 bg-white text-emerald-700 font-semibold rounded-lg hover:bg-emerald-50 transition shadow-lg hover:shadow-xl"
              >
                <Mountain className="w-5 h-5 mr-2" />
                {t.home.rentGear}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link
                to="/proxy-buying"
                className="inline-flex items-center justify-center px-6 py-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-500 transition border-2 border-emerald-400"
              >
                <ShoppingBag className="w-5 h-5 mr-2" />
                {t.home.proxyService}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#ecfdf5"/>
          </svg>
        </div>
      </section>

      {/* Featured Gear */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900">{t.home.featuredGear}</h2>
          <Link
            to="/gear"
            className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center"
          >
            {language === 'en' ? 'View All' : '查看全部'}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse h-64 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredGear.map((gear) => (
              <Link
                key={gear.id}
                to={`/gear/${gear.id}`}
                className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={gear.image_url || 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=600'}
                    alt={gear.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-emerald-600 transition">
                    {gear.name}
                  </h3>
                  <p className="text-sm text-gray-500 mb-2">{gear.category}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-emerald-600">
                      ${gear.daily_rate.toFixed(2)}
                      <span className="text-sm text-gray-500 font-normal">{t.home.perDay}</span>
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      gear.stock > 0
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {gear.stock > 0 ? t.gear.inStock : t.gear.outOfStock}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Packages */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">{t.home.featuredPackages}</h2>
            <Link
              to="/packages"
              className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center"
            >
              {language === 'en' ? 'View All' : '查看全部'}
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="bg-white animate-pulse h-48 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredPackages.map((pkg) => (
                <Link
                  key={pkg.id}
                  to={`/packages/${pkg.id}`}
                  className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 p-6 border border-gray-100"
                >
                  <h3 className="font-bold text-xl text-gray-900 mb-2 group-hover:text-emerald-600 transition">
                    {pkg.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{pkg.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      {pkg.gear_ids.length} {language === 'en' ? 'items' : '件装备'}
                    </div>
                    <span className="text-2xl font-bold text-emerald-600">
                      ${pkg.total_price.toFixed(2)}
                      <span className="text-sm text-gray-500 font-normal">{t.packages.perDay}</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Proxy Service Intro */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-gradient-to-br from-teal-600 to-emerald-700 rounded-2xl p-8 md:p-12 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-10">
            <ShoppingBag className="w-64 h-64 -mr-20 -mt-20" />
          </div>
          <div className="relative max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.home.proxyIntro}</h2>
            <p className="text-lg text-emerald-100 mb-6 leading-relaxed">
              {t.home.proxyDescription}
            </p>
            <Link
              to="/proxy-buying"
              className="inline-flex items-center px-6 py-3 bg-white text-emerald-700 font-semibold rounded-lg hover:bg-emerald-50 transition"
            >
              {t.home.learnMore}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
