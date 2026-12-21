import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Search, Filter, MapPin, Grid, Map as MapIcon, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import MapViewer from '../../components/MapViewer';

const categories = [
  'All',
  'Metals',
  'Plastics',
  'Chemicals & Liquids',
  'Textiles & Fibers',
  'Paper & Cardboard',
  'Rubber & Tyres',
  'E-Waste',
  'Biomass & Organic',
  'Glass',
  'Wood Waste',
  'Construction & Demolition',
  'Household & Recyclable',
  'Other'
];

const MarketplacePage = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'
  const [selectedListingId, setSelectedListingId] = useState(null);

  // Filter States
  const [search, setSearch] = useState('');
  const [wasteType, setWasteType] = useState('All');
  const [location, setLocation] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Geo / Map Location Filter State
  const [geoFilter, setGeoFilter] = useState({
    lat: 21.1702,
    lng: 72.8311,
    name: 'Surat, Gujarat',
    radius: 50
  });

  const fetchListings = async (customGeo = geoFilter) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (wasteType !== 'All') params.append('wasteType', wasteType);
      if (location !== 'All') params.append('location', location);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (sortBy) params.append('sortBy', sortBy);

      // Pass coordinates & radius if map location is active
      if (customGeo && typeof customGeo.lat === 'number' && typeof customGeo.lng === 'number') {
        params.append('lat', customGeo.lat);
        params.append('lng', customGeo.lng);
        if (customGeo.radius && customGeo.radius > 0) {
          params.append('radius', customGeo.radius);
        }
      }

      const res = await api.get(`/marketplace?${params.toString()}`);
      if (res.data.success) {
        setListings(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch marketplace listings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [wasteType, location, sortBy]);

  const handleLocationChange = (newGeo) => {
    setGeoFilter(newGeo);
    fetchListings(newGeo);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchListings();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Industrial Waste Marketplace</h1>
          <p className="text-xs text-slate-400 mt-1">Direct B2B procurement of verified recyclable materials and secondary raw materials</p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'grid' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>Grid Cards</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'map' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapIcon className="w-4 h-4" />
            <span>Interactive Map</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by copper scrap, HDPE granules, solvent, chemical..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="distance">Sort: Nearest to Location</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="quantity_desc">Quantity: Highest First</option>
          </select>

          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
          >
            Search
          </button>
        </form>

        {/* Category Pill Filters */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-2 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setWasteType(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all ${
                wasteType === cat 
                  ? 'bg-slate-900 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* Content Rendering: Map vs Grid */}
      {viewMode === 'map' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <MapViewer 
              listings={listings} 
              selectedListingId={selectedListingId}
              onSelectListing={(id) => setSelectedListingId(id)}
              searchLocation={geoFilter}
              onLocationChange={handleLocationChange}
            />
          </div>
          <div className="space-y-4 max-h-[580px] overflow-y-auto pr-2">
            <div className="flex items-center justify-between pb-1 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-sm text-white">
                  Listings in Selected Map Radius ({listings.length})
                </h3>
                <span className="text-[11px] text-slate-400">
                  {geoFilter?.name ? `Near ${geoFilter.name}` : 'State-Wide Corridor'}
                </span>
              </div>
              {geoFilter?.radius > 0 && (
                <span className="text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 px-2 py-0.5 rounded-md">
                  ≤ {geoFilter.radius} km
                </span>
              )}
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Scanning area for verified listings...
              </div>
            ) : listings.length === 0 ? (
              <div className="p-8 text-center bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
                <span className="text-3xl block">📍</span>
                <p className="text-xs font-semibold text-slate-200">No waste listings found in this radius.</p>
                <p className="text-[11px] text-slate-400">Try expanding your search radius or searching another industrial hub.</p>
                <div className="flex flex-col gap-2 pt-1">
                  <button
                    onClick={() => handleLocationChange({ ...geoFilter, radius: 100 })}
                    className="px-3.5 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-500 transition-colors shadow-sm"
                  >
                    Expand Radius to 100 km
                  </button>
                  <button
                    onClick={() => handleLocationChange({ ...geoFilter, radius: 0 })}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-colors"
                  >
                    Show All State Listings
                  </button>
                </div>
              </div>
            ) : (
              listings.map(item => {
                const isSelected = selectedListingId === item._id;
                return (
                  <div 
                    key={item._id} 
                    onMouseEnter={() => setSelectedListingId(item._id)}
                    onClick={() => setSelectedListingId(item._id)}
                    className={`p-4 bg-white rounded-2xl border transition-all cursor-pointer space-y-2 ${
                      isSelected 
                        ? 'border-emerald-500 shadow-lg ring-2 ring-emerald-500/20' 
                        : 'border-slate-200 hover:border-slate-300 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <StatusBadge status={item.status} />
                      {typeof item.distanceKm === 'number' && (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          📍 {item.distanceKm} km away
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 line-clamp-1">{item.title}</h4>
                    <p className="text-[11px] text-slate-500">{item.quantity} {item.unit} • {item.location?.city || 'Gujarat'}</p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="font-black text-sm text-slate-900">₹{item.askingPrice?.toLocaleString()}</span>
                      <Link to={`/marketplace/${item._id}`} className="text-xs text-emerald-600 font-bold hover:underline">View Detail</Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <>
          {loading ? (
            <div className="text-center py-16 text-slate-400 text-sm">
              Loading verified marketplace listings...
            </div>
          ) : listings.length === 0 ? (
            <div className="bg-slate-900 rounded-3xl p-12 text-center border border-slate-800 space-y-3">
              <span className="text-4xl block">🔍</span>
              <h3 className="font-bold text-white">No Waste Listings Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Try resetting your search query or selecting a different material category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {listings.map((item) => (
                <div key={item._id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="relative h-52 overflow-hidden bg-slate-100">
                      <img 
                        src={item.images[0] || 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800'} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3">
                        <StatusBadge status={item.status} />
                      </div>
                      <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-xl">
                        {item.wasteType}
                      </div>
                    </div>

                    <div className="p-6 space-y-3">
                      <h3 className="font-bold text-base text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1">{item.title}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{item.description}</p>
                      
                      <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{item.location?.city}, {item.location?.state}</span>
                        </span>
                        <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-lg">{item.quantity} {item.unit}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 pt-0 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-semibold">Asking Price</span>
                      <span className="text-xl font-black text-slate-900">₹{item.askingPrice?.toLocaleString()} <span className="text-xs font-normal text-slate-500">/{item.unit}</span></span>
                    </div>
                    <Link 
                      to={`/marketplace/${item._id}`} 
                      className="px-5 py-2.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                    >
                      Procure Batch
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

    </div>
  );
};

export default MarketplacePage;
