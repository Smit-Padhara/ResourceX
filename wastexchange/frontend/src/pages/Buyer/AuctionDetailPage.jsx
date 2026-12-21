import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { Gavel, Clock, ArrowLeft, ShieldCheck, AlertCircle, History, CheckCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const AuctionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [placing, setPlacing] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const fetchAuctionDetail = async () => {
    try {
      const res = await api.get(`/auctions/${id}`);
      if (res.data.success) {
        setAuction(res.data.data.auction);
        setBids(res.data.data.bids);
        
        const cur = res.data.data.auction.currentHighestBid || res.data.data.auction.reservePrice;
        const step = res.data.data.auction.minBidIncrement || 1000;
        setBidAmount(cur + step);
      }
    } catch (err) {
      console.error('Failed to load auction detail', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuctionDetail();
    const interval = setInterval(fetchAuctionDetail, 5000); // Polling every 5 sec for live bids
    return () => clearInterval(interval);
  }, [id]);

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setMsg({ type: '', text: '' });
    setPlacing(true);

    try {
      const res = await api.post(`/auctions/${id}/bid`, { amount: Number(bidAmount) });
      if (res.data.success) {
        setMsg({ type: 'success', text: res.data.message });
        fetchAuctionDetail();
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Bid submission failed' });
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <div className="p-16 text-center text-slate-400">Loading auction specs...</div>;
  if (!auction) return <div className="p-16 text-center text-slate-400">Auction listing not found.</div>;

  const minNextBid = (auction.currentHighestBid || 0) > 0 
    ? auction.currentHighestBid + auction.minBidIncrement 
    : auction.reservePrice;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back Button */}
      <Link to="/auctions" className="inline-flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Machinery Auctions</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Photos & Specifications */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <StatusBadge status={auction.status} />
              <span className="text-xs font-mono font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                Condition: {auction.condition}
              </span>
            </div>

            <h1 className="text-2xl font-black text-slate-900">{auction.machineName}</h1>

            <div className="h-96 rounded-2xl overflow-hidden bg-slate-900">
              <img src={auction.photos[0]} alt={auction.machineName} className="w-full h-full object-cover" />
            </div>

            <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block font-semibold">Usage Hours</span>
                <span className="font-extrabold text-slate-900 text-base">{auction.usageHours} Hours</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Reserve Price</span>
                <span className="font-extrabold text-slate-900 text-base">₹{auction.reservePrice?.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Min Bid Increment</span>
                <span className="font-extrabold text-amber-600 text-base">₹{auction.minBidIncrement?.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Technical Specifications</h3>
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{auction.specifications}</p>
            </div>
          </div>

          {/* Bid History Log */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <History className="w-4 h-4 text-amber-600" />
                <span>Live Bid Audit History ({bids.length})</span>
              </h3>
              <span className="text-xs text-slate-400">Deterministic Rule Enforcement</span>
            </div>

            {bids.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">No bids submitted yet. Be the first to place a bid!</div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                {bids.map((b, i) => (
                  <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900 block">{b.buyer?.name || 'Verified Buyer'}</span>
                      <span className="text-[10px] text-slate-400">{new Date(b.bidTime || b.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <span className="font-black text-emerald-600 text-sm">₹{b.amount?.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Live Bid Input Box */}
        <div className="space-y-6">
          
          <div className="bg-slate-900 text-white rounded-3xl border border-slate-800 p-6 shadow-xl space-y-6 sticky top-24">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Current Highest Bid</span>
                <span className="text-3xl font-black text-emerald-400">
                  ₹{(auction.currentHighestBid || 0).toLocaleString()}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-amber-400 uppercase font-bold block">Reserve Price</span>
                <span className="text-sm font-extrabold text-slate-300">₹{auction.reservePrice?.toLocaleString()}</span>
              </div>
            </div>

            {msg.text && (
              <div className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center space-x-2 ${
                msg.type === 'success' ? 'bg-emerald-950/80 border border-emerald-800 text-emerald-300' : 'bg-rose-950/80 border border-rose-800 text-rose-300'
              }`}>
                {msg.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                <span>{msg.text}</span>
              </div>
            )}

            {!user?.isVerified && (user?.role || '').toLowerCase() !== 'admin' && (
              <div className="p-3 bg-amber-950/60 border border-amber-800 text-amber-300 rounded-xl text-xs">
                Your account is pending admin verification before bid submission is unlocked.
              </div>
            )}

            <form onSubmit={handlePlaceBid} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Your Bid Amount (₹)</label>
                <input
                  type="number"
                  min={minNextBid}
                  step={auction.minBidIncrement || 1000}
                  required
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white font-extrabold text-lg rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-amber-400 mt-1 block">
                  Minimum Next Bid: ₹{minNextBid.toLocaleString()} (Step: +₹{(auction.minBidIncrement || 1000).toLocaleString()})
                </span>
              </div>

              <button
                type="submit"
                disabled={placing || (!user?.isVerified && (user?.role || '').toLowerCase() !== 'admin')}
                className="w-full py-4 px-4 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-transform transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <Gavel className="w-4 h-4" />
                <span>{placing ? 'Submitting Bid...' : 'Submit Binding Bid'}</span>
              </button>
            </form>

            <div className="text-[11px] text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="font-bold text-slate-200 block">⚡ Anti-Sniping Protection Active</span>
              <p>Bids submitted within the last 5 minutes of closing automatically extend auction duration by 5 minutes.</p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default AuctionDetailPage;
