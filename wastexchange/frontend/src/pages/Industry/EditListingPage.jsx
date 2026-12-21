import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { ArrowLeft } from 'lucide-react';

const wasteTypes = ['Metals', 'Plastics', 'Chemicals & Liquids', 'Textiles & Fibers', 'Paper & Cardboard', 'Rubber & Tyres', 'E-Waste', 'Biomass & Organic', 'Glass', 'Wood Waste', 'Construction & Demolition', 'Household & Recyclable', 'Other'];
const units = ['kg', 'ton', 'liters', 'barrels', 'pieces', 'meters'];

const EditListingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    wasteType: 'Metals',
    quantity: 100,
    unit: 'kg',
    description: '',
    askingPrice: 100,
    openToOffers: true
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/marketplace/${id}`);
        if (res.data.success) {
          const item = res.data.data;
          setFormData({
            title: item.title,
            wasteType: item.wasteType,
            quantity: item.quantity,
            unit: item.unit,
            description: item.description,
            askingPrice: item.askingPrice,
            openToOffers: item.openToOffers
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.put(`/listings/${id}`, formData);
      if (res.data.success) {
        navigate('/industry/listings');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-16 text-center text-slate-400">Loading listing details...</div>;

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Industry" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        <Link to="/industry/listings" className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Listings Inventory</span>
        </Link>

        <div className="max-w-3xl bg-slate-900 rounded-3xl border border-slate-800 p-8 space-y-6 shadow-xl">
          <h1 className="text-2xl font-extrabold text-white">Edit Waste Listing</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Quantity</label>
                <input
                  type="number"
                  required
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Asking Price (₹)</label>
                <input
                  type="number"
                  required
                  value={formData.askingPrice}
                  onChange={(e) => setFormData({ ...formData, askingPrice: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
              <textarea
                required
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-3 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg"
            >
              {submitting ? 'Saving...' : 'Save & Submit for Re-Verification'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default EditListingPage;
