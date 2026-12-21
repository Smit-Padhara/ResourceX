import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { Users, Recycle, Gavel, Receipt, CheckSquare, ShieldCheck, ArrowRight, FileCheck, AlertTriangle } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await api.get('/admin/overview');
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Failed to fetch admin stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  return (
    <div className="flex bg-slate-50 text-slate-900 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Admin" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-md">
          <div>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-6 h-6 text-purple-600" />
              <h1 className="text-2xl font-black text-slate-900">ResourceX System Governance</h1>
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-1">Platform moderation, GSTIN tax verification queue & Escrow transaction monitoring</p>
          </div>

          <div className="flex space-x-3">
            <Link 
              to="/admin/users" 
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center space-x-1.5"
            >
              <FileCheck className="w-4 h-4" />
              <span>User & GST Verifications ({stats?.pendingUserVerifications || 0})</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Registered Facilities</span>
              <Users className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-2xl font-black text-slate-900">{stats?.totalUsers || 0}</span>
            <span className="text-[11px] text-purple-700 font-bold block">{stats?.pendingUserVerifications || 0} Pending GST Verification</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Waste Listings</span>
              <Recycle className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-2xl font-black text-slate-900">{stats?.totalListings || 0}</span>
            <span className="text-[11px] text-emerald-600 font-bold block">{stats?.pendingListingVerifications || 0} Moderation Queue</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Machinery Auctions</span>
              <Gavel className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-2xl font-black text-amber-600">{stats?.activeAuctions || 0}</span>
            <span className="text-[11px] text-slate-500 font-semibold block">Active Bidding Rooms</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Escrow Volume</span>
              <Receipt className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-2xl font-black text-slate-900">₹{(stats?.totalTransactionVolume || 0).toLocaleString()}</span>
            <span className="text-[11px] text-slate-500 font-semibold block">Audited Escrow Deposits</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Disputes & Complaints</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-2xl font-black text-slate-900">{stats?.totalComplaints || 0}</span>
            <span className="text-[11px] text-amber-600 font-bold block">{stats?.pendingComplaints || 0} Pending Arbitration</span>
          </div>

        </div>

        {/* Quick Governance Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <Link to="/admin/users" className="p-5 bg-white rounded-3xl border border-slate-200 hover:border-purple-500 shadow-sm hover:shadow-md transition-all space-y-2 group">
            <div className="flex items-center justify-between text-purple-600">
              <FileCheck className="w-6 h-6" />
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">GSTIN & Account Verifications</h3>
            <p className="text-xs text-slate-500 font-semibold">Verify GST tax identification numbers & approve company accounts</p>
          </Link>

          <Link to="/admin/listings" className="p-5 bg-white rounded-3xl border border-slate-200 hover:border-emerald-500 shadow-sm hover:shadow-md transition-all space-y-2 group">
            <div className="flex items-center justify-between text-emerald-600">
              <CheckSquare className="w-6 h-6" />
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">Waste Listing Moderation</h3>
            <p className="text-xs text-slate-500 font-semibold">Verify material purity claims & approve public marketplace publishing</p>
          </Link>

          <Link to="/admin/complaints" className="p-5 bg-white rounded-3xl border border-slate-200 hover:border-amber-500 shadow-sm hover:shadow-md transition-all space-y-2 group">
            <div className="flex items-center justify-between text-amber-600">
              <AlertTriangle className="w-6 h-6" />
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">Complaints & Grievances</h3>
            <p className="text-xs text-slate-500 font-semibold">Review and arbitrate disputes filed between buyers and sellers</p>
          </Link>

          <Link to="/admin/analytics" className="p-5 bg-white rounded-3xl border border-slate-200 hover:border-blue-500 shadow-sm hover:shadow-md transition-all space-y-2 group">
            <div className="flex items-center justify-between text-blue-600">
              <Receipt className="w-6 h-6" />
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">Platform Analytics</h3>
            <p className="text-xs text-slate-500 font-semibold">View user growth charts and material category breakdowns</p>
          </Link>

        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;
