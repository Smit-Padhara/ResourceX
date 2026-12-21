import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Gavel, Clock, MapPin, Gauge, ShieldCheck, ArrowRight } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const CountdownTimer = ({ endTime }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const updateTimer = () => {
      const diff = new Date(endTime).getTime() - new Date().getTime();
      if (diff <= 0) {
        setTimeLeft('Auction Ended');
        return;
      }
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(`${hours}h ${mins}m ${secs}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  return (
    <div className="flex items-center space-x-1.5 text-xs font-mono font-bold text-amber-400 bg-amber-950/60 border border-amber-800/60 px-3 py-1 rounded-xl">
      <Clock className="w-3.5 h-3.5 animate-pulse" />
      <span>{timeLeft}</span>
    </div>
  );
};

const AuctionsPage = () => {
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
        console.error('Failed to fetch machinery auctions', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAuctions();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Banner */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full text-xs font-bold">
            <Gavel className="w-4 h-4" />
            <span>Deterministic Rules-Based Machinery Bidding</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Idle Machinery & Equipment Auctions</h1>
          <p className="text-xs text-slate-300">Bid on heavy industrial generators, CNC machinery, and factory equipment with verified reserve pricing</p>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Loading active machinery auctions...</div>
      ) : auctions.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
          <span className="text-4xl block">🔨</span>
          <h3 className="font-bold text-slate-800">No Active Machinery Auctions</h3>
          <p className="text-xs text-slate-500">Check back soon for upcoming industrial machinery listings.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {auctions.map((auc) => (
            <div key={auc._id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="relative h-64 overflow-hidden bg-slate-900">
                  <img 
                    src={auc.photos[0] || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800'} 
                    alt={auc.machineName} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <StatusBadge status={auc.status} />
                  </div>
                  <div className="absolute top-4 right-4">
                    <CountdownTimer endTime={auc.endTime} />
                  </div>
                  <div className="absolute bottom-3 left-4 bg-slate-900/80 backdrop-blur-md text-slate-200 text-xs font-semibold px-3 py-1 rounded-xl flex items-center space-x-1.5">
                    <Gauge className="w-3.5 h-3.5 text-amber-400" />
                    <span>{auc.usageHours} Usage Hours</span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-md border border-amber-200">
                      Condition: {auc.condition}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold">{auc.location?.city}, {auc.location?.state}</span>
                  </div>

                  <h3 className="font-extrabold text-lg text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-1">{auc.machineName}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{auc.specifications}</p>
                  
                  <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-400 block font-semibold text-[10px] uppercase">Reserve Price</span>
                      <span className="font-extrabold text-slate-700">₹{auc.reservePrice?.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-semibold text-[10px] uppercase">Min Bid Step</span>
                      <span className="font-extrabold text-slate-700">₹{auc.minBidIncrement?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">Current Highest Bid</span>
                  <span className="text-xl font-black text-emerald-600">
                    ₹{(auc.currentHighestBid || auc.reservePrice)?.toLocaleString()}
                  </span>
                </div>
                <Link 
                  to={`/auctions/${auc._id}`} 
                  className="px-5 py-2.5 bg-slate-900 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md"
                >
                  <span>Enter Auction Room</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default AuctionsPage;
