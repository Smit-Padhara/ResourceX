import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { ShoppingBag, Gavel, Recycle, ShieldCheck, ArrowRight, Clock, AlertTriangle, CheckCircle2, FileCheck } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const BuyerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resO, resA] = await Promise.all([
          api.get('/orders'),
          api.get('/auctions')
        ]);
        if (resO.data.success) setOrders(resO.data.data);
        if (resA.data.success) setAuctions(resA.data.data);
      } catch (err) {
        console.error('Failed to load buyer dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalSpent = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div className="flex bg-slate-50 text-slate-900 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Buyer" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-md">
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-black text-slate-900">Welcome, {user?.name}</h1>
              <StatusBadge status={user?.role} />
              <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" /> GST Verified
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-1">
              {user?.organization} • GSTIN: <span className="font-mono text-slate-800 font-bold">{user?.gstin || '24BBBCG5678B1Z2'}</span>
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Total Procurement</span>
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-2xl font-black text-slate-900">₹{totalSpent.toLocaleString()}</span>
            <span className="text-[11px] text-emerald-600 font-bold block">Across {orders.length} Verified Orders</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Active Shipments</span>
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-2xl font-black text-blue-600">
              {orders.filter(o => o.status === 'In Transit' || o.status === 'Verified').length}
            </span>
            <span className="text-[11px] text-slate-500 font-semibold block">In Escrow Transit</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Live Machinery Bids</span>
              <Gavel className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-2xl font-black text-amber-600">{auctions.length}</span>
            <span className="text-[11px] text-slate-500 font-semibold block">Open Bidding Rooms</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Escrow Protection</span>
              <ShieldCheck className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-2xl font-black text-purple-600">100%</span>
            <span className="text-[11px] text-slate-500 font-semibold block">Guaranteed Delivery Lock</span>
          </div>

        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to="/marketplace" className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white p-6 rounded-3xl shadow-lg hover:shadow-xl transition-all flex items-center justify-between group">
            <div className="space-y-1">
              <h3 className="text-lg font-black flex items-center gap-2">
                <Recycle className="w-5 h-5 text-white" />
                <span>Explore Waste Marketplace</span>
              </h3>
              <p className="text-xs text-slate-100 font-medium">Browse scrap metals, HDPE polymers, chemical drums with location distance filters</p>
            </div>
            <ArrowRight className="w-6 h-6 text-white group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link to="/auctions" className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white p-6 rounded-3xl shadow-lg hover:shadow-xl transition-all flex items-center justify-between group">
            <div className="space-y-1">
              <h3 className="text-lg font-black flex items-center gap-2">
                <Gavel className="w-5 h-5 text-white" />
                <span>Participate in Machinery Bidding</span>
              </h3>
              <p className="text-xs text-slate-100 font-medium">Bid on idle industrial diesel generators, CNC lathes, and heavy plant equipment</p>
            </div>
            <ArrowRight className="w-6 h-6 text-white group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-slate-900">Recent Purchase Orders</h3>
            <Link to="/buyer/orders" className="text-xs font-extrabold text-emerald-600 hover:underline">View All Orders</Link>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              No orders placed yet. Browse the waste marketplace or active auctions to start procurement!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 uppercase text-[10px] text-slate-500 font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Order Ref</th>
                    <th className="p-3">Seller Organization</th>
                    <th className="p-3">Item / Quantity</th>
                    <th className="p-3">Total Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Escrow Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.slice(0, 5).map((ord) => (
                    <tr key={ord._id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-600">{ord.orderNumber}</td>
                      <td className="p-3 font-bold text-slate-900">{ord.seller?.organization || 'Seller Unit'}</td>
                      <td className="p-3">{ord.wasteListing?.title || 'Industrial Waste'} ({ord.quantity} units)</td>
                      <td className="p-3 font-black text-slate-900">₹{ord.totalAmount?.toLocaleString()}</td>
                      <td className="p-3"><StatusBadge status={ord.status} /></td>
                      <td className="p-3 text-[11px] text-purple-700 font-bold">{ord.escrowStatus}</td>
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

export default BuyerDashboard;
