const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const DEFAULT_BASE_URL = 'https://www.gstinapi.in';
const DEFAULT_TIMEOUT_MS = 10000;

/**
 * Normalize a GSTIN string by trimming whitespace and uppercasing.
 */
const normalizeGstin = (gstin) => {
  if (typeof gstin !== 'string') return '';
  return gstin.trim().toUpperCase();
};

/**
 * Validate 15-character GSTIN format.
 */
const isValidGstinFormat = (gstin) => {
  const normalized = normalizeGstin(gstin);
  return GSTIN_REGEX.test(normalized);
};

/**
 * Map raw gstinapi.in data payload into normalized camelCase fields.
 */
const buildGstDetailsFromApiData = (data = {}, source = 'gstinapi.in') => {
  return {
    legalName: data.legal_name || data.legalName || null,
    tradeName: data.trade_name || data.tradeName || null,
    status: data.status || null,
    taxpayerType: data.taxpayer_type || data.taxpayerType || null,
    registrationDate: data.registration_date || data.registrationDate || null,
    cancellationDate: data.cancellation_date || data.cancellationDate || null,
    stateCode: data.state_code || data.stateCode || null,
    address: data.address || null,
    pincode: data.pincode || null,
    blockStatus: data.block_status || data.blockStatus || null,
    verifiedAt: new Date(),
    verificationSource: source
  };
};

/**
 * Verify a GSTIN against https://www.gstinapi.in/v1/gstin/{gstin}.
 */
const verifyGstinWithApi = async (rawGstin, options = {}) => {
  const {
    includeProfile = false,
    apiKey = process.env.GSTIN_API_KEY,
    baseUrl = process.env.GSTIN_API_BASE_URL || DEFAULT_BASE_URL,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    fetchImpl = global.fetch
  } = options;

  const gstin = normalizeGstin(rawGstin);

  if (!isValidGstinFormat(gstin)) {
    return {
      success: false,
      valid: false,
      found: false,
      active: false,
      configured: Boolean(apiKey && apiKey.trim()),
      statusCode: 400,
      errorCode: 'invalid_gstin',
      gstin,
      message: 'Please provide a valid 15-character GSTIN (e.g., 24AAACG1234A1Z5).'
    };
  }

  const cleanApiKey = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (!cleanApiKey) {
    return {
      success: false,
      valid: false,
      found: false,
      active: false,
      configured: false,
      statusCode: 503,
      errorCode: 'provider_not_configured',
      gstin,
      message: 'GSTIN verification service is not configured. Set GSTIN_API_KEY in backend/.env.'
    };
  }

  if (typeof fetchImpl !== 'function') {
    return {
      success: false,
      valid: false,
      found: false,
      active: false,
      configured: true,
      statusCode: 500,
      errorCode: 'fetch_unavailable',
      gstin,
      message: 'HTTP client is unavailable in this Node runtime.'
    };
  }

  const trimmedBase = baseUrl.replace(/\/+$/, '');
  const query = includeProfile ? '?include=profile' : '';
  const url = `${trimmedBase}/v1/gstin/${encodeURIComponent(gstin)}${query}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: {
        'x-api-key': cleanApiKey,
        'Accept': 'application/json'
      },
      signal: controller.signal
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const apiErrorCode = payload?.error || payload?.code || `http_${response.status}`;
      const errorMessages = {
        400: payload?.message || 'Invalid GSTIN or malformed verification request.',
        401: 'Invalid or unauthorized gstinapi.in API key.',
        402: 'gstinapi.in API credit balance is exhausted.',
        403: 'gstinapi.in API key does not have permission for this endpoint.',
        404: 'No GST registration record found for this GSTIN.',
        429: 'gstinapi.in rate limit exceeded. Please try again shortly.',
        502: 'GST network upstream error. Please try again shortly.',
        503: 'gstinapi.in service is temporarily unavailable.',
        504: 'GST network verification timed out. Please try again.'
      };

      return {
        success: false,
        valid: false,
        found: false,
        active: false,
        configured: true,
        statusCode: response.status,
        errorCode: apiErrorCode,
        gstin,
        message: errorMessages[response.status] || payload?.message || `GSTIN verification failed (HTTP ${response.status}).`
      };
    }

    // gstinapi.in may return HTTP 200 with success: false or status_code: 0 for non-existent GSTINs
    if (!payload || payload.success === false || payload.status_code === 0 || !payload.data) {
      return {
        success: false,
        valid: false,
        found: false,
        active: false,
        configured: true,
        statusCode: 404,
        errorCode: payload?.error || 'gstin_not_found',
        gstin,
        creditsRemaining: payload?.credits_remaining,
        responseMs: payload?.response_ms,
        message: payload?.message || 'No active GST registration record found for this GSTIN.'
      };
    }

    const details = buildGstDetailsFromApiData(payload.data, 'gstinapi.in');
    const isActive = (details.status || '').toLowerCase() === 'active';

    return {
      success: true,
      valid: isActive,
      found: true,
      active: isActive,
      configured: true,
      statusCode: 200,
      gstin: payload.gstin || gstin,
      creditsRemaining: payload.credits_remaining,
      responseMs: payload.response_ms,
      data: payload.data,
      details,
      message: isActive
        ? `GSTIN verified (${details.legalName || details.tradeName || gstin} — Active).`
        : `GSTIN found on GST network, but registration status is "${details.status || 'Inactive'}".`
    };
  } catch (error) {
    const isAbort = error.name === 'AbortError';
    return {
      success: false,
      valid: false,
      found: false,
      active: false,
      configured: true,
      statusCode: isAbort ? 504 : 502,
      errorCode: isAbort ? 'upstream_timeout' : 'upstream_network_error',
      gstin,
      message: isAbort
        ? 'GSTIN verification request to gstinapi.in timed out.'
        : `Failed to connect to gstinapi.in: ${error.message}`
    };
  } finally {
    clearTimeout(timer);
  }
};

module.exports = {
  GSTIN_REGEX,
  normalizeGstin,
  isValidGstinFormat,
  buildGstDetailsFromApiData,
  verifyGstinWithApi
};
