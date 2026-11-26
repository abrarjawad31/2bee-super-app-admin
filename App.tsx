import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LayoutDashboard, ShieldCheck, Package, Users, Sliders, Bike, Wallet, AlertTriangle,
  FileBarChart2, Bell, CheckCircle2, LogOut, LogIn, Radio, Volume2, VolumeX, RefreshCw,
  Menu, X, Database, Wifi
} from 'lucide-react';
import { DashboardContext } from './context';
import {
  BRAND, formatBDT, INITIAL_ZONES, INITIAL_KYC_QUEUE, INITIAL_ORDERS, INITIAL_RIDERS,
  INITIAL_MERCHANTS, INITIAL_USERS, INITIAL_PRICING, INITIAL_PROMOS, INITIAL_FLEET,
  INITIAL_RENTALS, INITIAL_WALLETS, INITIAL_COD_LEDGER, INITIAL_PAYOUT_HOLDS,
  INITIAL_SOS, INITIAL_REVIEWS, REPORTS_CATALOG
} from './data';
import { StatusBadge } from './ui';
import {
  USE_MOCK, ADMIN_SESSION_STORAGE_KEY, isFirebaseConfigured
} from './src/lib/config';
import {
  adminApi, getStoredAdminJwt, setStoredAdminJwt, setUnauthorizedHandler
} from './src/lib/api';
import {
  loginWithFirebase, logoutFirebase, registerAdminWebPush, subscribeForegroundPush
} from './src/lib/firebase';
import { connectAdminSocket } from './src/lib/socket';
import { playSosChime } from './src/lib/audio';
import type {
  AdminSession, AppPricingConfig, AuditLogItem, BikeRentalItem, CodLedgerItem,
  FleetBikeItem, KycApplicant, MerchantItem, OrderItem, OverviewKpis, PayoutHoldItem,
  PromoItem, ReviewItem, RiderItem, SosIncidentItem, UserItem, WalletItem, Zone
} from './types';

import Overview from './pages/Overview';
import KycCenter from './pages/KycCenter';
import OrdersControl from './pages/OrdersControl';
import Directory from './pages/Directory';
import PricingZonesPromos from './pages/PricingZonesPromos';
import FleetRentals from './pages/FleetRentals';
import Finance from './pages/Finance';
import SosCenter from './pages/SosCenter';
import ReportsHub from './pages/ReportsHub';
import BroadcastsAndAudit from './pages/BroadcastsAndAudit';

function loadStoredSession(): AdminSession {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AdminSession;
  } catch {
    // ignore parse errors
  }
  return {
    email: 'admin@2bee.app',
    uid: 'fb-uid-2bee-superadmin',
    jwtExp: '8h remaining',
  };
}

