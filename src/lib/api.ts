import { ADMIN_JWT_STORAGE_KEY, API_BASE_URL } from './config';

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

type UnauthorizedHandler = () => void;
let onUnauthorizedCallback: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorizedCallback = handler;
}

export function getStoredAdminJwt(): string | null {
  try {
    return localStorage.getItem(ADMIN_JWT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminJwt(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(ADMIN_JWT_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(ADMIN_JWT_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function request<T = unknown>(
  path: string,
  options: RequestInit = {},
  skipAuth = false
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const token = getStoredAdminJwt();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !skipAuth) {
    setStoredAdminJwt(null);
    onUnauthorizedCallback?.();
    throw new ApiError('Session expired or unauthorized (401)', 401);
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : await response.text();

  if (!response.ok) {
    const msg =
      (payload && typeof payload === 'object' && 'message' in payload && String((payload as { message: string }).message)) ||
      (payload && typeof payload === 'object' && 'error' in payload && String((payload as { error: string }).error)) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(msg, response.status, payload);
  }

  return payload as T;
}

function buildQuery(params?: Record<string, string | number | boolean | undefined>) {
  if (!params) return '';
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '' && v !== 'ALL') {
      sp.set(k, String(v));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export const adminApi = {
  // Auth & Push
  loginWithFirebaseToken: (idToken: string) =>
    request<{ token: string; expiresIn?: string; admin?: { uid?: string; email?: string } }>(
      '/auth/firebase',
      { method: 'POST', body: JSON.stringify({ idToken }) },
      true
    ),
  loginWithPassword: (email: string, password: string) =>
    request<{ token: string; expiresIn?: string; admin?: { uid?: string; email?: string } }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) },
      true
    ),
  registerFcmToken: (token: string) =>
    request('/fcm-token', {
      method: 'POST',
      body: JSON.stringify({ token, platform: 'WEB', role: 'ADMIN' }),
    }),

  // Overview & Live Radar
  getOverview: () => request<Record<string, unknown>>('/overview'),
  getLiveRadar: () => request<Record<string, unknown>>('/live-radar'),

  // KYC
  getPendingKyc: () => request<{ riders?: unknown[]; merchants?: unknown[] }>('/kyc/pending'),
  getKycRiderDetail: (riderId: string) => request(`/kyc/riders/${riderId}`),
  getKycMerchantDetail: (merchantId: string) => request(`/kyc/merchants/${merchantId}`),
  getDocumentSignedUrl: (docId: string) =>
    request<{ url: string; expiresInSeconds?: number }>(`/documents/${docId}/signed-url`),
  reviewDocument: (docId: string, body: { status: 'APPROVED' | 'NEEDS_CHANGES'; rejectionReason?: string }) =>
    request(`/kyc/documents/${docId}/review`, { method: 'POST', body: JSON.stringify(body) }),
  decideRiderKyc: (
    riderId: string,
    body: {
      decision: 'APPROVED' | 'NEEDS_CHANGES' | 'REJECTED';
      frontCarrierVerified?: boolean;
      rearCarrierVerified?: boolean;
      notes?: Record<string, string>;
    }
  ) => request(`/kyc/rider/${riderId}/decision`, { method: 'POST', body: JSON.stringify(body) }),
  decideMerchantKyc: (
    merchantId: string,
    body: { decision: 'APPROVED' | 'NEEDS_CHANGES' | 'REJECTED'; notes?: Record<string, string> }
  ) => request(`/kyc/merchant/${merchantId}/decision`, { method: 'POST', body: JSON.stringify(body) }),

  // Directory (Users, Riders, Merchants)
  getUsers: (params?: Record<string, string | number | undefined>) =>
    request(`/users${buildQuery(params)}`),
  getRiders: (params?: Record<string, string | number | boolean | undefined>) =>
    request(`/riders${buildQuery(params)}`),
  updateRider: (riderId: string, body: Record<string, unknown>) =>
    request(`/riders/${riderId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  revokeRiderDevice: (riderId: string, deviceId: string) =>
    request(`/riders/${riderId}/devices/${deviceId}`, { method: 'DELETE' }),
  getMerchants: (params?: Record<string, string | number | boolean | undefined>) =>
    request(`/merchants${buildQuery(params)}`),
  updateMerchant: (merchantId: string, body: Record<string, unknown>) =>
    request(`/merchants/${merchantId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getMerchantMenu: (merchantId: string) => request(`/merchants/${merchantId}/menu`),
  updateMenuItem: (itemId: string, body: Record<string, unknown>) =>
    request(`/menu-items/${itemId}`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Dispatch & Orders (All 4 Verticals)
  getFoodOrders: (params?: Record<string, string | undefined>) =>
    request(`/food-orders${buildQuery(params)}`),
  getFoodOrderDetail: (id: string) => request(`/food-orders/${id}`),
  overrideFoodOrder: (id: string, body: Record<string, unknown>) =>
    request(`/food-orders/${id}/override`, { method: 'PATCH', body: JSON.stringify(body) }),
  getRides: (params?: Record<string, string | undefined>) =>
    request(`/rides${buildQuery(params)}`),
  overrideRide: (id: string, body: Record<string, unknown>) =>
    request(`/rides/${id}/override`, { method: 'PATCH', body: JSON.stringify(body) }),
  getParcels: (params?: Record<string, string | undefined>) =>
    request(`/parcels${buildQuery(params)}`),
  overrideParcel: (id: string, body: Record<string, unknown>) =>
    request(`/parcels/${id}/override`, { method: 'PATCH', body: JSON.stringify(body) }),
  getMultiServiceBatches: (params?: Record<string, string | undefined>) =>
    request(`/multi-service-batches${buildQuery(params)}`),
  overrideMultiServiceBatch: (id: string, body: Record<string, unknown>) =>
    request(`/multi-service-batches/${id}/override`, { method: 'PATCH', body: JSON.stringify(body) }),
  getOrderChat: (serviceType: string, orderId: string) =>
    request(`/chat/${serviceType}/${orderId}`),

  // Pricing, Zones, Promos & Fleet
  getPricing: () => request('/pricing'),
  updatePricing: (body: Record<string, unknown>) =>
    request('/pricing', { method: 'PATCH', body: JSON.stringify(body) }),
  getZones: () => request('/zones'),
  createZone: (body: Record<string, unknown>) =>
    request('/zones', { method: 'POST', body: JSON.stringify(body) }),
  updateZone: (id: string, body: Record<string, unknown>) =>
    request(`/zones/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getPromotions: () => request('/promotions'),
  createPromotion: (body: Record<string, unknown>) =>
    request('/promotions', { method: 'POST', body: JSON.stringify(body) }),
  updatePromotion: (id: string, body: Record<string, unknown>) =>
    request(`/promotions/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getFleetBikes: () => request('/fleet-bikes'),
  createFleetBike: (body: Record<string, unknown>) =>
    request('/fleet-bikes', { method: 'POST', body: JSON.stringify(body) }),
  updateFleetBike: (id: string, body: Record<string, unknown>) =>
    request(`/fleet-bikes/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getBikeRentals: () => request('/bike-rentals'),
  updateBikeRental: (id: string, body: Record<string, unknown>) =>
    request(`/bike-rentals/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Finance, Wallets & COD
  getWallets: (params?: Record<string, string | undefined>) =>
    request(`/wallets${buildQuery(params)}`),
  adjustWallet: (walletId: string, body: { type: string; amountBdt: number; reason: string }) =>
    request(`/wallets/${walletId}/adjust`, { method: 'POST', body: JSON.stringify(body) }),
  getCodLedger: () => request('/cod-ledger'),
  settleCodLedger: (ledgerIds: string[]) =>
    request('/cod-ledger/settle', { method: 'POST', body: JSON.stringify({ ledgerIds }) }),
  getPendingPayoutChanges: () => request('/payouts/pending-changes'),
  getPayoutQueue: () => request('/payouts/queue'),
  processPayoutBatch: (body?: Record<string, unknown>) =>
    request('/payouts/process-batch', { method: 'POST', body: JSON.stringify(body || {}) }),

  // SOS, Reviews, Broadcasts & Audit Logs
  getSosIncidents: () => request('/sos'),
  updateSosIncident: (id: string, body: { status: string; notes?: string }) =>
    request(`/sos/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getReviews: () => request('/reviews'),
  deleteReview: (id: string) => request(`/reviews/${id}`, { method: 'DELETE' }),
  broadcastNotification: (body: { targetRole: string; zoneId?: string; title: string; body: string }) =>
    request('/notifications/broadcast', { method: 'POST', body: JSON.stringify(body) }),
  getAuditLogs: (params?: Record<string, string | number | undefined>) =>
    request(`/audit-logs${buildQuery(params)}`),

  // Reports
  getReportJson: (
    reportType: string,
    filters: { from?: string; to?: string; zoneId?: string } = {}
  ) => request(`/reports/${reportType}${buildQuery({ ...filters, format: 'json' })}`),

  downloadReport: async (
    reportType: string,
    format: 'csv' | 'pdf',
    filters: { from?: string; to?: string; zoneId?: string } = {}
  ): Promise<void> => {
    const token = getStoredAdminJwt();
    const qs = buildQuery({ ...filters, format });
    const response = await fetch(`${API_BASE_URL}/reports/${reportType}${qs}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    if (response.status === 401) {
      setStoredAdminJwt(null);
      onUnauthorizedCallback?.();
      throw new ApiError('Session expired or unauthorized (401)', 401);
    }

    if (!response.ok) {
      throw new ApiError(`Failed to export ${format.toUpperCase()} report`, response.status);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const ext = format === 'csv' ? 'csv' : 'pdf';
    a.download = `2Bee_${reportType}_${filters.from || 'report'}_to_${filters.to || 'latest'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
