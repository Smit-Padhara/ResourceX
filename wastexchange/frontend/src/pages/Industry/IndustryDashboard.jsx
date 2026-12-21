import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { Recycle, Gavel, Cpu, ShoppingBag, PlusCircle, TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const IndustryDashboard = () => {
  const { user } = useContext(AuthContext);
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resL, resO] = await Promise.all([
          api.get('/listings/my'),
          api.get('/orders')
        ]);
        if (resL.data.success) {
          setListings(resL.data.data);
          if (resL.data.data.length > 0) {
            const firstId = resL.data.data[0]._id;
            const resR = await api.get(`/recommendations/${firstId}`);
            if (resR.data.success) setRecommendations(resR.data.recommendations.slice(0, 3));
          }
        }
        if (resO.data.success) setOrders(resO.data.data);
      } catch (err) {
        console.error('Failed to load seller dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalSales = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div className="flex bg-slate-50 text-slate-900 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Industry" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-md">
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-black text-slate-900">Seller Workspace: {user?.name}</h1>
              <StatusBadge status={user?.role} />
              <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" /> GST Verified
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-1">
              {user?.organization} • GSTIN: <span className="font-mono text-slate-800 font-bold">{user?.gstin || '24AAACG1234A1Z5'}</span>
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <Link 
              to="/industry/listings/create" 
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center space-x-1.5 transition-transform transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Waste Listing</span>
            </Link>
            <Link 
              to="/industry/auctions/create" 
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md flex items-center space-x-1.5 transition-all"
            >
              <Gavel className="w-4 h-4" />
              <span>Auction Machinery</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Total Sales Volume</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-2xl font-black text-slate-900">₹{totalSales.toLocaleString()}</span>
            <span className="text-[11px] text-emerald-600 font-bold block">Escrow Verified Sales</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Active Inventory</span>
              <Recycle className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-2xl font-black text-slate-900">{listings.length}</span>
            <span className="text-[11px] text-slate-500 font-semibold block">Waste Batches Listed</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Pending Orders</span>
              <ShoppingBag className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-2xl font-black text-blue-600">{orders.length}</span>
            <span className="text-[11px] text-slate-500 font-semibold block">Dispatch Required</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">AI Buyer Matches</span>
              <Cpu className="w-4 h-4 text-cyan-600" />
            </div>
            <span className="text-2xl font-black text-cyan-600">{recommendations.length}</span>
            <span className="text-[11px] text-slate-500 font-semibold block">High Affinity Recyclers</span>
          </div>

        </div>

        {/* AI Recommendation Widget */}
        <div className="bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 text-white rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <Cpu className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white">Scikit-Learn AI Buyer Recommendations</h3>
                <p className="text-[11px] text-slate-100 font-medium">Ranked buyers calculated using waste type, volume, and location proximity</p>
              </div>
            </div>
            <Link to="/industry/recommendations" className="text-xs font-black text-white hover:underline flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
              <span>View Full Ranked List</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recommendations.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-100 font-medium">
              Create a waste listing to unlock automated AI buyer match scores!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="p-4 bg-white/95 text-slate-900 rounded-2xl border border-white/40 space-y-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-900 truncate">{rec.buyerName}</span>
                    <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-mono font-black text-xs rounded-full border border-emerald-300">
                      {rec.matchScore}% Match
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium line-clamp-2">{rec.matchReason}</p>
                  <div className="text-[10px] text-slate-500 font-bold">{rec.location}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Waste Listings Table */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-slate-900">Active Waste Inventory Batches</h3>
            <Link to="/industry/listings" className="text-xs font-extrabold text-emerald-600 hover:underline">Manage All Listings</Link>
          </div>

          {listings.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              No waste listings created yet. Click 'Create Waste Listing' to publish your first batch!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 uppercase text-[10px] text-slate-500 font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Title</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Quantity</th>
                    <th className="p-3">Asking Price</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Views</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {listings.slice(0, 5).map((l) => (
                    <tr key={l._id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{l.title}</td>
                      <td className="p-3"><span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold">{l.wasteType}</span></td>
                      <td className="p-3 font-bold">{l.quantity} {l.unit}</td>
                      <td className="p-3 font-black text-slate-900">₹{l.askingPrice} /{l.unit}</td>
                      <td className="p-3"><StatusBadge status={l.status} /></td>
                      <td className="p-3 font-mono text-slate-500">{l.viewsCount || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default IndustryDashboard;
