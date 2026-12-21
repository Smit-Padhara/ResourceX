import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { 
  ShoppingBag, 
  Truck, 
  CheckCircle2, 
  ShieldCheck, 
  MapPin, 
  FileText, 
  XCircle, 
  AlertCircle, 
  Clock, 
  RotateCcw, 
  Loader2,
  X,
  Scale
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const timelineSteps = ['Placed', 'Verified', 'Confirmed', 'In Transit', 'Completed'];

const CANCELLATION_REASONS = [
  'Changed procurement requirements',
  'Found alternate or local material supplier',
  'Incorrect batch volume or measurement unit ordered',
  'Facility delivery address needs revision',
  'Logistics / dispatch timeline incompatible',
  'Other commercial reasons'
];

const BuyerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cancel Modal State
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [selectedReason, setSelectedReason] = useState(CANCELLATION_REASONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders?type=purchases');
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleInitiateCancel = (order) => {
    setOrderToCancel(order);
    setSelectedReason(CANCELLATION_REASONS[0]);
    setCustomReason('');
    setCancelError('');
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!orderToCancel) return;

    setCancelling(true);
    setCancelError('');

    const finalReason = selectedReason === 'Other commercial reasons' && customReason.trim()
      ? customReason.trim()
      : selectedReason;

    try {
      const res = await api.put(`/orders/${orderToCancel._id}/cancel`, {
        reason: finalReason
      });

      if (res.data.success) {
        setCancelModalOpen(false);
        setActionSuccessMsg(`Order ${orderToCancel.orderNumber} cancelled successfully. Your escrow deposit has been marked for full refund.`);
        setTimeout(() => setActionSuccessMsg(''), 5000);
        fetchOrders();
      }
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Failed to cancel order. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Buyer" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        
        <div>
          <h1 className="text-2xl font-extrabold text-white">Purchase Orders & Shipments</h1>
          <p className="text-xs text-slate-400">Track order fulfillment timelines, terms acceptance, and escrow deposit statuses</p>
        </div>

        {/* Action Success Alert */}
        {actionSuccessMsg && (
          <div className="p-4 bg-emerald-950/70 border border-emerald-800 rounded-2xl text-emerald-300 text-xs flex items-center justify-between shadow-lg animate-in fade-in">
            <div className="flex items-center space-x-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{actionSuccessMsg}</span>
            </div>
            <button onClick={() => setActionSuccessMsg('')} className="text-emerald-400 hover:text-white">✕</button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading purchase order records...</div>
        ) : orders.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl p-12 text-center border border-slate-800 space-y-3">
            <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="font-bold text-white">No Purchase Orders Placed</h3>
            <p className="text-xs text-slate-400">Visit the waste marketplace to place your first direct procurement order!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((ord) => {
              const currentStepIdx = timelineSteps.indexOf(ord.status);
              const isCancelled = ord.status === 'Cancelled';
              const canCancel = ord.status === 'Placed'; // Can cancel in Placed or before Verified status
              
              return (
                <div key={ord._id} className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-6 shadow-xl">
                  
                  {/* Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold text-emerald-400 block">{ord.orderNumber}</span>
                        <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2.5 py-0.5 rounded-full font-mono font-semibold">
                          ✓ Terms Accepted ({ord.termsAcceptance?.termsVersion || 'v2.4-2026'})
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-white mt-1">
                        {ord.wasteListing?.title || 'Industrial Waste Material Batch'}
                      </h3>
                      <span className="text-xs text-slate-400">Seller: {ord.seller?.organization || 'Industrial Facility'}</span>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="flex items-center space-x-2 justify-end">
                        <StatusBadge status={ord.status} />
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                          ord.escrowStatus === 'Refunded'
                            ? 'text-rose-300 bg-rose-950/60 border-rose-800/60'
                            : 'text-purple-400 bg-purple-950/60 border border-purple-800/60'
                        }`}>
                          {ord.escrowStatus}
                        </span>
                      </div>
                      <span className="text-lg font-black text-white block">₹{ord.totalAmount?.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Status Timeline OR Cancelled Notice */}
                  {isCancelled ? (
                    <div className="p-4 bg-rose-950/40 border border-rose-800/60 rounded-2xl text-xs space-y-1.5">
                      <div className="flex items-center space-x-2 text-rose-300 font-bold">
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>Order Cancelled Prior to Seller Verification</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed pl-6">
                        {ord.statusHistory?.slice(-1)[0]?.note || 'This order was cancelled by the buyer before verification. 100% of the Escrow deposit has been released for refund to your account.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                          Fulfillment Timeline
                        </span>
                        {canCancel && (
                          <span className="text-[11px] text-amber-400 flex items-center gap-1 font-semibold">
                            <Clock className="w-3.5 h-3.5" />
                            Pre-Verification Phase (Eligible for 100% Escrow Refund Cancellation)
                          </span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-5 gap-2 pt-2">
                        {timelineSteps.map((step, idx) => {
                          const isDone = idx <= currentStepIdx;
                          return (
                            <div key={step} className="text-center space-y-1">
                              <div className={`h-2 rounded-full transition-all ${
                                isDone ? 'bg-emerald-500' : 'bg-slate-800'
                              }`} />
                              <span className={`block text-[11px] font-semibold ${
                                isDone ? 'text-emerald-400' : 'text-slate-500'
                              }`}>
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Order Details Grid & Action Footer */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
                      <div>
                        <span className="text-slate-400 block font-semibold text-[11px]">Quantity</span>
                        <span className="font-bold text-white">{ord.quantity} units</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-semibold text-[11px]">Destination Facility</span>
                        <span className="font-bold text-white">{ord.shippingAddress?.city || 'Surat, Gujarat'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-semibold text-[11px]">Order Date</span>
                        <span className="font-bold text-white">{new Date(ord.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Actions: Cancel (if Placed) & File Grievance */}
                    <div className="sm:border-l sm:border-slate-800 sm:pl-4 flex flex-wrap items-center gap-2">
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleInitiateCancel(ord)}
                          className="px-3.5 py-2 bg-rose-950/70 hover:bg-rose-900 text-rose-300 hover:text-white border border-rose-800/80 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-1.5 active:scale-95"
                          title="Cancel order and trigger 100% Escrow refund"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Order</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent('open-complaint-modal', { detail: { orderId: ord._id } }))}
                        className="px-3.5 py-2 bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 hover:text-white border border-amber-800/80 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-1.5 active:scale-95"
                        title="File complaint regarding this shipment or seller"
                      >
                        <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                        <span>Report Grievance</span>
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* Buyer Order Cancellation Confirmation Modal */}
      {cancelModalOpen && orderToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-5">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Cancel Purchase Order</h3>
                  <p className="text-[11px] text-slate-400">
                    Order <span className="font-mono text-emerald-400 font-semibold">{orderToCancel.orderNumber}</span> • Status: <span className="text-amber-400 font-semibold">Placed</span>
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setCancelModalOpen(false)} 
                disabled={cancelling}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Message */}
            {cancelError && (
              <div className="p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-rose-300 text-xs flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{cancelError}</span>
              </div>
            )}

            {/* Refund & Terms Notice */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>Material Lot:</span>
                <span className="font-bold text-white line-clamp-1 max-w-[240px]">
                  {orderToCancel.wasteListing?.title || 'Industrial Waste Material'}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Batch Quantity:</span>
                <span className="font-bold text-white">{orderToCancel.quantity} units</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-white">
                <span className="font-bold">Refundable Escrow Deposit:</span>
                <span className="text-base font-black text-emerald-400">₹{orderToCancel.totalAmount?.toLocaleString()}</span>
              </div>
              
              <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                <div className="flex items-center space-x-1.5 text-emerald-400 font-semibold">
                  <Scale className="w-3.5 h-3.5" />
                  <span>Terms & Conditions Clause 4.2 Compliance</span>
                </div>
                <p>
                  Because this order is currently in <b>Placed</b> status and has not yet been verified or loaded by the seller, you are entitled to a <b>100% full escrow refund</b> with zero cancellation penalty.
                </p>
              </div>
            </div>

            {/* Cancellation Form */}
            <form onSubmit={handleConfirmCancel} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Reason for Cancellation
                </label>
                <select
                  value={selectedReason}
                  onChange={(e) => setSelectedReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-rose-500"
                >
                  {CANCELLATION_REASONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              {selectedReason === 'Other commercial reasons' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Specific Reason Details
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Briefly describe the reason for cancelling this procurement batch..."
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-3 text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(false)}
                  disabled={cancelling}
                  className="px-4 py-2.5 text-xs text-slate-400 hover:text-white"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-lg transition-transform transform active:scale-95 flex items-center space-x-1.5"
                >
                  {cancelling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Cancellation...</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      <span>Confirm Cancellation & Refund Escrow</span>
                    </>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default BuyerOrdersPage;
