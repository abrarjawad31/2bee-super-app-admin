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

export default function Directory() {
  const { StatusBadge, directorySearch, directoryTab, formatBDT, merchants, notify, now, orders, p, riders, setDirectorySearch, setDirectoryTab, setMerchants, setRiders, t, users, writeAuditLog } = useDashboard();


    const toggleRiderField = (riderId, field, label) => {
      setRiders((prev) =>
        prev.map((r) => {
          if (r.id !== riderId) return r;
          const nextVal = !r[field];
          writeAuditLog('UPDATE_RIDER_CONFIG', 'RiderProfile', riderId, `Set ${label} = ${nextVal}`);
          notify(`${r.name}: ${label} set to ${nextVal ? 'ENABLED' : 'DISABLED'}`);
          return { ...r, [field]: nextVal };
        })
      );
    };

    const toggleMerchantOpen = (merchantId) => {
      setMerchants((prev) =>
        prev.map((m) => {
          if (m.id !== merchantId) return m;
          const nextOpen = !m.isStoreOpen;
          writeAuditLog('TOGGLE_STORE_STATUS', 'MerchantProfile', merchantId, `Set isStoreOpen = ${nextOpen}`);
          notify(`${m.name} is now ${nextOpen ? 'OPEN' : 'CLOSED'}`);
          return { ...m, isStoreOpen: nextOpen };
        })
      );
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0A110D]">Users, Riders &amp; Merchants Directory</h2>
            <p className="text-xs text-[#64748B]">Control Multi-Service eligibility, Active Devices, Store Open/Close &amp; Home Kitchen quotas</p>
          </div>
          <div className="flex gap-1.5 bg-white p-1 rounded-xl border border-[#E2EBE5]">
            {[
              { id: 'RIDERS', label: `Riders (${riders.length})` },
              { id: 'MERCHANTS', label: `Merchants & Home Kitchens (${merchants.length})` },
              { id: 'USERS', label: `All Users (${users.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setDirectoryTab(t.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                  directoryTab === t.id ? 'bg-[#0E1310] text-white' : 'text-[#334155]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
          <input
            type="text"
            value={directorySearch}
            onChange={(e) => setDirectorySearch(e.target.value)}
            placeholder="Search by name, phone (+880...), or Dhaka zone..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E2EBE5] text-xs focus:outline-none focus:border-[#00C853]"
          />
        </div>

        {directoryTab === 'RIDERS' && (
          <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EDF4F0] text-[#0A110D] text-xs uppercase">
                    <th className="py-3 px-4">Rider</th>
                    <th className="py-3 px-4">Vehicle &amp; Device</th>
                    <th className="py-3 px-4">Performance</th>
                    <th className="py-3 px-4">Online</th>
                    <th className="py-3 px-4">Front Carrier</th>
                    <th className="py-3 px-4">Multi-Service</th>
                    <th className="py-3 px-4 text-right">Security</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2EBE5] text-xs">
                  {riders
                    .filter((r) => r.name.toLowerCase().includes(directorySearch.toLowerCase()) || r.phone.includes(directorySearch))
                    .map((r) => (
                      <tr key={r.id} className="hover:bg-[#F6F8F7]">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#0A110D]">{r.name} ({r.id})</div>
                          <div className="text-[#64748B]">{r.phone} · {r.zone}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[#334155]">{r.vehicle}</div>
                          <div className="text-[11px] text-[#64748B]">{r.device}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#007A33]">★ {r.rating} · {r.completionRate}% Comp</div>
                          <div className="text-[#64748B]">COD in hand: {formatBDT(r.codInHandBdt)}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <ToggleSwitch checked={r.isOnline} onChange={() => toggleRiderField(r.id, 'isOnline', 'isOnline')} />
                        </td>
                        <td className="py-3.5 px-4">
                          <ToggleSwitch checked={r.frontCarrierVerified} onChange={() => toggleRiderField(r.id, 'frontCarrierVerified', 'frontCarrierVerified')} />
                        </td>
                        <td className="py-3.5 px-4">
                          <ToggleSwitch checked={r.multiServiceEnabled} onChange={() => toggleRiderField(r.id, 'multiServiceEnabled', 'multiServiceEnabled')} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => {
                              writeAuditLog('REVOKE_ACTIVE_DEVICE', 'ActiveDevice', r.id, `Revoked session on ${r.device}`);
                              notify(`Revoked active device token for ${r.name}`, 'error');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#FCD8D4] text-[#E53935] font-semibold"
                          >
                            Revoke Device
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {directoryTab === 'MERCHANTS' && (
          <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EDF4F0] text-[#0A110D] text-xs uppercase">
                    <th className="py-3 px-4">Merchant / Kitchen</th>
                    <th className="py-3 px-4">Type &amp; Passcode</th>
                    <th className="py-3 px-4">Daily Order Quota</th>
                    <th className="py-3 px-4">Hygiene Score</th>
                    <th className="py-3 px-4">Store Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2EBE5] text-xs">
                  {merchants
                    .filter((m) => m.name.toLowerCase().includes(directorySearch.toLowerCase()))
                    .map((m) => (
                      <tr key={m.id} className="hover:bg-[#F6F8F7]">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#0A110D]">{m.name}</div>
                          <div className="text-[#64748B]">{m.owner} · {m.phone} · {m.zone}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded bg-[#0E1310] text-white font-semibold text-[10px]">{m.type}</span>
                          <div className="mt-1 text-[11px] text-[#007A33]">
                            {m.passcodeSet ? '6-Digit Passcode Active' : 'Pending 6-Digit Setup on OTP'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#0A110D]">{m.dailyOrdersUsed} / {m.dailyOrderLimit} orders</div>
                          <div className="text-[#64748B]">Cutoff: {m.dailyCutoffTime}</div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#007A33]">★ {m.hygieneScore} / 5.0</td>
                        <td className="py-3.5 px-4">
                          <ToggleSwitch checked={m.isStoreOpen} onChange={() => toggleMerchantOpen(m.id)} />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {directoryTab === 'USERS' && (
          <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#EDF4F0] text-[#0A110D] uppercase">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Active Role</th>
                  <th className="py-3 px-4">Primary Zone</th>
                  <th className="py-3 px-4">Completed Orders</th>
                  <th className="py-3 px-4">Wallet Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EBE5]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F6F8F7]">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#0A110D]">{u.name}</div>
                      <div className="text-[#64748B]">{u.phone} · Joined {u.joined}</div>
                    </td>
                    <td className="py-3.5 px-4"><StatusBadge status={u.activeRole} /></td>
                    <td className="py-3.5 px-4">{u.zone}</td>
                    <td className="py-3.5 px-4 font-semibold">{u.totalOrders}</td>
                    <td className="py-3.5 px-4 font-bold text-[#007A33]">{formatBDT(u.walletBdt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  
}
