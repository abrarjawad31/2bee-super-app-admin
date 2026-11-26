import React from 'react';
import { Send, Trash2, ShieldCheck } from 'lucide-react';
import { useDashboard } from '../context';
import { adminApi } from '../src/lib/api';
import type { ReviewItem } from '../types';

export default function BroadcastsAndAudit() {
  const {
    auditLogs,
    broadcastBody,
    broadcastRole,
    broadcastTitle,
    broadcastZone,
    notify,
    reviews,
    setBroadcastBody,
    setBroadcastRole,
    setBroadcastTitle,
    setBroadcastZone,
    setReviews,
    useMock,
    writeAuditLog,
    zones,
  } = useDashboard();

  const sendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim()) return;

    try {
      if (!useMock) {
        await adminApi.broadcastNotification({
          targetRole: broadcastRole,
          zoneId: broadcastZone === 'ALL' ? undefined : broadcastZone,
          title: broadcastTitle.trim(),
          body: broadcastBody.trim(),
        });
      }
      writeAuditLog('FCM_PUSH_BROADCAST', 'NotificationItem', `${broadcastRole}:${broadcastZone}`, `Sent FCM + In-App push: "${broadcastTitle}"`);
      notify(`FCM Push & In-App Notification sent to ${broadcastRole} (${broadcastZone})!`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to send broadcast', 'error');
    }
  };

  const deleteReview = async (rev: ReviewItem) => {
    try {
      if (!useMock) {
        await adminApi.deleteReview(rev.id);
      }
      setReviews((prev) => prev.filter((r) => r.id !== rev.id));
      writeAuditLog('DELETE_ABUSIVE_REVIEW', 'Review', rev.id, `Removed review by ${rev.author} on ${rev.target}`);
      notify(`Review ${rev.id} removed & logged to AuditLog.`, 'error');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete review', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* FCM Push Broadcast Composer */}
        <form onSubmit={sendBroadcast} className="bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm space-y-3.5">
          <h3 className="text-base font-bold text-[#0A110D] flex items-center gap-2">
            <Send className="w-4 h-4 text-[#00C853]" />
            FCM Cloud Messaging &amp; In-App Broadcast
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Target Role</label>
              <select value={broadcastRole} onChange={(e) => setBroadcastRole(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5]">
                <option value="CLIENT">CLIENT (App Users)</option>
                <option value="RIDER">RIDER (Glafit &amp; Partner Fleet)</option>
                <option value="MERCHANT">MERCHANT (Physical &amp; Home Kitchen)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Target Dhaka Zone</label>
              <select value={broadcastZone} onChange={(e) => setBroadcastZone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5]">
                <option value="ALL">All Dhaka Zones</option>
                {zones.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
              </select>
            </div>
          </div>
          <div className="text-xs">
            <label className="block font-semibold mb-1">Notification Title</label>
            <input type="text" value={broadcastTitle} onChange={(e) => setBroadcastTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5] font-semibold" />
          </div>
          <div className="text-xs">
            <label className="block font-semibold mb-1">Message Body</label>
            <textarea rows={2} value={broadcastBody} onChange={(e) => setBroadcastBody(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5]" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#00C853] hover:bg-[#00A844] text-[#0A110D] font-bold text-xs">
            Dispatch Push Notification &amp; Write AuditLog
          </button>
        </form>

        {/* Review Moderation */}
        <div className="bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-[#0A110D]">Ratings &amp; Review Moderation</h3>
          <div className="space-y-2.5">
            {reviews.map((rev) => (
              <div key={rev.id} className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${rev.flagged ? 'bg-[#FCD8D4]/30 border-[#E53935]/40' : 'bg-[#F6F8F7] border-[#E2EBE5]'}`}>
                <div>
                  <div className="font-bold text-[#0A110D]">
                    {rev.author} &rarr; {rev.target} <span className="text-[#9A5B00]">(★ {rev.rating})</span>
                  </div>
                  <p className="text-[#334155] mt-1">"{rev.comment}"</p>
                  <span className="text-[10px] text-[#64748B]">{rev.orderId} · {rev.createdAt}</span>
                </div>
                <button
                  onClick={() => deleteReview(rev)}
                  className="p-2 rounded-lg bg-[#FCD8D4] text-[#E53935] hover:opacity-80 shrink-0"
                  title="Delete Review"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Immutable AuditLog Table */}
      <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 bg-[#0E1310] text-white flex items-center justify-between">
          <div className="font-bold text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#00C853]" />
            Immutable Admin AuditLog (Live Session Stream)
          </div>
          <span className="text-xs text-slate-400">{auditLogs.length} recorded actions</span>
        </div>
        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EDF4F0] text-[#0A110D] uppercase">
                <th className="py-2.5 px-4">Log ID</th>
                <th className="py-2.5 px-4">Time</th>
                <th className="py-2.5 px-4">Actor</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Entity</th>
                <th className="py-2.5 px-4">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EBE5]">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 px-4 font-mono font-bold text-[#64748B]">{log.id}</td>
                  <td className="py-2.5 px-4 text-[#64748B]">{log.time}</td>
                  <td className="py-2.5 px-4 font-semibold">{log.actor}</td>
                  <td className="py-2.5 px-4"><span className="px-2 py-0.5 rounded bg-[#EDF4F0] text-[#007A33] font-mono font-bold">{log.action}</span></td>
                  <td className="py-2.5 px-4 font-mono">{log.entityType} · {log.entityId}</td>
                  <td className="py-2.5 px-4 text-[#334155]">{log.meta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
