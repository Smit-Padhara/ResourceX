import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { MapPin, ShieldCheck, Building2, Phone, ShoppingBag, ArrowLeft, CheckCircle, Lock, Scale, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import MapViewer from '../../components/MapViewer';
import BuyerTermsModal from '../../components/BuyerTermsModal';

const MarketplaceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState('');
  
  // Order Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [orderQty, setOrderQty] = useState(100);
  const [address, setAddress] = useState('GIDC Industrial Park, Sector 4, Surat');
  const [ordering, setOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/marketplace/${id}`);
        if (res.data.success) {
          setListing(res.data.data);
          setSelectedImg(res.data.data.images[0]);
          setOrderQty(res.data.data.quantity);
        }
      } catch (err) {
        console.error('Failed to load listing detail', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  // Step 1: Validate Batch & Proceed to Terms
  const handleProceedToTerms = (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (orderQty <= 0 || orderQty > listing.quantity) {
      alert(`Please enter a valid batch quantity between 1 and ${listing.quantity} ${listing.unit}`);
      return;
    }
    if (!address.trim()) {
      alert('Please specify a valid delivery shipping address.');
      return;
    }
    setOrderError('');
    setModalOpen(false);
    setTermsModalOpen(true);
  };

  // Step 2: Confirm Order after explicit Terms & Conditions Acceptance
  const handleConfirmOrderWithTerms = async ({ termsAccepted, termsVersion }) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (ordering) return; // Prevent duplicate rapid clicks
    setOrdering(true);
    setOrderError('');

    try {
      const payload = {
        listingId: listing._id,
        quantity: orderQty,
        shippingAddress: { 
          address, 
          city: listing.location?.city || 'Surat', 
          state: listing.location?.state || 'Gujarat' 
        },
        termsAccepted: true,
        termsVersion: termsVersion || 'v2.4-2026'
      };

      const res = await api.post('/orders/direct-purchase', payload);
      if (res.data.success) {
        setConfirmedOrder(res.data.data);
        setTermsModalOpen(false);
        setOrderSuccess(true);
        setTimeout(() => {
          navigate('/buyer/orders');
        }, 2200);
      }
    } catch (err) {
      setOrderError(err.response?.data?.message || 'Order placement failed. Please verify your details.');
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <div className="p-16 text-center text-slate-400">Loading waste listing specifications...</div>;
  if (!listing) return <div className="p-16 text-center text-slate-400">Waste listing not found.</div>;

  const totalPrice = (orderQty * listing.askingPrice).toLocaleString();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back Link */}
      <Link to="/marketplace" className="inline-flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Waste Marketplace</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Image Gallery & Specs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Display Image */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="h-96 rounded-2xl overflow-hidden bg-slate-900">
              <img src={selectedImg || listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
            </div>

            {/* Thumbnail Row */}
            {listing.images.length > 1 && (
              <div className="flex space-x-3 overflow-x-auto pb-1">
                {listing.images.map((img, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setSelectedImg(img)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImg === img ? 'border-emerald-500 shadow-md' : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description & Attributes */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <StatusBadge status={listing.status} />
                <span className="text-xs font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">{listing.wasteType}</span>
              </div>
              <h1 className="text-2xl font-black text-slate-900">{listing.title}</h1>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block font-semibold">Available Batch</span>
                <span className="font-extrabold text-slate-900 text-base">{listing.quantity} {listing.unit}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Unit Price</span>
                <span className="font-extrabold text-emerald-600 text-base">₹{listing.askingPrice} <span className="text-[10px] font-normal">/{listing.unit}</span></span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Negotiable</span>
                <span className="font-extrabold text-slate-900 text-base">{listing.openToOffers ? 'Open to Offers' : 'Fixed Price'}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Location</span>
                <span className="font-extrabold text-slate-900 text-base">{listing.location?.city}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Material Description & Quality Specifications</h3>
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{listing.description}</p>
            </div>

            {/* Location Map Box */}
            <div className="space-y-2 pt-4 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Facility Location Pin</h3>
              <MapViewer location={listing.location} />
            </div>
          </div>

        </div>

        {/* Right Column: Seller Profile & Order CTA */}
        <div className="space-y-6">
          
          {/* Purchase Action Box */}
          <div className="bg-slate-900 text-white rounded-3xl border border-slate-800 p-6 shadow-xl space-y-6 sticky top-24">
            
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Asking Batch Value</span>
              <div className="text-3xl font-black text-white">
                ₹{(listing.askingPrice * listing.quantity).toLocaleString()}
              </div>
              <span className="text-xs text-emerald-400 font-semibold block">₹{listing.askingPrice} per {listing.unit}</span>
            </div>

            <button
              onClick={() => setModalOpen(true)}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-transform transform hover:-translate-y-0.5 flex items-center justify-center space-x-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Place Direct Purchase Order</span>
            </button>

            <div className="flex items-center space-x-2 text-[11px] text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Protected by WasteXchange Escrow. Seller receives payment after weight & purity verification at destination.</span>
            </div>

            {/* Seller Info Card */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Verified Seller Facility</span>
              
              <div className="flex items-center space-x-3">
                <img 
                  src={listing.seller?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"} 
                  alt="Seller" 
                  className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                />
                <div>
                  <h4 className="font-bold text-xs text-white flex items-center gap-1">
                    {listing.seller?.name || 'Industrial Facility'}
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  </h4>
                  <span className="text-[11px] text-slate-400 block">{listing.seller?.organization}</span>
                </div>
              </div>

              <div className="text-xs text-slate-300 space-y-1 pt-2">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>{listing.seller?.location || 'Gujarat, India'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{listing.seller?.contactPhone || '+91 98765 43210'}</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Step 1: Procurement Batch & Shipping Address Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 text-slate-100 shadow-2xl space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-white">Configure Purchase Batch</h3>
                <p className="text-[11px] text-slate-400">Specify batch volume & delivery destination</p>
              </div>
              <button 
                onClick={() => setModalOpen(false)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleProceedToTerms} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Procurement Quantity ({listing.unit})
                </label>
                <input
                  type="number"
                  max={listing.quantity}
                  min={1}
                  required
                  value={orderQty}
                  onChange={(e) => setOrderQty(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500 font-mono"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Available lot inventory: <b>{listing.quantity} {listing.unit}</b>
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Delivery Shipping Destination
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter full facility address, industrial plot number, estate gate..."
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-3 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Unit Asking Price:</span>
                  <span>₹{listing.askingPrice?.toLocaleString()} /{listing.unit}</span>
                </div>
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Est. GST (18%):</span>
                  <span>₹{Math.round(orderQty * listing.askingPrice * 0.18).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-white font-extrabold text-sm pt-1.5 border-t border-slate-800">
                  <span>Total Escrow Deposit:</span>
                  <span className="text-emerald-400 font-black">₹{totalPrice}</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 text-[11px] text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                <Scale className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Terms & Conditions review required in next step prior to purchase.</span>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-transform transform active:scale-95 flex items-center space-x-1.5"
                >
                  <span>Proceed to Terms Agreement</span>
                  <span>→</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Step 2: Comprehensive Terms & Conditions Modal */}
      <BuyerTermsModal
        isOpen={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        onConfirm={handleConfirmOrderWithTerms}
        listing={listing}
        orderQty={orderQty}
        shippingAddress={{
          address,
          city: listing.location?.city || 'Surat',
          state: listing.location?.state || 'Gujarat'
        }}
        isSubmitting={ordering}
        errorMsg={orderError}
      />

      {/* Success Confirmation Modal */}
      {orderSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 text-slate-100 shadow-2xl text-center space-y-4 animate-in fade-in duration-200">
            <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle className="w-8 h-8" />
            </div>
            
            <div className="space-y-1">
              <h3 className="font-extrabold text-lg text-white">Purchase Order Confirmed!</h3>
              <p className="text-xs text-slate-400">
                Order <b className="text-emerald-400 font-mono">{confirmedOrder?.orderNumber || 'ORD-RECORDED'}</b> has been generated.
              </p>
            </div>

            <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 text-xs space-y-2 text-left">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">Terms Agreement:</span>
                <span className="text-emerald-400 font-bold font-mono">Accepted & Logged (v2.4-2026)</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">Escrow Status:</span>
                <span className="text-purple-300 font-bold">Held in Escrow Protection</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">Inspection Window:</span>
                <span className="text-slate-200">48-hours post-delivery</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 animate-pulse">
              Redirecting to your Purchases & Shipments dashboard...
            </p>
          </div>
        </div>
      )}

    </div>
  );
};

export default MarketplaceDetailPage;
