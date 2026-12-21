import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { Gavel, PlusCircle, Eye } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const IndustryAuctionsPage = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        const res = await api.get('/auctions');
        if (res.data.success) {
          setAuctions(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAuctions();
  }, []);

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Industry" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Machinery Auctions</h1>
            <p className="text-xs text-slate-400">Manage idle machinery auctions and monitor live buyer bidding</p>
          </div>

          <Link 
            to="/industry/auctions/create" 
            className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white font-bold text-xs rounded-xl shadow-lg flex items-center space-x-1.5 self-start"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Machinery Auction</span>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading auctions...</div>
        ) : auctions.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl p-12 text-center border border-slate-800 space-y-3">
            <Gavel className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="font-bold text-white">No Machinery Auctions Created</h3>
            <p className="text-xs text-slate-400">List idle factory generators or CNC lathes to launch competitive bidding!</p>
          </div>
        ) : (
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 uppercase text-[10px] text-slate-400 font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-3">Machine Name</th>
                    <th className="p-3">Condition</th>
                    <th className="p-3">Reserve Price</th>
                    <th className="p-3">Highest Bid</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Auction Room</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {auctions.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-850">
                      <td className="p-3 font-bold text-white max-w-xs truncate">{item.machineName}</td>
                      <td className="p-3 font-semibold text-amber-400">{item.condition}</td>
                      <td className="p-3 font-bold text-white">₹{item.reservePrice?.toLocaleString()}</td>
                      <td className="p-3 font-black text-emerald-400">₹{(item.currentHighestBid || 0)?.toLocaleString()}</td>
                      <td className="p-3"><StatusBadge status={item.status} /></td>
                      <td className="p-3 text-right">
                        <Link 
                          to={`/auctions/${item._id}`} 
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold inline-flex items-center space-x-1"
                        >
                          <Eye className="w-3.5 h-3.5 text-amber-400" />
                          <span>View Room</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default IndustryAuctionsPage;
