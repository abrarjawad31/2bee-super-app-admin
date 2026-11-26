export type KycDecision = 'PENDING' | 'NEEDS_CHANGES' | 'APPROVED' | 'REJECTED';
export type KycEntityType = 'RIDER' | 'PHYSICAL' | 'HOME_KITCHEN';
export type OrderVertical = 'FOOD' | 'RIDE' | 'PARCEL' | 'MULTI_SERVICE';
export type PaymentMethodType = 'COD' | 'STRIPE_SANDBOX' | 'WALLET';
export type SosStatus = 'ACTIVE' | 'INVESTIGATING' | 'RESOLVED';

export interface Zone {
  id: string;
  name: string;
  city: string;
  centerLat: number;
  centerLng: number;
  radiusKm: number;
  h3BaseIndex: string;
  rateBonusBdt: number;
  active: boolean;
  mapX?: number;
  mapY?: number;
}

export interface KycDocument {
  id: string;
  type: string;
  label: string;
  status: string;
  rejectionReason: string;
  previewBg: string;
  serial: string;
  signedUrl?: string;
}

export interface KycApplicant {
  id: string;
  entityType: KycEntityType;
  name: string;
  ownerName?: string;
  phone: string;
  zone: string;
  submittedAt: string;
  kycStatus: KycDecision;
  passcodeRule: string;
  vehicleModel?: string;
  vehicleOwnership?: string;
  frontCarrierDimensions?: string;
  frontCarrierVerified?: boolean;
  rearCarrierVerified?: boolean;
  emergencyPhone?: string;
  tradeLicenseNo?: string;
  payoutMethod?: string;
  fbPageUrl?: string;
  fbVerifyToken?: string;
  fbTokenMatched?: boolean;
  dailyOrderLimit?: number;
  dailyCutoffTime?: string;
  documents: KycDocument[];
}

export interface ChatMessageItem {
  sender: string;
  name: string;
  text: string;
  time: string;
}

export interface OrderItem {
  id: string;
  vertical: OrderVertical;
  title: string;
  customer: string;
  merchant: string;
  rider: string;
  zone: string;
  status: string;
  paymentMethod: PaymentMethodType | string;
  amountBdt: number;
  commissionBdt: number;
  pin: string;
  createdAt: string;
  isPairedBatch?: boolean;
  batchId?: string;
  timeline: string[];
  chat: ChatMessageItem[];
}

export interface RiderItem {
  id: string;
  name: string;
  phone: string;
  zone: string;
  vehicle: string;
  ownership?: string;
  isOnline: boolean;
  frontCarrierVerified: boolean;
  rearCarrierVerified?: boolean;
  multiServiceEnabled: boolean;
  rating: number;
  acceptanceRate?: number;
  completionRate: number;
  codInHandBdt: number;
  deviceId?: string;
  device: string;
  lat?: number;
  lng?: number;
  mapX?: number;
  mapY?: number;
}

export interface MerchantItem {
  id: string;
  name: string;
  type: 'PHYSICAL' | 'HOME_KITCHEN';
  owner: string;
  phone: string;
  zone: string;
  isStoreOpen: boolean;
  passcodeSet: boolean;
  dailyOrderLimit: number;
  dailyOrdersUsed: number;
  dailyCutoffTime: string;
  hygieneScore: number;
  deliveryFeeBdt: number;
  minOrderBdt?: number;
}

export interface UserItem {
  id: string;
  name: string;
  phone: string;
  activeRole: string;
  zone: string;
  totalOrders: number;
  walletBdt: number;
  joined: string;
}

export interface AppPricingConfig {
  foodCommissionRate: number;
  homeKitchenCommissionRate: number;
  foodBaseDeliveryFeeBdt: number;
  foodPackagingFeeBdt?: number;
  platformServiceFeeBdt: number;
  rideBaseFareBdt: number;
  ridePerKmBdt: number;
  parcelEcoBaseBdt: number;
  parcelExpressBaseBdt?: number;
  parcelProtectionFeeBdt: number;
  parcelFrontMaxKg: number;
  parcelFrontMaxVolCm3: number;
  payoutScheduleLabel: string;
  [key: string]: number | string | undefined;
}

export interface PromoItem {
  id: string;
  code: string;
  vertical: string;
  discountType: string;
  value: number;
  maxDiscountBdt: number;
  usedCount: number;
  active: boolean;
}

export interface FleetBikeItem {
  id: string;
  modelName: string;
  hubName: string;
  rangeKm: number;
  dailyRateBdt: number;
  weeklyRateBdt: number;
  totalQty: number;
  availableQty: number;
}

export interface BikeRentalItem {
  id: string;
  riderName: string;
  riderPhone: string;
  bikeModel: string;
  hubName: string;
  status: 'PENDING_HANDOVER' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  dayIndex: number;
  totalDays: number;
  dailyRateBdt: number;
  nextDebitAt: string;
}

export interface WalletItem {
  id: string;
  ownerName: string;
  role: string;
  phone: string;
  balanceBdt: number;
  pendingHoldBdt: number;
  codCashInHandBdt: number;
}

export interface CodLedgerItem {
  id: string;
  riderId: string;
  riderName: string;
  orderId: string;
  amountBdt: number;
  collectedAt: string;
  settled: boolean;
}

export interface PayoutHoldItem {
  id: string;
  ownerName: string;
  role: string;
  oldProvider: string;
  newProvider: string;
  requestedAt: string;
  remainingHours: number;
  pendingEffectiveAt?: string;
  status: string;
}

export interface SosIncidentItem {
  id: string;
  userName: string;
  role: string;
  phone: string;
  emergencyPhone: string;
  zone: string;
  coords: string;
  lat?: number;
  lng?: number;
  orderRef: string;
  reason: string;
  status: SosStatus;
  triggeredAt: string;
  mapX?: number;
  mapY?: number;
  notes: string;
}

export interface ReviewItem {
  id: string;
  orderId: string;
  author: string;
  target: string;
  rating: number;
  riderRating: number;
  comment: string;
  flagged: boolean;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  time: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string;
  meta: string;
}

export interface AdminSession {
  email: string;
  uid: string;
  jwtExp: string;
}

export interface OverviewKpis {
  todayGmv: number;
  netCommission: number;
  activeOrdersCount: number;
  onlineRidersCount: number;
  activeSosCount: number;
  pendingKycCount: number;
  unsettledCodTotal: number;
}
