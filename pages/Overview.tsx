import React, { useMemo } from 'react';
import { Layers, Bike, AlertTriangle, Navigation, DollarSign, ArrowUpRight } from 'lucide-react';
import { MapContainer, TileLayer, Circle, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from 'recharts';
import { useDashboard } from '../context';
import { TrendingBadge } from '../ui';

const DHAKA_CENTER: [number, number] = [23.7925, 90.4078];

const riderIcon = L.divIcon({
  className: '',
  html: `<div style="width:28px;height:28px;border-radius:9999px;background:#0E1310;border:2px solid #00C853;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.35);color:#00C853;font-size:11px;font-weight:800;">EV</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const sosIcon = L.divIcon({
  className: '',
  html: `<div class="twobee-sos-marker" style="width:32px;height:32px;border-radius:9999px;background:#E53935;border:2px solid #FFFFFF;display:flex;align-items:center;justify-content:center;color:#FFFFFF;font-size:11px;font-weight:900;">SOS</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

export default function Overview() {
  const { formatBDT, kpis, riders, setActiveNav, sosIncidents, zones } = useDashboard();

  const revenueBars = useMemo(
    () => [
      { day: 'Thu', food: 145, ride: 62, parcel: 38, commission: 40 },
      { day: 'Fri', food: 188, ride: 74, parcel: 41, commission: 50 },
      { day: 'Sat', food: 176, ride: 81, parcel: 49, commission: 51 },
      { day: 'Sun', food: 152, ride: 69, parcel: 54, commission: 45 },
      { day: 'Mon', food: 164, ride: 72, parcel: 58, commission: 48 },
      { day: 'Tue', food: 179, ride: 78, parcel: 61, commission: 52 },
      { day: 'Today', food: 192, ride: 85, parcel: 67, commission: Math.round(kpis.netCommission / 1000) || 47 },
    ],
    [kpis.netCommission]
  );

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
          <div className="mt-1 text-xs text-[#334155]">Food · Ride · Parcel · Batches</div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-[#E2EBE5] shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>ONLINE RIDERS</span>
            <span className="p-1.5 rounded-lg bg-[#EDF4F0] text-[#007A33]"><Bike className="w-4 h-4" /></span>
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0A110D]">{kpis.onlineRidersCount} / {riders.length}</div>
          <div className="mt-1 text-xs text-[#007A33] font-medium">
            {riders.filter((r) => r.multiServiceEnabled).length} Multi-Service Ready
          </div>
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
          <div className="mt-1 text-xs text-[#E53935] font-medium underline">Open SOS Dispatch &rarr;</div>
        </div>
      </div>

      {/* Main Grid: Live Dhaka Leaflet Radar Map + 7-Day Recharts GMV */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2EBE5] shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2EBE5] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0A110D] flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#00C853]" />
                Dhaka Live Operations Radar (OpenStreetMap / CartoDB)
              </h2>
              <p className="text-xs text-[#64748B]">Real-time rider telemetry, Dhaka geofences &amp; SOS pins</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-[#334155]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00C853] inline-block" /> Online Rider
              </span>
              <span className="flex items-center gap-1.5 text-[#334155]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E53935] animate-ping inline-block" /> Active SOS
              </span>
            </div>
          </div>

          <div className="h-[380px] w-full relative">
            <MapContainer center={DHAKA_CENTER} zoom={12} className="h-full w-full" scrollWheelZoom={false}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              />

              {zones.map((z) => (
                <Circle
                  key={z.id}
                  center={[z.centerLat, z.centerLng]}
                  radius={z.radiusKm * 450}
                  pathOptions={{
                    color: '#00A844',
                    fillColor: '#00C853',
                    fillOpacity: 0.1,
                    weight: 1.5,
                  }}
                >
                  <Popup>
                    <div className="text-xs font-sans">
                      <div className="font-bold text-[#0A110D]">{z.name}</div>
                      <div className="text-[#007A33] font-semibold">Surge Bonus: +৳{z.rateBonusBdt}</div>
                      <div className="text-[#64748B]">H3: {z.h3BaseIndex}</div>
                    </div>
                  </Popup>
                </Circle>
              ))}

              {riders
                .filter((r) => r.isOnline && r.lat !== undefined && r.lng !== undefined)
                .map((r) => (
                  <Marker key={r.id} position={[r.lat!, r.lng!]} icon={riderIcon}>
                    <Popup>
                      <div className="text-xs font-sans space-y-0.5">
                        <div className="font-bold text-[#0A110D]">{r.name} ({r.id})</div>
                        <div className="text-[#334155]">{r.zone} · {r.vehicle}</div>
                        <div className="text-[#007A33] font-semibold">
                          {r.multiServiceEnabled ? 'Multi-Service Ready' : 'Standard Only'} · ★ {r.rating}
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}

              {sosIncidents
                .filter((s) => s.status !== 'RESOLVED')
                .map((s) => (
                  <Marker
                    key={s.id}
                    position={[s.lat ?? 23.7889, s.lng ?? 90.4125]}
                    icon={sosIcon}
                  >
                    <Popup>
                      <div className="text-xs font-sans space-y-1">
                        <div className="font-bold text-[#E53935]">URGENT SOS · {s.id}</div>
                        <div className="font-bold text-[#0A110D]">{s.userName}</div>
                        <div className="text-[#334155]">{s.reason}</div>
                        <div className="font-mono text-[11px]">{s.phone}</div>
                      </div>
                    </Popup>
                  </Marker>
                ))}
            </MapContainer>
          </div>
        </div>

        {/* 7-Day Multi-Vertical GMV & Commission Recharts Chart */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0A110D]">7-Day GMV &amp; Commission</h2>
            <p className="text-xs text-[#64748B]">Food Delivery, Eco-Ride &amp; Parcel Logistics (in ৳ Thousands)</p>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueBars} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2EBE5" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `৳${v}k`} />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [`৳${value}k`, String(name)]}
                  contentStyle={{ borderRadius: '10px', borderColor: '#E2EBE5', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="food" name="Food" stackId="gmv" fill="#00C853" radius={[0, 0, 0, 0]} />
                <Bar dataKey="ride" name="Ride" stackId="gmv" fill="#0E1310" radius={[0, 0, 0, 0]} />
                <Bar dataKey="parcel" name="Parcel" stackId="gmv" fill="#64748B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 bg-[#EDF4F0] rounded-lg p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#007A33]">Multi-Service Corridor Efficiency</div>
              <div className="text-xs text-[#334155]">34.8% of eligible NORMAL_ECO parcels paired with Zone A&rarr;B rides</div>
            </div>
            <button
              onClick={() => setActiveNav('reports')}
              className="text-xs font-bold text-[#007A33] hover:underline flex items-center gap-1 shrink-0"
            >
              Reports <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
