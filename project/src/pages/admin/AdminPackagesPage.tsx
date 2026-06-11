import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { supabase, GearPackage, GearItem } from '../../lib/supabase';
import { useLanguage } from '../../i18n/LanguageContext';

type GearItemPartial = Pick<GearItem, 'id' | 'name' | 'category' | 'daily_rate'>;

export function AdminPackagesPage() {
  const { t, language } = useLanguage();
  const [packages, setPackages] = useState<(GearPackage & { gear_items?: GearItem[] })[]>([]);
  const [allGear, setAllGear] = useState<GearItemPartial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPkg, setEditingPkg] = useState<GearPackage | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [selectedGearIds, setSelectedGearIds] = useState<string[]>([]);

  useEffect(() => {
    fetchPackages();
    fetchAllGear();
  }, []);

  const fetchAllGear = async () => {
    try {
      const { data, error } = await supabase
        .from('gear_items')
        .select('id, name, category, daily_rate')
        .order('name');
      if (error) throw error;
      setAllGear((data || []) as GearItemPartial[]);
    } catch (error) {
      console.error('Error fetching gear:', error);
    }
  };

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('gear_packages')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;

      // Fetch gear items for each package
      if (data && data.length > 0) {
        const allIds = data.flatMap((p) => p.gear_ids);
        if (allIds.length > 0) {
          const { data: gearData } = await supabase
            .from('gear_items')
            .select('*')
            .in('id', allIds);
          const gearMap = new Map((gearData || []).map((g: GearItem) => [g.id, g]));
          const packagesWithGear = data.map((pkg) => ({
            ...pkg,
            gear_items: pkg.gear_ids.map((id: string) => gearMap.get(id)).filter(Boolean),
          }));
          setPackages(packagesWithGear);
        } else {
          setPackages(data);
        }
      }
    } catch (error) {
      console.error('Error fetching packages:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (pkg?: GearPackage) => {
    if (pkg) {
      setEditingPkg(pkg);
      setName(pkg.name);
      setDescription(pkg.description || '');
      setTotalPrice(pkg.total_price.toString());
      setSelectedGearIds(pkg.gear_ids);
    } else {
      setEditingPkg(null);
      setName('');
      setDescription('');
      setTotalPrice('');
      setSelectedGearIds([]);
    }
    setShowModal(true);
  };

  const toggleGear = (id: string) => {
    setSelectedGearIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    if (!name || !totalPrice || selectedGearIds.length === 0) {
      alert(language === 'en' ? 'Please fill in all required fields and select at least one gear item' : '请填写所有必填项并至少选择一件装备');
      return;
    }

    setSaving(true);
    try {
      const data = {
        name,
        description: description || null,
        total_price: parseFloat(totalPrice),
        gear_ids: selectedGearIds,
        updated_at: new Date().toISOString(),
      };

      if (editingPkg) {
        const { error } = await supabase
          .from('gear_packages')
          .update(data)
          .eq('id', editingPkg.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('gear_packages').insert(data);
        if (error) throw error;
      }

      setShowModal(false);
      fetchPackages();
    } catch (error) {
      console.error('Error saving package:', error);
      alert(language === 'en' ? 'Failed to save' : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t.admin.packages.confirmDelete)) return;

    try {
      const { error } = await supabase.from('gear_packages').delete().eq('id', id);
      if (error) throw error;
      fetchPackages();
    } catch (error) {
      console.error('Error deleting package:', error);
      alert(language === 'en' ? 'Failed to delete' : '删除失败');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t.admin.packages.title}</h1>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
        >
          <Plus className="w-5 h-5" />
          {t.admin.packages.addNew}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">{t.common.loading}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                  {t.admin.packages.fields.name}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                  {t.admin.packages.fields.gearCount}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                  {t.admin.packages.fields.totalPrice}
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {packages.map((pkg) => (
                <tr key={pkg.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{pkg.name}</div>
                    {pkg.description && (
                      <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {pkg.description}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {pkg.gear_items?.slice(0, 3).map((item) => (
                        <span key={item.id} className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                          {item.name}
                        </span>
                      ))}
                      {(pkg.gear_items?.length || 0) > 3 && (
                        <span className="text-xs text-gray-500">
                          +{(pkg.gear_items?.length || 0) - 3} {language === 'en' ? 'more' : '更多'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-teal-600 font-semibold">
                    ${pkg.total_price.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => openModal(pkg)}
                      className="p-2 text-gray-500 hover:text-teal-600 transition"
                    >
                      <Pencil className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(pkg.id)}
                      className="p-2 text-gray-500 hover:text-red-600 transition"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingPkg ? t.admin.packages.edit : t.admin.packages.addNew}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.admin.packages.fields.name} *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.admin.packages.fields.description}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.admin.packages.fields.totalPrice} *
                </label>
                <input
                  type="number"
                  value={totalPrice}
                  onChange={(e) => setTotalPrice(e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.admin.packages.fields.selectGear} *
                </label>
                <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-2 space-y-1">
                  {allGear.map((gear) => (
                    <label
                      key={gear.id}
                      className={`flex items-center gap-3 p-2 rounded cursor-pointer transition ${
                        selectedGearIds.includes(gear.id)
                          ? 'bg-teal-50 border-teal-200 border'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedGearIds.includes(gear.id)}
                        onChange={() => toggleGear(gear.id)}
                        className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                      />
                      <span className="flex-1 text-sm">
                        <span className="font-medium text-gray-900">{gear.name}</span>
                        <span className="text-gray-500 ml-2">
                          {gear.category} - ${gear.daily_rate}/day
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {language === 'en'
                    ? `Selected: ${selectedGearIds.length} item(s)`
                    : `已选择：${selectedGearIds.length} 件装备`
                  }
                </p>
              </div>
            </div>

            <div className="flex gap-3 p-4 border-t border-gray-200">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                {t.admin.forms.cancel}
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50"
              >
                {saving ? (language === 'en' ? 'Saving...' : '保存中...') : t.admin.forms.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
