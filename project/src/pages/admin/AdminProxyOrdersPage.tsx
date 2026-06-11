import { useState, useEffect } from 'react';
import { Trash2, DollarSign, MessageSquare, ChevronDown, ExternalLink } from 'lucide-react';
import { supabase, ProxyOrder } from '../../lib/supabase';
import { useLanguage } from '../../i18n/LanguageContext';

export function AdminProxyOrdersPage() {
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState<ProxyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ProxyOrder | null>(null);
  const [saving, setSaving] = useState(false);

  // Quote form state
  const [quoteAmount, setQuoteAmount] = useState('');
  const [serviceFee, setServiceFee] = useState('');
  const [shippingEstimate, setShippingEstimate] = useState('');
  const [notes, setNotes] = useState('');

  const statuses = ['pending-quote', 'quoted', 'payment-received', 'purchased', 'shipped', 'delivered', 'cancelled'];

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('proxy_orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('proxy_orders')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
      fetchOrders();
    } catch (error) {
      console.error('Error updating status:', error);
      alert(language === 'en' ? 'Failed to update status' : '更新失败');
    }
  };

  const openQuoteModal = (order: ProxyOrder) => {
    setSelectedOrder(order);
    setQuoteAmount('');
    setServiceFee('');
    setShippingEstimate('');
    setNotes(order.notes || '');
    setShowQuoteModal(true);
  };

  const submitQuote = async () => {
    if (!selectedOrder || !quoteAmount) {
      alert(language === 'en' ? 'Please enter quote amount' : '请输入报价金额');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('proxy_orders')
        .update({
          quoted_amount: parseFloat(quoteAmount),
          service_fee: serviceFee ? parseFloat(serviceFee) : null,
          shipping_estimate: shippingEstimate ? parseFloat(shippingEstimate) : null,
          notes: notes || null,
          status: 'quoted',
          quoted_date: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedOrder.id);
      if (error) throw error;
      setShowQuoteModal(false);
      fetchOrders();
    } catch (error) {
      console.error('Error submitting quote:', error);
      alert(language === 'en' ? 'Failed to submit quote' : '提交失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(language === 'en' ? 'Are you sure you want to delete this order?' : '确定要删除此订单吗？')) return;

    try {
      const { error } = await supabase.from('proxy_orders').delete().eq('id', id);
      if (error) throw error;
      fetchOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
      alert(language === 'en' ? 'Failed to delete' : '删除失败');
    }
  };

  const filteredOrders = statusFilter === 'all'
    ? orders
    : orders.filter((o) => o.status === statusFilter);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending-quote': return 'bg-yellow-100 text-yellow-700';
      case 'quoted': return 'bg-blue-100 text-blue-700';
      case 'payment-received': return 'bg-cyan-100 text-cyan-700';
      case 'purchased': return 'bg-green-100 text-green-700';
      case 'shipped': return 'bg-indigo-100 text-indigo-700';
      case 'delivered': return 'bg-gray-100 text-gray-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t.admin.proxyOrders.title}</h1>

        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          >
            <option value="all">{t.admin.proxyOrders.all}</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {t.admin.proxyOrders.status[status.replace('-', '') as keyof typeof t.admin.proxyOrders.status] || status}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">{t.common.loading}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    {t.admin.proxyOrders.fields.orderId}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    {t.admin.proxyOrders.fields.customer}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    {t.admin.proxyOrders.fields.productUrl}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    {t.admin.proxyOrders.fields.specs}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    {t.admin.proxyOrders.fields.quotedAmount}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    {t.admin.proxyOrders.fields.status}
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                    {t.admin.proxyOrders.fields.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                      {t.common.noResults}
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs text-gray-500">
                        {order.id.slice(0, 8)}...
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{order.customer_name}</div>
                        <div className="text-xs text-gray-500">{order.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={order.product_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-teal-600 hover:underline flex items-center gap-1 max-w-xs truncate"
                        >
                          {order.product_url}
                          <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        </a>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {order.specs || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold">
                        {order.quoted_amount
                          ? `$${order.quoted_amount.toFixed(2)}`
                          : order.status === 'pending-quote'
                            ? <span className="text-yellow-600">Pending</span>
                            : '-'
                        }
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative inline-block">
                          <select
                            value={order.status}
                            onChange={(e) => updateStatus(order.id, e.target.value)}
                            className={`appearance-none text-xs px-3 py-1 pr-6 rounded-full cursor-pointer ${getStatusColor(order.status)}`}
                          >
                            {statuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {order.status === 'pending-quote' && (
                          <button
                            onClick={() => openQuoteModal(order)}
                            className="p-2 text-teal-600 hover:text-teal-700 transition"
                            title="Send Quote"
                          >
                            <DollarSign className="w-5 h-5" />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setNotes(order.notes || '');
                            setShowQuoteModal(true);
                          }}
                          className="p-2 text-gray-500 hover:text-gray-700 transition"
                          title="Notes"
                        >
                          <MessageSquare className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(order.id)}
                          className="p-2 text-gray-500 hover:text-red-600 transition"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quote Modal */}
      {showQuoteModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                {t.admin.proxyOrders.quote.title}
              </h2>
              <button
                onClick={() => setShowQuoteModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                &times;
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.admin.proxyOrders.quote.amount} *
                </label>
                <input
                  type="number"
                  value={quoteAmount}
                  onChange={(e) => setQuoteAmount(e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.admin.proxyOrders.quote.serviceFee}
                </label>
                <input
                  type="number"
                  value={serviceFee}
                  onChange={(e) => setServiceFee(e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.admin.proxyOrders.quote.shippingEstimate}
                </label>
                <input
                  type="number"
                  value={shippingEstimate}
                  onChange={(e) => setShippingEstimate(e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t.admin.proxyOrders.quote.notes}
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              {quoteAmount && (
                <div className="p-3 bg-teal-50 rounded-lg">
                  <div className="text-sm text-gray-600">
                    {language === 'en' ? 'Total Quote:' : '总报价：'}
                    <span className="font-bold text-teal-700 ml-2">
                      ${(
                        parseFloat(quoteAmount || '0') +
                        parseFloat(serviceFee || '0') +
                        parseFloat(shippingEstimate || '0')
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 p-4 border-t border-gray-200">
              <button
                onClick={() => setShowQuoteModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                {t.admin.forms.cancel}
              </button>
              <button
                onClick={submitQuote}
                disabled={saving}
                className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50"
              >
                {saving ? (language === 'en' ? 'Saving...' : '保存中...') : t.admin.proxyOrders.quote.submit}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
