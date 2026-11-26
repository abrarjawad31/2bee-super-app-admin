import React from 'react';
import { Phone, ShieldAlert } from 'lucide-react';
import { useDashboard } from '../context';
import { adminApi } from '../src/lib/api';
import type { SosStatus } from '../types';

export default function SosCenter() {
  const {
    StatusBadge,
    notify,
    setSosIncidents,
    sosIncidents,
    useMock,
    writeAuditLog,
  } = useDashboard();

  const updateSosStatus = async (id: string, status: SosStatus) => {
    try {
      if (!useMock) {
        await adminApi.updateSosIncident(id, { status });
      }
      setSosIncidents((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
      writeAuditLog('SOS_STATUS_UPDATE', 'SosIncident', id, `Updated SOS status to ${status}`);
      notify(`SOS ${id} marked as ${status}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update SOS status', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0E1310] text-white p-5 rounded-xl">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#E53935]" />
            2Bee Emergency SOS Response &amp; Safety Center
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">Real-time Socket.IO &amp; Web Push priority desk · Direct Bangladesh Emergency Hotlines</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="tel:999" className="px-3.5 py-2 rounded-lg bg-[#E53935] text-white font-bold text-xs flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" /> National Emergency 999
          </a>
          <a href="tel:16216" className="px-3.5 py-2 rounded-lg bg-[#171F1B] border border-slate-700 text-white font-bold text-xs flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-[#00C853]" /> 2Bee Safety Desk 16216
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sosIncidents.map((sos) => (
          <div
            key={sos.id}
            className={`rounded-xl p-5 border shadow-sm space-y-3 ${
              sos.status === 'RESOLVED' ? 'bg-white border-[#E2EBE5]' : 'bg-[#FCD8D4]/30 border-[#E53935]'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-[#E53935]">{sos.id} · {sos.triggeredAt}</span>
                <h3 className="text-base font-bold text-[#0A110D] mt-0.5">{sos.userName}</h3>
              </div>
              <StatusBadge status={sos.status} />
            </div>

            <div className="space-y-1 text-xs text-[#334155]">
              <div><strong>GPS Location:</strong> {sos.coords} ({sos.zone})</div>
              <div><strong>Active Trip/Order:</strong> {sos.orderRef}</div>
              <div><strong>User Phone:</strong> <span className="font-mono">{sos.phone}</span></div>
              <div className="text-[#E53935] font-semibold"><strong>Emergency Contact:</strong> {sos.emergencyPhone}</div>
              <div className="pt-1 text-[#0A110D]"><strong>Alert Note:</strong> {sos.reason}</div>
            </div>

            <div className="pt-3 border-t border-[#E2EBE5] flex flex-wrap gap-2">
              {sos.status === 'ACTIVE' && (
                <button
                  onClick={() => updateSosStatus(sos.id, 'INVESTIGATING')}
                  className="px-3.5 py-2 rounded-lg bg-[#FCF8E0] text-[#9A5B00] font-bold text-xs"
                >
                  Acknowledge &amp; Call Rider
                </button>
              )}
              {sos.status !== 'RESOLVED' && (
                <button
                  onClick={() => updateSosStatus(sos.id, 'RESOLVED')}
                  className="px-3.5 py-2 rounded-lg bg-[#00C853] text-[#0A110D] font-bold text-xs"
                >
                  Mark Incident Resolved
                </button>
              )}
            </div>
          </div>
        ))}
        {sosIncidents.length === 0 && (
          <div className="col-span-full bg-white rounded-xl border border-[#E2EBE5] p-8 text-center text-xs text-[#64748B]">
            No SOS incidents recorded.
          </div>
        )}
      </div>
    </div>
  );
}
