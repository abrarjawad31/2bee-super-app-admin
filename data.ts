// ============================================================================
// 2BEE BRAND TOKENS & CONSTANTS
// ============================================================================
export const BRAND = {
  obsidian: '#0E1310',
  obsidianCard: '#171F1B',
  bgPage: '#F6F8F7',
  cardSurface: '#FFFFFF',
  surfaceTonal: '#EDF4F0',
  borderSoft: '#E2EBE5',
  emerald: '#00C853',
  primaryDark: '#007A33',
  primaryAccent: '#00A844',
  textPrimary: '#0A110D',
  textSecondary: '#334155',
  textMuted: '#64748B',
  warnText: '#9A5B00',
  warnBg: '#FCF8E0',
  errorText: '#E53935',
  errorBg: '#FCD8D4',
  successText: '#007A33',
  successBg: '#EDF4F0',
};

export const formatBDT = (amount: number) => {
  const num = Number(amount || 0);
  return `৳${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

// INITIAL REALISTIC DHAKA / 2BEE DATASET
// ============================================================================
export const INITIAL_ZONES = [
  { id: 'zn-gulshan', name: 'Gulshan 1 & 2', city: 'Dhaka', centerLat: 23.7925, centerLng: 90.4078, radiusKm: 3.2, h3BaseIndex: '883d824281fffff', rateBonusBdt: 25, active: true, mapX: 62, mapY: 38 },
  { id: 'zn-banani', name: 'Banani & DOHS', city: 'Dhaka', centerLat: 23.7937, centerLng: 90.4066, radiusKm: 2.5, h3BaseIndex: '883d824289fffff', rateBonusBdt: 20, active: true, mapX: 54, mapY: 36 },
  { id: 'zn-dhanmondi', name: 'Dhanmondi', city: 'Dhaka', centerLat: 23.7461, centerLng: 90.3742, radiusKm: 3.0, h3BaseIndex: '883d8240c5fffff', rateBonusBdt: 15, active: true, mapX: 36, mapY: 64 },
  { id: 'zn-uttara', name: 'Uttara Sector 1-14', city: 'Dhaka', centerLat: 23.8759, centerLng: 90.3795, radiusKm: 4.5, h3BaseIndex: '883d824631fffff', rateBonusBdt: 30, active: true, mapX: 46, mapY: 14 },
  { id: 'zn-mirpur', name: 'Mirpur 10 & Pallabi', city: 'Dhaka', centerLat: 23.8069, centerLng: 90.3687, radiusKm: 3.8, h3BaseIndex: '883d824719fffff', rateBonusBdt: 15, active: true, mapX: 30, mapY: 34 },
  { id: 'zn-motijheel', name: 'Motijheel & Paltan', city: 'Dhaka', centerLat: 23.7330, centerLng: 90.4172, radiusKm: 2.8, h3BaseIndex: '883d8241b3fffff', rateBonusBdt: 20, active: true, mapX: 66, mapY: 74 },
];

export const INITIAL_KYC_QUEUE = [
  {
    id: 'kyc-r-101',
    entityType: 'RIDER',
    name: 'Tanvir Ahmed Chowdhury',
    phone: '+8801712-448910',
    zone: 'Banani & DOHS',
    submittedAt: '18 mins ago',
    kycStatus: 'PENDING',
    passcodeRule: '4-digit passcode created at Step 8',
    vehicleModel: 'Glafit GFR-02 Hybrid EV',
    vehicleOwnership: 'FLEET_RENTAL',
    frontCarrierDimensions: '35cm × 30cm × 28cm (29,400 cm³ · Max 8kg)',
    frontCarrierVerified: true,
    rearCarrierVerified: true,
    emergencyPhone: '+8801819-992011',
    documents: [
      { id: 'doc-1', type: 'NID_FRONT', label: 'Smart NID (Front)', status: 'PENDING', rejectionReason: '', previewBg: '#1E293B', serial: 'NID-199647281904' },
      { id: 'doc-2', type: 'NID_BACK', label: 'Smart NID (Back)', status: 'PENDING', rejectionReason: '', previewBg: '#273549', serial: 'Dhaka North · Ward 19' },
      { id: 'doc-3', type: 'LICENSE_FRONT', label: 'BRTA E-Bike Permit', status: 'PENDING', rejectionReason: '', previewBg: '#143627', serial: 'DK-EV-882910' },
      { id: 'doc-4', type: 'CARRIER_PHOTO', label: 'Front Carrier Rack Proof', status: 'PENDING', rejectionReason: '', previewBg: '#1B3A2F', serial: 'Verified <= 31,500 cm³' },
    ],
  },
  {
    id: 'kyc-r-102',
    entityType: 'RIDER',
    name: 'Md. Rakibul Islam',
    phone: '+8801911-302944',
    zone: 'Dhanmondi',
    submittedAt: '1 hr ago',
    kycStatus: 'NEEDS_CHANGES',
    passcodeRule: '4-digit passcode created at Step 8',
    vehicleModel: 'Akij Duronto Electric',
    vehicleOwnership: 'OWNED',
    frontCarrierDimensions: '32cm × 28cm × 26cm (23,296 cm³ · Max 8kg)',
    frontCarrierVerified: false,
    rearCarrierVerified: true,
    emergencyPhone: '+8801715-882100',
    documents: [
      { id: 'doc-5', type: 'NID_FRONT', label: 'Smart NID (Front)', status: 'APPROVED', rejectionReason: '', previewBg: '#1E293B', serial: 'NID-199826109482' },
      { id: 'doc-6', type: 'SELFIE', label: 'Live Helmet & Face Selfie', status: 'NEEDS_CHANGES', rejectionReason: 'Glare on visor; please retake without helmet visor down.', previewBg: '#3B2322', serial: 'Liveness 94%' },
    ],
  },
  {
    id: 'kyc-m-201',
    entityType: 'PHYSICAL',
    name: 'Sultan’s Kacchi & Tehari Ghar',
    ownerName: 'Haji Mahmudul Hasan',
    phone: '+8801711-552019',
    zone: 'Gulshan 1 & 2',
    submittedAt: '32 mins ago',
    kycStatus: 'PENDING',
    passcodeRule: 'No passcode set yet — forced 6-digit setup upon first OTP login after approval',
    tradeLicenseNo: 'TRAD/DNCC/049281/2026',
    payoutMethod: 'BANK_BEFTN (City Bank · Gulshan Br)',
    documents: [
      { id: 'doc-7', type: 'TRADE_LICENSE', label: 'DNCC Trade License 2026', status: 'PENDING', rejectionReason: '', previewBg: '#16302B', serial: 'TRAD/DNCC/049281/2026' },
      { id: 'doc-8', type: 'NID_FRONT', label: 'Proprietor NID', status: 'PENDING', rejectionReason: '', previewBg: '#1E293B', serial: 'NID-197945019283' },
      { id: 'doc-9', type: 'STOREFRONT', label: 'Storefront & Kitchen Hygiene', status: 'PENDING', rejectionReason: '', previewBg: '#1E3A2F', serial: 'Road 45, Gulshan 2' },
    ],
  },
  {
    id: 'kyc-m-202',
    entityType: 'HOME_KITCHEN',
    name: 'Nadia’s Homemade Pitha & Bhorta',
    ownerName: 'Nadia Sultana',
    phone: '+8801841-771209',
    zone: 'Uttara Sector 1-14',
    submittedAt: '45 mins ago',
    kycStatus: 'PENDING',
    passcodeRule: 'No passcode set yet — forced 6-digit setup upon first OTP login after approval',
    fbPageUrl: 'https://facebook.com/nadiashomemadekitchen.bd',
    fbVerifyToken: '2BEE-HK-9482-UTT',
    fbTokenMatched: true,
    dailyOrderLimit: 25,
    dailyCutoffTime: '20:30',
    documents: [
      { id: 'doc-10', type: 'NID_FRONT', label: 'Home Chef Smart NID', status: 'PENDING', rejectionReason: '', previewBg: '#1E293B', serial: 'NID-199255019284' },
      { id: 'doc-11', type: 'KITCHEN_PHOTO', label: 'Home Kitchen Prep Area', status: 'PENDING', rejectionReason: '', previewBg: '#18382B', serial: 'Sector 7, Uttara' },
      { id: 'doc-12', type: 'DISH_SAMPLE', label: 'Packaged Dish Hygiene Sample', status: 'PENDING', rejectionReason: '', previewBg: '#233B2E', serial: 'Food-grade foil containers' },
    ],
  },
];

export const INITIAL_ORDERS = [
  {
    id: 'FD-90482',
    vertical: 'FOOD',
    title: 'Kacchi Biryani Platter × 2, Borhani',
    customer: 'Farhan Sadik (+8801713-901122)',
    merchant: 'Kacchi Bhai — Banani',
    rider: 'Sabbir Hossain (R-04)',
    zone: 'Banani & DOHS',
    status: 'OUT_FOR_DELIVERY',
    paymentMethod: 'COD',
    amountBdt: 1180,
    commissionBdt: 212,
    pin: '4829',
    createdAt: '12:41 PM',
    timeline: ['12:41 PM Order Placed (COD)', '12:43 PM Merchant Accepted', '12:56 PM Rider Picked Up (PIN 4829)', '01:04 PM En route to House 18, Road 11'],
    chat: [
      { sender: 'CLIENT', name: 'Farhan', text: 'Bhai, extra salad r chutney dite bolben please.', time: '12:44 PM' },
      { sender: 'RIDER', name: 'Sabbir', text: 'Ji bhai, restaurant ke bole niyechi. 5 min e aschi.', time: '12:57 PM' },
    ],
  },
  {
    id: 'RD-77310',
    vertical: 'RIDE',
    title: 'Gulshan 2 Circle → Dhanmondi 27',
    customer: 'Tasnima Rahman (+8801678-112233)',
    merchant: '2Bee Eco-Glafit Tier',
    rider: 'Ariful Islam (R-11)',
    zone: 'Gulshan 1 & 2',
    status: 'IN_PROGRESS',
    paymentMethod: 'STRIPE_SANDBOX',
    amountBdt: 245,
    commissionBdt: 37,
    pin: '9012',
    isPairedBatch: true,
    batchId: 'MSB-309',
    createdAt: '12:48 PM',
    timeline: ['12:48 PM Ride Requested', '12:49 PM Matched with Ariful (Multi-Service Active)', '12:53 PM Helmet & Curb Check OK · Ride Started'],
    chat: [
      { sender: 'RIDER', name: 'Ariful', text: 'Pink City er shamne darano achi apu.', time: '12:51 PM' },
    ],
  },
  {
    id: 'PK-55194',
    vertical: 'PARCEL',
    title: 'Boutique Saree Box (3.4 kg · Front Carrier)',
    customer: 'Mehnaz Kabir (+8801912-665544)',
    merchant: 'Banani → Dhanmondi 15',
    rider: 'Ariful Islam (R-11)',
    zone: 'Dhanmondi',
    status: 'IN_TRANSIT',
    paymentMethod: 'WALLET',
    amountBdt: 110,
    commissionBdt: 22,
    pin: '3371',
    tier: 'NORMAL_ECO',
    weightKg: 3.4,
    volumeCm3: 18400,
    isProtected: true,
    isPairedBatch: true,
    batchId: 'MSB-309',
    createdAt: '12:35 PM',
    timeline: ['12:35 PM Parcel Booked (NORMAL_ECO + Protection)', '12:45 PM Loaded in Front Carrier (<=8kg)', '12:49 PM Auto-paired into Batch MSB-309 (Client Isolated)'],
    chat: [],
  },
  {
    id: 'MSB-309',
    vertical: 'MULTI_SERVICE',
    title: 'Corridor Batch: Gulshan/Banani → Dhanmondi',
    customer: '2 Isolated Clients (Ride RD-77310 + Parcel PK-55194)',
    merchant: 'Front Carrier: 3.4kg / 8.0kg · 18,400 / 31,500 cm³',
    rider: 'Ariful Islam (R-11)',
    zone: 'Gulshan 1 & 2',
    status: 'ACTIVE_CORRIDOR',
    paymentMethod: 'MIXED',
    amountBdt: 355,
    commissionBdt: 59,
    pin: '9012 / 3371',
    createdAt: '12:49 PM',
    timeline: [
      '12:45 PM Leg 1 Picked Up: Parcel PK-55194 (NORMAL_ECO, 3.4kg)',
      '12:49 PM Leg 2 Paired: Ride RD-77310 (Zone A Gulshan → Zone B Dhanmondi)',
      'PRIVACY GUARD: Passenger & Parcel clients see strictly isolated tracking screens.',
    ],
    chat: [],
  },
  {
    id: 'FD-90479',
    vertical: 'FOOD',
    title: 'Homemade Hilsha Polao & Begun Bhaja',
    customer: 'Shafiqul Alam (+8801715-229900)',
    merchant: 'Rupa’s Home Kitchen (Home Kitchen)',
    rider: 'Kamrul Hasan (R-19)',
    zone: 'Uttara Sector 1-14',
    status: 'PREPARING',
    paymentMethod: 'COD',
    amountBdt: 760,
    commissionBdt: 114,
    pin: '6104',
    createdAt: '12:55 PM',
    timeline: ['12:55 PM Order Placed', '12:56 PM Home Chef Accepted (Quota 14/20 used)'],
    chat: [],
  },
];

export const INITIAL_RIDERS = [
  { id: 'R-04', name: 'Sabbir Hossain', phone: '+8801711-102938', zone: 'Banani & DOHS', kycStatus: 'APPROVED', isOnline: true, multiServiceEnabled: true, frontCarrierVerified: true, rearCarrierVerified: true, rating: 4.92, acceptanceRate: 96, completionRate: 99, vehicle: 'Glafit GFR-02 (Fleet)', codInHandBdt: 4850, lat: 23.7937, lng: 90.4066, mapX: 56, mapY: 39, deviceId: 'dev-r04', device: 'Samsung A54 · Android 14' },
  { id: 'R-11', name: 'Ariful Islam', phone: '+8801819-445566', zone: 'Gulshan 1 & 2', kycStatus: 'APPROVED', isOnline: true, multiServiceEnabled: true, frontCarrierVerified: true, rearCarrierVerified: true, rating: 4.88, acceptanceRate: 94, completionRate: 98, vehicle: 'Glafit GFR-02 (Fleet)', codInHandBdt: 2150, lat: 23.7925, lng: 90.4078, mapX: 49, mapY: 51, deviceId: 'dev-r11', device: 'Redmi Note 13 · Android 14' },
  { id: 'R-19', name: 'Kamrul Hasan', phone: '+8801914-778899', zone: 'Uttara Sector 1-14', kycStatus: 'APPROVED', isOnline: true, multiServiceEnabled: false, frontCarrierVerified: false, rearCarrierVerified: true, rating: 4.75, acceptanceRate: 89, completionRate: 95, vehicle: 'Walton Takyon EV (Owned)', codInHandBdt: 6420, lat: 23.8759, lng: 90.3795, mapX: 45, mapY: 16, deviceId: 'dev-r19', device: 'Realme 11 · Android 13' },
  { id: 'R-23', name: 'Jahidul Alam', phone: '+8801612-334455', zone: 'Mirpur 10 & Pallabi', kycStatus: 'APPROVED', isOnline: false, multiServiceEnabled: true, frontCarrierVerified: true, rearCarrierVerified: true, rating: 4.81, acceptanceRate: 91, completionRate: 97, vehicle: 'Glafit GFR-02 (Fleet)', codInHandBdt: 950, lat: 23.8069, lng: 90.3687, mapX: 31, mapY: 35, deviceId: 'dev-r23', device: 'Pixel 6a · Android 15' },
  { id: 'R-28', name: 'Mahfuzur Rahman', phone: '+8801718-990011', zone: 'Motijheel & Paltan', kycStatus: 'APPROVED', isOnline: true, multiServiceEnabled: true, frontCarrierVerified: true, rearCarrierVerified: true, rating: 4.95, acceptanceRate: 98, completionRate: 100, vehicle: 'Glafit GFR-02 (Fleet)', codInHandBdt: 3190, lat: 23.7330, lng: 90.4172, mapX: 65, mapY: 72, deviceId: 'dev-r28', device: 'Vivo V29 · Android 14' },
];

export const INITIAL_MERCHANTS = [
  { id: 'M-01', name: 'Kacchi Bhai — Banani', type: 'PHYSICAL', owner: 'Ziaul Hoque', phone: '+8801711-880011', zone: 'Banani & DOHS', isStoreOpen: true, passcodeSet: true, hygieneScore: 4.9, dailyOrdersUsed: 84, dailyOrderLimit: 250, dailyCutoffTime: '23:30', deliveryFeeBdt: 45, commissionRate: 18 },
  { id: 'M-02', name: 'Rupa’s Home Kitchen', type: 'HOME_KITCHEN', owner: 'Rupa Akter', phone: '+8801822-334411', zone: 'Uttara Sector 1-14', isStoreOpen: true, passcodeSet: true, hygieneScore: 4.8, dailyOrdersUsed: 14, dailyOrderLimit: 20, dailyCutoffTime: '20:00', deliveryFeeBdt: 40, commissionRate: 15 },
  { id: 'M-03', name: 'Chillox Burgers — Dhanmondi', type: 'PHYSICAL', owner: 'Tanvir Reza', phone: '+8801911-223344', zone: 'Dhanmondi', isStoreOpen: true, passcodeSet: true, hygieneScore: 4.7, dailyOrdersUsed: 112, dailyOrderLimit: 300, dailyCutoffTime: '23:59', deliveryFeeBdt: 40, commissionRate: 18 },
  { id: 'M-04', name: 'Nani’s Shorshe Ilish & Bhorta', type: 'HOME_KITCHEN', owner: 'Salma Begum', phone: '+8801716-554433', zone: 'Mirpur 10 & Pallabi', isStoreOpen: false, passcodeSet: false, hygieneScore: 4.9, dailyOrdersUsed: 0, dailyOrderLimit: 15, dailyCutoffTime: '19:30', deliveryFeeBdt: 35, commissionRate: 15 },
];

export const INITIAL_USERS = [
  { id: 'U-501', name: 'Farhan Sadik', phone: '+8801713-901122', activeRole: 'CLIENT', zone: 'Banani & DOHS', totalOrders: 28, walletBdt: 420, joined: '14 Sep 2026' },
  { id: 'U-502', name: 'Tasnima Rahman', phone: '+8801678-112233', activeRole: 'CLIENT', zone: 'Gulshan 1 & 2', totalOrders: 41, walletBdt: 1250, joined: '02 Aug 2026' },
  { id: 'U-503', name: 'Mehnaz Kabir', phone: '+8801912-665544', activeRole: 'CLIENT', zone: 'Dhanmondi', totalOrders: 16, walletBdt: 310, joined: '19 Oct 2026' },
  { id: 'U-504', name: 'Sabbir Hossain', phone: '+8801711-102938', activeRole: 'RIDER', zone: 'Banani & DOHS', totalOrders: 342, walletBdt: 6890, joined: '10 Jul 2026' },
  { id: 'U-505', name: 'Rupa Akter', phone: '+8801822-334411', activeRole: 'MERCHANT', zone: 'Uttara Sector 1-14', totalOrders: 198, walletBdt: 18450, joined: '22 Aug 2026' },
];

export const INITIAL_PRICING = {
  foodCommissionRate: 18.0,
  homeKitchenCommissionRate: 15.0,
  foodBaseDeliveryFeeBdt: 40,
  foodPackagingFeeBdt: 15,
  platformServiceFeeBdt: 10,
  rideBaseFareBdt: 45,
  ridePerKmBdt: 18,
  parcelEcoBaseBdt: 60,
  parcelExpressBaseBdt: 110,
  parcelProtectionFeeBdt: 15,
  parcelFrontMaxKg: 8.0,
  parcelFrontMaxVolCm3: 31500,
  payoutScheduleLabel: 'Every Friday 10:00 AM (BDT)',
};

export const INITIAL_PROMOS = [
  { id: 'PR-1', code: 'DHAKA2BEE', vertical: 'ALL', discountType: 'PERCENT', value: 20, maxDiscountBdt: 120, usedCount: 1420, active: true },
  { id: 'PR-2', code: 'HOMECHEF50', vertical: 'FOOD', discountType: 'FLAT', value: 50, maxDiscountBdt: 50, usedCount: 684, active: true },
  { id: 'PR-3', code: 'ECOGLAFIT', vertical: 'RIDE', discountType: 'PERCENT', value: 25, maxDiscountBdt: 80, usedCount: 912, active: true },
  { id: 'PR-4', code: 'CARRIER30', vertical: 'PARCEL', discountType: 'FLAT', value: 30, maxDiscountBdt: 30, usedCount: 318, active: false },
];

export const INITIAL_FLEET = [
  { id: 'FB-01', modelName: 'Glafit GFR-02 Dual-Battery', hubName: 'Banani Hub', rangeKm: 85, dailyRateBdt: 350, weeklyRateBdt: 2100, totalQty: 25, availableQty: 7 },
  { id: 'FB-02', modelName: 'Glafit GFR-02 Cargo Carrier', hubName: 'Mohakhali Hub', rangeKm: 80, dailyRateBdt: 380, weeklyRateBdt: 2250, totalQty: 20, availableQty: 4 },
  { id: 'FB-03', modelName: 'Glafit NFR-01 City Lite', hubName: 'Dhanmondi Hub', rangeKm: 70, dailyRateBdt: 300, weeklyRateBdt: 1800, totalQty: 18, availableQty: 6 },
];

export const INITIAL_RENTALS = [
  { id: 'RN-401', riderName: 'Tanvir Ahmed Chowdhury', riderPhone: '+8801712-448910', bikeModel: 'Glafit GFR-02 Cargo Carrier', hubName: 'Banani Hub', status: 'PENDING_HANDOVER', dayIndex: 0, totalDays: 7, dailyRateBdt: 380, nextDebitAt: 'Upon Handover' },
  { id: 'RN-402', riderName: 'Sabbir Hossain', riderPhone: '+8801711-102938', bikeModel: 'Glafit GFR-02 Dual-Battery', hubName: 'Banani Hub', status: 'ACTIVE', dayIndex: 5, totalDays: 7, dailyRateBdt: 350, nextDebitAt: 'Tomorrow 08:00 AM' },
  { id: 'RN-403', riderName: 'Ariful Islam', riderPhone: '+8801819-445566', bikeModel: 'Glafit GFR-02 Cargo Carrier', hubName: 'Mohakhali Hub', status: 'ACTIVE', dayIndex: 3, totalDays: 14, dailyRateBdt: 380, nextDebitAt: 'Tomorrow 08:00 AM' },
];

export const INITIAL_WALLETS = [
  { id: 'W-101', ownerName: 'Sabbir Hossain', role: 'RIDER', phone: '+8801711-102938', balanceBdt: 6890, pendingHoldBdt: 1200, codCashInHandBdt: 4850 },
  { id: 'W-102', ownerName: 'Kacchi Bhai — Banani', role: 'MERCHANT', phone: '+8801711-880011', balanceBdt: 48920, pendingHoldBdt: 6400, codCashInHandBdt: 0 },
  { id: 'W-103', ownerName: 'Rupa’s Home Kitchen', role: 'MERCHANT', phone: '+8801822-334411', balanceBdt: 18450, pendingHoldBdt: 2150, codCashInHandBdt: 0 },
  { id: 'W-104', ownerName: 'Kamrul Hasan', role: 'RIDER', phone: '+8801914-778899', balanceBdt: 3120, pendingHoldBdt: 400, codCashInHandBdt: 6420 },
  { id: 'W-105', ownerName: 'Tasnima Rahman', role: 'CLIENT', phone: '+8801678-112233', balanceBdt: 1250, pendingHoldBdt: 0, codCashInHandBdt: 0 },
];

export const INITIAL_COD_LEDGER = [
  { id: 'COD-881', riderId: 'R-04', riderName: 'Sabbir Hossain', orderId: 'FD-90451', amountBdt: 2450, collectedAt: 'Today 11:20 AM', settled: false },
  { id: 'COD-882', riderId: 'R-04', riderName: 'Sabbir Hossain', orderId: 'FD-90468', amountBdt: 2400, collectedAt: 'Today 12:15 PM', settled: false },
  { id: 'COD-883', riderId: 'R-19', riderName: 'Kamrul Hasan', orderId: 'FD-90412', amountBdt: 3820, collectedAt: 'Yesterday 09:40 PM', settled: false },
  { id: 'COD-884', riderId: 'R-19', riderName: 'Kamrul Hasan', orderId: 'PK-55120', amountBdt: 2600, collectedAt: 'Today 10:05 AM', settled: false },
];

export const INITIAL_PAYOUT_HOLDS = [
  { id: 'PA-71', ownerName: 'Rupa’s Home Kitchen', role: 'MERCHANT', oldProvider: 'BKASH (01822-334411)', newProvider: 'NAGAD (01822-998877)', requestedAt: 'Yesterday 04:15 PM', remainingHours: 27, status: 'HOLD_48H' },
  { id: 'PA-72', ownerName: 'Ariful Islam', role: 'RIDER', oldProvider: 'ROCKET (01819-4455662)', newProvider: 'BKASH (01819-445566)', requestedAt: 'Today 09:00 AM', remainingHours: 44, status: 'HOLD_48H' },
];

export const INITIAL_SOS = [
  {
    id: 'SOS-901',
    userName: 'Ariful Islam (Rider R-11)',
    role: 'RIDER',
    phone: '+8801819-445566',
    emergencyPhone: '+8801711-009988 (Brother - Rafiq)',
    zone: 'Gulshan 1 & 2',
    coords: '23.7889° N, 90.4125° E (Near Shooting Club)',
    lat: 23.7889,
    lng: 90.4125,
    orderRef: 'Batch MSB-309 (Ride RD-77310)',
    reason: 'Minor traffic obstruction & passenger route dispute',
    status: 'ACTIVE',
    triggeredAt: '2 mins ago',
    mapX: 58,
    mapY: 44,
    notes: '',
  },
];

export const INITIAL_REVIEWS = [
  { id: 'RV-301', orderId: 'FD-90410', author: 'Farhan Sadik', target: 'Kacchi Bhai — Banani', rating: 5, riderRating: 5, comment: 'Garom kacchi ar khub fast Glafit delivery!', flagged: false, createdAt: '1 hr ago' },
  { id: 'RV-302', orderId: 'RD-77290', author: 'Nayeem Hasan', target: 'Rider Kamrul Hasan', rating: 2, riderRating: 2, comment: 'Helmet strap lock e problem chilo, please fix.', flagged: true, createdAt: '3 hrs ago' },
  { id: 'RV-303', orderId: 'FD-90388', author: 'SpamUser99', target: 'Rupa’s Home Kitchen', rating: 1, riderRating: 5, comment: 'Visit my promo link http://scam-bd.xyz for free taka!!!', flagged: true, createdAt: '5 hrs ago' },
];

export const REPORTS_CATALOG = [
  { id: 'exec-gmv', name: '1. Executive GMV & Net Revenue Report', models: 'FoodOrder, RideTrip, ParcelShipment, BikeRental, WalletTransaction', summary: 'Split by Vertical & PaymentMethodType (COD, STRIPE_SANDBOX, WALLET)' },
  { id: 'food-merchant', name: '2. Food Delivery & Merchant Settlement Report', models: 'FoodOrder, FoodOrderItem, MerchantProfile', summary: 'Physical vs Home Kitchen quota utilization & net merchant payouts' },
  { id: 'ride-multiservice', name: '3. Ride-Sharing & Multi-Service Attach Report', models: 'RideTrip, MultiServiceBatch, Zone', summary: 'Fleet tier trips, Zone A→B corridor attach rate, helmet/curb compliance' },
  { id: 'parcel-logistics', name: '4. Parcel Logistics & Protection Report', models: 'ParcelShipment', summary: 'NORMAL_ECO vs EXPRESS, front-carrier fit rate, protection uptake' },
  { id: 'rider-cod-fleet', name: '5. Rider Earnings, COD Liability & Fleet Rental', models: 'RiderProfile, WalletAccount, CodLedger, BikeRental', summary: 'Per-rider earnings, unsettled COD cash-in-hand, Glafit rental deductions' },
  { id: 'payouts-48h', name: '6. Payouts & 48h Security Audit Report', models: 'WalletTransaction, PayoutAccount', summary: 'bKash/Nagad/Rocket/BEFTN batches & 48h payout change holds' },
  { id: 'kyc-sla', name: '7. KYC Onboarding & Approval SLA Report', models: 'RiderProfile, MerchantProfile, VerificationDocument', summary: 'Approval turnaround time & top rejection reasons' },
  { id: 'promos-roi', name: '8. Promotions & Discount ROI Report', models: 'Promotion, FoodOrder, RideTrip', summary: 'Redemption volume, BDT subsidy cost, and net GMV lift' },
  { id: 'sos-quality', name: '9. Safety, SOS & Service Quality Report', models: 'SosIncident, Review', summary: 'SOS response SLA by Dhaka zone & low-star review flags' },
];

// ============================================================================
