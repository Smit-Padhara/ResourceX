import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Recycle, Gavel, Cpu, ShieldCheck, ArrowRight, MapPin, Zap, CheckCircle2, Sparkles, Building2 } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const LandingPage = () => {
  const [featuredListings, setFeaturedListings] = useState([]);
  const [activeAuctions, setActiveAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [resL, resA] = await Promise.all([
          api.get('/marketplace'),
          api.get('/auctions')
        ]);
        if (resL.data.success) setFeaturedListings(resL.data.data.slice(0, 3));
        if (resA.data.success) setActiveAuctions(resA.data.data.slice(0, 2));
      } catch (err) {
        console.error('Failed to load landing page data', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="space-y-16 pb-16 bg-slate-50">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 text-white pt-20 pb-28 border-b border-slate-200">
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=1600')` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6">
            
            <div className="inline-flex items-center space-x-2 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 px-4 py-1.5 rounded-full text-xs font-extrabold backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span>ResourceX – AI-Powered & GSTIN Verified B2B Marketplace</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Monetize Industrial Waste. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                Auction Plant Machinery.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-medium">
              ResourceX connects GSTIN-verified industrial manufacturing units with certified recyclers. Trade reusable metals, polymers, chemical residues, and bid on heavy machinery with verified escrow protection.
            </p>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link 
                to="/marketplace" 
                className="px-7 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-white font-black text-xs uppercase tracking-wider shadow-xl flex items-center space-x-2 transition-transform transform hover:-translate-y-0.5"
              >
                <span>Explore Waste Marketplace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link 
                to="/auctions" 
                className="px-7 py-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-xs uppercase tracking-wider backdrop-blur-md shadow-lg flex items-center space-x-2 transition-colors"
              >
                <Gavel className="w-4 h-4 text-amber-400" />
                <span>Live Machinery Auctions</span>
              </Link>
            </div>

            {/* Stats */}
            <div className="pt-10 border-t border-slate-800/80 grid grid-cols-3 gap-6 text-slate-300">
              <div>
                <span className="block text-2xl sm:text-3xl font-black text-white">₹14.8 Cr+</span>
                <span className="text-xs text-slate-400 font-semibold">Verified Traded Volume</span>
              </div>
              <div>
                <span className="block text-2xl sm:text-3xl font-black text-emerald-400">100%</span>
                <span className="text-xs text-slate-400 font-semibold">GSTIN Compliance Rate</span>
              </div>
              <div>
                <span className="block text-2xl sm:text-3xl font-black text-cyan-400">94.2%</span>
                <span className="text-xs text-slate-400 font-semibold">AI Match Accuracy</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CATEGORIES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-1">
          <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">Resource Streams</span>
          <h2 className="text-3xl font-black text-slate-900">Verified Industrial Material Categories</h2>
          <p className="text-xs text-slate-500 font-semibold">High-demand reusable scrap streams and heavy machinery</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
          {[
            { name: 'Metals & Alloys', count: '68 Listings', icon: '⚙️', color: 'from-amber-500/20 to-orange-500/10 border-amber-200' },
            { name: 'Plastics & Polymers', count: '42 Listings', icon: '♻️', color: 'from-emerald-500/20 to-teal-500/10 border-emerald-200' },
            { name: 'Chemicals & Solvents', count: '28 Listings', icon: '🧪', color: 'from-blue-500/20 to-indigo-500/10 border-blue-200' },
            { name: 'E-Waste & Chips', count: '19 Listings', icon: '⚡', color: 'from-purple-500/20 to-pink-500/10 border-purple-200' },
            { name: 'Machinery Auctions', count: '12 Active', icon: '🏗️', color: 'from-cyan-500/20 to-blue-500/10 border-cyan-200' }
          ].map((cat, i) => (
            <Link 
              key={i} 
              to="/marketplace" 
              className={`p-5 rounded-3xl bg-gradient-to-b ${cat.color} border bg-white text-center hover:shadow-xl transition-all transform hover:-translate-y-1`}
            >
              <span className="text-4xl block mb-3">{cat.icon}</span>
              <h3 className="font-extrabold text-sm text-slate-900">{cat.name}</h3>
              <span className="text-[11px] font-bold text-slate-500 mt-1 block">{cat.count}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED WASTE LISTINGS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">Active Procurement</span>
            <h2 className="text-2xl font-black text-slate-900">Featured Waste Material Batches</h2>
          </div>
          <Link to="/marketplace" className="text-xs font-extrabold text-emerald-600 hover:text-emerald-700 flex items-center space-x-1">
            <span>View All Marketplace Batches</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredListings.map((item) => (
            <div key={item._id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="relative h-52 overflow-hidden bg-slate-100">
                  <img 
                    src={item.images[0]} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md text-slate-900 text-xs font-black px-3 py-1 rounded-xl shadow-md border border-slate-200">
                    {item.wasteType}
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  <h3 className="font-extrabold text-base text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{item.description}</p>
                  
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                    <span className="flex items-center space-x-1 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.location?.city}, {item.location?.state}</span>
                    </span>
                    <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg">{item.quantity} {item.unit}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">Asking Price</span>
                  <span className="text-xl font-black text-slate-900">₹{item.askingPrice?.toLocaleString()} <span className="text-xs font-normal text-slate-500">/{item.unit}</span></span>
                </div>
                <Link 
                  to={`/marketplace/${item._id}`} 
                  className="px-5 py-2.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                >
                  View Detail
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AI & GST PROMOTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white p-8 md:p-12 relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center space-x-2 bg-white/20 text-white px-3 py-1 rounded-full text-xs font-black backdrop-blur-md">
              <CheckCircle2 className="w-4 h-4 text-white" />
              <span>GSTIN Verified Enterprise Network</span>
            </div>
            <h2 className="text-3xl font-black">Scikit-Learn AI Matchmaking & GST Compliance</h2>
            <p className="text-sm text-slate-100 leading-relaxed font-medium">
              ResourceX automatically verifies company GSTIN numbers and runs TF-IDF vector algorithms to match seller waste streams directly with verified buyer procurement preferences.
            </p>
            <div className="pt-2">
              <Link 
                to="/register" 
                className="inline-flex items-center space-x-2 px-6 py-3.5 bg-white text-slate-900 hover:bg-slate-100 font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-transform transform hover:-translate-y-0.5"
              >
                <span>Register GSTIN Verified Account</span>
                <ArrowRight className="w-4 h-4 text-emerald-600" />
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default LandingPage;
