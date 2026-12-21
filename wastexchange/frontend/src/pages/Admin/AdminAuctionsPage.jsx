import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { Gavel, CheckCircle, XCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const AdminAuctionsPage = () => {
  const [pendingAuctions, setPendingAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = async () => {
    try {
      const res = await api.get('/admin/verifications');
      if (res.data.success) {
        setPendingAuctions(res.data.data.auctions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleVerify = async (id, approved) => {
    try {
      const res = await api.put(`/admin/auctions/${id}/verify`, { approved });
      if (res.data.success) {
        fetchPending();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Verification failed');
    }
  };

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Admin" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Machinery Auction Scheduling Queue</h1>
          <p className="text-xs text-slate-400">Approve equipment reserve prices & launch live bidding rooms</p>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading pending auctions...</div>
        ) : pendingAuctions.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl p-12 text-center border border-slate-800 space-y-2">
            <Gavel className="w-12 h-12 text-amber-400 mx-auto" />
            <h3 className="font-bold text-white">No Auctions Awaiting Moderation</h3>
            <p className="text-xs text-slate-400">All submitted machinery auctions have been verified and scheduled!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingAuctions.map((auc) => (
              <div key={auc._id} className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-base text-white">{auc.machineName}</h3>
                      <StatusBadge status={auc.status} />
                    </div>
                    <span className="text-xs text-amber-400">Reserve Price: ₹{auc.reservePrice?.toLocaleString()} • Condition: {auc.condition}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => handleVerify(auc._id, true)}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Approve & Schedule</span>
                    </button>
                    <button 
                      onClick={() => handleVerify(auc._id, false)}
                      className="px-4 py-2 bg-rose-950 text-rose-300 border border-rose-800 text-xs font-bold rounded-xl flex items-center space-x-1"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">{auc.specifications}</p>
              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminAuctionsPage;
