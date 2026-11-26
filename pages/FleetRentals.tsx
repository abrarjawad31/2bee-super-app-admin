import React from 'react';
import { useDashboard } from '../context';
import { adminApi } from '../src/lib/api';
import type { BikeRentalItem, FleetBikeItem } from '../types';

export default function FleetRentals() {
  const {
    StatusBadge,
    fleetBikes,
    formatBDT,
    notify,
    rentals,
    setFleetBikes,
    setRentals,
    useMock,
    writeAuditLog,
  } = useDashboard();

  const addUnitToHub = async (fb: FleetBikeItem) => {
    try {
      if (!useMock) {
        await adminApi.updateFleetBike(fb.id, {
          availableQty: fb.availableQty + 1,
          totalQty: fb.totalQty + 1,
        });
      }
      setFleetBikes((prev) =>
        prev.map((x) => (x.id === fb.id ? { ...x, availableQty: x.availableQty + 1, totalQty: x.totalQty + 1 } : x))
      );
      writeAuditLog('ADD_FLEET_UNIT', 'FleetBike', fb.id, `Added 1 EV unit to ${fb.hubName}`);
      notify(`Added 1 ${fb.modelName} unit to ${fb.hubName}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update fleet inventory', 'error');
    }
  };

  const approveHandover = async (rental: BikeRentalItem) => {
    try {
      if (!useMock) {
        await adminApi.updateBikeRental(rental.id, { status: 'ACTIVE', action: 'APPROVE_HANDOVER' });
      }
      setRentals((prev) =>
        prev.map((r) => (r.id === rental.id ? { ...r, status: 'ACTIVE', dayIndex: 1, nextDebitAt: 'Tomorrow 08:00 AM' } : r))
      );
      writeAuditLog('APPROVE_BIKE_HANDOVER', 'BikeRental', rental.id, `Handover approved for ${rental.riderName} (${rental.bikeModel})`);
      notify(`Handover approved! ${rental.riderName}'s Glafit EV is now ACTIVE.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to approve handover', 'error');
    }
  };

  const triggerDeduction = async (rental: BikeRentalItem) => {
    try {
      if (!useMock) {
        await adminApi.updateBikeRental(rental.id, { action: 'RENTAL_DEDUCTION' });
      }
      setRentals((prev) =>
        prev.map((r) => (r.id === rental.id ? { ...r, dayIndex: Math.min(r.totalDays, r.dayIndex + 1) } : r))
      );
      writeAuditLog('TRIGGER_RENTAL_DEDUCTION', 'WalletTransaction', rental.id, `Deducted ৳${rental.dailyRateBdt} daily rental from rider wallet`);
      notify(`Triggered RENTAL_DEDUCTION of ${formatBDT(rental.dailyRateBdt)} for ${rental.riderName}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to trigger rental deduction', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-[#0A110D]">Glafit EV Fleet &amp; Rider Bike Rentals</h2>
        <p className="text-xs text-[#64748B]">Hub inventory across Banani, Mohakhali &amp; Dhanmondi + daily wallet rental deductions</p>
      </div>

      {/* Hub Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {fleetBikes.map((fb) => (
          <div key={fb.id} className="bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-[#EDF4F0] text-[#007A33]">{fb.hubName}</span>
              <span className="text-xs font-mono text-[#64748B]">{fb.rangeKm} km range</span>
            </div>
            <h3 className="font-bold text-sm text-[#0A110D] mt-3">{fb.modelName}</h3>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-xl font-bold text-[#007A33]">{fb.availableQty} <span className="text-xs font-normal text-[#64748B]">/ {fb.totalQty} ready</span></span>
              <span className="text-xs font-semibold text-[#334155]">{formatBDT(fb.dailyRateBdt)}/day</span>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => addUnitToHub(fb)}
                className="flex-1 py-1.5 rounded-lg bg-[#EDF4F0] text-[#007A33] font-bold text-xs hover:bg-[#00C853] hover:text-[#0A110D] transition"
              >
                + Add Unit to Hub
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Active Rentals Table */}
      <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-[#E2EBE5] font-bold text-sm text-[#0A110D]">
          Active &amp; Pending Handover Bike Rentals
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EDF4F0] text-[#0A110D] uppercase">
                <th className="py-3 px-4">Rental ID &amp; Rider</th>
                <th className="py-3 px-4">EV Model &amp; Hub</th>
                <th className="py-3 px-4">Cycle Progress</th>
                <th className="py-3 px-4">Next Debit</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EBE5]">
              {rentals.map((r) => (
                <tr key={r.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-[#0A110D]">{r.riderName} ({r.id})</div>
                    <div className="text-[#64748B]">{r.riderPhone}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[#334155]">{r.bikeModel}</div>
                    <div className="text-[#64748B]">{r.hubName} · {formatBDT(r.dailyRateBdt)}/day</div>
                  </td>
                  <td className="py-3.5 px-4 w-44">
                    <div className="flex justify-between font-semibold mb-1">
                      <span>Day {r.dayIndex} of {r.totalDays}</span>
                      <span>{Math.round((r.dayIndex / r.totalDays) * 100)}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#EDF4F0] rounded-full overflow-hidden">
                      <div style={{ width: `${(r.dayIndex / r.totalDays) * 100}%` }} className="h-full bg-[#00C853]" />
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-[#334155]">{r.nextDebitAt}</td>
                  <td className="py-3.5 px-4"><StatusBadge status={r.status} /></td>
                  <td className="py-3.5 px-4 text-right">
                    {r.status === 'PENDING_HANDOVER' ? (
                      <button
                        onClick={() => approveHandover(r)}
                        className="px-3 py-1.5 rounded-lg bg-[#00C853] text-[#0A110D] font-bold"
                      >
                        Approve Handover
                      </button>
                    ) : (
                      <button
                        onClick={() => triggerDeduction(r)}
                        className="px-3 py-1.5 rounded-lg bg-[#0E1310] text-white font-bold"
                      >
                        Trigger Deduction
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
