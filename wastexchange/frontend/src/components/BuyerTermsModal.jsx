import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Scale, 
  ShieldCheck, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Lock, 
  Building2, 
  MapPin, 
  Loader2, 
  FileText,
  Truck,
  FileCheck
} from 'lucide-react';
import { TERMS_METADATA, TERMS_SECTIONS } from '../constants/termsContent';

const BuyerTermsModal = ({
  isOpen,
  onClose,
  onConfirm,
  listing,
  orderQty,
  shippingAddress,
  isSubmitting = false,
  errorMsg = ''
}) => {
  const [agreed, setAgreed] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [hasScrolledTerms, setHasScrolledTerms] = useState(false);

  // Reset agreement state whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setAgreed(false);
      setValidationError('');
      setHasScrolledTerms(false);
    }
  }, [isOpen]);

  if (!isOpen || !listing) return null;

  const unitPrice = listing.askingPrice || 0;
  const materialSubtotal = orderQty * unitPrice;
  const estimatedGst = Math.round(materialSubtotal * 0.18);
  const escrowFee = 0; // Included in ResourceX platform services
  const totalEscrowDeposit = materialSubtotal;

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollTop + clientHeight >= scrollHeight - 30) {
      setHasScrolledTerms(true);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!agreed) {
      setValidationError('You must explicitly review and accept the ResourceX Terms & Conditions to confirm your order.');
      return;
    }
    setValidationError('');
    onConfirm({
      termsAccepted: true,
      termsVersion: TERMS_METADATA.version
    });
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl text-slate-100 my-8 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 id="terms-modal-title" className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Review Order & Terms Acceptance
              </h2>
              <p className="text-[11px] text-slate-400">
                ResourceX B2B Procurement Agreement • {TERMS_METADATA.version}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
            title="Cancel and return to listing"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 scrollbar-thin">
          
          {/* Error Notice */}
          {(errorMsg || validationError) && (
            <div className="p-3.5 bg-rose-950/70 border border-rose-800/80 rounded-2xl text-rose-300 text-xs flex items-start space-x-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg || validationError}</span>
            </div>
          )}

          {/* 1. Order Lot & Charges Summary Box */}
          <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 px-2 py-0.5 rounded-full uppercase">
                  {listing.wasteType}
                </span>
                <h3 className="font-bold text-sm text-white mt-1 line-clamp-1">{listing.title}</h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-semibold">Procurement Batch</span>
                <span className="font-black text-sm text-white">{orderQty} {listing.unit}</span>
              </div>
            </div>

            {/* Commercial Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/60">
                <span className="text-slate-400 text-[10px] block font-semibold">Unit Price</span>
                <span className="font-bold text-slate-200">₹{unitPrice.toLocaleString()} <span className="text-[10px] font-normal text-slate-400">/{listing.unit}</span></span>
              </div>
              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/60">
                <span className="text-slate-400 text-[10px] block font-semibold">Subtotal</span>
                <span className="font-bold text-slate-200">₹{materialSubtotal.toLocaleString()}</span>
              </div>
              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/60">
                <span className="text-slate-400 text-[10px] block font-semibold">Estimated GST (18%)</span>
                <span className="font-bold text-slate-200">₹{estimatedGst.toLocaleString()}</span>
              </div>
              <div className="bg-emerald-950/50 p-2.5 rounded-xl border border-emerald-800/50">
                <span className="text-emerald-400 text-[10px] block font-bold">Escrow Deposit</span>
                <span className="font-black text-emerald-300 text-sm">₹{totalEscrowDeposit.toLocaleString()}</span>
              </div>
            </div>

            {/* Seller & Shipping Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-[11px] text-slate-300 border-t border-slate-800/80">
              <div className="flex items-start space-x-2">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Verified Seller Facility</span>
                  <span className="font-semibold text-white">{listing.seller?.name || 'Industrial Facility'}</span>
                  <span className="text-slate-400 block">{listing.seller?.organization || 'Industrial Hub'} • {listing.seller?.location || 'Gujarat'}</span>
                </div>
              </div>

              <div className="flex items-start space-x-2">
                <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Delivery Shipping Destination</span>
                  <span className="font-semibold text-white">{shippingAddress?.address || 'Designated Facility'}</span>
                  <span className="text-slate-400 block">{shippingAddress?.city || 'Surat'}, {shippingAddress?.state || 'Gujarat'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Scrollable Terms & Conditions Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-white text-xs">
                  ResourceX Buyer Terms & Conditions
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-mono">
                  {TERMS_METADATA.version}
                </span>
              </div>

              <Link
                to="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 hover:underline"
              >
                <span>Full Document</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {/* Scrollable Terms Content */}
            <div
              onScroll={handleScroll}
              className="max-h-52 sm:max-h-60 overflow-y-auto p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-300 space-y-4 shadow-inner"
              tabIndex="0"
              aria-label="Scrollable Terms and Conditions Agreement"
            >
              <div className="text-[11px] text-slate-400 border-b border-slate-800 pb-2">
                <b>Effective Date:</b> {TERMS_METADATA.effectiveDate} • <b>Platform:</b> ResourceX Technologies • <b>Jurisdiction:</b> {TERMS_METADATA.jurisdiction}
              </div>

              {TERMS_SECTIONS.map((sec) => (
                <div key={sec.id} className="space-y-1.5">
                  <h4 className="font-bold text-white text-[12px] flex items-center space-x-1.5">
                    <span className="text-emerald-400">{sec.number}.</span>
                    <span>{sec.title}</span>
                  </h4>
                  {sec.summary && (
                    <p className="text-[10px] text-emerald-400/90 font-medium bg-emerald-950/30 px-2 py-1 rounded">
                      {sec.summary}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-300 leading-relaxed whitespace-pre-line pl-3 border-l-2 border-slate-800">
                    {sec.content}
                  </p>
                </div>
              ))}

              <div className="p-3 bg-slate-900 rounded-xl text-[10px] text-slate-400 border border-slate-800">
                End of Agreement • Grievance Officer: compliance@resourcex.market | +91 (0261) 298-7650
              </div>
            </div>

            {/* Electronic Contract Notice */}
            <div className="flex items-center space-x-2 text-[11px] text-slate-400 bg-slate-950/60 px-3 py-2 rounded-xl border border-slate-800/80">
              <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                Protected by verified Escrow. Buyer funds are held safely until 48-hour physical weight and purity inspection at destination.
              </span>
            </div>
          </div>

          {/* 3. Mandatory Acceptance Checkbox Control */}
          <div className="p-4 bg-slate-950/90 rounded-2xl border border-slate-800 space-y-2">
            <label className="flex items-start space-x-3 cursor-pointer select-none">
              <input
                type="checkbox"
                id="buyer-terms-acceptance"
                name="termsAccepted"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  if (e.target.checked) setValidationError('');
                }}
                className="w-4 h-4 mt-0.5 rounded text-emerald-600 bg-slate-900 border-slate-700 focus:ring-emerald-500 focus:ring-offset-slate-900 cursor-pointer shrink-0"
              />
              <span className="text-xs text-slate-200 leading-snug">
                I have read, understood, and explicitly agree to the{' '}
                <Link
                  to="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 font-bold underline inline-flex items-center gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  ResourceX Terms & Conditions
                  <ExternalLink className="w-2.5 h-2.5 ml-0.5 inline" />
                </Link>
                , including buyer environmental compliance responsibilities, 48-hour lot inspection window, and binding escrow dispute arbitration.
              </span>
            </label>
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-xl transition-colors border border-slate-700 text-center"
          >
            Cancel / Go Back
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!agreed || isSubmitting}
            className={`w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-lg ${
              agreed && !isSubmitting
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white cursor-pointer transform hover:-translate-y-0.5'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/60'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Locking Escrow & Placing Order...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Agree & Confirm Escrow Order</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default BuyerTermsModal;
