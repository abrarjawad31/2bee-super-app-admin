import { createContext, useContext } from 'react';
import type {
  AdminSession,
  AppPricingConfig,
  AuditLogItem,
  BikeRentalItem,
  CodLedgerItem,
  FleetBikeItem,
  KycApplicant,
  MerchantItem,
  OrderItem,
  OverviewKpis,
  PayoutHoldItem,
  PromoItem,
  ReviewItem,
  RiderItem,
  SosIncidentItem,
  UserItem,
  WalletItem,
  Zone,
} from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DashboardContext = createContext<any>(null);

export interface DashboardContextValue {
  useMock: boolean;
  loadingData: boolean;
  apiError: string | null;
  refreshDashboardData: () => Promise<void>;
  BRAND: Record<string, string>;
  REPORTS_CATALOG: Array<{ id: string; name: string; models: string; summary: string }>;
  StatusBadge: React.ComponentType<{ status: string }>;
  formatBDT: (amount: number) => string;
  activeNav: string;
  setActiveNav: React.Dispatch<React.SetStateAction<string>>;
  kpis: OverviewKpis;
  zones: Zone[];
  setZones: React.Dispatch<React.SetStateAction<Zone[]>>;
  kycQueue: KycApplicant[];
  setKycQueue: React.Dispatch<React.SetStateAction<KycApplicant[]>>;
  kycTab: string;
  setKycTab: React.Dispatch<React.SetStateAction<string>>;
  selectedKyc: KycApplicant | null;
  setSelectedKyc: React.Dispatch<React.SetStateAction<KycApplicant | null>>;
  signedUrlSeconds: number;
  setSignedUrlSeconds: React.Dispatch<React.SetStateAction<number>>;
  orders: OrderItem[];
  setOrders: React.Dispatch<React.SetStateAction<OrderItem[]>>;
  orderTab: string;
  setOrderTab: React.Dispatch<React.SetStateAction<string>>;
  orderZoneFilter: string;
  setOrderZoneFilter: React.Dispatch<React.SetStateAction<string>>;
  orderPayFilter: string;
  setOrderPayFilter: React.Dispatch<React.SetStateAction<string>>;
  selectedOrder: OrderItem | null;
  setSelectedOrder: React.Dispatch<React.SetStateAction<OrderItem | null>>;
  riders: RiderItem[];
  setRiders: React.Dispatch<React.SetStateAction<RiderItem[]>>;
  merchants: MerchantItem[];
  setMerchants: React.Dispatch<React.SetStateAction<MerchantItem[]>>;
  users: UserItem[];
  pricing: AppPricingConfig;
  setPricing: React.Dispatch<React.SetStateAction<AppPricingConfig>>;
  promos: PromoItem[];
  setPromos: React.Dispatch<React.SetStateAction<PromoItem[]>>;
  fleetBikes: FleetBikeItem[];
  setFleetBikes: React.Dispatch<React.SetStateAction<FleetBikeItem[]>>;
  rentals: BikeRentalItem[];
  setRentals: React.Dispatch<React.SetStateAction<BikeRentalItem[]>>;
  wallets: WalletItem[];
  setWallets: React.Dispatch<React.SetStateAction<WalletItem[]>>;
  codLedger: CodLedgerItem[];
  setCodLedger: React.Dispatch<React.SetStateAction<CodLedgerItem[]>>;
  payoutHolds: PayoutHoldItem[];
  setPayoutHolds: React.Dispatch<React.SetStateAction<PayoutHoldItem[]>>;
  sosIncidents: SosIncidentItem[];
  setSosIncidents: React.Dispatch<React.SetStateAction<SosIncidentItem[]>>;
  reviews: ReviewItem[];
  setReviews: React.Dispatch<React.SetStateAction<ReviewItem[]>>;
  auditLogs: AuditLogItem[];
  setAuditLogs: React.Dispatch<React.SetStateAction<AuditLogItem[]>>;
  directoryTab: string;
  setDirectoryTab: React.Dispatch<React.SetStateAction<string>>;
  directorySearch: string;
  setDirectorySearch: React.Dispatch<React.SetStateAction<string>>;
  selectedMapPin: { type: 'RIDER' | 'SOS'; data: RiderItem | SosIncidentItem } | null;
  setSelectedMapPin: React.Dispatch<React.SetStateAction<{ type: 'RIDER' | 'SOS'; data: RiderItem | SosIncidentItem } | null>>;
  walletAdjustModal: WalletItem | null;
  setWalletAdjustModal: React.Dispatch<React.SetStateAction<WalletItem | null>>;
  adjustAmount: string;
  setAdjustAmount: React.Dispatch<React.SetStateAction<string>>;
  adjustType: string;
  setAdjustType: React.Dispatch<React.SetStateAction<string>>;
  adjustReason: string;
  setAdjustReason: React.Dispatch<React.SetStateAction<string>>;
  selectedCodIds: string[];
  setSelectedCodIds: React.Dispatch<React.SetStateAction<string[]>>;
  newZoneName: string;
  setNewZoneName: React.Dispatch<React.SetStateAction<string>>;
  newZoneBonus: string;
  setNewZoneBonus: React.Dispatch<React.SetStateAction<string>>;
  newPromoCode: string;
  setNewPromoCode: React.Dispatch<React.SetStateAction<string>>;
  newPromoVal: string;
  setNewPromoVal: React.Dispatch<React.SetStateAction<string>>;
  selectedReport: string;
  setSelectedReport: React.Dispatch<React.SetStateAction<string>>;
  reportZone: string;
  setReportZone: React.Dispatch<React.SetStateAction<string>>;
  reportFrom: string;
  setReportFrom: React.Dispatch<React.SetStateAction<string>>;
  reportTo: string;
  setReportTo: React.Dispatch<React.SetStateAction<string>>;
  broadcastRole: string;
  setBroadcastRole: React.Dispatch<React.SetStateAction<string>>;
  broadcastZone: string;
  setBroadcastZone: React.Dispatch<React.SetStateAction<string>>;
  broadcastTitle: string;
  setBroadcastTitle: React.Dispatch<React.SetStateAction<string>>;
  broadcastBody: string;
  setBroadcastBody: React.Dispatch<React.SetStateAction<string>>;
  notify: (message: string, tone?: 'success' | 'error') => void;
  writeAuditLog: (action: string, entityType: string, entityId: string, meta: string) => void;
  triggerTestSos: () => void;
  socketConnected: boolean;
  setSocketConnected: React.Dispatch<React.SetStateAction<boolean>>;
  soundEnabled: boolean;
  setSoundEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  showAuthModal: boolean;
  setShowAuthModal: React.Dispatch<React.SetStateAction<boolean>>;
  loginEmail: string;
  setLoginEmail: React.Dispatch<React.SetStateAction<string>>;
  loginPassword: string;
  setLoginPassword: React.Dispatch<React.SetStateAction<string>>;
  authStep: string;
  setAuthStep: React.Dispatch<React.SetStateAction<string>>;
  adminSession: AdminSession;
  setAdminSession: React.Dispatch<React.SetStateAction<AdminSession>>;
  isAuthenticated: boolean;
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>;
  handleFirebaseAdminLogin: (e: React.FormEvent, mode?: 'firebase' | 'password') => Promise<void> | void;
}

export function useDashboard(): DashboardContextValue {
  return useContext(DashboardContext);
}
