import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { Gavel, ArrowLeft } from 'lucide-react';
import ImageKitUploader from '../../components/ImageKitUploader';

const conditions = ['New', 'Like New', 'Good', 'Fair'];

const CreateAuctionPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    machineName: '',
    specifications: '',
    condition: 'Like New',
    usageHours: 1000,
    reservePrice: 1500000,
    minBidIncrement: 25000,
    startTime: new Date().toISOString().slice(0, 16),
    endTime: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 16),
    photoUrl: '',
    city: 'Vadodara',
    state: 'Gujarat'
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const finalPhoto = formData.photoUrl || 'https://ik.imagekit.io/resourcex/default_machine.png';

    try {
      const payload = {
        machineName: formData.machineName,
        specifications: formData.specifications,
        condition: formData.condition,
        usageHours: Number(formData.usageHours),
        reservePrice: Number(formData.reservePrice),
        minBidIncrement: Number(formData.minBidIncrement),
        startTime: formData.startTime,
        endTime: formData.endTime,
        photos: [finalPhoto],
        location: { city: formData.city, state: formData.state }
      };

      const res = await api.post('/auctions', payload);
      if (res.data.success) {
        navigate('/industry/auctions');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Auction creation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Industry" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        <Link to="/industry/auctions" className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Machinery Auctions</span>
        </Link>

        <div className="max-w-3xl bg-slate-900 rounded-3xl border border-slate-800 p-8 space-y-6 shadow-xl">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Create Machinery Auction Listing</h1>
            <p className="text-xs text-slate-400">Auction idle heavy industrial plant equipment & CNC machinery</p>
          </div>

          {errorMsg && (
            <div className="p-3.5 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-xl">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Machine Name & Model</label>
              <input
                type="text"
                name="machineName"
                required
                value={formData.machineName}
                onChange={handleChange}
                placeholder="e.g. Caterpillar 500kW Heavy Duty Industrial Diesel Generator Set"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Equipment Condition</label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-amber-500"
                >
                  {conditions.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Total Usage Hours</label>
                <input
                  type="number"
                  name="usageHours"
                  required
                  min={0}
                  value={formData.usageHours}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Reserve Price (₹ Minimum Floor)</label>
                <input
                  type="number"
                  name="reservePrice"
                  required
                  min={1}
                  value={formData.reservePrice}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum Bid Step (₹)</label>
                <input
                  type="number"
                  name="minBidIncrement"
                  required
                  min={100}
                  value={formData.minBidIncrement}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Technical Specifications</label>
              <textarea
                name="specifications"
                required
                rows={3}
                value={formData.specifications}
                onChange={handleChange}
                placeholder="Voltage, power capacity, spindle speeds, dimensions, maintenance records..."
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-3 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Auction End Time</label>
              <input
                type="datetime-local"
                name="endTime"
                required
                value={formData.endTime}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <ImageKitUploader 
                value={formData.photoUrl} 
                onChange={(url) => setFormData({ ...formData, photoUrl: url })} 
                label="Machinery Equipment Photo (Upload from Device)" 
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-transform transform hover:-translate-y-0.5"
            >
              {submitting ? 'Creating...' : 'Submit Auction for Admin Scheduling'}
            </button>

          </form>
        </div>

      </main>
    </div>
  );
};

export default CreateAuctionPage;
