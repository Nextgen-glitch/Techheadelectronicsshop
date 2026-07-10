import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import { Order } from '../../types';
import { toast } from 'sonner';
import { Search, Eye, X, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { fetchOrders } from '../../lib/dataService';

export function OrdersPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await fetchOrders();
        setOrders(data);
      } catch (error: any) {
        toast.error('Failed to load orders: ' + error.message);
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: newStatus,
          fulfillment_status: newStatus
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to update order status');
      }

      // Update state locally
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, fulfillmentStatus: newStatus } : o));

      // Best Sellers logic: increment salesCount if delivered
      if (newStatus === 'delivered' || newStatus === 'completed') {
        const order = orders.find(o => o.id === orderId);
        if (order && order.items) {
          for (const item of order.items) {
            if (item.productId) {
              try {
                // Fetch product to increment salesCount safely
                const { data: product, error: fetchError } = await supabase
                  .from('products')
                  .select('sales_count')
                  .eq('id', item.productId)
                  .single();
                
                if (!fetchError && product) {
                  const currentCount = product.sales_count || 0;
                  await supabase
                    .from('products')
                    .update({ sales_count: currentCount + item.quantity })
                    .eq('id', item.productId);
                }
              } catch (e) {
                console.error("Failed to update sales count for product", item.productId, e);
              }
            }
          }
        }
      }

      // =========================================================================
      // FUTURE EMAIL NOTIFICATION TRIGGER STUB FOR ORDERS
      // Designed to notify customers when their order fulfillment status changes.
      // e.g., Notifying when status becomes 'shipped' or 'delivered'
      // =========================================================================
      try {
        const order = orders.find(o => o.id === orderId);
        if (order) {
          const contactEmail = (order as any).customerEmail || '';
          const orderNum = order.order_number || order.id;
          console.log('===================================================');
          console.log('[ORDER STATUS CHANGE EMAIL STUB]');
          console.log(`To: ${contactEmail}`);
          console.log(`Order Number: ${orderNum}`);
          console.log(`New Fulfillment Status: ${newStatus}`);
          console.log('Would trigger order status change email via Mailer integration...');
          console.log('===================================================');
        }
      } catch (emailErr) {
        console.error('Failed to trigger order status change email stub', emailErr);
      }

      toast.success('Order status updated');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to delete this order? This cannot be undone.')) return;
    try {
      await supabase.from('order_items').delete().eq('order_id', orderId);
      const { error } = await supabase.from('orders').delete().eq('id', orderId);
      if (error) throw error;
      setOrders(prev => prev.filter(o => o.id !== orderId));
      toast.success('Order deleted');
    } catch (error: any) {
      toast.error('Failed to delete order: ' + error.message);
    }
  };

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(search.toLowerCase()) || 
    (o.order_number && o.order_number.toLowerCase().includes(search.toLowerCase())) ||
    o.customerId?.toLowerCase().includes(search.toLowerCase())
  );

  const getPaymentBadgeClass = (status: string) => {
    if (status === 'paid') return 'bg-admin-success-bg text-admin-success-text';
    if (status === 'failed') return 'bg-admin-danger-bg text-admin-danger';
    return 'bg-admin-warning-bg text-admin-warning-text';
  };

  const getFulfillmentBadgeClass = (status: string) => {
    if (status === 'delivered') return 'bg-admin-success-bg text-admin-success-text';
    if (status === 'processing' || status === 'packed') return 'bg-admin-teal-bg text-admin-primary';
    if (status === 'cancelled') return 'bg-admin-danger-bg text-admin-danger';
    return 'bg-admin-warning-bg text-admin-warning-text'; // shipped
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-medium text-admin-text hidden md:block">Orders</h1>
        <div className="flex gap-4 ml-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-admin-muted" />
            <input 
              type="text" 
              placeholder="Search orders..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-admin-border rounded-lg text-sm focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary text-admin-text w-64"
            />
          </div>
        </div>
      </div>

      <div className="bg-admin-card rounded-xl border border-admin-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-admin-text">
            <thead className="bg-admin-bg text-admin-muted font-medium border-b border-admin-border">
              <tr>
                <th className="px-6 py-4 font-medium">Order ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Total</th>
                <th className="px-6 py-4 font-medium">Payment</th>
                <th className="px-6 py-4 font-medium">Fulfillment</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {loading ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-admin-muted">Loading orders...</td></tr>
              ) : filteredOrders.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-admin-muted">No orders found.</td></tr>
              ) : filteredOrders.map(order => (
                <tr key={order.id} className="hover:bg-admin-bg transition-colors">
                  <td className="px-6 py-4 font-mono font-medium">{order.order_number || order.id}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-admin-text">{order.customerId || 'Guest'}</div>
                    {(order as any).customerEmail && <div className="text-xs text-admin-muted mt-0.5">{(order as any).customerEmail}</div>}
                    {(order as any).customerPhone && <div className="text-xs text-admin-muted font-mono mt-0.5">{(order as any).customerPhone}</div>}
                  </td>
                  <td className="px-6 py-4">{order.createdAt ? format(new Date(order.createdAt), 'MMM d, yyyy') : 'N/A'}</td>
                  <td className="px-6 py-4 font-medium">${order.total.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getPaymentBadgeClass(order.paymentStatus)}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select 
                      value={order.fulfillmentStatus} 
                      onChange={e => handleUpdateStatus(order.id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize outline-none cursor-pointer appearance-none ${getFulfillmentBadgeClass(order.fulfillmentStatus)}`}
                    >
                      <option value="processing">Processing</option>
                      <option value="packed">Packed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    <button onClick={() => setSelectedOrder(order)} className="p-2 hover:bg-admin-bg rounded-lg text-admin-muted hover:text-admin-primary transition-colors inline-block cursor-pointer">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeleteOrder(order.id)} className="w-9 h-9 flex items-center justify-center hover:bg-admin-bg rounded-lg text-admin-muted hover:text-admin-danger transition-colors cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <OrderModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
    </div>
  );
}

function OrderModal({ order, onClose }: { order: Order; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-admin-sidebar/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-admin-card rounded-xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-admin-border shadow-2xl">
        <div className="flex justify-between items-start mb-6 border-b border-admin-border pb-4">
          <div>
            <h2 className="text-xl font-medium text-admin-text">Order {order.order_number || order.id}</h2>
            <div className="text-sm text-admin-muted mt-1">{order.createdAt ? format(new Date(order.createdAt), 'MMM d, yyyy h:mm a') : 'N/A'}</div>
          </div>
          <button onClick={onClose} className="p-2 text-admin-muted hover:bg-admin-bg hover:text-admin-text rounded-lg transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-medium text-admin-text mb-3">Customer & shipping</h3>
            <div className="text-sm text-admin-text bg-admin-bg p-4 rounded-xl border border-admin-border">
              <p><span className="text-admin-muted">Customer Name:</span> {order.customerId || 'Guest'}</p>
              <p className="mt-3 text-admin-muted">Shipping Address:</p>
              <p className="mt-1 whitespace-pre-wrap">{order.shippingAddress}</p>
            </div>
          </div>
          <div>
            <h3 className="font-medium text-admin-text mb-3">Summary</h3>
            <div className="text-sm text-admin-text bg-admin-bg p-4 rounded-xl border border-admin-border space-y-2">
              <div className="flex justify-between"><span>Subtotal:</span> <span>${order.subtotal?.toFixed(2) || '0.00'}</span></div>
              <div className="flex justify-between"><span>Shipping:</span> <span>${order.shipping?.toFixed(2) || '0.00'}</span></div>
              <div className="flex justify-between"><span>Tax:</span> <span>${order.tax?.toFixed(2) || '0.00'}</span></div>
              <div className="flex justify-between font-medium text-admin-text border-t border-admin-border pt-2 mt-2"><span>Total:</span> <span>${order.total?.toFixed(2) || '0.00'}</span></div>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <h3 className="font-medium text-admin-text mb-3">Items</h3>
          <div className="space-y-3">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center bg-admin-bg p-4 rounded-xl border border-admin-border">
                <div>
                  <div className="font-medium text-admin-text">{item.name}</div>
                  <div className="text-xs text-admin-muted mt-1 font-mono">ID: {item.productId}</div>
                </div>
                <div className="text-right text-sm">
                  <div className="text-admin-muted">${item.price} × {item.quantity}</div>
                  <div className="font-medium text-admin-text mt-1">${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
