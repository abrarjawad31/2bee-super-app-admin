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

export default function KycCenter() {
  const { StatusBadge, kycQueue, kycTab, notify, p, s, selectedKyc, setKycQueue, setKycTab, setSelectedKyc, signedUrlSeconds, t, writeAuditLog, z } = useDashboard();


    const filteredKyc = kycQueue.filter((item) => item.entityType === kycTab);

    const handleKycDecision = (applicant, decision) => {
      setKycQueue((prev) =>
        prev.map((item) => (item.id === applicant.id ? { ...item, kycStatus: decision } : item))
      );
      setSelectedKyc((prev) => (prev ? { ...prev, kycStatus: decision } : null));
      writeAuditLog(
        `KYC_${decision}`,
        applicant.entityType === 'RIDER' ? 'RiderProfile' : 'MerchantProfile',
        applicant.id,
        decision === 'APPROVED' && applicant.entityType !== 'RIDER'
          ? 'Approved Merchant KYC; enforced 6-digit passcode creation on first OTP login'
          : `KYC status set to ${decision}`
      );
      notify(
        decision === 'APPROVED'
          ? `${applicant.name} APPROVED! ${applicant.entityType !== 'RIDER' ? 'Merchant must set 6-digit passcode on next OTP login.' : 'Rider 4-digit passcode unlocked.'}`
          : `${applicant.name} marked as ${decision}.`,
        decision === 'REJECTED' ? 'error' : 'success'
      );
    };

    const updateDocNote = (docId, reason) => {
      if (!selectedKyc) return;
      const updatedDocs = selectedKyc.documents.map((d) =>
        d.id === docId ? { ...d, rejectionReason: reason, status: reason ? 'NEEDS_CHANGES' : 'PENDING' } : d
      );
      const updatedApplicant = { ...selectedKyc, documents: updatedDocs };
      setSelectedKyc(updatedApplicant);
      setKycQueue((prev) => prev.map((k) => (k.id === updatedApplicant.id ? updatedApplicant : k)));
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0A110D]">KYC Verification & Compliance Center</h2>
            <p className="text-xs text-[#64748B]">
              Private KYC documents use short-lived Signed URLs (TTL 300s) and log every view to AuditLog.
            </p>
          </div>
          <div className="inline-flex bg-white p-1 rounded-xl border border-[#E2EBE5]">
            {[
              { id: 'RIDER', label: 'Riders (4-Digit PIN)' },
              { id: 'PHYSICAL', label: 'Physical Restaurants' },
              { id: 'HOME_KITCHEN', label: 'Home Kitchens (FB Token)' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setKycTab(t.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                  kycTab === t.id ? 'bg-[#0E1310] text-white' : 'text-[#334155] hover:bg-[#EDF4F0]'
                }`}
              >
                {t.label} ({kycQueue.filter((k) => k.entityType === t.id).length})
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#EDF4F0] text-[#0A110D] text-xs uppercase">
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Dhaka Zone</th>
                  <th className="py-3 px-4">Key Compliance Check</th>
                  <th className="py-3 px-4">Submitted</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EBE5] text-sm">
                {filteredKyc.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F6F8F7]">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#0A110D]">{item.name}</div>
                      <div className="text-xs text-[#64748B]">{item.phone} · ID: {item.id}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#334155]">{item.zone}</td>
                    <td className="py-3.5 px-4 text-xs text-[#334155]">
                      {item.entityType === 'RIDER' && <span>{item.vehicleModel} · {item.frontCarrierDimensions}</span>}
                      {item.entityType === 'PHYSICAL' && <span>Trade License: {item.tradeLicenseNo}</span>}
                      {item.entityType === 'HOME_KITCHEN' && (
                        <span className="text-[#007A33] font-semibold">FB Token Verified: {item.fbVerifyToken}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B]">{item.submittedAt}</td>
                    <td className="py-3.5 px-4"><StatusBadge status={item.kycStatus} /></td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedKyc(item);
                          writeAuditLog('VIEW_SIGNED_KYC_DOCS', item.entityType, item.id, 'Generated 300s signed URLs for document inspection');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00C853] hover:bg-[#00A844] text-[#0A110D] font-bold text-xs transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect & Verify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Slide-Over KYC Inspection Drawer */}
        {selectedKyc && (
          <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
            <div className="w-full max-w-2xl bg-white h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between pb-4 border-b border-[#E2EBE5]">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={selectedKyc.kycStatus} />
                      <span className="text-xs font-mono text-[#64748B]">{selectedKyc.id}</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#0A110D] mt-1">{selectedKyc.name}</h3>
                    <p className="text-xs text-[#64748B]">{selectedKyc.phone} · {selectedKyc.zone}</p>
                  </div>
                  <button onClick={() => setSelectedKyc(null)} className="p-2 rounded-lg hover:bg-[#EDF4F0]">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Auth Business Rule Banner */}
                <div className="mt-4 p-3.5 rounded-xl bg-[#EDF4F0] border border-[#00C853]/30 flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#007A33] mt-0.5 shrink-0" />
                  <div className="text-xs text-[#0A110D]">
                    <span className="font-bold">2Bee Auth Rule:</span> {selectedKyc.passcodeRule}
                  </div>
                </div>

                {/* Rider Carrier Verification or Home Kitchen FB Token Verification */}
                {selectedKyc.entityType === 'RIDER' && (
                  <div className="mt-4 p-4 rounded-xl border border-[#E2EBE5] bg-[#F6F8F7] space-y-2.5">
                    <div className="text-xs font-bold uppercase text-[#334155]">Multi-Service Carrier Inspection</div>
                    <div className="text-xs text-[#334155]">Measured Dimensions: <span className="font-semibold">{selectedKyc.frontCarrierDimensions}</span></div>
                    <div className="flex flex-wrap gap-4 pt-1">
                      <label className="flex items-center gap-2 text-xs font-semibold text-[#0A110D] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedKyc.frontCarrierVerified}
                          onChange={(e) => setSelectedKyc({ ...selectedKyc, frontCarrierVerified: e.target.checked })}
                          className="accent-[#00C853] w-4 h-4"
                        />
                        Front Carrier Verified (&le; 8kg &amp; &le; 31,500 cm³)
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold text-[#0A110D] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedKyc.rearCarrierVerified}
                          onChange={(e) => setSelectedKyc({ ...selectedKyc, rearCarrierVerified: e.target.checked })}
                          className="accent-[#00C853] w-4 h-4"
                        />
                        Rear Thermal Bag Mount Verified
                      </label>
                    </div>
                  </div>
                )}

                {selectedKyc.entityType === 'HOME_KITCHEN' && (
                  <div className="mt-4 p-4 rounded-xl border border-[#E2EBE5] bg-[#F6F8F7] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#334155]">Facebook Social Proof &amp; Token Verifier</span>
                      <span className="text-xs font-bold text-[#007A33] bg-[#EDF4F0] px-2 py-0.5 rounded">BIO TOKEN MATCHED</span>
                    </div>
                    <div className="text-xs text-[#334155]">Page URL: <span className="font-mono text-[#007A33]">{selectedKyc.fbPageUrl}</span></div>
                    <div className="text-xs text-[#334155]">Expected Token: <span className="font-mono font-bold">{selectedKyc.fbVerifyToken}</span> · Daily Quota: {selectedKyc.dailyOrderLimit} orders (Cutoff {selectedKyc.dailyCutoffTime})</div>
                  </div>
                )}

                {/* Short-Lived Signed Document Previews */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase text-[#334155]">Private KYC Documents</span>
                    <span className="text-xs font-mono text-[#9A5B00] bg-[#FCF8E0] px-2.5 py-0.5 rounded-full">
                      Signed URL TTL: {signedUrlSeconds}s
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedKyc.documents.map((doc) => (
                      <div key={doc.id} className="border border-[#E2EBE5] rounded-xl p-3 bg-white">
                        <div
                          style={{ backgroundColor: doc.previewBg }}
                          className="h-28 rounded-lg p-3 text-white flex flex-col justify-between relative overflow-hidden"
                        >
                          <div className="flex justify-between items-center text-[10px] opacity-80">
                            <span>{doc.type}</span>
                            <span>R2 PRIVATE BUCKET</span>
                          </div>
                          <div>
                            <div className="text-xs font-bold">{doc.label}</div>
                            <div className="text-[11px] font-mono text-[#00C853]">{doc.serial}</div>
                          </div>
                        </div>

                        <div className="mt-2.5">
                          <input
                            type="text"
                            value={doc.rejectionReason}
                            onChange={(e) => updateDocNote(doc.id, e.target.value)}
                            placeholder="Optional rejection / re-upload note..."
                            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#E2EBE5] focus:outline-none focus:border-[#00C853]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Decision Footer */}
              <div className="pt-4 mt-6 border-t border-[#E2EBE5] flex flex-wrap items-center justify-end gap-2.5">
                <button
                  onClick={() => handleKycDecision(selectedKyc, 'REJECTED')}
                  className="px-4 py-2.5 rounded-xl bg-[#FCD8D4] text-[#E53935] font-bold text-xs hover:opacity-90"
                >
                  Reject Application
                </button>
                <button
                  onClick={() => handleKycDecision(selectedKyc, 'NEEDS_CHANGES')}
                  className="px-4 py-2.5 rounded-xl bg-[#FCF8E0] text-[#9A5B00] font-bold text-xs hover:opacity-90"
                >
                  Request Changes
                </button>
                <button
                  onClick={() => handleKycDecision(selectedKyc, 'APPROVED')}
                  className="px-5 py-2.5 rounded-xl bg-[#00C853] hover:bg-[#00A844] text-[#0A110D] font-bold text-xs shadow-sm"
                >
                  Approve &amp; Unlock Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  
}
