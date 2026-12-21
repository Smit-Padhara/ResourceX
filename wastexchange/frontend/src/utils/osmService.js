/**
 * OpenStreetMap (OSM) & Nominatim Geocoding Services
 * Provides address search, reverse geocoding, and tile configurations.
 * Completely free and requires no Google Maps API key.
 */

// Cache for Nominatim queries to reduce repeated network requests
const searchCache = new Map();
const reverseCache = new Map();

// Prominent industrial hubs in Gujarat & Western India for instant offline/fallback geocoding
export const KNOWN_HUBS = [
  { name: 'Surat, Gujarat', city: 'Surat', state: 'Gujarat', lat: 21.1702, lng: 72.8311 },
  { name: 'Hazira Industrial Belt, Surat', city: 'Hazira', state: 'Gujarat', lat: 21.1098, lng: 72.6582 },
  { name: 'GIDC Vatva, Ahmedabad', city: 'Ahmedabad', state: 'Gujarat', lat: 22.9572, lng: 72.6341 },
  { name: 'GIDC Ankleshwar, Bharuch', city: 'Ankleshwar', state: 'Gujarat', lat: 21.6264, lng: 73.0152 },
  { name: 'GIDC Vapi, Valsad', city: 'Vapi', state: 'Gujarat', lat: 20.3714, lng: 72.9106 },
  { name: 'GIDC Naroda, Ahmedabad', city: 'Ahmedabad', state: 'Gujarat', lat: 23.0827, lng: 72.6548 },
  { name: 'Vadodara Industrial Corridor', city: 'Vadodara', state: 'Gujarat', lat: 22.3072, lng: 73.1812 },
  { name: 'Rajkot Engineering Cluster', city: 'Rajkot', state: 'Gujarat', lat: 22.3039, lng: 70.8022 },
  { name: 'Sanand Industrial Park, Ahmedabad', city: 'Sanand', state: 'Gujarat', lat: 22.9856, lng: 72.3811 },
  { name: 'Dahej PCPIR Special Economic Zone', city: 'Dahej', state: 'Gujarat', lat: 21.7122, lng: 72.5855 },
  { name: 'Mumbai Industrial Zone, Maharashtra', city: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lng: 72.8777 },
  { name: 'MIDC Bhosari, Pune, Maharashtra', city: 'Pune', state: 'Maharashtra', lat: 18.6279, lng: 73.8443 },
];

/**
 * Tile Layer Definitions for OpenStreetMap
 */
export const OSM_TILE_LAYERS = {
  // Dark Matter (powered by OpenStreetMap contributors data via CARTO) - Matches dark slate UI
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>',
    maxZoom: 19,
    subdomains: 'abcd'
  },
  // Standard OpenStreetMap Tile Layer
  standard: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    maxZoom: 19
  },
  // Humanitarian / High Contrast OSM
  hot: {
    url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    maxZoom: 19
  }
};

/**
 * Search places using OpenStreetMap Nominatim API
 * @param {string} query Search string (city, area, industrial zone, etc.)
 * @returns {Promise<Array>} Array of parsed places
 */
export async function searchOSMPlaces(query) {
  if (!query || typeof query !== 'string' || !query.trim()) return [];

  const cleanQuery = query.trim().toLowerCase();

  // Check in-memory cache first
  if (searchCache.has(cleanQuery)) {
    return searchCache.get(cleanQuery);
  }

  // Check known offline hubs for quick instant matches
  const localMatches = KNOWN_HUBS.filter(h => 
    h.name.toLowerCase().includes(cleanQuery) || 
    h.city.toLowerCase().includes(cleanQuery)
  ).map(h => ({
    display_name: h.name,
    name: h.city,
    city: h.city,
    state: h.state,
    lat: h.lat,
    lng: h.lng,
    source: 'preset'
  }));

  try {
    const endpoint = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&limit=6&countrycodes=in`;
    
    const response = await fetch(endpoint, {
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Nominatim error: ${response.status}`);
    }

    const data = await response.json();

    const formattedResults = (data || []).map(item => {
      const addr = item.address || {};
      const city = addr.city || addr.town || addr.village || addr.county || addr.state_district || item.name || '';
      const state = addr.state || '';
      
      return {
        display_name: item.display_name,
        name: item.name || city,
        city,
        state,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        type: item.type,
        source: 'osm'
      };
    });

    // Merge API results with presets (avoiding duplicate lat/lng within small threshold)
    const combined = [...formattedResults];
    localMatches.forEach(lm => {
      const exists = combined.some(r => Math.abs(r.lat - lm.lat) < 0.05 && Math.abs(r.lng - lm.lng) < 0.05);
      if (!exists) combined.push(lm);
    });

    searchCache.set(cleanQuery, combined);
    return combined;
  } catch (err) {
    console.warn('OpenStreetMap Nominatim search fallback to presets:', err.message);
    return localMatches;
  }
}

/**
 * Reverse geocode coordinates using OpenStreetMap Nominatim API
 * @param {number} lat Latitude
 * @param {number} lng Longitude
 * @returns {Promise<Object>} Formatted location details
 */
export async function reverseGeocodeOSM(lat, lng) {
  const cacheKey = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  if (reverseCache.has(cacheKey)) {
    return reverseCache.get(cacheKey);
  }

  try {
    const endpoint = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
    const response = await fetch(endpoint, {
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Reverse geocode failed: ${response.status}`);
    }

    const data = await response.json();
    const addr = data.address || {};
    const city = addr.city || addr.town || addr.village || addr.suburb || addr.county || addr.state_district || 'Gujarat';
    const state = addr.state || 'Gujarat';
    const name = data.display_name || `${city}, ${state}`;

    const result = {
      name,
      city,
      state,
      address: addr.road ? `${addr.road}, ${city}` : name,
      lat,
      lng
    };

    reverseCache.set(cacheKey, result);
    return result;
  } catch (err) {
    console.warn('OSM Reverse geocode failed, using coordinates:', err.message);
    const fallback = {
      name: `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`,
      city: 'Industrial Corridor',
      state: 'Gujarat',
      lat,
      lng
    };
    return fallback;
  }
}
