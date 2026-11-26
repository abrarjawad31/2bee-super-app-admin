import React from 'react';
import { Lock, X } from 'lucide-react';
import { useDashboard } from '../context';
import { adminApi } from '../src/lib/api';

export default function Finance() {
  const {
    StatusBadge,
    adjustAmount,
    adjustReason,
    adjustType,
    codLedger,
    formatBDT,
    notify,
    payoutHolds,
    selectedCodIds,
    setAdjustAmount,
    setAdjustReason,
    setAdjustType,
    setCodLedger,
    setPayoutHolds,
    setSelectedCodIds,
    setWalletAdjustModal,
    setWallets,
    useMock,
    walletAdjustModal,
    wallets,
    writeAuditLog,
  } = useDashboard();

  const settleSelectedCod = async () => {
    if (selectedCodIds.length === 0) return;
    const toSettle = codLedger.filter((c) => selectedCodIds.includes(c.id) && !c.settled);
    const totalAmt = toSettle.reduce((sum, c) => sum + c.amountBdt, 0);

    try {
      if (!useMock) {
        await adminApi.settleCodLedger(selectedCodIds);
      }
      setCodLedger((prev) => prev.map((c) => (selectedCodIds.includes(c.id) ? { ...c, settled: true } : c)));
      setWallets((prev) =>
        prev.map((w) => {
          const riderSettled = toSettle.filter((c) => c.riderName === w.ownerName).reduce((s, c) => s + c.amountBdt, 0);
          return riderSettled > 0 ? { ...w, codCashInHandBdt: Math.max(0, w.codCashInHandBdt - riderSettled) } : w;
        })
      );
      setSelectedCodIds([]);
      writeAuditLog('SETTLE_COD_LEDGER', 'CodLedger', toSettle.map((x) => x.id).join(','), `Settled ${formatBDT(totalAmt)} via COD_OFFSET`);
      notify(`Settled ${toSettle.length} COD records (${formatBDT(totalAmt)}) & created COD_OFFSET!`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to settle COD ledger', 'error');
    }
  };

  const handleWalletAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAdjustModal || !adjustReason.trim()) return;
    const delta = Number(adjustAmount) || 0;
    const signedDelta = adjustType === 'COD_OFFSET' || adjustType === 'COMMISSION' ? -Math.abs(delta) : Math.abs(delta);

    try {
      if (!useMock) {
        await adminApi.adjustWallet(walletAdjustModal.id, {
          type: adjustType,
          amountBdt: signedDelta,
          reason: adjustReason.trim(),
        });
      }
      setWallets((prev) =>
        prev.map((w) => (w.id === walletAdjustModal.id ? { ...w, balanceBdt: w.balanceBdt + signedDelta } : w))
      );
      writeAuditLog('WALLET_MANUAL_ADJUSTMENT', 'WalletAccount', walletAdjustModal.id, `${adjustType} ${signedDelta >= 0 ? '+' : ''}${formatBDT(signedDelta)} · Reason: ${adjustReason}`);
      notify(`Adjusted ${walletAdjustModal.ownerName}'s wallet by ${formatBDT(signedDelta)}`);
      setWalletAdjustModal(null);
      setAdjustReason('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to adjust wallet', 'error');
    }
  };

  const resolvePayoutHold = async (holdId: string, action: 'FORCE_APPLY' | 'CANCEL') => {
    try {
      if (!useMock) {
        await adminApi.processPayoutBatch({ holdId, action });
      }
      setPayoutHolds((prev) => prev.filter((h) => h.id !== holdId));
      writeAuditLog(`PAYOUT_48H_${action}`, 'PayoutAccount', holdId, `Admin executed ${action} on 48-hour payout account hold`);
      notify(`PayoutAccount ${holdId}: ${action} completed`, action === 'CANCEL' ? 'error' : 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to resolve payout hold', 'error');
    }
  };

  const processFridayBatch = async () => {
    try {
      if (!useMock) {
        await adminApi.processPayoutBatch({ schedule: 'FRIDAY_BATCH' });
      }
      writeAuditLog('PROCESS_FRIDAY_PAYOUT_BATCH', 'WalletTransaction', 'BATCH-FRI', 'Processed scheduled Friday BDT payouts');
      notify('Friday Payout Batch processed! Summary ready in Reports.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to process payout batch', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* 48-Hour Payout Security Guard Monitor */}
      <div className="bg-white rounded-xl border border-[#E2EBE5] p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0A110D] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#9A5B00]" />
              48-Hour Payout Account Security Guard (bKash · Nagad · Rocket · BEFTN)
            </h2>
            <p className="text-xs text-[#64748B]">Changes to PayoutAccount trigger a mandatory 48h pendingEffectiveAt hold against account takeover</p>
          </div>
          <button
            onClick={processFridayBatch}
            className="px-4 py-2 rounded-xl bg-[#0E1310] text-white font-bold text-xs"
          >
            Process Friday Payout Batch
          </button>
        </div>

        {payoutHolds.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#EDF4F0] text-xs font-medium text-[#007A33]">No pending 48-hour payout modifications right now.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {payoutHolds.map((h) => (
              <div key={h.id} className="p-4 rounded-xl bg-[#FCF8E0]/60 border border-[#9A5B00]/30 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#0A110D]">{h.ownerName} ({h.role})</span>
                    <StatusBadge status={`${h.remainingHours}h Remaining`} />
                  </div>
                  <div className="text-xs text-[#334155] mt-1.5">Old: <span className="font-mono">{h.oldProvider}</span></div>
                  <div className="text-xs font-bold text-[#007A33]">New: <span className="font-mono">{h.newProvider}</span></div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => resolvePayoutHold(h.id, 'FORCE_APPLY')}
                    className="flex-1 py-1.5 rounded-lg bg-[#00C853] text-[#0A110D] font-bold text-xs"
                  >
                    Verify &amp; Force Apply
                  </button>
                  <button
                    onClick={() => resolvePayoutHold(h.id, 'CANCEL')}
                    className="flex-1 py-1.5 rounded-lg bg-[#FCD8D4] text-[#E53935] font-bold text-xs"
                  >
                    Emergency Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rider COD Cash-in-Hand Reconciliation */}
      <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-[#E2EBE5] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#0A110D]">Rider COD Cash-in-Hand Reconciliation (CodLedger)</h3>
            <p className="text-xs text-[#64748B]">Verify cash deposited at Dhaka Hub and issue COD_OFFSET ledger entries</p>
          </div>
          <button
            onClick={settleSelectedCod}
            disabled={selectedCodIds.length === 0}
            className="px-4 py-2 rounded-xl bg-[#00C853] disabled:opacity-40 text-[#0A110D] font-bold text-xs"
          >
            Settle Selected COD ({selectedCodIds.length})
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EDF4F0] text-[#0A110D] uppercase">
                <th className="py-3 px-4 w-10">Pick</th>
                <th className="py-3 px-4">Ledger ID</th>
                <th className="py-3 px-4">Rider</th>
                <th className="py-3 px-4">Order Ref</th>
                <th className="py-3 px-4">COD Amount</th>
                <th className="py-3 px-4">Collected</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EBE5]">
              {codLedger.map((c) => (
                <tr key={c.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      disabled={c.settled}
                      checked={selectedCodIds.includes(c.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedCodIds([...selectedCodIds, c.id]);
                        else setSelectedCodIds(selectedCodIds.filter((id) => id !== c.id));
                      }}
                      className="accent-[#00C853] w-4 h-4"
                    />
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">{c.id}</td>
                  <td className="py-3 px-4 font-semibold">{c.riderName} ({c.riderId})</td>
                  <td className="py-3 px-4 font-mono">{c.orderId}</td>
                  <td className="py-3 px-4 font-bold text-[#0A110D]">{formatBDT(c.amountBdt)}</td>
                  <td className="py-3 px-4 text-[#64748B]">{c.collectedAt}</td>
                  <td className="py-3 px-4"><StatusBadge status={c.settled ? 'SETTLED' : 'UNSETTLED'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Multi-Role Wallet Accounts */}
      <div className="bg-white rounded-xl border border-[#E2EBE5] overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-[#E2EBE5] font-bold text-sm text-[#0A110D]">
          Wallet Accounts (Client · Rider · Merchant)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EDF4F0] text-[#0A110D] uppercase">
                <th className="py-3 px-4">Account Owner</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Available Balance</th>
                <th className="py-3 px-4">Pending Hold</th>
                <th className="py-3 px-4">COD Cash In Hand</th>
                <th className="py-3 px-4 text-right">Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EBE5]">
              {wallets.map((w) => (
                <tr key={w.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-3.5 px-4 font-bold text-[#0A110D]">{w.ownerName} <span className="font-normal text-[#64748B]">({w.phone})</span></td>
                  <td className="py-3.5 px-4"><StatusBadge status={w.role} /></td>
                  <td className="py-3.5 px-4 font-bold text-[#007A33]">{formatBDT(w.balanceBdt)}</td>
                  <td className="py-3.5 px-4 text-[#64748B]">{formatBDT(w.pendingHoldBdt)}</td>
                  <td className="py-3.5 px-4 font-bold text-[#9A5B00]">{formatBDT(w.codCashInHandBdt)}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setWalletAdjustModal(w)}
                      className="px-3 py-1.5 rounded-lg border border-[#E2EBE5] hover:border-[#00C853] font-semibold"
                    >
                      Credit / Debit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Wallet Adjustment Modal */}
      {walletAdjustModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleWalletAdjustment} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0A110D]">Wallet Adjustment — {walletAdjustModal.ownerName}</h3>
              <button type="button" onClick={() => setWalletAdjustModal(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Transaction Type</label>
                <select value={adjustType} onChange={(e) => setAdjustType(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5]">
                  <option value="BONUS">BONUS (+ Credit)</option>
                  <option value="REFUND">REFUND (+ Credit)</option>
                  <option value="COD_OFFSET">COD_OFFSET (- Debit)</option>
                  <option value="COMMISSION">COMMISSION (- Debit)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Amount (BDT ৳)</label>
                <input type="number" value={adjustAmount} onChange={(e) => setAdjustAmount(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5] font-mono font-bold" />
              </div>
            </div>
            <div className="text-xs">
              <label className="block font-semibold mb-1">Mandatory Audit Reason</label>
              <input
                type="text"
                required
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="e.g., Rain surge SLA compensation for Order FD-90482"
                className="w-full px-3 py-2 rounded-lg border border-[#E2EBE5]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setWalletAdjustModal(null)} className="px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#00C853] text-[#0A110D] font-bold text-xs">Execute &amp; Audit</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
