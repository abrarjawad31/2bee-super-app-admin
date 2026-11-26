import React from 'react';
import { useDashboard } from '../context';
import { ToggleSwitch } from '../ui';
import { adminApi } from '../src/lib/api';
import type { PromoItem, Zone } from '../types';

export default function PricingZonesPromos() {
  const {
    newPromoCode,
    newPromoVal,
    newZoneBonus,
    newZoneName,
    notify,
    pricing,
    promos,
    setNewPromoCode,
    setNewPromoVal,
    setNewZoneBonus,
    setNewZoneName,
    setPricing,
    setPromos,
    setZones,
    useMock,
    writeAuditLog,
    zones,
  } = useDashboard();

  const savePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!useMock) {
        await adminApi.updatePricing(pricing);
      }
      writeAuditLog(
        'UPDATE_APP_PRICING_CONFIG',
        'AppPricingConfig',
        'default',
        `Food Comm ${pricing.foodCommissionRate}%, Ride Base ৳${pricing.rideBaseFareBdt}, Front Carrier Max ${pricing.parcelFrontMaxKg}kg`
      );
      notify('Global AppPricingConfig updated & logged to AuditLog!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update pricing', 'error');
    }
  };

  const addZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName.trim()) return;
    const newZone: Zone = {
      id: `zn-${Date.now()}`,
      name: newZoneName.trim(),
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

    try {
      let created = newZone;
      if (!useMock) {
        const res = (await adminApi.createZone(newZone as unknown as Record<string, unknown>)) as Zone;
        if (res?.id) created = res;
      }
      setZones((prev) => [...prev, created]);
      setNewZoneName('');
      writeAuditLog('CREATE_DHAKA_ZONE', 'Zone', created.id, `Added ${created.name} (+৳${created.rateBonusBdt} bonus)`);
      notify(`Dhaka Zone "${created.name}" created!`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create zone', 'error');
    }
  };

  const toggleZoneActive = async (zone: Zone) => {
    const nextActive = !zone.active;
    try {
      if (!useMock) {
        await adminApi.updateZone(zone.id, { active: nextActive });
      }
      setZones((prev) => prev.map((x) => (x.id === zone.id ? { ...x, active: nextActive } : x)));
      writeAuditLog('TOGGLE_ZONE', 'Zone', zone.id, `Set active=${nextActive}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update zone', 'error');
    }
  };

  const addPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoCode.trim()) return;
    const newPromo: PromoItem = {
      id: `PR-${promos.length + 1}`,
      code: newPromoCode.trim().toUpperCase(),
      vertical: 'ALL',
      discountType: 'FLAT',
      value: Number(newPromoVal) || 30,
      maxDiscountBdt: Number(newPromoVal) || 30,
      usedCount: 0,
      active: true,
    };

    try {
      let created = newPromo;
      if (!useMock) {
        const res = (await adminApi.createPromotion(newPromo as unknown as Record<string, unknown>)) as PromoItem;
        if (res?.id) created = res;
      }
      setPromos((prev) => [created, ...prev]);
      setNewPromoCode('');
      writeAuditLog('CREATE_PROMOTION', 'Promotion', created.code, `Created promo ${created.code} (৳${created.value} off)`);
      notify(`Promo code ${created.code} activated!`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create promotion', 'error');
    }
  };

  const togglePromoActive = async (promo: PromoItem) => {
    const nextActive = !promo.active;
    try {
      if (!useMock) {
        await adminApi.updatePromotion(promo.id, { active: nextActive });
      }
      setPromos((prev) => prev.map((x) => (x.id === promo.id ? { ...x, active: nextActive } : x)));
      writeAuditLog('TOGGLE_PROMOTION', 'Promotion', promo.code, `Set active=${nextActive}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update promotion', 'error');
    }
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
                value={Number(pricing[field.key] ?? 0)}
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
              className="w-20 px-3 py-2 rounded-lg border border-[#E2EBE5] text-xs font-mono"
              title="Rate Bonus BDT"
            />
            <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#0E1310] text-white text-xs font-bold">
              + Add Zone
            </button>
          </form>

          <div className="divide-y divide-[#E2EBE5]">
            {zones.map((z) => (
              <div key={z.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#0A110D]">{z.name}</div>
                  <div className="text-[11px] text-[#64748B] font-mono">H3: {z.h3BaseIndex} · Radius {z.radiusKm}km</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-[#EDF4F0] text-[#007A33] font-bold">+৳{z.rateBonusBdt}</span>
                  <ToggleSwitch checked={z.active} onChange={() => toggleZoneActive(z)} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Promotions */}
        <div className="bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-[#0A110D]">Promotion &amp; Campaign Codes</h3>
          <form onSubmit={addPromo} className="flex gap-2">
            <input
              type="text"
              value={newPromoCode}
              onChange={(e) => setNewPromoCode(e.target.value)}
              placeholder="Code (e.g., MONSOON50)"
              className="flex-1 px-3 py-2 rounded-lg border border-[#E2EBE5] text-xs uppercase font-mono"
            />
            <input
              type="number"
              value={newPromoVal}
              onChange={(e) => setNewPromoVal(e.target.value)}
              className="w-20 px-3 py-2 rounded-lg border border-[#E2EBE5] text-xs font-mono"
              title="Discount BDT"
            />
            <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#00C853] text-[#0A110D] text-xs font-bold">
              + Launch
            </button>
          </form>

          <div className="divide-y divide-[#E2EBE5]">
            {promos.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-bold text-[#0A110D] bg-[#F6F8F7] px-2 py-0.5 rounded border border-[#E2EBE5]">{p.code}</span>
                  <span className="ml-2 text-[#64748B]">{p.vertical} · {p.usedCount} redemptions</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#007A33]">
                    {p.discountType === 'PERCENT' ? `${p.value}% (max ৳${p.maxDiscountBdt})` : `৳${p.value} Flat`}
                  </span>
                  <ToggleSwitch checked={p.active} onChange={() => togglePromoActive(p)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