export default function App() {
  const initialHasJwt = Boolean(getStoredAdminJwt());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(USE_MOCK ? true : initialHasJwt);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(USE_MOCK ? false : !initialHasJwt);
  const [loginEmail, setLoginEmail] = useState('admin@2bee.app');
  const [loginPassword, setLoginPassword] = useState(USE_MOCK ? '2BeeAdmin#2026' : '');
  const [authStep, setAuthStep] = useState<'IDLE' | 'FIREBASE_VERIFY' | 'JWT_EXCHANGE'>('IDLE');
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminSession, setAdminSession] = useState<AdminSession>(() => loadStoredSession());

  // Navigation & UI State
  const [activeNav, setActiveNav] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [socketConnected, setSocketConnected] = useState(USE_MOCK);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error'; id: number } | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Domain Data State
  const [zones, setZones] = useState<Zone[]>(USE_MOCK ? INITIAL_ZONES : []);
  const [kycQueue, setKycQueue] = useState<KycApplicant[]>(USE_MOCK ? (INITIAL_KYC_QUEUE as KycApplicant[]) : []);
  const [orders, setOrders] = useState<OrderItem[]>(USE_MOCK ? (INITIAL_ORDERS as OrderItem[]) : []);
  const [riders, setRiders] = useState<RiderItem[]>(USE_MOCK ? INITIAL_RIDERS : []);
  const [merchants, setMerchants] = useState<MerchantItem[]>(USE_MOCK ? (INITIAL_MERCHANTS as MerchantItem[]) : []);
  const [users, setUsers] = useState<UserItem[]>(USE_MOCK ? INITIAL_USERS : []);
  const [pricing, setPricing] = useState<AppPricingConfig>(INITIAL_PRICING);
  const [promos, setPromos] = useState<PromoItem[]>(USE_MOCK ? INITIAL_PROMOS : []);
  const [fleetBikes, setFleetBikes] = useState<FleetBikeItem[]>(USE_MOCK ? INITIAL_FLEET : []);
  const [rentals, setRentals] = useState<BikeRentalItem[]>(USE_MOCK ? (INITIAL_RENTALS as BikeRentalItem[]) : []);
  const [wallets, setWallets] = useState<WalletItem[]>(USE_MOCK ? INITIAL_WALLETS : []);
  const [codLedger, setCodLedger] = useState<CodLedgerItem[]>(USE_MOCK ? INITIAL_COD_LEDGER : []);
  const [payoutHolds, setPayoutHolds] = useState<PayoutHoldItem[]>(USE_MOCK ? INITIAL_PAYOUT_HOLDS : []);
  const [sosIncidents, setSosIncidents] = useState<SosIncidentItem[]>(USE_MOCK ? (INITIAL_SOS as SosIncidentItem[]) : []);
  const [reviews, setReviews] = useState<ReviewItem[]>(USE_MOCK ? INITIAL_REVIEWS : []);
  const [liveOverview, setLiveOverview] = useState<Partial<OverviewKpis> | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(
    USE_MOCK
      ? [
          { id: 'AUD-1004', time: '12:58 PM', actor: 'admin@2bee.app', action: 'JOIN_ADMIN_SOCKET_ROOM', entityType: 'SocketRoom', entityId: 'join:admin', meta: 'Verified JWT role=ADMIN' },
          { id: 'AUD-1003', time: '12:40 PM', actor: 'admin@2bee.app', action: 'APPROVE_MERCHANT_KYC', entityType: 'MerchantProfile', entityId: 'M-02', meta: 'Home Kitchen approved; 6-digit passcode setup enforced on next OTP' },
          { id: 'AUD-1002', time: '12:15 PM', actor: 'admin@2bee.app', action: 'VERIFY_FRONT_CARRIER', entityType: 'RiderProfile', entityId: 'R-11', meta: 'Carrier <= 8kg & 31,500 cm³ certified for Multi-Service' },
        ]
      : []
  );

  // Sub-views & Drawers State
  const [kycTab, setKycTab] = useState('RIDER');
  const [selectedKyc, setSelectedKyc] = useState<KycApplicant | null>(null);
  const [signedUrlSeconds, setSignedUrlSeconds] = useState(300);

  const [orderTab, setOrderTab] = useState('ALL');
  const [orderZoneFilter, setOrderZoneFilter] = useState('ALL');
  const [orderPayFilter, setOrderPayFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);

  const [directoryTab, setDirectoryTab] = useState('RIDERS');
  const [directorySearch, setDirectorySearch] = useState('');

  const [selectedMapPin, setSelectedMapPin] = useState<{ type: 'RIDER' | 'SOS'; data: RiderItem | SosIncidentItem } | null>(null);
  const [walletAdjustModal, setWalletAdjustModal] = useState<WalletItem | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('250');
  const [adjustType, setAdjustType] = useState('BONUS');
  const [adjustReason, setAdjustReason] = useState('');
  const [selectedCodIds, setSelectedCodIds] = useState<string[]>(USE_MOCK ? ['COD-881', 'COD-882'] : []);

  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneBonus, setNewZoneBonus] = useState('20');
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoVal, setNewPromoVal] = useState('40');

  const [selectedReport, setSelectedReport] = useState(REPORTS_CATALOG[0].id);
  const [reportZone, setReportZone] = useState('ALL');
  const [reportFrom, setReportFrom] = useState('2026-11-18');
  const [reportTo, setReportTo] = useState('2026-11-25');

  const [broadcastRole, setBroadcastRole] = useState('RIDER');
  const [broadcastZone, setBroadcastZone] = useState('ALL');
  const [broadcastTitle, setBroadcastTitle] = useState('Rain Surge Bonus Active in Gulshan & Banani!');
  const [broadcastBody, setBroadcastBody] = useState('Complete 3 consecutive Food or Multi-Service trips before 5 PM for +৳150 instant bonus.');

  // Helper: Show Toast
  const notify = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  // Helper: Immutable Audit Log Writer
  const writeAuditLog = useCallback(
    (action: string, entityType: string, entityId: string, meta: string) => {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setAuditLogs((prev) => [
        {
          id: `AUD-${1005 + prev.length}`,
          time: now,
          actor: adminSession.email,
          action,
          entityType,
          entityId,
          meta,
        },
        ...prev,
      ]);
    },
    [adminSession.email]
  );

  // Register 401 Unauthorized handler
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setIsAuthenticated(false);
      setSocketConnected(false);
      setShowAuthModal(true);
      setAuthError('Your Admin JWT session expired. Please sign in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  // Hydrate all live data when VITE_USE_MOCK=false & authenticated
  const refreshDashboardData = useCallback(async () => {
    if (USE_MOCK || !isAuthenticated) return;
    setLoadingData(true);
    setApiError(null);

    try {
      const results = await Promise.allSettled([
        adminApi.getOverview(),
        adminApi.getPendingKyc(),
        adminApi.getZones(),
        adminApi.getRiders(),
        adminApi.getMerchants(),
        adminApi.getUsers(),
        adminApi.getFoodOrders(),
        adminApi.getRides(),
        adminApi.getParcels(),
        adminApi.getMultiServiceBatches(),
        adminApi.getPricing(),
        adminApi.getPromotions(),
        adminApi.getFleetBikes(),
        adminApi.getBikeRentals(),
        adminApi.getWallets(),
        adminApi.getCodLedger(),
        adminApi.getPendingPayoutChanges(),
        adminApi.getSosIncidents(),
        adminApi.getReviews(),
        adminApi.getAuditLogs(),
      ]);

      const unwrap = <T,>(res: PromiseSettledResult<unknown>): T | null =>
        res.status === 'fulfilled' ? (res.value as T) : null;

      const overview = unwrap<Partial<OverviewKpis>>(results[0]);
      if (overview) setLiveOverview(overview);

      const pendingKyc = unwrap<{ riders?: KycApplicant[]; merchants?: KycApplicant[] }>(results[1]);
      if (pendingKyc) {
        setKycQueue([...(pendingKyc.riders || []), ...(pendingKyc.merchants || [])]);
      }

      const zonesRes = unwrap<Zone[] | { zones?: Zone[] }>(results[2]);
      if (zonesRes) setZones(Array.isArray(zonesRes) ? zonesRes : zonesRes.zones || []);

      const ridersRes = unwrap<RiderItem[] | { riders?: RiderItem[] }>(results[3]);
      if (ridersRes) setRiders(Array.isArray(ridersRes) ? ridersRes : ridersRes.riders || []);

      const merchantsRes = unwrap<MerchantItem[] | { merchants?: MerchantItem[] }>(results[4]);
      if (merchantsRes) setMerchants(Array.isArray(merchantsRes) ? merchantsRes : merchantsRes.merchants || []);

      const usersRes = unwrap<UserItem[] | { users?: UserItem[] }>(results[5]);
      if (usersRes) setUsers(Array.isArray(usersRes) ? usersRes : usersRes.users || []);

      const foodOrders = unwrap<OrderItem[] | { orders?: OrderItem[] }>(results[6]);
      const rides = unwrap<OrderItem[] | { rides?: OrderItem[] }>(results[7]);
      const parcels = unwrap<OrderItem[] | { parcels?: OrderItem[] }>(results[8]);
      const batches = unwrap<OrderItem[] | { batches?: OrderItem[] }>(results[9]);
      const combinedOrders: OrderItem[] = [
        ...(Array.isArray(foodOrders) ? foodOrders : foodOrders?.orders || []),
        ...(Array.isArray(rides) ? rides : rides?.rides || []),
        ...(Array.isArray(parcels) ? parcels : parcels?.parcels || []),
        ...(Array.isArray(batches) ? batches : batches?.batches || []),
      ];
      if (combinedOrders.length > 0) setOrders(combinedOrders);

      const pricingRes = unwrap<AppPricingConfig>(results[10]);
      if (pricingRes) setPricing(pricingRes);

      const promosRes = unwrap<PromoItem[] | { promotions?: PromoItem[] }>(results[11]);
      if (promosRes) setPromos(Array.isArray(promosRes) ? promosRes : promosRes.promotions || []);

      const fleetRes = unwrap<FleetBikeItem[] | { bikes?: FleetBikeItem[] }>(results[12]);
      if (fleetRes) setFleetBikes(Array.isArray(fleetRes) ? fleetRes : fleetRes.bikes || []);

      const rentalsRes = unwrap<BikeRentalItem[] | { rentals?: BikeRentalItem[] }>(results[13]);
      if (rentalsRes) setRentals(Array.isArray(rentalsRes) ? rentalsRes : rentalsRes.rentals || []);

      const walletsRes = unwrap<WalletItem[] | { wallets?: WalletItem[] }>(results[14]);
      if (walletsRes) setWallets(Array.isArray(walletsRes) ? walletsRes : walletsRes.wallets || []);

      const codRes = unwrap<CodLedgerItem[] | { items?: CodLedgerItem[] }>(results[15]);
      if (codRes) setCodLedger(Array.isArray(codRes) ? codRes : codRes.items || []);

      const holdsRes = unwrap<PayoutHoldItem[] | { holds?: PayoutHoldItem[] }>(results[16]);
      if (holdsRes) setPayoutHolds(Array.isArray(holdsRes) ? holdsRes : holdsRes.holds || []);

      const sosRes = unwrap<SosIncidentItem[] | { incidents?: SosIncidentItem[] }>(results[17]);
      if (sosRes) setSosIncidents(Array.isArray(sosRes) ? sosRes : sosRes.incidents || []);

      const reviewsRes = unwrap<ReviewItem[] | { reviews?: ReviewItem[] }>(results[18]);
      if (reviewsRes) setReviews(Array.isArray(reviewsRes) ? reviewsRes : reviewsRes.reviews || []);

      const auditRes = unwrap<AuditLogItem[] | { logs?: AuditLogItem[] }>(results[19]);
      if (auditRes) setAuditLogs(Array.isArray(auditRes) ? auditRes : auditRes.logs || []);

      const failedCount = results.filter((r) => r.status === 'rejected').length;
      if (failedCount === results.length) {
        setApiError('Unable to reach the 2Bee Express backend. Verify VITE_API_BASE_URL is running.');
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to load live dashboard data');
    } finally {
      setLoadingData(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!USE_MOCK && isAuthenticated) {
      refreshDashboardData();
    }
  }, [isAuthenticated, refreshDashboardData]);

  // Real Socket.IO connection (live mode) OR Rider GPS Simulation (mock mode)
  useEffect(() => {
    if (USE_MOCK) {
      if (!socketConnected) return;
      const interval = setInterval(() => {
        setRiders((prev) =>
          prev.map((r) => {
            if (!r.isOnline) return r;
            const dLat = (Math.random() - 0.5) * 0.004;
            const dLng = (Math.random() - 0.5) * 0.004;
            const dx = (Math.random() - 0.5) * 3.2;
            const dy = (Math.random() - 0.5) * 3.2;
            return {
              ...r,
              lat: Number(((r.lat ?? 23.7925) + dLat).toFixed(5)),
              lng: Number(((r.lng ?? 90.4078) + dLng).toFixed(5)),
              mapX: Math.max(12, Math.min(88, Number(((r.mapX ?? 50) + dx).toFixed(1)))),
              mapY: Math.max(12, Math.min(86, Number(((r.mapY ?? 50) + dy).toFixed(1)))),
            };
          })
        );
      }, 3500);
      return () => clearInterval(interval);
    }

    if (!isAuthenticated) return;
    const jwt = getStoredAdminJwt();
    const socket = connectAdminSocket(jwt, {
      onConnect: () => setSocketConnected(true),
      onDisconnect: () => setSocketConnected(false),
      onSosNew: (payload) => {
        const incident = payload as SosIncidentItem;
        setSosIncidents((prev) => [incident, ...prev]);
        if (soundEnabled) playSosChime();
        notify(`URGENT SOS ALERT: ${incident.userName} in ${incident.zone}!`, 'error');
      },
      onKycSubmitted: (payload) => {
        const applicant = payload as KycApplicant;
        setKycQueue((prev) => [applicant, ...prev]);
        notify(`New KYC submitted: ${applicant.name}`);
      },
      onOrderUpdated: (payload) => {
        const updated = payload as OrderItem;
        setOrders((prev) => {
          const exists = prev.some((o) => o.id === updated.id);
          return exists ? prev.map((o) => (o.id === updated.id ? updated : o)) : [updated, ...prev];
        });
      },
      onRiderLocation: ({ riderId, lat, lng, isOnline }) => {
        setRiders((prev) =>
          prev.map((r) =>
            r.id === riderId ? { ...r, lat, lng, isOnline: isOnline ?? r.isOnline } : r
          )
        );
      },
    });

    return () => {
      socket?.disconnect();
    };
  }, [isAuthenticated, socketConnected, soundEnabled, notify]);

  // Register FCM Web Push when live + Firebase configured
  useEffect(() => {
    if (USE_MOCK || !isAuthenticated || !isFirebaseConfigured) return;
    let unsub: (() => void) | undefined;

    registerAdminWebPush((token) => adminApi.registerFcmToken(token)).catch(() => {
      // Permission denied or unsupported browser
    });

    subscribeForegroundPush((msg) => {
      if (soundEnabled) playSosChime();
      notify(`${msg.title || '2Bee Alert'}: ${msg.body || ''}`, 'error');
    }).then((fn) => {
      unsub = fn;
    });

    return () => {
      unsub?.();
    };
  }, [isAuthenticated, soundEnabled, notify]);

  // Signed URL 300s TTL Countdown when inspecting KYC documents
  useEffect(() => {
    if (!selectedKyc) return;
    setSignedUrlSeconds(300);
    const timer = setInterval(() => {
      setSignedUrlSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [selectedKyc?.id]);

  // Firebase Email/Password -> Backend JWT Sign-In (or Dev Password fallback)
  const handleFirebaseAdminLogin = async (
    e: React.FormEvent,
    mode: 'firebase' | 'password' = 'firebase'
  ) => {
    e.preventDefault();
    setAuthError(null);

    if (USE_MOCK) {
      setAuthStep('FIREBASE_VERIFY');
      setTimeout(() => {
        setAuthStep('JWT_EXCHANGE');
        setTimeout(() => {
          const session: AdminSession = {
            email: loginEmail,
            uid: 'fb-uid-2bee-live',
            jwtExp: '8h 00m',
          };
          setIsAuthenticated(true);
          setShowAuthModal(false);
          setAuthStep('IDLE');
          setAdminSession(session);
          writeAuditLog('ADMIN_FIREBASE_JWT_LOGIN', 'AdminAuth', loginEmail, 'Simulated Firebase ID token -> 8h Admin JWT');
          notify(`Signed in as ${loginEmail} via Firebase Auth → Backend JWT (Mock)`);
        }, 450);
      }, 450);
      return;
    }

    try {
      let authRes: { token: string; expiresIn?: string; admin?: { uid?: string; email?: string } };
      let uid = 'admin-local';
      let email = loginEmail;

      if (mode === 'firebase' && isFirebaseConfigured) {
        setAuthStep('FIREBASE_VERIFY');
        const fbCred = await loginWithFirebase(loginEmail, loginPassword);
        uid = fbCred.uid;
        email = fbCred.email;
        setAuthStep('JWT_EXCHANGE');
        authRes = await adminApi.loginWithFirebaseToken(fbCred.idToken);
      } else {
        setAuthStep('JWT_EXCHANGE');
        authRes = await adminApi.loginWithPassword(loginEmail, loginPassword);
        uid = authRes.admin?.uid || uid;
        email = authRes.admin?.email || email;
      }

      setStoredAdminJwt(authRes.token);
      const session: AdminSession = {
        email,
        uid,
        jwtExp: authRes.expiresIn || '8h',
      };
      localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
      setAdminSession(session);
      setIsAuthenticated(true);
      setShowAuthModal(false);
      setAuthStep('IDLE');
      notify(`Signed in as ${email} — Admin JWT active`);
    } catch (err) {
      setAuthStep('IDLE');
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  const handleAdminLogout = async () => {
    if (!USE_MOCK) {
      await logoutFirebase().catch(() => {});
      setStoredAdminJwt(null);
      localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    }
    writeAuditLog('ADMIN_LOGOUT', 'AdminAuth', adminSession.email, 'Admin signed out');
    setIsAuthenticated(false);
    setSocketConnected(false);
    setShowAuthModal(true);
    notify(`Signed out ${adminSession.email}`);
  };

  // Trigger Simulated Real-Time SOS Incident
  const triggerTestSos = () => {
    const newSos: SosIncidentItem = {
      id: `SOS-${Math.floor(902 + Math.random() * 90)}`,
      userName: 'Sabbir Hossain (Rider R-04)',
      role: 'RIDER',
      phone: '+8801711-102938',
      emergencyPhone: '+8801712-887766 (Father - Abdul Karim)',
      zone: 'Banani & DOHS',
      coords: '23.7941° N, 90.4048° E (Road 11 Bridge)',
      lat: 23.7941,
      lng: 90.4048,
      orderRef: 'Food Order FD-90482',
      reason: 'Emergency SOS button pressed during COD delivery',
      status: 'ACTIVE',
      triggeredAt: 'Just now',
      mapX: 55,
      mapY: 38,
      notes: '',
    };
    setSosIncidents((prev) => [newSos, ...prev]);
    if (soundEnabled) playSosChime();
    writeAuditLog('SOCKET_SOS_RECEIVED', 'SosIncident', newSos.id, `High-priority FCM + Socket alert in ${newSos.zone}`);
    notify(`URGENT SOS ALERT: ${newSos.userName} in ${newSos.zone}!`, 'error');
  };

  // Computed KPI Metrics
  const kpis: OverviewKpis = useMemo(() => {
    const activeSosCount = liveOverview?.activeSosCount ?? sosIncidents.filter((s) => s.status !== 'RESOLVED').length;
    const onlineRidersCount = liveOverview?.onlineRidersCount ?? riders.filter((r) => r.isOnline).length;
    const pendingKycCount = liveOverview?.pendingKycCount ?? kycQueue.filter((k) => k.kycStatus !== 'APPROVED').length;
    const unsettledCodTotal =
      liveOverview?.unsettledCodTotal ?? codLedger.filter((c) => !c.settled).reduce((acc, c) => acc + c.amountBdt, 0);
    return {
      todayGmv: liveOverview?.todayGmv ?? (USE_MOCK ? 284650 : 0),
      netCommission: liveOverview?.netCommission ?? (USE_MOCK ? 46820 : 0),
      activeOrdersCount: liveOverview?.activeOrdersCount ?? orders.length,
      onlineRidersCount,
      activeSosCount,
      pendingKycCount,
      unsettledCodTotal,
    };
  }, [liveOverview, sosIncidents, riders, kycQueue, codLedger, orders]);

  // Navigation Items
  const navItems = [
    { id: 'overview', label: 'Overview & Live Radar', icon: LayoutDashboard },
    { id: 'kyc', label: 'KYC Verification', icon: ShieldCheck, badge: kpis.pendingKycCount, badgeTone: 'warn' },
    { id: 'orders', label: 'Orders & Dispatch', icon: Package, badge: orders.length },
    { id: 'directory', label: 'Users, Riders & Stores', icon: Users },
    { id: 'pricing', label: 'Pricing, Zones & Promos', icon: Sliders },
    { id: 'fleet', label: 'EV Fleet & Rentals', icon: Bike },
    { id: 'finance', label: 'Finance, Wallets & COD', icon: Wallet },
    { id: 'sos', label: 'SOS Safety Center', icon: AlertTriangle, badge: kpis.activeSosCount, badgeTone: 'error' },
    { id: 'reports', label: 'Reports & Exports', icon: FileBarChart2 },
    { id: 'broadcasts', label: 'Broadcasts & Audit Log', icon: Bell },
  ];

  const dashboardValue = {
    useMock: USE_MOCK,
    loadingData,
    apiError,
    refreshDashboardData,
    BRAND,
    REPORTS_CATALOG,
    StatusBadge,
    formatBDT,
    activeNav,
    setActiveNav,
    kpis,
    zones,
    setZones,
    kycQueue,
    setKycQueue,
    kycTab,
    setKycTab,
    selectedKyc,
    setSelectedKyc,
    signedUrlSeconds,
    setSignedUrlSeconds,
    orders,
    setOrders,
    orderTab,
    setOrderTab,
    orderZoneFilter,
    setOrderZoneFilter,
    orderPayFilter,
    setOrderPayFilter,
    selectedOrder,
    setSelectedOrder,
    riders,
    setRiders,
    merchants,
    setMerchants,
    users,
    pricing,
    setPricing,
    promos,
    setPromos,
    fleetBikes,
    setFleetBikes,
    rentals,
    setRentals,
    wallets,
    setWallets,
    codLedger,
    setCodLedger,
    payoutHolds,
    setPayoutHolds,
    sosIncidents,
    setSosIncidents,
    reviews,
    setReviews,
    auditLogs,
    setAuditLogs,
    directoryTab,
    setDirectoryTab,
    directorySearch,
    setDirectorySearch,
    selectedMapPin,
    setSelectedMapPin,
    walletAdjustModal,
    setWalletAdjustModal,
    adjustAmount,
    setAdjustAmount,
    adjustType,
    setAdjustType,
    adjustReason,
    setAdjustReason,
    selectedCodIds,
    setSelectedCodIds,
    newZoneName,
    setNewZoneName,
    newZoneBonus,
    setNewZoneBonus,
    newPromoCode,
    setNewPromoCode,
    newPromoVal,
    setNewPromoVal,
    selectedReport,
    setSelectedReport,
    reportZone,
    setReportZone,
    reportFrom,
    setReportFrom,
    reportTo,
    setReportTo,
    broadcastRole,
    setBroadcastRole,
    broadcastZone,
    setBroadcastZone,
    broadcastTitle,
    setBroadcastTitle,
    broadcastBody,
    setBroadcastBody,
    notify,
    writeAuditLog,
    triggerTestSos,
    socketConnected,
    setSocketConnected,
    soundEnabled,
    setSoundEnabled,
    mobileMenuOpen,
    setMobileMenuOpen,
    showAuthModal,
    setShowAuthModal,
    loginEmail,
    setLoginEmail,
    loginPassword,
    setLoginPassword,
    authStep,
    setAuthStep,
    adminSession,
    setAdminSession,
    isAuthenticated,
    setIsAuthenticated,
    handleFirebaseAdminLogin,
  };

  return (
    <DashboardContext.Provider value={dashboardValue}>
      <div style={{ backgroundColor: BRAND.bgPage, color: BRAND.textPrimary }} className="min-h-screen flex flex-col lg:flex-row font-sans">
        {/* Toast Notification Banner */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold flex items-center gap-2.5 transition-all ${
              toast.tone === 'error'
                ? 'bg-[#E53935] text-white border-red-700'
                : 'bg-[#0E1310] text-white border-[#00C853]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-[#00C853] shrink-0" />
            <span>{toast.message}</span>
          </div>
        )}

        {/* Obsidian Left Navigation Rail (#0E1310) */}
        <aside
          style={{ backgroundColor: BRAND.obsidian }}
          className={`fixed inset-y-0 left-0 z-40 w-68 text-white flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            {/* Brand Header */}
            <div className="px-5 py-5 border-b border-[#171F1B] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#00C853] text-[#0A110D] flex items-center justify-center font-black text-base shadow-md">
                  2B
                </div>
                <div>
                  <div className="font-extrabold text-sm tracking-tight text-white">2Bee Super-App</div>
                  <div className="text-[11px] text-[#00C853] font-semibold">Dhaka Ops Control</div>
                </div>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 10 Operational Modules */}
            <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-190px)]">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                      isActive
                        ? 'bg-[#00C853] text-[#0A110D] font-bold shadow-sm'
                        : 'text-slate-300 hover:bg-[#171F1B] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#0A110D]' : 'text-[#00C853]'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-[#0E1310] text-white'
                            : item.badgeTone === 'error'
                            ? 'bg-[#E53935] text-white'
                            : 'bg-[#171F1B] text-[#00C853]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Firebase / API Status Card */}
          <div className="p-4 border-t border-[#171F1B]">
            <div style={{ backgroundColor: BRAND.obsidianCard }} className="p-3 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 flex items-center gap-1">
                  {USE_MOCK ? <Database className="w-3 h-3 text-[#00C853]" /> : <Wifi className="w-3 h-3 text-[#00C853]" />}
                  {USE_MOCK ? 'Mock Mode' : 'Live Express'}
                </span>
                <span className="text-[#00C853] font-mono font-bold">/api/v1/admin/*</span>
              </div>
              <button
                onClick={() => setShowAuthModal(true)}
                className="w-full py-1.5 rounded-lg bg-[#0E1310] hover:bg-black text-xs font-semibold text-slate-200 border border-slate-800 flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5 text-[#00C853]" /> Firebase Auth / JWT Modal
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header Bar */}
          <header className="bg-white border-b border-[#E2EBE5] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-[#E2EBE5] text-[#0A110D]"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Socket.IO Room Status Pill */}
              <button
                onClick={() => USE_MOCK && setSocketConnected(!socketConnected)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  socketConnected
                    ? 'bg-[#EDF4F0] text-[#007A33] border-[#00C853]/40'
                    : 'bg-[#FCD8D4] text-[#E53935] border-[#E53935]/40'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${socketConnected ? 'bg-[#00C853] animate-pulse' : 'bg-[#E53935]'}`} />
                {socketConnected ? 'Connected: join:admin' : 'Socket Disconnected'}
              </button>

              <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#F6F8F7] border border-[#E2EBE5] text-[#334155]">
                {USE_MOCK ? 'VITE_USE_MOCK=true' : 'LIVE BACKEND'}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {!USE_MOCK && (
                <button
                  onClick={refreshDashboardData}
                  disabled={loadingData}
                  className="p-2 rounded-xl border border-[#E2EBE5] text-[#334155] hover:bg-[#EDF4F0]"
                  title="Refresh Live Data"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin text-[#00C853]' : ''}`} />
                </button>
              )}

              {USE_MOCK && (
                <button
                  onClick={triggerTestSos}
                  className="px-3 py-1.5 rounded-xl bg-[#FCD8D4] hover:bg-[#E53935] hover:text-white text-[#E53935] font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> Simulate SOS
                </button>
              )}

              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-xl border border-[#E2EBE5] text-[#334155] hover:bg-[#EDF4F0]"
                title={soundEnabled ? 'SOS Chime Enabled' : 'SOS Chime Muted'}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-[#007A33]" /> : <VolumeX className="w-4 h-4 text-[#64748B]" />}
              </button>

              {/* Admin Profile Pill */}
              <button
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-xl bg-[#F6F8F7] border border-[#E2EBE5] hover:border-[#00C853] text-left"
              >
                <div className="w-7 h-7 rounded-lg bg-[#0E1310] text-[#00C853] font-bold text-xs flex items-center justify-center">
                  AD
                </div>
                <div className="hidden sm:block">
                  <div className="text-xs font-bold text-[#0A110D]">{adminSession.email}</div>
                  <div className="text-[10px] text-[#007A33] font-semibold">JWT {adminSession.jwtExp}</div>
                </div>
              </button>
              <button
                type="button"
                onClick={handleAdminLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2EBE5] text-xs font-bold text-[#334155] hover:bg-[#FCD8D4] hover:text-[#E53935] hover:border-[#E53935]/40 transition"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </div>
          </header>

          {/* Live API Error Banner */}
          {apiError && !USE_MOCK && (
            <div className="bg-[#FCF8E0] border-b border-[#9A5B00]/30 text-[#9A5B00] px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs font-semibold">
              <span>{apiError}</span>
              <button onClick={refreshDashboardData} className="px-3 py-1 rounded-lg bg-[#9A5B00] text-white font-bold">
                Retry
              </button>
            </div>
          )}

          {/* Urgent Active SOS Global Strip */}
          {kpis.activeSosCount > 0 && activeNav !== 'sos' && (
            <div className="bg-[#E53935] text-white px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <Radio className="w-4 h-4 animate-ping" />
                <span>
                  URGENT SOS ({kpis.activeSosCount} Active): {sosIncidents.find((s) => s.status !== 'RESOLVED')?.userName} — {sosIncidents.find((s) => s.status !== 'RESOLVED')?.coords}
                </span>
              </div>
              <button
                onClick={() => setActiveNav('sos')}
                className="px-3 py-1 rounded-lg bg-white text-[#E53935] font-extrabold text-xs"
              >
                Respond Now &rarr;
              </button>
            </div>
          )}

          {/* Active Module Workspace */}
          <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
            {activeNav === 'overview' && <Overview />}
            {activeNav === 'kyc' && <KycCenter />}
            {activeNav === 'orders' && <OrdersControl />}
            {activeNav === 'directory' && <Directory />}
            {activeNav === 'pricing' && <PricingZonesPromos />}
            {activeNav === 'fleet' && <FleetRentals />}
            {activeNav === 'finance' && <Finance />}
            {activeNav === 'sos' && <SosCenter />}
            {activeNav === 'reports' && <ReportsHub />}
            {activeNav === 'broadcasts' && <BroadcastsAndAudit />}
          </main>
        </div>

        {/* Firebase Email/Password -> Backend JWT Auth Modal */}
        {showAuthModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#E2EBE5]">
              <div style={{ backgroundColor: BRAND.obsidian }} className="p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded bg-[#00C853] text-[#0A110D] font-extrabold text-[10px]">
                    {USE_MOCK ? 'MOCK MODE · FIREBASE AUTH' : 'FIREBASE AUTH → EXPRESS JWT'}
                  </span>
                  {isAuthenticated && (
                    <button onClick={() => setShowAuthModal(false)} className="text-slate-400 hover:text-white">
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
                <h3 className="text-lg font-bold mt-3">2Bee Admin Control Sign-In</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Authenticates via Firebase Email/Password, verifies allowlist on <code className="text-[#00C853]">POST /api/v1/admin/auth/firebase</code>, and issues an 8h Admin JWT.
                </p>
              </div>

              <form onSubmit={(e) => handleFirebaseAdminLogin(e, isFirebaseConfigured ? 'firebase' : 'password')} className="p-6 space-y-4 text-xs">
                {authError && (
                  <div className="p-3 rounded-xl bg-[#FCD8D4] text-[#E53935] font-semibold">
                    {authError}
                  </div>
                )}

                <div>
                  <label className="block font-bold text-[#334155] mb-1">Admin Email (Allowlisted)</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EBE5] font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#334155] mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EBE5] font-mono"
                  />
                </div>

                {authStep !== 'IDLE' && (
                  <div className="p-3 rounded-xl bg-[#EDF4F0] text-[#007A33] font-semibold flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>
                      {authStep === 'FIREBASE_VERIFY'
                        ? 'Step 1/2: Verifying Firebase ID Token...'
                        : 'Step 2/2: Exchanging for signed 2Bee Admin JWT...'}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  {isAuthenticated && (
                    <button type="button" onClick={() => setShowAuthModal(false)} className="px-4 py-2.5 rounded-xl font-semibold text-[#64748B]">
                      Continue
                    </button>
                  )}
                  {!USE_MOCK && isFirebaseConfigured && (
                    <button
                      type="button"
                      disabled={authStep !== 'IDLE'}
                      onClick={(e) => handleFirebaseAdminLogin(e, 'password')}
                      className="px-4 py-2.5 rounded-xl border border-[#E2EBE5] font-bold text-[#334155] hover:bg-[#F6F8F7]"
                    >
                      Dev Password Login
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={authStep !== 'IDLE'}
                    className="px-5 py-2.5 rounded-xl bg-[#00C853] hover:bg-[#00A844] text-[#0A110D] font-bold shadow-sm"
                  >
                    {USE_MOCK ? 'Enter Demo Workspace' : 'Sign In & Mint JWT'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardContext.Provider>
  );
}
