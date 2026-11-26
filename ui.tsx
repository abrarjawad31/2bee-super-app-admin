import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useDashboard } from './context';

export function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button type="button" onClick={onChange} className={`w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center ${checked ? 'bg-[#00C853]' : 'bg-slate-300'}`}>
      <span className={`w-4.5 h-4.5 rounded-full bg-white shadow-xs transform transition-transform ${checked ? 'translate-x-4.5' : 'translate-x-0'}`} />
    </button>
  );
}

export function TrendingBadge() {
  return <ArrowUpRight className="w-4 h-4" />;
}

export function StatusBadge({ status }: { status: string }) {
  const { activeNav, BRAND } = useDashboard();
  const s = String(status || '').toUpperCase();
  let bg = BRAND.successBg;
  let color = BRAND.successText;
  if (['PENDING', 'NEEDS_CHANGES', 'PREPARING', 'HOLD_48H', 'PENDING_HANDOVER', 'INVESTIGATING'].includes(s)) {
    bg = BRAND.warnBg;
    color = BRAND.warnText;
  } else if (['REJECTED', 'ACTIVE', 'CANCELLED', 'REFUNDED', 'ERROR'].includes(s) && s !== 'ACTIVE_CORRIDOR') {
    if (s === 'ACTIVE' && activeNav !== 'sos') {
      bg = BRAND.successBg;
      color = BRAND.successText;
    } else {
      bg = BRAND.errorBg;
      color = BRAND.errorText;
    }
  }
  return <span style={{ backgroundColor: bg, color }} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-tight whitespace-nowrap">{status}</span>;
}
