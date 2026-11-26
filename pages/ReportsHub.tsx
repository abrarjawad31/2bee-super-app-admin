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

export default function ReportsHub() {
  const { REPORTS_CATALOG, a, blob, csvContent, formatBDT, headers, lines, notify, orders, p, reportFrom, reportTo, reportZone, selectedReport, setReportFrom, setReportTo, setReportZone, setSelectedReport, url, writeAuditLog, z, zones } = useDashboard();


    const activeReportObj = REPORTS_CATALOG.find((r) => r.id === selectedReport) || REPORTS_CATALOG[0];

    const sampleRows = [
      { vertical: 'FOOD (Physical)', zone: 'Banani & DOHS', orders: 412, gmvBdt: 368400, commissionBdt: 66312, codShare: '64%', netRevenueBdt: 72100 },
      { vertical: 'FOOD (Home Kitchen)', zone: 'Uttara Sector 1-14', orders: 186, gmvBdt: 139500, commissionBdt: 20925, codShare: '58%', netRevenueBdt: 24180 },
      { vertical: 'RIDE (Glafit EV)', zone: 'Gulshan 1 & 2', orders: 529, gmvBdt: 121670, commissionBdt: 18250, codShare: '31%', netRevenueBdt: 21400 },
      { vertical: 'PARCEL (NORMAL_ECO)', zone: 'Dhanmondi', orders: 294, gmvBdt: 32340, commissionBdt: 6468, codShare: '42%', netRevenueBdt: 9850 },
      { vertical: 'MULTI_SERVICE BATCH', zone: 'Gulshan → Dhanmondi', orders: 102, gmvBdt: 36210, commissionBdt: 6018, codShare: '36%', netRevenueBdt: 7940 },
    ].filter((r) => reportZone === 'ALL' || r.zone === reportZone);

    // Download UTF-8 CSV with BOM (\uFEFF) so Excel renders ৳ cleanly
    const downloadCsvWithBom = () => {
      const headers = ['Vertical / Segment', 'Dhaka Zone', 'Orders', 'GMV (BDT)', 'Commission (BDT)', 'COD Share', 'Net Revenue (BDT)'];
      const lines = sampleRows.map((r) =>
        [r.vertical, r.zone, r.orders, `৳${r.gmvBdt}`, `৳${r.commissionBdt}`, r.codShare, `৳${r.netRevenueBdt}`].join(',')
      );
      const csvContent = '\uFEFF' + [headers.join(','), ...lines].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `2Bee_${selectedReport}_${reportFrom}_to_${reportTo}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      writeAuditLog('EXPORT_REPORT_CSV', 'Report', selectedReport, `Exported UTF-8 BOM CSV (${reportFrom} to ${reportTo})`);
      notify(`Downloaded ${activeReportObj.name} (CSV with UTF-8 BOM)!`);
    };

    const exportPdfPrint = () => {
      writeAuditLog('EXPORT_REPORT_PDF', 'Report', selectedReport, `Triggered branded PDF summary export`);
      notify('Opening print-ready 2Bee Executive PDF layout...');
      window.print();
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0A110D]">Operational &amp; Financial Reports Hub (9 Modules)</h2>
            <p className="text-xs text-[#64748B]">UTF-8 BOM CSV exports (Excel-safe ৳ symbol) &amp; branded 2Bee PDF summaries</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={downloadCsvWithBom}
              className="px-4 py-2 rounded-xl bg-[#00C853] hover:bg-[#00A844] text-[#0A110D] font-bold text-xs flex items-center gap-1.5 shadow-xs"
            >
              <Download className="w-4 h-4" /> Download CSV (৳ BOM)
            </button>
            <button
              onClick={exportPdfPrint}
              className="px-4 py-2 rounded-xl bg-[#0E1310] text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-[#00C853]" /> Export PDF Summary
            </button>
          </div>
        </div>

        {/* Report Selector & Date/Zone Filters */}
        <div className="bg-white rounded-xl border border-[#E2EBE5] p-4 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="md:col-span-2">
            <label className="block font-bold text-[#334155] mb-1">Select Report</label>
            <select
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5] bg-[#F6F8F7] font-semibold text-[#0A110D]"
            >
              {REPORTS_CATALOG.map((rep) => (
                <option key={rep.id} value={rep.id}>{rep.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#334155] mb-1">Dhaka Zone</label>
            <select
              value={reportZone}
              onChange={(e) => setReportZone(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5] bg-[#F6F8F7]"
            >
              <option value="ALL">All Dhaka Zones</option>
              {zones.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-[#334155] mb-1">From</label>
              <input type="date" value={reportFrom} onChange={(e) => setReportFrom(e.target.value)} className="w-full px-2 py-2 rounded-lg border border-[#E2EBE5]" />
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1">To</label>
              <input type="date" value={reportTo} onChange={(e) => setReportTo(e.target.value)} className="w-full px-2 py-2 rounded-lg border border-[#E2EBE5]" />
            </div>
          </div>
        </div>

        {/* Active Report Metadata & Data Table */}
        <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
          <div className="p-4 bg-[#EDF4F0] border-b border-[#E2EBE5] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-[#0A110D]">{activeReportObj.name}</h3>
              <p className="text-xs text-[#334155]">{activeReportObj.summary}</p>
            </div>
            <span className="text-[11px] font-mono bg-white px-2.5 py-1 rounded border border-[#E2EBE5] text-[#64748B]">
              Models: {activeReportObj.models}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F6F8F7] text-[#334155] uppercase border-b border-[#E2EBE5]">
                  <th className="py-3 px-4">Vertical / Segment</th>
                  <th className="py-3 px-4">Dhaka Zone</th>
                  <th className="py-3 px-4">Completed Trips/Orders</th>
                  <th className="py-3 px-4">Gross GMV</th>
                  <th className="py-3 px-4">Platform Commission</th>
                  <th className="py-3 px-4">COD Ratio</th>
                  <th className="py-3 px-4">Net Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EBE5]">
                {sampleRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F6F8F7]">
                    <td className="py-3.5 px-4 font-bold text-[#0A110D]">{row.vertical}</td>
                    <td className="py-3.5 px-4">{row.zone}</td>
                    <td className="py-3.5 px-4 font-semibold">{row.orders}</td>
                    <td className="py-3.5 px-4 font-bold">{formatBDT(row.gmvBdt)}</td>
                    <td className="py-3.5 px-4 text-[#007A33] font-semibold">{formatBDT(row.commissionBdt)}</td>
                    <td className="py-3.5 px-4">{row.codShare}</td>
                    <td className="py-3.5 px-4 font-bold text-[#007A33]">{formatBDT(row.netRevenueBdt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  
}
