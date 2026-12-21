import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { ShoppingBag, Truck, CheckCircle, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const IndustryOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders?type=sales');
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await api.put(`/orders/${id}/status`, { status, note: `Status updated by Seller to ${status}` });
      if (res.data.success) {
        fetchOrders();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed');
    }
  };

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Industry" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Sales Orders & Logistics Dispatch</h1>
          <p className="text-xs text-slate-400">Manage buyer purchase orders and update shipment dispatch statuses</p>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading sales orders...</div>
        ) : orders.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl p-12 text-center border border-slate-800 space-y-3">
            <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="font-bold text-white">No Sales Orders Received Yet</h3>
            <p className="text-xs text-slate-400">When buyers place direct orders or win auctions, order tracking will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div key={ord._id} className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold text-emerald-400 block">{ord.orderNumber}</span>
                    <h3 className="font-bold text-base text-white">Buyer: {ord.buyer?.organization || 'Recycler Firm'}</h3>
                    <span className="text-xs text-slate-400">Quantity: {ord.quantity} units</span>
                  </div>

                  <div className="text-right space-y-1">
                    <StatusBadge status={ord.status} />
                    <span className="text-lg font-black text-white block">₹{ord.totalAmount?.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-400">Escrow: <strong className="text-purple-400">{ord.escrowStatus}</strong></span>
                  
                  <div className="flex items-center space-x-2">
                    <button 
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('open-complaint-modal', { detail: { orderId: ord._id } }))}
                      className="px-3 py-1.5 bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-800/80 text-xs font-bold rounded-xl flex items-center space-x-1"
                      title="File grievance regarding this buyer or order"
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                      <span>Report Grievance</span>
                    </button>

                    {ord.status === 'Placed' && (
                      <button 
                        onClick={() => handleUpdateStatus(ord._id, 'Confirmed')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold rounded-xl"
                      >
                        Confirm Batch Order
                      </button>
                    )}
                    {ord.status === 'Confirmed' && (
                      <button 
                        onClick={() => handleUpdateStatus(ord._id, 'In Transit')}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-xs font-bold rounded-xl flex items-center space-x-1"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Dispatch Shipment</span>
                      </button>
                    )}
                    {ord.status === 'In Transit' && (
                      <button 
                        onClick={() => handleUpdateStatus(ord._id, 'Completed')}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold rounded-xl flex items-center space-x-1"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Mark Delivered</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default IndustryOrdersPage;
