import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { Cpu, Recycle, ShieldCheck, Mail, MapPin, Phone, ArrowRight, Zap } from 'lucide-react';

const IndustryRecommendationsPage = () => {
  const [myListings, setMyListings] = useState([]);
  const [selectedListingId, setSelectedListingId] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [listingInfo, setListingInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await api.get('/listings/my');
        if (res.data.success && res.data.data.length > 0) {
          setMyListings(res.data.data);
          setSelectedListingId(res.data.data[0]._id);
          fetchRecs(res.data.data[0]._id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const fetchRecs = async (listingId) => {
    setLoading(true);
    try {
      const res = await api.get(`/recommendations/${listingId}`);
      if (res.data.success) {
        setRecommendations(res.data.recommendations);
        setListingInfo(res.data.listing);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleListingChange = (e) => {
    const id = e.target.value;
    setSelectedListingId(id);
    fetchRecs(id);
  };

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Industry" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/60 p-8 rounded-3xl border border-slate-800 shadow-xl space-y-4">
          <div className="inline-flex items-center space-x-2 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 px-3 py-1 rounded-full text-xs font-bold">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>Python Scikit-Learn Machine Learning Engine</span>
          </div>
          <h1 className="text-3xl font-black text-white">Automated AI Buyer Match Dashboard</h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Our recommendation algorithm vectorizes waste types, batch volume, and facility locations using Scikit-Learn TF-IDF cosine similarity to return instant, ranked buyer match scores.
          </p>
        </div>

        {/* Listing Selector Bar */}
        {myListings.length > 0 && (
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
            <label className="text-xs font-bold text-slate-300">Select Waste Listing Batch:</label>
            <select
              value={selectedListingId}
              onChange={handleListingChange}
              className="bg-slate-950 border border-slate-800 text-emerald-400 font-bold text-xs rounded-xl px-4 py-2 focus:outline-none"
            >
              {myListings.map(l => (
                <option key={l._id} value={l._id}>{l.title} ({l.quantity} {l.unit})</option>
              ))}
            </select>
          </div>
        )}

        {/* Target Waste Listing Details */}
        {listingInfo && (
          <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800/80 flex items-center justify-between text-xs">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Target Waste Listing</span>
              <h3 className="font-extrabold text-sm text-white">{listingInfo.title}</h3>
              <p className="text-slate-400">{listingInfo.quantity} {listingInfo.unit} • {listingInfo.location?.city || 'Ahmedabad'}</p>
            </div>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full font-bold">
              {listingInfo.wasteType}
            </span>
          </div>
        )}

        {/* Ranked Buyers Grid */}
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Computing Scikit-Learn TF-IDF buyer match rankings...</div>
        ) : recommendations.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl p-12 text-center border border-slate-800">
            <p className="text-xs text-slate-400">No buyer matches found for this listing. Ensure you have active waste listings!</p>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="font-extrabold text-sm text-slate-200">Recommended Recyclers & Buyers (Ranked by Match Score)</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recommendations.map((buyer, index) => (
                <div key={buyer.buyerId} className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl relative overflow-hidden group hover:border-cyan-500/50 transition-all">
                  
                  {/* Rank Badge */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                      Rank #{index + 1} Buyer
                    </span>
                    <span className="px-3 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs rounded-full shadow-md">
                      {buyer.matchScore}% Match
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-extrabold text-base text-white group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                      {buyer.buyerName}
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    </h4>
                    <span className="text-xs text-slate-400 block">{buyer.organization}</span>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800/80 text-xs space-y-1">
                    <div className="flex items-center space-x-1.5 text-slate-300 font-semibold">
                      <Zap className="w-3.5 h-3.5 text-cyan-400" />
                      <span>AI Match Analysis:</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{buyer.matchReason}</p>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-400 pt-2">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      <span>{buyer.location}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <span>{buyer.contactPhone}</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => alert(`Direct procurement quotation sent to ${buyer.buyerName}!`)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-cyan-600 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center space-x-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Procurement Quote</span>
                  </button>

                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default IndustryRecommendationsPage;
