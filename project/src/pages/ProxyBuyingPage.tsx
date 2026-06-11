import { useState } from 'react';
import { ClipboardList, Send, Package, CheckSquare, Truck, User, Mail, Link2, FileText, MessageSquare } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../i18n/LanguageContext';

export function ProxyBuyingPage() {
  const { t, language } = useLanguage();
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [productUrl, setProductUrl] = useState('');
  const [specs, setSpecs] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const { error } = await supabase.from('proxy_orders').insert({
        customer_name: customerName,
        email,
        product_url: productUrl,
        specs: specs || null,
        status: 'pending-quote',
        notes: notes || null,
      });

      if (error) throw error;

      alert(language === 'en'
        ? 'Request submitted successfully! We will review and send you a quote within 24 hours.'
        : '需求提交成功！我们会在24小时内审核并发送报价。'
      );

      // Reset form
      setCustomerName('');
      setEmail('');
      setProductUrl('');
      setSpecs('');
      setNotes('');
    } catch (error) {
      console.error('Error submitting proxy order:', error);
      alert(language === 'en' ? 'Failed to submit request' : '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    {
      icon: Send,
      title: t.proxy.process.step1,
      desc: t.proxy.process.step1Desc,
    },
    {
      icon: FileText,
      title: t.proxy.process.step2,
      desc: t.proxy.process.step2Desc,
    },
    {
      icon: CheckSquare,
      title: t.proxy.process.step3,
      desc: t.proxy.process.step3Desc,
    },
    {
      icon: Truck,
      title: t.proxy.process.step4,
      desc: t.proxy.process.step4Desc,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-teal-600 to-cyan-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center">
            <Package className="w-10 h-10 mr-3" />
            {t.proxy.title}
          </h1>
          <p className="text-teal-100 text-xl">{t.proxy.subtitle}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* How It Works */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            {t.proxy.process.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-gray-200" />
                )}
                <div className="relative bg-white rounded-xl shadow-sm p-6 border border-gray-100 text-center">
                  <div className="mx-auto w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                    <step.icon className="w-8 h-8 text-teal-600" />
                  </div>
                  <div className="absolute -top-3 -left-3 w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-600">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Form */}
        <section className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-teal-600 to-cyan-700 px-6 py-4">
              <h2 className="text-xl font-bold text-white flex items-center">
                <ClipboardList className="w-6 h-6 mr-2" />
                {t.proxy.form.title}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <User className="w-4 h-4 mr-1 text-gray-400" />
                    {t.proxy.form.name}
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <Mail className="w-4 h-4 mr-1 text-gray-400" />
                    {t.proxy.form.email}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <Link2 className="w-4 h-4 mr-1 text-gray-400" />
                  {t.proxy.form.productUrl}
                </label>
                <input
                  type="url"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  required
                  placeholder={t.proxy.form.productUrlPlaceholder}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.proxy.form.specs}
                </label>
                <input
                  type="text"
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  placeholder={t.proxy.form.specsPlaceholder}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <MessageSquare className="w-4 h-4 mr-1 text-gray-400" />
                  {t.proxy.form.notes}
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder={t.proxy.form.notesPlaceholder}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <Send className="w-5 h-5 mr-2" />
                {submitting
                  ? (language === 'en' ? 'Submitting...' : '提交中...')
                  : t.proxy.form.submit
                }
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
