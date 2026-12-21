import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { Receipt, ShieldCheck, Download, CheckCircle } from 'lucide-react';

const BuyerTransactionsPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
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
    fetchTransactions();
  }, []);

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Buyer" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Escrow Payment Receipts</h1>
          <p className="text-xs text-slate-400">Audited financial transactions held in WasteXchange Escrow Protection</p>
        </div>

        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 uppercase text-[10px] text-slate-400 font-bold border-b border-slate-800">
                <tr>
                  <th className="p-3">Transaction Ref</th>
                  <th className="p-3">Order Ref</th>
                  <th className="p-3">Payment Method</th>
                  <th className="p-3">Escrow Status</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-850">
                    <td className="p-3 font-mono font-bold text-slate-200">TXN-9824150{ord._id.slice(-2)}</td>
                    <td className="p-3 font-mono text-emerald-400">{ord.orderNumber}</td>
                    <td className="p-3 font-medium text-white">Escrow Protection</td>
                    <td className="p-3 text-purple-400 font-bold">{ord.escrowStatus}</td>
                    <td className="p-3 font-extrabold text-white">₹{ord.totalAmount?.toLocaleString()}</td>
                    <td className="p-3">
                      <button 
                        onClick={() => alert(`Receipt downloaded for ${ord.orderNumber}`)}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-lg flex items-center space-x-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Receipt</span>
                      </button>
                    </td>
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

export default BuyerTransactionsPage;
