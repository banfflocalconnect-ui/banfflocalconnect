import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Mail, Phone, MessageSquare } from 'lucide-react';
import { supabase, GearItem } from '../lib/supabase';
import { useLanguage } from '../i18n/LanguageContext';

export function GearDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [gear, setGear] = useState<GearItem | null>(null);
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
    async function fetchGear() {
      if (!id) return;
      try {
        const { data, error } = await supabase
          .from('gear_items')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        setGear(data);
      } catch (error) {
        console.error('Error fetching gear:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchGear();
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
    if (!gear) return 0;
    const days = calculateDays();
    if (days <= 0) return 0;
    // Use weekly rate if renting for 7+ days and weekly rate exists
    if (days >= 7 && gear.weekly_rate) {
      const weeks = Math.floor(days / 7);
      const extraDays = days % 7;
      return (weeks * gear.weekly_rate) + (extraDays * gear.daily_rate);
    }
    return days * gear.daily_rate;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gear || !id) return;

    setSubmitting(true);
    try {
      const total = calculateTotal();
      const { error } = await supabase.from('rental_orders').insert({
        customer_name: customerName,
        email,
        phone: phone || null,
        item_type: 'gear',
        item_id: id,
        item_name: gear.name,
        start_date: startDate,
        end_date: endDate,
        total_price: total,
        status: 'pending',
        special_requests: specialRequests || null,
      });

      if (error) throw error;

      alert(language === 'en'
        ? 'Rental request submitted successfully! We will contact you shortly.'
        : '租赁申请提交成功！我们会尽快联系您。'
      );
      navigate('/gear');
    } catch (error) {
      console.error('Error submitting order:', error);
      alert(language === 'en' ? 'Failed to submit rental request' : '提交失败');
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

  if (!gear) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-4 text-gray-500">
          {language === 'en' ? 'Gear not found' : '未找到该装备'}
          <button
            onClick={() => navigate('/gear')}
            className="block mt-4 text-emerald-600 hover:underline"
          >
            {t.gearDetail.backToGear}
          </button>
        </p>
      </div>
    );
  }

  const days = calculateDays();
  const total = calculateTotal();
  const isUnavailable = gear.status === 'unavailable' || gear.stock <= 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back button */}
        <button
          onClick={() => navigate('/gear')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          {t.gearDetail.backToGear}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left - Image and Details */}
          <div>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
              <div className="aspect-[4/3] relative">
                <img
                  src={gear.image_url || 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=800'}
                  alt={gear.name}
                  className="w-full h-full object-cover"
                />
                {isUnavailable && (
                  <div className="absolute inset-0 bg-gray-900/60 flex items-center justify-center">
                    <span className="text-white text-xl font-semibold">
                      {language === 'en' ? 'Currently Unavailable' : '当前不可用'}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">{gear.name}</h1>
                    <span className={`text-sm px-3 py-1 rounded-full ${
                      gear.category === 'Camping' ? 'bg-green-100 text-green-700' :
                      gear.category === 'Hiking' ? 'bg-blue-100 text-blue-700' :
                      gear.category === 'Skiing' ? 'bg-cyan-100 text-cyan-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {gear.category}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-emerald-600">
                      ${gear.daily_rate.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-500">{t.gear.perDay}</div>
                  </div>
                </div>

                <p className="text-gray-600 mb-6 leading-relaxed">
                  {gear.description || (language === 'en' ? 'Quality outdoor gear for your adventure.' : '为您的探险准备优质户外装备。')}
                </p>

                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="text-sm text-gray-500">{t.gearDetail.stock}</div>
                    <div className="font-semibold text-gray-900">
                      {gear.stock} {language === 'en' ? 'units' : '件'}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">{t.gearDetail.category}</div>
                    <div className="font-semibold text-gray-900">{gear.category}</div>
                  </div>
                  {gear.weekly_rate && (
                    <div className="col-span-2">
                      <div className="text-sm text-gray-500">{t.gearDetail.weeklyRate}</div>
                      <div className="font-semibold text-emerald-600">
                        ${gear.weekly_rate.toFixed(2)}
                        <span className="text-sm text-gray-500 ml-1">{t.gear.perWeek}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right - Rental Form */}
          <div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">{t.gearDetail.rentThisItem}</h2>

              {isUnavailable ? (
                <div className="text-center py-12 text-gray-500">
                  {language === 'en'
                    ? 'This item is currently unavailable for rental.'
                    : '该装备当前不可租赁。'}
                </div>
              ) : (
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
                    className="w-full py-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting
                      ? (language === 'en' ? 'Submitting...' : '提交中...')
                      : t.gearDetail.submitRental
                    }
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
