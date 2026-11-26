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

export default function Overview() {
  const { formatBDT, kpis, p, riders, s, selectedMapPin, setActiveNav, setSelectedMapPin, sosIncidents, t, z, zones } = useDashboard();


    const revenueBars = [
      { day: 'Thu', food: 145, ride: 62, parcel: 38 },
      { day: 'Fri', food: 188, ride: 74, parcel: 41 },
      { day: 'Sat', food: 176, ride: 81, parcel: 49 },
      { day: 'Sun', food: 152, ride: 69, parcel: 54 },
      { day: 'Mon', food: 164, ride: 72, parcel: 58 },
      { day: 'Tue', food: 179, ride: 78, parcel: 61 },
      { day: 'Today', food: 192, ride: 85, parcel: 67 },
    ];

    return (
      <div className="space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl p-5 border border-[#E2EBE5] shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
              <span>TODAY'S GMV (BDT)</span>
              <span className="p-1.5 rounded-lg bg-[#EDF4F0] text-[#007A33]"><TrendingBadge /></span>
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0A110D]">{formatBDT(kpis.todayGmv)}</div>
            <div className="mt-1 text-xs text-[#007A33] font-medium">+14.2% vs yesterday</div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#E2EBE5] shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
              <span>NET COMMISSION</span>
              <span className="p-1.5 rounded-lg bg-[#EDF4F0] text-[#007A33]"><DollarSign className="w-4 h-4" /></span>
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0A110D]">{formatBDT(kpis.netCommission)}</div>
            <div className="mt-1 text-xs text-[#64748B]">Avg 16.4% take-rate</div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#E2EBE5] shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
              <span>ACTIVE VERTICALS</span>
              <span className="p-1.5 rounded-lg bg-[#EDF4F0] text-[#007A33]"><Layers className="w-4 h-4" /></span>
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0A110D]">{kpis.activeOrdersCount} Live</div>
            <div className="mt-1 text-xs text-[#334155]">Food · Ride · Parcel · 1 Batch</div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#E2EBE5] shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
              <span>ONLINE RIDERS</span>
              <span className="p-1.5 rounded-lg bg-[#EDF4F0] text-[#007A33]"><Bike className="w-4 h-4" /></span>
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0A110D]">{kpis.onlineRidersCount} / {riders.length}</div>
            <div className="mt-1 text-xs text-[#007A33] font-medium">3 Multi-Service Ready</div>
          </div>

          <div
            onClick={() => setActiveNav('sos')}
            className={`cursor-pointer rounded-xl p-5 border transition shadow-sm ${
              kpis.activeSosCount > 0 ? 'bg-[#FCD8D4]/40 border-[#E53935]' : 'bg-white border-[#E2EBE5]'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
              <span>ACTIVE SOS ALERTS</span>
              <span className="p-1.5 rounded-lg bg-[#FCD8D4] text-[#E53935]"><AlertTriangle className="w-4 h-4" /></span>
            </div>
            <div className="mt-2 text-2xl font-bold text-[#E53935]">{kpis.activeSosCount} Urgent</div>
            <div className="mt-1 text-xs text-[#E53935] font-medium underline">Open SOS Dispatch →</div>
          </div>
        </div>

        {/* Main Grid: Live Dhaka Radar Map + 7-Day Revenue Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Dhaka Live Radar Map */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2EBE5] shadow-sm overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-[#E2EBE5] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0A110D] flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-[#00C853]" />
                  Dhaka Live Operations Radar (OSM / Leaflet Sim)
                </h2>
                <p className="text-xs text-[#64748B]">Real-time rider telemetry, Zone A→B multi-service corridor & SOS pins</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-[#334155]"><span className="w-2.5 h-2.5 rounded-full bg-[#00C853] inline-block" /> Rider</span>
                <span className="flex items-center gap-1.5 text-[#334155]"><span className="w-2.5 h-2.5 rounded-full bg-[#E53935] animate-ping inline-block" /> SOS</span>
              </div>
            </div>

            <div className="relative flex-1 min-h-[360px] bg-[#E9F1EC] select-none overflow-hidden">
              {/* Stylized Dhaka Geography & Rivers SVG */}
              <svg className="w-full h-full absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Turag & Buriganga Rivers */}
                <path d="M 10,0 Q 16,35 12,65 T 28,100 L 0,100 L 0,0 Z" fill="#CFE4EC" />
                <path d="M 85,0 Q 82,45 92,75 L 100,100 L 100,0 Z" fill="#CFE4EC" />
                {/* Major Dhaka Arterials (Airport Rd, Mirpur Rd, Pragati Sarani) */}
                <path d="M 46,5 L 54,36 L 62,42 L 66,78" stroke="#FFFFFF" strokeWidth="1.2" fill="none" />
                <path d="M 30,28 L 36,64 L 64,76" stroke="#FFFFFF" strokeWidth="1.1" fill="none" />
                <path d="M 28,36 L 62,38" stroke="#FFFFFF" strokeWidth="0.9" fill="none" />
                {/* Active Multi-Service Corridor Line (Gulshan -> Dhanmondi) */}
                <path
                  d="M 62,38 Q 48,48 36,64"
                  stroke="#00A844"
                  strokeWidth="0.9"
                  strokeDasharray="2,1.5"
                  fill="none"
                />
              </svg>

              {/* Zone Geofence Circles */}
              {zones.map((z) => (
                <div
                  key={z.id}
                  style={{ left: `${z.mapX}%`, top: `${z.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <div className="w-20 h-20 rounded-full border border-[#00A844]/30 bg-[#00C853]/10 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-[#007A33] bg-white/85 px-1.5 py-0.5 rounded shadow-xs whitespace-nowrap">
                      {z.name.split(' ')[0]} (+৳{z.rateBonusBdt})
                    </span>
                  </div>
                </div>
              ))}

              {/* Moving Online Rider Pins */}
              {riders.filter((r) => r.isOnline).map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedMapPin({ type: 'RIDER', data: r })}
                  style={{ left: `${r.mapX}%`, top: `${r.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-linear group z-10"
                  title={`${r.name} (${r.id})`}
                >
                  <div className="w-7 h-7 rounded-full bg-[#0E1310] border-2 border-[#00C853] text-white flex items-center justify-center shadow-md group-hover:scale-110 transition">
                    <Bike className="w-3.5 h-3.5 text-[#00C853]" />
                  </div>
                </button>
              ))}

              {/* Active SOS Pulsing Pins */}
              {sosIncidents.filter((s) => s.status !== 'RESOLVED').map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedMapPin({ type: 'SOS', data: s })}
                  style={{ left: `${s.mapX}%`, top: `${s.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                >
                  <span className="absolute inset-0 rounded-full bg-[#E53935] animate-ping opacity-75" />
                  <div className="relative w-8 h-8 rounded-full bg-[#E53935] border-2 border-white text-white flex items-center justify-center shadow-lg">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                </button>
              ))}

              {/* Selected Pin Popover */}
              {selectedMapPin && (
                <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-80 bg-[#0E1310] text-white p-3.5 rounded-xl border border-[#171F1B] shadow-xl z-30">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${selectedMapPin.type === 'SOS' ? 'bg-[#E53935] text-white' : 'bg-[#00C853] text-[#0A110D]'}`}>
                        {selectedMapPin.type === 'SOS' ? 'URGENT SOS PIN' : 'ONLINE GLAFIT RIDER'}
                      </span>
                      <h4 className="font-bold text-sm mt-1.5">
                        {selectedMapPin.type === 'SOS' ? selectedMapPin.data.userName : `${selectedMapPin.data.name} (${selectedMapPin.data.id})`}
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        {selectedMapPin.type === 'SOS'
                          ? `${selectedMapPin.data.coords} · ${selectedMapPin.data.reason}`
                          : `${selectedMapPin.data.zone} · ${selectedMapPin.data.multiServiceEnabled ? 'Multi-Service Active' : 'Standard Only'}`}
                      </p>
                    </div>
                    <button onClick={() => setSelectedMapPin(null)} className="text-slate-400 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 7-Day Multi-Vertical GMV Chart */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0A110D]">7-Day GMV by Service Vertical</h2>
              <p className="text-xs text-[#64748B]">Food Delivery, Eco-Ride & Parcel Logistics (in ৳ Thousands)</p>

              <div className="flex items-center gap-4 mt-4 text-xs font-medium">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-xs bg-[#00C853]" /> Food</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-xs bg-[#0E1310]" /> Ride</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-xs bg-[#64748B]" /> Parcel</span>
              </div>
            </div>

            <div className="mt-6 h-52 flex items-end justify-between gap-2 pt-4 border-b border-[#E2EBE5]">
              {revenueBars.map((b) => {
                const total = b.food + b.ride + b.parcel;
                return (
                  <div key={b.day} className="flex-1 flex flex-col items-center group">
                    <span className="text-[10px] font-semibold text-[#334155] mb-1 opacity-80 group-hover:opacity-100">
                      ৳{total}k
                    </span>
                    <div className="w-full max-w-[34px] flex flex-col-reverse rounded-t-md overflow-hidden">
                      <div style={{ height: `${b.food * 0.55}px` }} className="bg-[#00C853] transition-all" title={`Food: ৳${b.food}k`} />
                      <div style={{ height: `${b.ride * 0.55}px` }} className="bg-[#0E1310] transition-all" title={`Ride: ৳${b.ride}k`} />
                      <div style={{ height: `${b.parcel * 0.55}px` }} className="bg-[#64748B] transition-all" title={`Parcel: ৳${b.parcel}k`} />
                    </div>
                    <span className="text-xs font-medium text-[#64748B] mt-2">{b.day}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 bg-[#EDF4F0] rounded-lg p-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-[#007A33]">Multi-Service Corridor Efficiency</div>
                <div className="text-xs text-[#334155]">34.8% of eligible NORMAL_ECO parcels paired with Zone A→B rides</div>
              </div>
              <button
                onClick={() => setActiveNav('reports')}
                className="text-xs font-bold text-[#007A33] hover:underline flex items-center gap-1"
              >
                Reports <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  
}
