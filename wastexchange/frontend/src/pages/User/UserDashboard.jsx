import React, { useEffect, useState, useContext } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  Recycle, ShoppingBag, PlusCircle, TrendingUp, ArrowRight, CheckCircle2, 
  Search, MapPin, Eye, Edit3, Trash2, ShieldCheck, Clock, Gavel, AlertCircle, Filter
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import { getGstBadgeProps } from '../../components/GstinVerificationCard';

const UserDashboard = ({ initialTab = 'overview' }) => {
  const { user } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || initialTab;

  const [activeTab, setActiveTab] = useState(currentTab);
  const [myListings, setMyListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [marketplaceItems, setMarketplaceItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters for marketplace browse in buying section
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resMyListings, resOrders, resMarketplace] = await Promise.all([
        api.get('/listings/my').catch(() => ({ data: { data: [] } })),
        api.get('/orders').catch(() => ({ data: { data: [] } })),
        api.get('/marketplace').catch(() => ({ data: { data: [] } }))
      ]);

      if (resMyListings.data?.success) setMyListings(resMyListings.data.data);
      if (resOrders.data?.success) setOrders(resOrders.data.data);
      if (resMarketplace.data?.success) setMarketplaceItems(resMarketplace.data.data);
    } catch (err) {
      console.error('Failed to load user dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Delete listing handler
  const handleDeleteListing = async (listingId) => {
    if (!window.confirm('Are you sure you want to delete this waste listing?')) return;
    try {
      const res = await api.delete(`/listings/${listingId}`);
      if (res.data?.success) {
        setMyListings(prev => prev.filter(l => l._id !== listingId));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete listing');
    }
  };

  // Update order status handler (for seller managing received orders)
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      if (res.data?.success) {
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    }
  };

  // Split orders into Purchases (where user is buyer) and Sales (where user is seller)
  const currentUserId = user?._id || user?.id;
  const purchases = orders.filter(o => {
    const buyerId = (o.buyer?._id || o.buyer)?.toString();
    return buyerId === currentUserId?.toString();
  });

  const sales = orders.filter(o => {
    const sellerId = (o.seller?._id || o.seller)?.toString();
    return sellerId === currentUserId?.toString();
  });

  const totalPurchasesAmount = purchases.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalSalesAmount = sales.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  // Filter available marketplace items for buying section (exclude own listings)
  const availableBuyListings = marketplaceItems.filter(item => {
    const itemSellerId = (item.seller?._id || item.seller)?.toString();
    const isNotSelf = itemSellerId !== currentUserId?.toString();
    const matchesKeyword = !searchKeyword || item.title?.toLowerCase().includes(searchKeyword.toLowerCase()) || item.wasteType?.toLowerCase().includes(searchKeyword.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.wasteType === selectedCategory;
    const matchesLocation = !locationFilter || (item.location?.city?.toLowerCase().includes(locationFilter.toLowerCase()) || item.location?.state?.toLowerCase().includes(locationFilter.toLowerCase()));
    return isNotSelf && matchesKeyword && matchesCategory && matchesLocation;
  });

  return (
    <div className="flex bg-slate-50 text-slate-900 min-h-[calc(100vh-4rem)]">
      <Sidebar role="user" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        
        {/* Unified Profile Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-md">
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-black text-slate-900">Welcome, {user?.name}</h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm">
                Unified User
              </span>
              <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                {user?.isVerified ? 'Verified Facility' : 'Pending Verification'}
              </span>
              {(() => {
                const gstBadge = getGstBadgeProps(user);
                const GstIcon = gstBadge.Icon;
                return (
                  <span className={`inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full border ${gstBadge.className}`}>
                    <GstIcon className={`w-3.5 h-3.5 mr-1 ${gstBadge.iconClass}`} />
                    {gstBadge.label}
                  </span>
                );
              })()}
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-1">
              {user?.organization || 'Industrial Facility'} • GSTIN: <span className="font-mono text-slate-800 font-bold">{user?.gstin || '24AAACG1234A1Z5'}</span> • One account to buy & sell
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
              to="/marketplace" 
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md flex items-center space-x-1.5 transition-all"
            >
              <Recycle className="w-4 h-4 text-emerald-400" />
              <span>Browse Marketplace</span>
            </Link>
          </div>
        </div>

        {/* Unified Switcher Tabs */}
        <div className="flex border-b border-slate-200 bg-white p-2 rounded-2xl shadow-sm space-x-2">
          <button
            onClick={() => handleTabSwitch('overview')}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all ${
              activeTab === 'overview'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>Overview & Activity</span>
          </button>

          <button
            onClick={() => handleTabSwitch('buying')}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all ${
              activeTab === 'buying'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Buying & Procurement ({purchases.length} Orders)</span>
          </button>

          <button
            onClick={() => handleTabSwitch('selling')}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all ${
              activeTab === 'selling'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Recycle className="w-4 h-4" />
            <span>Selling & Listings ({myListings.length} Listings)</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Total Purchases</span>
                  <ShoppingBag className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-2xl font-black text-slate-900">₹{totalPurchasesAmount.toLocaleString()}</span>
                <span className="text-[11px] text-blue-600 font-bold block">{purchases.length} Waste Orders Procured</span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Total Sales Volume</span>
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-2xl font-black text-slate-900">₹{totalSalesAmount.toLocaleString()}</span>
                <span className="text-[11px] text-emerald-600 font-bold block">{sales.length} Orders Dispatched</span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Active Listings</span>
                  <Recycle className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-2xl font-black text-slate-900">{myListings.length}</span>
                <span className="text-[11px] text-slate-500 font-semibold block">Inventory Batches Offered</span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Escrow Protection</span>
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                </div>
                <span className="text-2xl font-black text-purple-600">100%</span>
                <span className="text-[11px] text-slate-500 font-semibold block">Protected for Buyer & Seller</span>
              </div>
            </div>

            {/* Quick Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6 rounded-3xl shadow-lg flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">Procurement Hub</span>
                  <h3 className="text-xl font-black">Buy Waste Materials</h3>
                  <p className="text-xs text-blue-100 leading-relaxed font-medium">
                    Search certified industrial scrap, check chemical analysis, verify GST credentials, and initiate escrow purchases.
                  </p>
                </div>
                <div className="flex items-center space-x-3 pt-2">
                  <button 
                    onClick={() => handleTabSwitch('buying')}
                    className="px-4 py-2 bg-white text-blue-900 rounded-xl text-xs font-black shadow hover:bg-slate-100 transition-colors"
                  >
                    Open Buying Section
                  </button>
                  <Link to="/marketplace" className="text-xs font-bold text-white hover:underline flex items-center gap-1">
                    <span>Marketplace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 rounded-3xl shadow-lg flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">Seller Hub</span>
                  <h3 className="text-xl font-black">Monetize Waste Streams</h3>
                  <p className="text-xs text-emerald-100 leading-relaxed font-medium">
                    List idle manufacturing residue, manage orders received from verified recyclers, and dispatch shipments with escrow security.
                  </p>
                </div>
                <div className="flex items-center space-x-3 pt-2">
                  <button 
                    onClick={() => handleTabSwitch('selling')}
                    className="px-4 py-2 bg-white text-emerald-900 rounded-xl text-xs font-black shadow hover:bg-slate-100 transition-colors"
                  >
                    Open Selling Section
                  </button>
                  <Link to="/industry/listings/create" className="text-xs font-bold text-white hover:underline flex items-center gap-1">
                    <span>+ New Listing</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Grievance & Dispute Redressal Card */}
            <div className="bg-amber-50 border border-amber-200/80 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0 border border-amber-300">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">Need to report a shipment or trading dispute?</h4>
                  <p className="text-xs text-slate-600">File a grievance directly with ResourceX Governance to mediate delivery, quality, or escrow issues.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-complaint-modal'))}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-sm transition-transform transform active:scale-95 shrink-0 flex items-center gap-1.5"
              >
                <AlertCircle className="w-4 h-4" />
                <span>Register Complaint</span>
              </button>
            </div>

            {/* Combined Recent Orders Snapshot */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-900">Recent Trading Transactions</h3>
                  <p className="text-xs text-slate-500">Your recent purchase and sales orders on ResourceX</p>
                </div>
                <span className="text-xs font-bold text-slate-500">{orders.length} total orders</span>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  No orders recorded yet. Start by browsing the marketplace or publishing your first waste listing!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 uppercase text-[10px] text-slate-500 font-extrabold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Role In Order</th>
                        <th className="p-3">Order Ref</th>
                        <th className="p-3">Counterparty</th>
                        <th className="p-3">Item / Quantity</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Order Status</th>
                        <th className="p-3">Escrow Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.slice(0, 5).map(ord => {
                        const isBuyer = (ord.buyer?._id || ord.buyer)?.toString() === currentUserId?.toString();
                        return (
                          <tr key={ord._id} className="hover:bg-slate-50">
                            <td className="p-3 font-bold">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                                isBuyer ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                {isBuyer ? '🛒 Purchase' : '🏷️ Sale'}
                              </span>
                            </td>
                            <td className="p-3 font-mono font-bold text-slate-800">{ord.orderNumber}</td>
                            <td className="p-3 font-semibold text-slate-900">
                              {isBuyer ? (ord.seller?.organization || ord.seller?.name || 'Seller Unit') : (ord.buyer?.organization || ord.buyer?.name || 'Buyer Unit')}
                            </td>
                            <td className="p-3">{ord.wasteListing?.title || 'Industrial Material'} ({ord.quantity || 1} units)</td>
                            <td className="p-3 font-black text-slate-900">₹{ord.totalAmount?.toLocaleString()}</td>
                            <td className="p-3"><StatusBadge status={ord.status} /></td>
                            <td className="p-3 font-bold text-purple-700 text-[11px]">{ord.escrowStatus}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: BUYING & PROCUREMENT SECTION */}
        {activeTab === 'buying' && (
          <div className="space-y-8">
            {/* Search and Filters */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-slate-900">Browse & Purchase Industrial Waste</h2>
                  <p className="text-xs text-slate-500 font-semibold">Filter materials by keyword, category, and geographic location</p>
                </div>
                <Link to="/marketplace" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                  <span>Open Full Marketplace View</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="Search by material (e.g. Copper, HDPE)..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-blue-500 font-semibold"
                  />
                </div>

                <div className="relative">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 font-semibold"
                  >
                    <option value="All">All Waste Categories</option>
                    <option value="Metals">Metals</option>
                    <option value="Plastics">Plastics</option>
                    <option value="Chemicals & Liquids">Chemicals & Liquids</option>
                    <option value="E-Waste">E-Waste</option>
                    <option value="Rubber & Tyres">Rubber & Tyres</option>
                    <option value="Glass">Glass</option>
                    <option value="Paper & Cardboard">Paper & Cardboard</option>
                  </select>
                </div>

                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    placeholder="Filter by city/state (e.g. Surat, Gujarat)..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-blue-500 font-semibold"
                  />
                </div>
              </div>

              {/* Available Waste Grid */}
              <div className="pt-2">
                <span className="text-[11px] font-bold text-slate-500 block mb-3">
                  Found {availableBuyListings.length} available waste batches
                </span>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {availableBuyListings.slice(0, 6).map(item => (
                    <div key={item._id} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:border-blue-400 transition-all space-y-3">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 text-[10px]">
                            {item.wasteType}
                          </span>
                          <span className="text-slate-500 text-[11px] font-semibold flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {item.location?.city || 'Gujarat'}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-slate-900 line-clamp-1">{item.title}</h4>
                        <p className="text-xs text-slate-600 line-clamp-2 mt-1">{item.description}</p>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold uppercase">Price</span>
                          <span className="text-sm font-black text-slate-900">₹{item.askingPrice?.toLocaleString()} /{item.unit}</span>
                        </div>
                        <Link 
                          to={`/marketplace/${item._id}`}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-colors"
                        >
                          View & Purchase
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Grievance & Dispute Redressal Card */}
            <div className="bg-amber-50 border border-amber-200/80 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0 border border-amber-300">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">Need to report a shipment or trading dispute?</h4>
                  <p className="text-xs text-slate-600">File a grievance directly with ResourceX Governance to mediate delivery, quality, or escrow issues.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-complaint-modal'))}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-sm transition-transform transform active:scale-95 shrink-0 flex items-center gap-1.5"
              >
                <AlertCircle className="w-4 h-4" />
                <span>Register Complaint</span>
              </button>
            </div>

            {/* Purchase History Table */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-900">My Purchase History & Orders</h3>
                  <p className="text-xs text-slate-500">Track shipments, verify delivery, and review escrow status</p>
                </div>
                <Link to="/buyer/orders" className="text-xs font-extrabold text-blue-600 hover:underline">
                  Full Orders View
                </Link>
              </div>

              {purchases.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  No purchases placed yet. Select a waste batch above to start procurement!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 uppercase text-[10px] text-slate-500 font-extrabold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Order Number</th>
                        <th className="p-3">Seller Organization</th>
                        <th className="p-3">Material</th>
                        <th className="p-3">Quantity</th>
                        <th className="p-3">Total Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Escrow Status</th>
                        <th className="p-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {purchases.map(ord => (
                        <tr key={ord._id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-bold text-blue-600">{ord.orderNumber}</td>
                          <td className="p-3 font-bold text-slate-900">{ord.seller?.organization || 'Seller Facility'}</td>
                          <td className="p-3">{ord.wasteListing?.title || 'Industrial Waste'}</td>
                          <td className="p-3 font-bold">{ord.quantity} units</td>
                          <td className="p-3 font-black text-slate-900">₹{ord.totalAmount?.toLocaleString()}</td>
                          <td className="p-3"><StatusBadge status={ord.status} /></td>
                          <td className="p-3 font-bold text-purple-700 text-[11px]">{ord.escrowStatus}</td>
                          <td className="p-3 text-slate-500">{new Date(ord.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SELLING & LISTINGS SECTION */}
        {activeTab === 'selling' && (
          <div className="space-y-8">
            {/* My Waste Listings */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-slate-900">My Waste Listings & Inventory</h2>
                  <p className="text-xs text-slate-500 font-semibold">Manage your batches, availability, and pricing</p>
                </div>
                <Link 
                  to="/industry/listings/create" 
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow flex items-center space-x-1.5 transition-transform transform hover:-translate-y-0.5 w-max"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Create New Listing</span>
                </Link>
              </div>

              {myListings.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  You have not published any waste listings yet. Click 'Create New Listing' to monetize your industrial waste!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 uppercase text-[10px] text-slate-500 font-extrabold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Title / Stream</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Quantity</th>
                        <th className="p-3">Asking Price</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {myListings.map(listing => (
                        <tr key={listing._id} className="hover:bg-slate-50">
                          <td className="p-3 font-bold text-slate-900 max-w-[200px] truncate">
                            {listing.title}
                          </td>
                          <td className="p-3"><StatusBadge status={listing.wasteType} /></td>
                          <td className="p-3 font-bold">{listing.quantity} {listing.unit}</td>
                          <td className="p-3 font-black text-slate-900">₹{listing.askingPrice?.toLocaleString()}</td>
                          <td className="p-3"><StatusBadge status={listing.status} /></td>
                          <td className="p-3 text-right space-x-2">
                            <Link 
                              to={`/marketplace/${listing._id}`} 
                              className="inline-flex p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 transition-colors"
                              title="View Public Listing"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link 
                              to={`/industry/listings/${listing._id}/edit`} 
                              className="inline-flex p-1.5 bg-emerald-50 hover:bg-emerald-100 rounded-lg text-emerald-700 transition-colors"
                              title="Edit Listing"
                            >
                              <Edit3 className="w-4 h-4" />
                            </Link>
                            <button 
                              onClick={() => handleDeleteListing(listing._id)}
                              className="inline-flex p-1.5 bg-rose-50 hover:bg-rose-100 rounded-lg text-rose-700 transition-colors"
                              title="Delete Listing"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Orders Received From Buyers */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <div>
                <h3 className="text-lg font-black text-slate-900">Orders Received From Buyers</h3>
                <p className="text-xs text-slate-500">Manage order fulfillment, verify material dispatch, and release escrow</p>
              </div>

              {sales.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  No sales orders received yet. Active listings will appear here when buyers place direct purchase orders.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 uppercase text-[10px] text-slate-500 font-extrabold border-b border-slate-200">
                      <tr>
                        <th className="p-3">Order Number</th>
                        <th className="p-3">Buyer Unit</th>
                        <th className="p-3">Item / Quantity</th>
                        <th className="p-3">Total Amount</th>
                        <th className="p-3">Current Status</th>
                        <th className="p-3">Escrow Status</th>
                        <th className="p-3 text-right">Fulfillment Update</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sales.map(ord => (
                        <tr key={ord._id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-bold text-emerald-600">{ord.orderNumber}</td>
                          <td className="p-3 font-bold text-slate-900">
                            {ord.buyer?.organization || ord.buyer?.name || 'Buyer Unit'}
                            <span className="block text-[10px] text-slate-400 font-normal">{ord.buyer?.contactPhone}</span>
                          </td>
                          <td className="p-3">{ord.wasteListing?.title || 'Waste Material'} ({ord.quantity} units)</td>
                          <td className="p-3 font-black text-slate-900">₹{ord.totalAmount?.toLocaleString()}</td>
                          <td className="p-3"><StatusBadge status={ord.status} /></td>
                          <td className="p-3 font-bold text-purple-700 text-[11px]">{ord.escrowStatus}</td>
                          <td className="p-3 text-right">
                            {ord.status === 'Placed' && (
                              <button 
                                onClick={() => handleUpdateOrderStatus(ord._id, 'Verified')}
                                className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-bold text-[11px] hover:bg-emerald-500"
                              >
                                Verify Order
                              </button>
                            )}
                            {ord.status === 'Verified' && (
                              <button 
                                onClick={() => handleUpdateOrderStatus(ord._id, 'In Transit')}
                                className="px-3 py-1 bg-amber-500 text-slate-950 rounded-lg font-bold text-[11px] hover:bg-amber-400"
                              >
                                Mark In Transit
                              </button>
                            )}
                            {ord.status === 'In Transit' && (
                              <button 
                                onClick={() => handleUpdateOrderStatus(ord._id, 'Completed')}
                                className="px-3 py-1 bg-blue-600 text-white rounded-lg font-bold text-[11px] hover:bg-blue-500"
                              >
                                Complete Order
                              </button>
                            )}
                            {ord.status === 'Completed' && (
                              <span className="text-emerald-600 font-extrabold text-[11px]">✓ Fulfilled</span>
                            )}
                            {ord.status === 'Cancelled' && (
                              <span className="text-rose-600 font-bold text-[11px]">Cancelled</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default UserDashboard;
