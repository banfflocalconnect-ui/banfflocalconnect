import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Mail, Phone, MessageSquare, Package } from 'lucide-react';
import { supabase, GearPackage, GearItem } from '../lib/supabase';
import { useLanguage } from '../i18n/LanguageContext';

export function PackageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [pkg, setPkg] = useState<(GearPackage & { gear_items?: GearItem[] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  useEffect(() => {
    async function fetchPackage() {
      if (!id) return;
      try {
        const { data: pkgData, error } = await supabase
          .from('gear_packages')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;

        // Fetch gear items
        if (pkgData && pkgData.gear_ids.length > 0) {
          const { data: gearData } = await supabase
            .from('gear_items')
            .select('*')
            .in('id', pkgData.gear_ids);

          setPkg({ ...pkgData, gear_items: gearData || [] });
        } else {
          setPkg(pkgData);
        }
      } catch (error) {
        console.error('Error fetching package:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchPackage();
  }, [id]);

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays > 0 ? diffDays : 0;
  };

  const calculateTotal = () => {
    if (!pkg) return 0;
    const days = calculateDays();
    if (days <= 0) return 0;
    return days * pkg.total_price;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkg || !id) return;

    setSubmitting(true);
    try {
      const total = calculateTotal();
      const { error } = await supabase.from('rental_orders').insert({
        customer_name: customerName,
        email,
        phone: phone || null,
        item_type: 'package',
        item_id: id,
        item_name: pkg.name,
        start_date: startDate,
        end_date: endDate,
        total_price: total,
        status: 'pending',
        special_requests: specialRequests || null,
      });

      if (error) throw error;

      alert(language === 'en'
        ? 'Package booking submitted successfully! We will contact you shortly.'
        : '套餐预订提交成功！我们会尽快联系您。'
      );
      navigate('/packages');
    } catch (error) {
      console.error('Error submitting order:', error);
      alert(language === 'en' ? 'Failed to submit booking' : '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">{t.common.loading}</p>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-gray-500">
          {language === 'en' ? 'Package not found' : '未找到该套餐'}
          <button
            onClick={() => navigate('/packages')}
            className="block mt-4 text-emerald-600 hover:underline"
          >
            {t.packageDetail.backToPackages}
          </button>
        </div>
      </div>
    );
  }

  const days = calculateDays();
  const total = calculateTotal();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back button */}
        <button
          onClick={() => navigate('/packages')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          {t.packageDetail.backToPackages}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left - Package Details */}
          <div>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
              {/* Header */}
              <div className="h-48 bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center relative">
                <div className="text-white text-center">
                  <Package className="w-16 h-16 mx-auto mb-2 opacity-80" />
                  <div className="text-4xl font-bold">${pkg.total_price.toFixed(2)}</div>
                  <div className="text-sm text-teal-100">{t.packages.perDay}</div>
                </div>
              </div>

              <div className="p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">{pkg.name}</h1>
                <p className="text-gray-600 mb-6 leading-relaxed">{pkg.description}</p>

                {/* Included gear */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">{t.packageDetail.includedGear}</h3>
                  {pkg.gear_items && pkg.gear_items.length > 0 ? (
                    <div className="space-y-3">
                      {pkg.gear_items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={item.image_url || 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=200'}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-gray-900">{item.name}</div>
                            <div className="text-sm text-gray-500">{item.category}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-emerald-600 font-semibold">${item.daily_rate}</div>
                            <div className="text-xs text-gray-500">{t.gear.perDay}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">
                      {language === 'en' ? 'No gear items included' : '无包含装备'}
                    </p>
                  )}
                </div>

                {/* Savings */}
                {pkg.gear_items && pkg.gear_items.length > 0 && (
                  <div className="mt-4 p-3 bg-emerald-50 rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">
                        {language === 'en' ? 'Individual daily rate total:' : '单独租赁日租金总计：'}
                      </span>
                      <span className="text-gray-500 line-through">
                        ${pkg.gear_items.reduce((sum, item) => sum + item.daily_rate, 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-1">
                      <span className="font-semibold text-emerald-700">
                        {language === 'en' ? 'Package price:' : '套餐价格：'}
                      </span>
                      <span className="font-bold text-emerald-700">${pkg.total_price.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-1">
                      <span className="text-emerald-600">
                        {language === 'en' ? 'Your savings:' : '您节省：'}
                      </span>
                      <span className="font-bold text-emerald-600">
                        ${(pkg.gear_items.reduce((sum, item) => sum + item.daily_rate, 0) - pkg.total_price).toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right - Booking Form */}
          <div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">{t.packageDetail.bookThisPackage}</h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Date Selection */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-emerald-600" />
                    {t.gearDetail.selectDates}
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t.gearDetail.startDate}
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t.gearDetail.endDate}
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        min={startDate || new Date().toISOString().split('T')[0]}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                  </div>
                  {days > 0 && (
                    <div className="mt-3 text-sm text-gray-600">
                      {language === 'en' ? 'Duration: ' : '时长：'}
                      <span className="font-semibold">{days} {t.gearDetail.days}</span>
                    </div>
                  )}
                </div>

                {/* Customer Info */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <User className="w-5 h-5 mr-2 text-emerald-600" />
                    {t.gearDetail.yourInfo}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t.gearDetail.name}
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                        <Mail className="w-4 h-4 mr-1" />
                        {t.gearDetail.email}
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                        <Phone className="w-4 h-4 mr-1" />
                        {t.gearDetail.phone}
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                        <MessageSquare className="w-4 h-4 mr-1" />
                        {t.gearDetail.specialRequests}
                      </label>
                      <textarea
                        value={specialRequests}
                        onChange={(e) => setSpecialRequests(e.target.value)}
                        rows={3}
                        placeholder={t.gearDetail.specialRequestsPlaceholder}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Total */}
                {total > 0 && (
                  <div className="bg-emerald-50 rounded-lg p-4 flex items-center justify-between">
                    <span className="font-semibold text-gray-700">{t.gearDetail.totalAmount}</span>
                    <span className="text-2xl font-bold text-emerald-600">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting || days <= 0}
                  className="w-full py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting
                    ? (language === 'en' ? 'Submitting...' : '提交中...')
                    : t.gearDetail.submitRental
                  }
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
