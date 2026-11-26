import React from 'react';
import {
  LayoutDashboard, ShieldCheck, Package, Users, Sliders, Bike, Wallet, AlertTriangle,
  FileBarChart2, Bell, Search, CheckCircle2, XCircle, Clock, MapPin, Phone, LogOut,
  LogIn, Radio, Volume2, VolumeX, RefreshCw, ChevronRight, Eye, Lock, Unlock,
  Smartphone, Store, ChefHat, Navigation, MessageSquare, DollarSign, Download, Printer,
  Send, Trash2, ShieldAlert, ArrowUpRight, Layers, Filter, Plus, Check, Info, Sparkles,
  FileText, ExternalLink, Menu, X
} from 'lucide-react';
import { useDashboard } from '../context';
import { BRAND, formatBDT } from '../data';
import { StatusBadge, ToggleSwitch, TrendingBadge } from '../ui';

export default function PricingZonesPromos() {
  const { newPromoCode, newPromoVal, newZoneBonus, newZoneName, notify, now, p, pricing, promos, setNewPromoCode, setNewPromoVal, setNewZoneBonus, setNewZoneName, setPricing, setPromos, setZones, writeAuditLog, z, zones } = useDashboard();


    const savePricing = (e) => {
      e.preventDefault();
      writeAuditLog('UPDATE_APP_PRICING_CONFIG', 'AppPricingConfig', 'default', `Food Comm ${pricing.foodCommissionRate}%, Ride Base ৳${pricing.rideBaseFareBdt}, Front Carrier Max ${pricing.parcelFrontMaxKg}kg`);
      notify('Global AppPricingConfig updated & logged to AuditLog!');
    };

    const addZone = (e) => {
      e.preventDefault();
      if (!newZoneName.trim()) return;
      const z = {
        id: `zn-${Date.now()}`,
        name: newZoneName,
        city: 'Dhaka',
        centerLat: 23.765,
        centerLng: 90.391,
        radiusKm: 3.0,
        h3BaseIndex: '883d824199fffff',
        rateBonusBdt: Number(newZoneBonus) || 15,
        active: true,
        mapX: 50,
        mapY: 55,
      };
      setZones((prev) => [...prev, z]);
      setNewZoneName('');
      writeAuditLog('CREATE_DHAKA_ZONE', 'Zone', z.id, `Added ${z.name} (+৳${z.rateBonusBdt} bonus)`);
      notify(`Dhaka Zone "${z.name}" created!`);
    };

    const addPromo = (e) => {
      e.preventDefault();
      if (!newPromoCode.trim()) return;
      const p = {
        id: `PR-${promos.length + 1}`,
        code: newPromoCode.toUpperCase(),
        vertical: 'ALL',
        discountType: 'FLAT',
        value: Number(newPromoVal) || 30,
        maxDiscountBdt: Number(newPromoVal) || 30,
        usedCount: 0,
        active: true,
      };
      setPromos((prev) => [p, ...prev]);
      setNewPromoCode('');
      writeAuditLog('CREATE_PROMOTION', 'Promotion', p.code, `Created promo ${p.code} (৳${p.value} off)`);
      notify(`Promo code ${p.code} activated!`);
    };

    return (
      <div className="space-y-6">
        {/* Global AppPricingConfig Editor */}
        <form onSubmit={savePricing} className="bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2EBE5] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#0A110D]">Global AppPricingConfig (id: "default")</h2>
              <p className="text-xs text-[#64748B]">Instant commission rates, delivery/ride/parcel tariffs &amp; front-carrier physics limits</p>
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#00C853] hover:bg-[#00A844] text-[#0A110D] font-bold text-xs shadow-xs">
              Save &amp; Write Audit Log
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {[
              { key: 'foodCommissionRate', label: 'Physical Food Comm (%)' },
              { key: 'homeKitchenCommissionRate', label: 'Home Kitchen Comm (%)' },
              { key: 'foodBaseDeliveryFeeBdt', label: 'Base Food Delivery (৳)' },
              { key: 'platformServiceFeeBdt', label: 'Platform Service Fee (৳)' },
              { key: 'rideBaseFareBdt', label: 'Eco-Ride Base Fare (৳)' },
              { key: 'ridePerKmBdt', label: 'Eco-Ride Per KM (৳)' },
              { key: 'parcelEcoBaseBdt', label: 'NORMAL_ECO Parcel Base (৳)' },
              { key: 'parcelProtectionFeeBdt', label: 'Parcel Protection Fee (৳)' },
              { key: 'parcelFrontMaxKg', label: 'Front Carrier Max Weight (kg)' },
              { key: 'parcelFrontMaxVolCm3', label: 'Front Carrier Max Vol (cm³)' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block font-semibold text-[#334155] mb-1">{field.label}</label>
                <input
                  type="number"
                  step="any"
                  value={pricing[field.key]}
                  onChange={(e) => setPricing({ ...pricing, [field.key]: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5] bg-[#F6F8F7] font-mono font-bold text-[#0A110D]"
                />
              </div>
            ))}
          </div>
        </form>

        {/* Dhaka Zones & Promotions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Dhaka Zones */}
          <div className="bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#0A110D]">Dhaka Geofence &amp; H3 Surge Zones</h3>
            <form onSubmit={addZone} className="flex gap-2">
              <input
                type="text"
                value={newZoneName}
                onChange={(e) => setNewZoneName(e.target.value)}
                placeholder="New Dhaka Zone (e.g., Bashundhara R/A)"
                className="flex-1 px-3 py-2 rounded-lg border border-[#E2EBE5] text-xs"
              />
              <input
                type="number"
                value={newZoneBonus}
                onChange={(e) => setNewZoneBonus(e.target.value)}
                className="w-20 px-2.5 py-2 rounded-lg border border-[#E2EBE5] text-xs font-mono"
                title="Bonus BDT"
              />
              <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#0E1310] text-white text-xs font-bold">
                + Add Zone
              </button>
            </form>

            <div className="divide-y divide-[#E2EBE5] text-xs">
              {zones.map((z) => (
                <div key={z.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-[#0A110D]">{z.name}</div>
                    <div className="font-mono text-[11px] text-[#64748B]">H3: {z.h3BaseIndex} · Radius {z.radiusKm}km</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#EDF4F0] text-[#007A33] font-bold">
                    +৳{z.rateBonusBdt} Bonus
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Promotions */}
          <div className="bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#0A110D]">Promotions &amp; Voucher Codes</h3>
            <form onSubmit={addPromo} className="flex gap-2">
              <input
                type="text"
                value={newPromoCode}
                onChange={(e) => setNewPromoCode(e.target.value)}
                placeholder="Promo Code (e.g., EID2BEE)"
                className="flex-1 px-3 py-2 rounded-lg border border-[#E2EBE5] text-xs uppercase font-mono"
              />
              <input
                type="number"
                value={newPromoVal}
                onChange={(e) => setNewPromoVal(e.target.value)}
                className="w-20 px-2.5 py-2 rounded-lg border border-[#E2EBE5] text-xs font-mono"
              />
              <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#00C853] text-[#0A110D] text-xs font-bold">
                + Create
              </button>
            </form>

            <div className="divide-y divide-[#E2EBE5] text-xs">
              {promos.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-mono font-bold text-[#0A110D]">{p.code} <span className="text-[#64748B] font-sans">({p.vertical})</span></div>
                    <div className="text-[#64748B]">
                      {p.discountType === 'PERCENT' ? `${p.value}% off (Max ৳${p.maxDiscountBdt})` : `Flat ৳${p.value} off`} · {p.usedCount} redemptions
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={p.active}
                    onChange={() => {
                      setPromos((prev) => prev.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x)));
                      writeAuditLog('TOGGLE_PROMOTION', 'Promotion', p.code, `Toggled active = ${!p.active}`);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  
}
