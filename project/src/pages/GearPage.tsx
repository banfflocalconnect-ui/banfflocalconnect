import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, GearItem } from '../lib/supabase';
import { useLanguage } from '../i18n/LanguageContext';

export function GearPage() {
  const { t, language } = useLanguage();
  const [gearItems, setGearItems] = useState<GearItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { key: 'all', label: t.gear.categories.all },
    { key: 'Camping', label: t.gear.categories.camping },
    { key: 'Hiking', label: t.gear.categories.hiking },
    { key: 'Skiing', label: t.gear.categories.skiing },
    { key: 'Other', label: t.gear.categories.other },
  ];

  useEffect(() => {
    async function fetchGear() {
      try {
        let query = supabase.from('gear_items').select('*').order('created_at', { ascending: false });

        if (activeCategory !== 'all') {
          query = query.eq('category', activeCategory);
        }

        const { data, error } = await query;
        if (error) throw error;
        setGearItems(data || []);
      } catch (error) {
        console.error('Error fetching gear:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchGear();
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-emerald-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">{t.gear.title}</h1>
          <p className="text-emerald-100">{t.gear.subtitle}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                activeCategory === cat.key
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm animate-pulse h-72" />
            ))}
          </div>
        ) : gearItems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500">{t.common.noResults}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {gearItems.map((item) => (
              <GearCard key={item.id} item={item} t={t} language={language} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GearCard({ item, t, language }: { item: GearItem; t: any; language: string }) {
  const isUnavailable = item.status === 'unavailable' || item.stock <= 0;

  return (
    <Link
      to={`/gear/${item.id}`}
      className={`group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100 ${
        isUnavailable ? 'opacity-60' : ''
      }`}
    >
      <div className="aspect-[4/3] overflow-hidden relative">
        <img
          src={item.image_url || 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=600'}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {isUnavailable && (
          <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
            <span className="text-white font-semibold">
              {language === 'en' ? 'Unavailable' : '不可用'}
            </span>
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span className={`text-xs px-2 py-1 rounded-full ${
            item.category === 'Camping' ? 'bg-green-100 text-green-700' :
            item.category === 'Hiking' ? 'bg-blue-100 text-blue-700' :
            item.category === 'Skiing' ? 'bg-cyan-100 text-cyan-700' :
            'bg-gray-100 text-gray-700'
          }`}>
            {item.category}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-emerald-600 transition">
          {item.name}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-3">
          {item.description || (language === 'en' ? 'Quality outdoor gear' : '优质户外装备')}
        </p>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xl font-bold text-emerald-600">
              ${item.daily_rate.toFixed(2)}
            </span>
            <span className="text-sm text-gray-500">{t.gear.perDay}</span>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full ${
            item.stock > 0
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}>
            {item.stock > 0
              ? `${item.stock} ${language === 'en' ? 'in stock' : '件有货'}`
              : (language === 'en' ? 'Out of stock' : '缺货')
            }
          </span>
        </div>
      </div>
    </Link>
  );
}
