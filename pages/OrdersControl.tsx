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

export default function OrdersControl() {
  const { StatusBadge, formatBDT, notify, now, orderPayFilter, orderTab, orderZoneFilter, orders, p, selectedOrder, setOrderPayFilter, setOrderTab, setOrderZoneFilter, setOrders, setSelectedOrder, t, writeAuditLog, z, zones } = useDashboard();


    const filtered = orders.filter((o) => {
      if (orderTab !== 'ALL' && o.vertical !== orderTab) return false;
      if (orderZoneFilter !== 'ALL' && o.zone !== orderZoneFilter) return false;
      if (orderPayFilter !== 'ALL' && o.paymentMethod !== orderPayFilter) return false;
      return true;
    });

    const overrideOrder = (order, newStatus, extraNote) => {
      const updated = {
        ...order,
        status: newStatus,
        timeline: [...order.timeline, `Just now [ADMIN OVERRIDE]: ${extraNote}`],
      };
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
      setSelectedOrder(updated);
      writeAuditLog('ORDER_ADMIN_OVERRIDE', order.vertical, order.id, `${newStatus} — ${extraNote}`);
      notify(`Order ${order.id} updated to ${newStatus}`);
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0A110D]">Live Dispatch &amp; Order Control Center</h2>
            <p className="text-xs text-[#64748B]">Control Food Orders, Eco-Rides, Parcels &amp; Multi-Service Corridor Batches</p>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-white p-1 rounded-xl border border-[#E2EBE5]">
            {[
              { id: 'ALL', label: 'All Verticals' },
              { id: 'FOOD', label: 'Food Orders' },
              { id: 'RIDE', label: 'Ride Trips' },
              { id: 'PARCEL', label: 'Parcels' },
              { id: 'MULTI_SERVICE', label: 'Multi-Service Batches' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setOrderTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  orderTab === tab.id ? 'bg-[#0E1310] text-white' : 'text-[#334155] hover:bg-[#EDF4F0]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-3 bg-white p-3.5 rounded-xl border border-[#E2EBE5]">
          <Filter className="w-4 h-4 text-[#64748B]" />
          <select
            value={orderZoneFilter}
            onChange={(e) => setOrderZoneFilter(e.target.value)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-[#E2EBE5] bg-[#F6F8F7]"
          >
            <option value="ALL">All Dhaka Zones</option>
            {zones.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
          </select>
          <select
            value={orderPayFilter}
            onChange={(e) => setOrderPayFilter(e.target.value)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-[#E2EBE5] bg-[#F6F8F7]"
          >
            <option value="ALL">All Payment Methods</option>
            <option value="COD">COD (Cash on Delivery)</option>
            <option value="STRIPE_SANDBOX">STRIPE_SANDBOX</option>
            <option value="WALLET">2Bee Wallet</option>
          </select>
        </div>

        {/* Multi-Service Isolation Info Banner */}
        <div className="p-3.5 rounded-xl bg-[#EDF4F0] border border-[#00C853]/30 flex items-center gap-3 text-xs text-[#0A110D]">
          <ShieldCheck className="w-4 h-4 text-[#007A33] shrink-0" />
          <span>
            <strong>Multi-Service Privacy Isolation Active:</strong> Only <code className="font-mono bg-white px-1 rounded">NORMAL_ECO</code> parcels (&le; 8 kg, &le; 31,500 cm³) pair with Zone A &rarr; Zone B Rides. Passenger &amp; Parcel clients remain strictly isolated.
          </span>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#EDF4F0] text-[#0A110D] text-xs uppercase">
                  <th className="py-3 px-4">Order / Batch ID</th>
                  <th className="py-3 px-4">Summary</th>
                  <th className="py-3 px-4">Assigned Rider</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EBE5] text-sm">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F6F8F7]">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-xs text-[#0A110D]">{o.id}</div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#0E1310] text-[#00C853]">{o.vertical}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#0A110D] text-xs">{o.title}</div>
                      <div className="text-xs text-[#64748B]">{o.merchant} · {o.zone}</div>
                      {o.isPairedBatch && (
                        <span className="inline-block mt-1 text-[10px] font-semibold bg-[#EDF4F0] text-[#007A33] px-2 py-0.5 rounded">
                          Paired in {o.batchId} (Isolated)
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#334155]">{o.rider}</td>
                    <td className="py-3.5 px-4 text-xs font-mono text-[#334155]">{o.paymentMethod}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-xs text-[#0A110D]">{formatBDT(o.amountBdt)}</div>
                      <div className="text-[11px] text-[#007A33]">Comm: {formatBDT(o.commissionBdt)}</div>
                    </td>
                    <td className="py-3.5 px-4"><StatusBadge status={o.status} /></td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(o)}
                        className="px-3 py-1.5 rounded-lg border border-[#E2EBE5] hover:border-[#00C853] text-xs font-semibold text-[#0A110D]"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Override & Chat Inspection Drawer */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
            <div className="w-full max-w-xl bg-white h-full overflow-y-auto p-6 shadow-2xl space-y-5">
              <div className="flex items-start justify-between border-b border-[#E2EBE5] pb-4">
                <div>
                  <span className="text-xs font-mono text-[#64748B]">{selectedOrder.vertical} · Handover PIN: {selectedOrder.pin}</span>
                  <h3 className="text-lg font-bold text-[#0A110D]">{selectedOrder.id} — {selectedOrder.title}</h3>
                  <p className="text-xs text-[#64748B]">{selectedOrder.customer}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-lg hover:bg-[#EDF4F0]"><X className="w-5 h-5" /></button>
              </div>

              {/* Timeline */}
              <div>
                <h4 className="text-xs font-bold uppercase text-[#334155] mb-2">Live Event Timeline</h4>
                <div className="space-y-2 bg-[#F6F8F7] p-3.5 rounded-xl border border-[#E2EBE5]">
                  {selectedOrder.timeline.map((step, i) => (
                    <div key={i} className="text-xs text-[#0A110D] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#00C853]" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Read-Only Dispute Chat Log */}
              <div>
                <h4 className="text-xs font-bold uppercase text-[#334155] mb-2 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" /> Read-Only ChatThread Inspection
                </h4>
                <div className="space-y-2 bg-[#0E1310] text-white p-3.5 rounded-xl">
                  {selectedOrder.chat.length === 0 ? (
                    <div className="text-xs text-slate-400">No chat messages exchanged on this order.</div>
                  ) : (
                    selectedOrder.chat.map((m, i) => (
                      <div key={i} className="text-xs">
                        <span className="font-bold text-[#00C853]">[{m.sender} · {m.name} {m.time}]: </span>
                        <span className="text-slate-200">{m.text}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Admin Override Controls */}
              <div className="space-y-3 pt-2 border-t border-[#E2EBE5]">
                <h4 className="text-xs font-bold uppercase text-[#334155]">Admin Dispatch Overrides</h4>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => overrideOrder(selectedOrder, 'DELIVERED', 'Force completed by Admin after phone verification')}
                    className="px-3.5 py-2 rounded-lg bg-[#00C853] text-[#0A110D] font-bold text-xs"
                  >
                    Force Complete / Delivered
                  </button>
                  <button
                    onClick={() => {
                      const nextRider = 'Mahfuzur Rahman (R-28)';
                      setOrders((prev) => prev.map((o) => (o.id === selectedOrder.id ? { ...o, rider: nextRider } : o)));
                      setSelectedOrder({ ...selectedOrder, rider: nextRider });
                      writeAuditLog('REASSIGN_RIDER', selectedOrder.vertical, selectedOrder.id, `Reassigned to ${nextRider}`);
                      notify(`Reassigned ${selectedOrder.id} to ${nextRider}`);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#0E1310] text-white font-bold text-xs"
                  >
                    Reassign to Nearest Glafit Rider
                  </button>
                  <button
                    onClick={() => overrideOrder(selectedOrder, 'REFUNDED', `Full refund (${formatBDT(selectedOrder.amountBdt)}) issued to client wallet`)}
                    className="px-3.5 py-2 rounded-lg bg-[#FCD8D4] text-[#E53935] font-bold text-xs"
                  >
                    Cancel &amp; Refund ({formatBDT(selectedOrder.amountBdt)})
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  
}
