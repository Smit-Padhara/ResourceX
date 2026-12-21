import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { Receipt, ShieldCheck } from 'lucide-react';

const AdminTransactionsPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTxns = async () => {
      try {
        const res = await api.get('/orders');
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTxns();
  }, []);

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Admin" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Platform Escrow Audit Monitor</h1>
          <p className="text-xs text-slate-400">Track all held escrow deposits and seller release milestones</p>
        </div>

        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 uppercase text-[10px] text-slate-400 font-bold border-b border-slate-800">
                <tr>
                  <th className="p-3">Order Ref</th>
                  <th className="p-3">Buyer Unit</th>
                  <th className="p-3">Seller Facility</th>
                  <th className="p-3">Order Status</th>
                  <th className="p-3">Escrow Balance</th>
                  <th className="p-3 text-right">Escrow Holding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-850">
                    <td className="p-3 font-mono font-bold text-emerald-400">{ord.orderNumber}</td>
                    <td className="p-3 text-slate-200">{ord.buyer?.organization || 'Recycler Buyer'}</td>
                    <td className="p-3 text-slate-200">{ord.seller?.organization || 'Seller Facility'}</td>
                    <td className="p-3 font-semibold">{ord.status}</td>
                    <td className="p-3 font-black text-white">₹{ord.totalAmount?.toLocaleString()}</td>
                    <td className="p-3 text-right font-bold text-purple-400">{ord.escrowStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminTransactionsPage;
