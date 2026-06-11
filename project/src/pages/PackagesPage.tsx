import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, GearPackage } from '../lib/supabase';
import { useLanguage } from '../i18n/LanguageContext';

export function PackagesPage() {
  const { t, language } = useLanguage();
  const [packages, setPackages] = useState<(GearPackage & { gear_names?: string[] })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPackages() {
      try {
        const { data: packagesData, error } = await supabase
          .from('gear_packages')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        // Fetch gear names for each package
        if (packagesData && packagesData.length > 0) {
          const allGearIds = packagesData.flatMap((p) => p.gear_ids);
          if (allGearIds.length > 0) {
            const { data: gearData } = await supabase
              .from('gear_items')
              .select('id, name')
              .in('id', allGearIds);

            const gearMap = new Map((gearData || []).map((g: { id: string; name: string }) => [g.id, g.name]));

            const packagesWithNames = packagesData.map((pkg) => ({
              ...pkg,
              gear_names: pkg.gear_ids.map((id: string) => gearMap.get(id) || 'Unknown'),
            }));

            setPackages(packagesWithNames);
          } else {
            setPackages(packagesData);
          }
        }
      } catch (error) {
        console.error('Error fetching packages:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchPackages();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-teal-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">{t.packages.title}</h1>
          <p className="text-teal-100">{t.packages.subtitle}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm animate-pulse h-64" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500">{t.common.noResults}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} t={t} language={language} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PackageCard({ pkg, t, language }: { pkg: GearPackage & { gear_names?: string[] }; t: any; language: string }) {
  return (
    <Link
      to={`/packages/${pkg.id}`}
      className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100"
    >
      {/* Header with gradient */}
      <div className="h-32 bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center relative">
        <div className="text-white text-center">
          <div className="text-3xl font-bold">${pkg.total_price.toFixed(2)}</div>
          <div className="text-sm text-teal-100">{t.packages.perDay}</div>
        </div>
        <div className="absolute bottom-3 left-3">
          <span className="bg-white/20 backdrop-blur text-white text-xs px-2 py-1 rounded-full">
            {pkg.gear_ids.length} {language === 'en' ? 'items' : '件装备'}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-emerald-600 transition">
          {pkg.name}
        </h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{pkg.description}</p>

        {/* Included gear */}
        {pkg.gear_names && pkg.gear_names.length > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <div className="text-xs text-gray-500 mb-2">{t.packages.includes}:</div>
            <div className="flex flex-wrap gap-1">
              {pkg.gear_names.slice(0, 3).map((name, i) => (
                <span key={i} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                  {name}
                </span>
              ))}
              {pkg.gear_names.length > 3 && (
                <span className="text-xs text-gray-500">
                  +{pkg.gear_names.length - 3} {language === 'en' ? 'more' : '更多'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
