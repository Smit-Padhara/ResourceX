import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Recycle, Gavel, Cpu, ShoppingBag, 
  Receipt, Users, ShieldCheck, BarChart3, PlusCircle, CheckSquare, AlertTriangle 
} from 'lucide-react';

const Sidebar = ({ role = 'user' }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;
  const isAdmin = (role || '').toLowerCase() === 'admin';

  return (
    <aside className="w-64 bg-white border-r border-slate-200 text-slate-700 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shadow-sm">
      <div className="space-y-6">
        
        {/* Workspace Banner */}
        <div className="px-3.5 py-2.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-slate-700">
            {isAdmin ? 'System Governance' : 'Unified User Portal'}
          </span>
          <span className={`w-2.5 h-2.5 rounded-full ${isAdmin ? 'bg-purple-500' : 'bg-emerald-500'} animate-pulse`}></span>
        </div>

        {/* Regular Unified User Navigation (Buy & Sell) */}
        {!isAdmin && (
          <nav className="space-y-4">
            
            <div className="space-y-1">
              <Link 
                to="/dashboard" 
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                  isActive('/dashboard') || isActive('/user/dashboard') ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Unified Dashboard</span>
              </Link>
            </div>

            {/* Buying Tools Section */}
            <div className="space-y-1">
              <span className="block px-3.5 text-[10px] font-black uppercase tracking-widest text-blue-600">
                🛒 Buying & Procurement
              </span>

              <Link 
                to="/marketplace" 
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  isActive('/marketplace') ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Recycle className="w-4 h-4 text-blue-500" />
                <span>Browse Marketplace</span>
              </Link>

              <Link 
                to="/buyer/orders" 
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  isActive('/buyer/orders') ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <ShoppingBag className="w-4 h-4 text-blue-500" />
                <span>My Purchase Orders</span>
              </Link>

              <Link 
                to="/auctions" 
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  isActive('/auctions') ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Gavel className="w-4 h-4 text-amber-500" />
                <span>Machinery Bidding</span>
              </Link>

              <Link 
                to="/buyer/transactions" 
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  isActive('/buyer/transactions') ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Receipt className="w-4 h-4 text-purple-500" />
                <span>Escrow Receipts</span>
              </Link>
            </div>

            {/* Selling Tools Section */}
            <div className="space-y-1">
              <span className="block px-3.5 text-[10px] font-black uppercase tracking-widest text-emerald-600">
                🏷️ Selling & Listings
              </span>

              <Link 
                to="/industry/listings" 
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  isActive('/industry/listings') ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Recycle className="w-4 h-4 text-emerald-500" />
                <span>My Waste Listings</span>
              </Link>

              <Link 
                to="/industry/listings/create" 
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-all`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ New Waste Listing</span>
              </Link>

              <Link 
                to="/industry/orders" 
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  isActive('/industry/orders') ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <ShoppingBag className="w-4 h-4 text-emerald-500" />
                <span>Sales Orders (Received)</span>
              </Link>

              <Link 
                to="/industry/auctions" 
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  isActive('/industry/auctions') ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Gavel className="w-4 h-4 text-amber-500" />
                <span>My Machinery Auctions</span>
              </Link>

              <Link 
                to="/industry/recommendations" 
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  isActive('/industry/recommendations') ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <Cpu className="w-4 h-4 text-cyan-600" />
                <span>AI Buyer Match</span>
              </Link>
            </div>

            {/* Governance & Support Section */}
            <div className="space-y-1 pt-2 border-t border-slate-100">
              <span className="block px-3.5 text-[10px] font-black uppercase tracking-widest text-amber-600">
                ⚖️ Dispute & Governance
              </span>
              <button 
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-complaint-modal'))}
                className="w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs font-extrabold text-amber-700 bg-amber-50 border border-amber-200/80 hover:bg-amber-100 transition-all text-left"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Register Complaint</span>
              </button>
            </div>

          </nav>
        )}

        {/* Admin Navigation */}
        {isAdmin && (
          <nav className="space-y-1">
            <Link 
              to="/admin/dashboard" 
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                isActive('/admin/dashboard') ? 'bg-purple-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </Link>

            <Link 
              to="/admin/users" 
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                isActive('/admin/users') ? 'bg-purple-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>User & GST Verifications</span>
            </Link>

            <Link 
              to="/admin/listings" 
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                isActive('/admin/listings') ? 'bg-purple-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              <span>Listing Verifications</span>
            </Link>

            <Link 
              to="/admin/auctions" 
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                isActive('/admin/auctions') ? 'bg-purple-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Gavel className="w-4 h-4" />
              <span>Auction Moderation</span>
            </Link>

            <Link 
              to="/admin/transactions" 
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                isActive('/admin/transactions') ? 'bg-purple-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>Escrow Monitoring</span>
            </Link>

            <Link 
              to="/admin/complaints" 
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                isActive('/admin/complaints') ? 'bg-purple-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Complaints & Disputes</span>
            </Link>

            <Link 
              to="/admin/analytics" 
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                isActive('/admin/analytics') ? 'bg-purple-600 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Platform Analytics</span>
            </Link>
          </nav>
        )}

      </div>

      <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-400 text-center font-bold">
        ResourceX Unified Platform
      </div>
    </aside>
  );
};

export default Sidebar;
