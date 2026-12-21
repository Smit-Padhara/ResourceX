import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Compass, 
  Search, 
  Crosshair, 
  RefreshCw, 
  Layers, 
  MapPin, 
  Navigation, 
  X, 
  Sliders, 
  Globe,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { OSM_TILE_LAYERS, searchOSMPlaces, reverseGeocodeOSM } from '../utils/osmService';

const DEFAULT_CENTER = { lat: 21.1702, lng: 72.8311 }; // Surat, Gujarat default
const DEFAULT_RADIUS = 50; // km

const RADIUS_OPTIONS = [
  { label: '15 km', value: 15 },
  { label: '30 km', value: 30 },
  { label: '50 km', value: 50 },
  { label: '100 km', value: 100 },
  { label: 'All Area', value: 0 }
];

// Helper to create sleek SVG DivIcons for Leaflet
const createCenterPinIcon = () => {
  return L.divIcon({
    className: 'custom-osm-center-pin',
    html: `
      <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
        <span style="position: absolute; width: 32px; height: 32px; border-radius: 9999px; background: rgba(6, 182, 212, 0.35); animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
        <div style="width: 18px; height: 18px; border-radius: 9999px; background: #06b6d4; border: 3px solid #ffffff; box-shadow: 0 0 12px rgba(6, 182, 212, 0.8);"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const createListingPinIcon = (isSelected = false) => {
  const bgColor = isSelected ? '#3b82f6' : '#10b981';
  const shadowColor = isSelected ? 'rgba(59, 130, 246, 0.6)' : 'rgba(16, 185, 129, 0.5)';
  const scale = isSelected ? 'transform: scale(1.18); z-index: 1000;' : '';

  return L.divIcon({
    className: `custom-osm-listing-pin-${isSelected ? 'selected' : 'normal'}`,
    html: `
      <div style="${scale} transition: transform 0.2s ease; position: relative; width: 34px; height: 42px; display: flex; flex-direction: column; align-items: center;">
        <div style="width: 32px; height: 32px; border-radius: 50% 50% 50% 0; background: ${bgColor}; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 14px ${shadowColor}; border: 2px solid #ffffff;">
          <div style="transform: rotate(45deg); display: flex; align-items: center; justify-content: center; color: white;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
        </div>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 38],
    popupAnchor: [0, -38]
  });
};

const createFacilityPinIcon = () => {
  return L.divIcon({
    className: 'custom-osm-facility-pin',
    html: `
      <div style="width: 38px; height: 46px; position: relative; display: flex; flex-direction: column; align-items: center;">
        <div style="width: 36px; height: 36px; border-radius: 50% 50% 50% 0; background: #10b981; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 18px rgba(16, 185, 129, 0.6); border: 2.5px solid #ffffff;">
          <div style="transform: rotate(45deg); display: flex; align-items: center; justify-content: center; color: white;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
              <polyline points="2 17 12 22 22 17"></polyline>
              <polyline points="2 12 12 17 22 12"></polyline>
            </svg>
          </div>
        </div>
      </div>
    `,
    iconSize: [38, 46],
    iconAnchor: [19, 42],
    popupAnchor: [0, -42]
  });
};

