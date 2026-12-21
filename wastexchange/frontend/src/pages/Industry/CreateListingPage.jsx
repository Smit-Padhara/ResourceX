import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { PlusCircle, ArrowLeft, Image as ImageIcon, MapPin, CheckCircle2, Loader2, Crosshair } from 'lucide-react';
import ImageKitUploader from '../../components/ImageKitUploader';
import { searchOSMPlaces, reverseGeocodeOSM } from '../../utils/osmService';

const wasteTypes = ['Metals', 'Plastics', 'Chemicals & Liquids', 'Textiles & Fibers', 'Paper & Cardboard', 'Rubber & Tyres', 'E-Waste', 'Biomass & Organic', 'Glass', 'Wood Waste', 'Construction & Demolition', 'Household & Recyclable', 'Other'];
const units = ['kg', 'ton', 'liters', 'barrels', 'pieces', 'meters'];

const CreateListingPage = () => {
  const navigate = useNavigate();
  const addressDebounceRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    wasteType: 'Metals',
    quantity: 500,
    unit: 'kg',
    description: '',
    askingPrice: 100,
    openToOffers: true,
    city: 'Ahmedabad',
    state: 'Gujarat',
    address: 'GIDC Industrial Area',
    lat: 23.0225,
    lng: 72.5714,
    imageUrl: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  // OpenStreetMap Address Search Handler
  const handleAddressChange = (e) => {
    const val = e.target.value;
    setFormData(prev => ({ ...prev, address: val }));

    if (addressDebounceRef.current) {
      clearTimeout(addressDebounceRef.current);
    }

    if (!val || val.trim().length < 2) {
      setAddressSuggestions([]);
      setShowAddressDropdown(false);
      setIsSearchingAddress(false);
      return;
    }

    setIsSearchingAddress(true);
    addressDebounceRef.current = setTimeout(async () => {
      try {
        const results = await searchOSMPlaces(val);
        setAddressSuggestions(results);
        setShowAddressDropdown(true);
      } catch (err) {
        console.error('OSM address search error:', err);
      } finally {
        setIsSearchingAddress(false);
      }
    }, 350);
  };

  const handleSelectAddressSuggestion = (place) => {
    setFormData(prev => ({
      ...prev,
      address: place.display_name || place.name,
      city: place.city || prev.city,
      state: place.state || prev.state,
      lat: place.lat,
      lng: place.lng
    }));
    setShowAddressDropdown(false);
  };

  const handleDetectCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setIsLocating(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const geoInfo = await reverseGeocodeOSM(lat, lng);
          setFormData(prev => ({
            ...prev,
            address: geoInfo.address || geoInfo.name,
            city: geoInfo.city || prev.city,
            state: geoInfo.state || prev.state,
            lat,
            lng
          }));
        } catch (err) {
          setFormData(prev => ({ ...prev, lat, lng }));
        }
      },
      (err) => {
        setIsLocating(false);
        alert(`Location detection failed: ${err.message}`);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const finalImage = formData.imageUrl || 'https://ik.imagekit.io/resourcex/default_waste.png';

    try {
      const payload = {
        title: formData.title,
        wasteType: formData.wasteType,
        quantity: Number(formData.quantity),
        unit: formData.unit,
        description: formData.description,
        askingPrice: Number(formData.askingPrice),
        openToOffers: formData.openToOffers,
        location: {
          city: formData.city,
          state: formData.state,
          address: formData.address,
          lat: Number(formData.lat) || 23.0225,
          lng: Number(formData.lng) || 72.5714
        },
        images: [finalImage]
      };

      const res = await api.post('/listings', payload);
      if (res.data.success) {
        navigate('/industry/listings');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Creation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Industry" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        
        <Link to="/industry/listings" className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Listings Inventory</span>
        </Link>

        <div className="max-w-3xl bg-slate-900 rounded-3xl border border-slate-800 p-8 space-y-6 shadow-xl">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Create Industrial Waste Listing</h1>
            <p className="text-xs text-slate-400">List reusable industrial waste for verification & AI buyer matching</p>
          </div>

          {errorMsg && (
            <div className="p-3.5 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-xl">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Listing Title</label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Heavy Duty Copper Wire Scrap (99.9% Purity)"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Material Category</label>
                <select
                  name="wasteType"
                  value={formData.wasteType}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                >
                  {wasteTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  required
                  min={1}
                  value={formData.quantity}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Measurement Unit</label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                >
                  {units.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Asking Price (₹ / Unit)</label>
                <input
                  type="number"
                  name="askingPrice"
                  required
                  min={0}
                  value={formData.askingPrice}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center pt-6 space-x-2">
                <input
                  type="checkbox"
                  id="openToOffers"
                  name="openToOffers"
                  checked={formData.openToOffers}
                  onChange={handleChange}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="openToOffers" className="text-xs text-slate-300 font-semibold cursor-pointer">Open to Price Offers from Buyers</label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Quality Description</label>
              <textarea
                name="description"
                required
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Include purity specs, moisture levels, contamination status, packaging format..."
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-3 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-200">
                  Facility Location & Industrial Address
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={handleDetectCurrentLocation}
                    disabled={isLocating}
                    className="flex items-center space-x-1 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded-lg transition-colors"
                    title="Detect GPS location"
                  >
                    <Crosshair className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
                    <span>{isLocating ? 'Locating...' : 'Detect GPS'}</span>
                  </button>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    OSM Pin ({formData.lat?.toFixed(4)}, {formData.lng?.toFixed(4)})
                  </span>
                </div>
              </div>

              <div className="relative">
                <label className="block text-[11px] text-slate-400 mb-1">
                  Search Facility Address / Industrial Estate (OpenStreetMap Search)
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleAddressChange}
                    onFocus={() => {
                      if (addressSuggestions.length > 0) setShowAddressDropdown(true);
                    }}
                    placeholder="Search industrial estate, plot number, or city (e.g. Plot 42, GIDC Vatva, Hazira)..."
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl pl-9 pr-8 py-2.5 text-xs focus:outline-none focus:border-emerald-500 shadow-inner"
                  />
                  {isSearchingAddress && (
                    <Loader2 className="w-4 h-4 text-emerald-400 animate-spin absolute right-3 top-3" />
                  )}
                </div>

                {/* Suggestions Dropdown */}
                {showAddressDropdown && addressSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50 divide-y divide-slate-800">
                    <div className="px-3 py-1.5 bg-slate-950 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                      <span>OpenStreetMap Location Suggestions</span>
                      <button 
                        type="button" 
                        onClick={() => setShowAddressDropdown(false)}
                        className="text-slate-400 hover:text-white"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="max-h-52 overflow-y-auto">
                      {addressSuggestions.map((place, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectAddressSuggestion(place)}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-slate-800 text-xs text-white transition-colors flex items-start space-x-2"
                        >
                          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <div className="flex-1 truncate">
                            <span className="font-semibold block truncate">{place.name || place.city}</span>
                            <span className="text-[11px] text-slate-400 block truncate">{place.display_name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">City / Cluster</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">State / Province</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <ImageKitUploader 
                value={formData.imageUrl} 
                onChange={(url) => setFormData({ ...formData, imageUrl: url })} 
                label="Waste Material Photo (Upload from Device)" 
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-transform transform hover:-translate-y-0.5"
            >
              {submitting ? 'Submitting...' : 'Submit Waste Listing for Admin Verification'}
            </button>

          </form>
        </div>

      </main>
    </div>
  );
};

export default CreateListingPage;