const MapViewer = ({ 
  location, 
  listings = [], 
  selectedListingId = null,
  onSelectListing,
  onLocationChange,
  searchLocation = null
}) => {
  const navigate = useNavigate();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersRef = useRef(new Map());
  const circleRef = useRef(null);
  const centerMarkerRef = useRef(null);

  // Map Appearance Mode
  const [tileTheme, setTileTheme] = useState('dark'); // 'dark' | 'standard'

  // Search & Radius state
  const [currentCenter, setCurrentCenter] = useState(
    searchLocation || (location ? { lat: location.lat || DEFAULT_CENTER.lat, lng: location.lng || DEFAULT_CENTER.lng, name: location.city || 'Gujarat' } : { ...DEFAULT_CENTER, name: 'Surat, Gujarat' })
  );
  const [selectedRadius, setSelectedRadius] = useState(searchLocation?.radius ?? DEFAULT_RADIUS);
  const [searchQuery, setSearchQuery] = useState(searchLocation?.name || (location?.city ? `${location.city}, ${location.state || 'Gujarat'}` : 'Surat, Gujarat'));
  
  // Autocomplete suggestions state
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const searchDebounceRef = useRef(null);

  // Sync state if searchLocation or location prop changes externally
  useEffect(() => {
    if (searchLocation && searchLocation.lat && searchLocation.lng) {
      setCurrentCenter(searchLocation);
      if (searchLocation.name) setSearchQuery(searchLocation.name);
      if (typeof searchLocation.radius === 'number') setSelectedRadius(searchLocation.radius);
    } else if (location && location.lat && location.lng) {
      setCurrentCenter({
        lat: location.lat,
        lng: location.lng,
        name: `${location.city || ''}, ${location.state || ''}`.trim()
      });
    }
  }, [searchLocation, location]);

  // 1. Initialize Leaflet Map with OpenStreetMap Tiles
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const initialLat = currentCenter.lat || DEFAULT_CENTER.lat;
      const initialLng = currentCenter.lng || DEFAULT_CENTER.lng;
      const initialZoom = location ? 13 : 9;

      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: initialZoom,
        zoomControl: false,
        attributionControl: false
      });

      // Position Zoom Control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Attribution
      L.control.attribution({ position: 'bottomright', prefix: false })
        .addAttribution('&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" style="color: #64748b; text-decoration: none;">OpenStreetMap</a>')
        .addTo(map);

      // Add Tile Layer
      const layerConfig = OSM_TILE_LAYERS[tileTheme] || OSM_TILE_LAYERS.dark;
      const tileLayer = L.tileLayer(layerConfig.url, {
        attribution: layerConfig.attribution,
        maxZoom: layerConfig.maxZoom || 19,
        subdomains: layerConfig.subdomains || 'abc'
      }).addTo(map);

      tileLayerRef.current = tileLayer;
      mapInstanceRef.current = map;

      // Handle Map Click to pick new search location (in marketplace mode)
      if (!location) {
        map.on('click', async (e) => {
          const { lat, lng } = e.latlng;
          try {
            const geoInfo = await reverseGeocodeOSM(lat, lng);
            const newCenter = {
              lat,
              lng,
              name: geoInfo.name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
              city: geoInfo.city,
              state: geoInfo.state
            };
            setCurrentCenter(newCenter);
            setSearchQuery(newCenter.name);

            if (onLocationChange) {
              onLocationChange({
                ...newCenter,
                radius: selectedRadius
              });
            }
          } catch (err) {
            console.error('Map click geocoding error:', err);
          }
        });
      }

      // Ensure proper layout rendering
      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    }

    return () => {
      // Map cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 2. Change Tile Layer Theme (Dark OSM / Standard OSM)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const layerConfig = OSM_TILE_LAYERS[tileTheme] || OSM_TILE_LAYERS.dark;
    const newLayer = L.tileLayer(layerConfig.url, {
      attribution: layerConfig.attribution,
      maxZoom: layerConfig.maxZoom || 19,
      subdomains: layerConfig.subdomains || 'abc'
    }).addTo(map);

    tileLayerRef.current = newLayer;
  }, [tileTheme]);

  // 3. Update Center Pin & Radius Circle on Map
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Single Facility Mode (Detail Page)
    if (location) {
      const facilityLat = location.lat || DEFAULT_CENTER.lat;
      const facilityLng = location.lng || DEFAULT_CENTER.lng;

      if (!centerMarkerRef.current) {
        centerMarkerRef.current = L.marker([facilityLat, facilityLng], {
          icon: createFacilityPinIcon(),
          title: location.city || 'Industrial Facility'
        }).addTo(map);
      } else {
        centerMarkerRef.current.setLatLng([facilityLat, facilityLng]);
      }

      map.setView([facilityLat, facilityLng], 13, { animate: true });
      return;
    }

    // Interactive Marketplace Mode
    if (currentCenter && currentCenter.lat && currentCenter.lng) {
      const centerCoords = [currentCenter.lat, currentCenter.lng];

      // Center Pin Marker
      if (!centerMarkerRef.current) {
        centerMarkerRef.current = L.marker(centerCoords, {
          icon: createCenterPinIcon(),
          zIndexOffset: 1000
        }).addTo(map);
      } else {
        centerMarkerRef.current.setLatLng(centerCoords);
      }

      // Radius Circle
      if (selectedRadius > 0) {
        if (!circleRef.current) {
          circleRef.current = L.circle(centerCoords, {
            radius: selectedRadius * 1000, // meters
            color: '#10b981',
            fillColor: '#10b981',
            fillOpacity: 0.12,
            weight: 2
          }).addTo(map);
        } else {
          circleRef.current.setLatLng(centerCoords);
          circleRef.current.setRadius(selectedRadius * 1000);
          if (!map.hasLayer(circleRef.current)) {
            circleRef.current.addTo(map);
          }
        }
      } else if (circleRef.current) {
        map.removeLayer(circleRef.current);
      }
    }
  }, [currentCenter, selectedRadius, location]);

  // 4. Render Waste Listing Markers with Rich Popups
  useEffect(() => {
    if (!mapInstanceRef.current || location) return;
    const map = mapInstanceRef.current;

    // Clear old listing markers
    markersRef.current.forEach(marker => {
      map.removeLayer(marker);
    });
    markersRef.current.clear();

    const bounds = [];
    if (currentCenter && currentCenter.lat && currentCenter.lng) {
      bounds.push([currentCenter.lat, currentCenter.lng]);
    }

    listings.forEach((item) => {
      const lat = item.location?.lat;
      const lng = item.location?.lng;
      if (typeof lat !== 'number' || typeof lng !== 'number') return;

      const coords = [lat, lng];
      bounds.push(coords);

      const isSelected = selectedListingId === item._id;
      const marker = L.marker(coords, {
        icon: createListingPinIcon(isSelected),
        zIndexOffset: isSelected ? 500 : 10
      }).addTo(map);

      // Dist badge
      const distInfo = typeof item.distanceKm === 'number'
        ? `<span style="background: rgba(16,185,129,0.2); color: #34d399; padding: 2px 6px; border-radius: 6px; font-weight: 700; font-size: 11px;">📍 ${item.distanceKm} km away</span>`
        : '';

      // Popup Content
      const popupHtml = `
        <div style="background-color: #0f172a; color: #f8fafc; padding: 12px; border-radius: 12px; font-family: ui-sans-serif, system-ui; min-width: 230px; max-width: 270px; border: 1px solid #1e293b; box-shadow: 0 12px 30px rgba(0,0,0,0.6);">
          <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 8px;">
            <span style="background: #10b981; color: white; font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 9999px;">${item.wasteType || 'Waste'}</span>
            <span style="font-size: 10px; color: #94a3b8;">${item.location?.city || 'Gujarat'}</span>
          </div>
          <h4 style="font-size: 13px; font-weight: 700; margin: 0 0 6px 0; color: #ffffff; line-height: 1.3;">${item.title}</h4>
          <p style="font-size: 11px; color: #cbd5e1; margin: 0 0 8px 0;">Batch: <b>${item.quantity} ${item.unit}</b> • <b style="color: #34d399;">₹${item.askingPrice?.toLocaleString()}</b>/${item.unit}</p>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            ${distInfo}
          </div>
          <a href="/marketplace/${item._id}" style="display: block; text-align: center; background: #10b981; color: white; text-decoration: none; padding: 7px 12px; border-radius: 8px; font-size: 11px; font-weight: bold; transition: background 0.2s;">
            View Specification & Procure →
          </a>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        closeButton: false,
        className: 'custom-osm-popup'
      });

      marker.on('click', () => {
        if (onSelectListing) onSelectListing(item._id);
        marker.openPopup();
      });

      markersRef.current.set(item._id, marker);
    });

    // If an item is selected from outside (e.g. list hover), pan & open popup
    if (selectedListingId && markersRef.current.has(selectedListingId)) {
      const activeMarker = markersRef.current.get(selectedListingId);
      activeMarker.setIcon(createListingPinIcon(true));
      activeMarker.openPopup();
      map.panTo(activeMarker.getLatLng(), { animate: true });
    }
  }, [listings, selectedListingId, location, onSelectListing]);

  // 5. OpenStreetMap Nominatim Live Search Input Handling
  const handleSearchInputChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    if (!val || val.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    searchDebounceRef.current = setTimeout(async () => {
      try {
        const results = await searchOSMPlaces(val);
        setSuggestions(results);
        setShowDropdown(true);
      } catch (err) {
        console.error('OSM autocomplete error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 350);
  };

  const handleSelectSuggestion = (place) => {
    const newLoc = {
      lat: place.lat,
      lng: place.lng,
      name: place.display_name || place.name,
      city: place.city || place.name,
      state: place.state
    };

    setCurrentCenter(newLoc);
    setSearchQuery(place.display_name || place.name);
    setShowDropdown(false);

    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([place.lat, place.lng], 11, { animate: true });
    }

    if (onLocationChange) {
      onLocationChange({
        ...newLoc,
        radius: selectedRadius
      });
    }
  };

  // 6. Radius change handler
  const handleRadiusSelect = (radiusVal) => {
    setSelectedRadius(radiusVal);
    if (onLocationChange) {
      onLocationChange({
        ...currentCenter,
        radius: radiusVal
      });
    }
  };

  // 7. "Use My Current Location" (GPS) + OpenStreetMap Reverse Geocode
  const handleUseCurrentLocation = () => {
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
          const newLoc = {
            lat,
            lng,
            name: geoInfo.name,
            city: geoInfo.city,
            state: geoInfo.state
          };

          setCurrentCenter(newLoc);
          setSearchQuery(geoInfo.name);

          if (mapInstanceRef.current) {
            mapInstanceRef.current.setView([lat, lng], 11, { animate: true });
          }

          if (onLocationChange) {
            onLocationChange({ ...newLoc, radius: selectedRadius });
          }
        } catch (err) {
          const fallbackLoc = { lat, lng, name: 'Current GPS Location', city: 'Current Location' };
          setCurrentCenter(fallbackLoc);
          setSearchQuery('Current GPS Location');
          if (mapInstanceRef.current) {
            mapInstanceRef.current.setView([lat, lng], 11);
          }
          if (onLocationChange) {
            onLocationChange({ ...fallbackLoc, radius: selectedRadius });
          }
        }
      },
      (err) => {
        setIsLocating(false);
        alert(`Location access failed: ${err.message}. Please enable location permissions.`);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // 8. Reset to Default Gujarat View
  const handleResetLocation = () => {
    const defaultLoc = { ...DEFAULT_CENTER, name: 'Gujarat Industrial Belt' };
    setCurrentCenter(defaultLoc);
    setSearchQuery('');
    setSelectedRadius(0); // All
    setShowDropdown(false);

    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([DEFAULT_CENTER.lat, DEFAULT_CENTER.lng], 8, { animate: true });
    }
    if (onLocationChange) {
      onLocationChange({ ...defaultLoc, radius: 0 });
    }
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-xl min-h-[460px] flex flex-col justify-between">
      
      {/* Top Map Header & Controls */}
      <div className="relative z-20 p-4 space-y-3 bg-gradient-to-b from-slate-950/95 via-slate-950/80 to-transparent">
        
        {/* Top Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-slate-200">
            <Compass className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '14s' }} />
            <span className="font-semibold">
              {location ? 'Industrial Facility Pin' : 'OpenStreetMap Live Waste Locator'}
            </span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded font-mono">
              OSM API
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {!location && (
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs px-2.5 py-1 rounded-full font-bold">
                {listings.length} Active Waste Pins
              </span>
            )}

            {/* Tile Layer Style Toggle (Dark vs Standard) */}
            <button
              onClick={() => setTileTheme(prev => prev === 'dark' ? 'standard' : 'dark')}
              className="flex items-center space-x-1.5 bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-xl text-[11px] font-semibold border border-slate-700 transition-colors shadow-sm"
              title="Toggle OpenStreetMap tile style"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>{tileTheme === 'dark' ? 'Dark OSM' : 'Standard OSM'}</span>
            </button>
          </div>
        </div>

        {/* Search Bar with OpenStreetMap Nominatim Autocomplete */}
        {!location && (
          <div className="relative flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchInputChange}
                onFocus={() => {
                  if (suggestions.length > 0) setShowDropdown(true);
                }}
                placeholder="Search city, industrial estate, or hub (e.g. Surat, GIDC Vatva, Hazira, Vapi)..."
                className="w-full bg-slate-900/95 backdrop-blur-md border border-slate-700 text-white placeholder-slate-400 rounded-xl pl-10 pr-10 py-2.5 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-lg"
              />

              <div className="absolute right-3 top-2.5 flex items-center space-x-1.5">
                {isSearching && (
                  <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                )}
                {searchQuery && !isSearching && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSuggestions([]);
                      setShowDropdown(false);
                      handleResetLocation();
                    }}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Autocomplete Dropdown List */}
              {showDropdown && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50 divide-y divide-slate-800">
                  <div className="px-3 py-1.5 bg-slate-950/80 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>OpenStreetMap Places</span>
                    <span>{suggestions.length} results</span>
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {suggestions.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectSuggestion(item)}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-slate-800/90 transition-colors flex items-start space-x-2 text-xs"
                      >
                        <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <div className="flex-1 truncate">
                          <span className="font-semibold text-white block truncate">
                            {item.name || item.city}
                          </span>
                          <span className="text-[11px] text-slate-400 block truncate">
                            {item.display_name}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {/* GPS Geolocation Button */}
              <button
                onClick={handleUseCurrentLocation}
                disabled={isLocating}
                className="flex items-center space-x-1.5 px-3 py-2.5 bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-cyan-300 rounded-xl text-xs font-semibold shadow-md transition-all active:scale-95"
                title="Locate waste near my current location (GPS)"
              >
                <Crosshair className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Near Me</span>
              </button>

              {/* Reset View */}
              <button
                onClick={handleResetLocation}
                className="flex items-center space-x-1 px-3 py-2.5 bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-medium shadow-md transition-all"
                title="Reset location and view all corridor"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">All</span>
              </button>
            </div>
          </div>
        )}

        {/* Radius Filter Chips */}
        {!location && (
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            <span className="text-slate-400 font-semibold flex items-center gap-1 mr-1">
              <Sliders className="w-3 h-3 text-emerald-400" /> Radius:
            </span>
            {RADIUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleRadiusSelect(opt.value)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  selectedRadius === opt.value
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/60'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

      </div>

      {/* Main Map Canvas */}
      <div className="relative flex-1 min-h-[360px] w-full z-0">
        <div 
          ref={mapContainerRef} 
          className="absolute inset-0 w-full h-full"
          style={{ minHeight: '360px' }}
        />
      </div>

      {/* Footer Info Ribbon */}
      <div className="relative z-10 bg-slate-950/95 backdrop-blur-md p-3 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-300">
        <div className="flex items-center space-x-2">
          <Navigation className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="truncate max-w-xs sm:max-w-md">
            <b>Center:</b> {currentCenter.name || `${currentCenter.lat?.toFixed(4)}° N, ${currentCenter.lng?.toFixed(4)}° E`}
          </span>
        </div>

        <div className="flex items-center space-x-3 text-slate-400 text-[11px]">
          <span>
            Radius: <b className="text-emerald-400">{selectedRadius > 0 ? `${selectedRadius} km` : 'State-Wide'}</b>
          </span>
          <span className="font-mono">
            Pins: <b className="text-white">{listings.length}</b>
          </span>
          <span className="flex items-center space-x-1 text-slate-500">
            <Globe className="w-3 h-3 text-emerald-400" />
            <span>OpenStreetMap</span>
          </span>
        </div>
      </div>

    </div>
  );
};

export default MapViewer;
