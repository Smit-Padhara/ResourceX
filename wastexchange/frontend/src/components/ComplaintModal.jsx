import React, { useState, useEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { 
  AlertTriangle, X, CheckCircle2, AlertCircle, Building2, 
  ShoppingBag, ShieldAlert, Send, HelpCircle, UserCheck, RefreshCw
} from 'lucide-react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const BUYER_CATEGORIES = [
  'Material Quality Mismatch / Contamination',
  'Delayed Dispatch or Non-Delivery',
  'Weight / Quantity Discrepancy',
  'Unresponsive Seller / Refusal to Coordinate',
  'Damaged Material in Transit',
  'Incorrect Chemical or Physical Assay',
  'Other Commercial Grievance'
];

const SELLER_CATEGORIES = [
  'Payment / Escrow Acceptance Delay',
  'Unreasonable Consignment Rejection',
  'Transporter Delayed Pickup / Loading Hold',
  'Unresponsive Buyer / Logistics Stalled',
  'Abusive Terms Breach or Non-Compliance',
  'Order Cancellation Dispute',
  'Other Commercial Grievance'
];

const ComplaintModal = ({ isOpen, onClose, initialOrderId = '' }) => {
  const { user } = useContext(AuthContext);

  // Perspective: User filing as Buyer (reporting a seller) or Seller (reporting a buyer)
  const [perspective, setPerspective] = useState('Buyer');
  const isBuyer = perspective === 'Buyer';

  const [counterparties, setCounterparties] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  // Form State
  const [targetType, setTargetType] = useState('select'); // 'select' or 'custom'
  const [selectedTargetId, setSelectedTargetId] = useState('');
  const [customTargetName, setCustomTargetName] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId || '');
  const [category, setCategory] = useState(BUYER_CATEGORIES[0]);
  const [priority, setPriority] = useState('Medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState(user?.contactPhone || '');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState(null);

  // Sync category options when perspective changes
  useEffect(() => {
    if (isBuyer) {
      setCategory(BUYER_CATEGORIES[0]);
    } else {
      setCategory(SELLER_CATEGORIES[0]);
    }
  }, [perspective]);

  // Prevent background body scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setSuccessData(null);
      setErrorMsg('');
      if (initialOrderId) {
        setSelectedOrderId(initialOrderId);
      }
      if (user) {
        setContactPhone(user.contactPhone || '');
        fetchCounterparties();
      }
    }
  }, [isOpen, user, initialOrderId]);

  const fetchCounterparties = async () => {
    setLoadingOptions(true);
    try {
      const res = await api.get('/complaints/counterparties');
      if (res.data?.success) {
        const cpList = res.data.data?.counterparties || [];
        const ordList = res.data.data?.orders || [];
        setCounterparties(cpList);
        setOrders(ordList);

        // If an initial order was provided, auto-link it
        if (initialOrderId && ordList.length > 0) {
          const matched = ordList.find(o => o._id === initialOrderId);
          if (matched) {
            autoSelectOrderDetails(matched);
          }
        }
      }
    } catch (err) {
      console.warn('Could not load counterparties for complaint modal', err);
    } finally {
      setLoadingOptions(false);
    }
  };

  const autoSelectOrderDetails = (matchedOrder) => {
    const currentUid = (user?._id || user?.id)?.toString();
    const buyerId = (matchedOrder.buyer?._id || matchedOrder.buyer)?.toString();
    const sellerId = (matchedOrder.seller?._id || matchedOrder.seller)?.toString();

    if (buyerId === currentUid) {
      // User is the buyer -> reporting the seller
      setPerspective('Buyer');
      if (sellerId) {
        setSelectedTargetId(sellerId);
        setTargetType('select');
      }
    } else if (sellerId === currentUid) {
      // User is the seller -> reporting the buyer
      setPerspective('Seller');
      if (buyerId) {
        setSelectedTargetId(buyerId);
        setTargetType('select');
      }
    } else if (matchedOrder.counterpartyId) {
      const cId = matchedOrder.counterpartyId._id || matchedOrder.counterpartyId;
      setSelectedTargetId(cId.toString());
      setTargetType('select');
    }
  };

  // If user selects an order, auto-select associated counterparty and perspective
  const handleOrderChange = (e) => {
    const orderId = e.target.value;
    setSelectedOrderId(orderId);
    if (orderId) {
      const matchedOrder = orders.find(o => o._id === orderId);
      if (matchedOrder) {
        autoSelectOrderDetails(matchedOrder);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim()) {
      setErrorMsg('Please enter a brief subject/title for your complaint.');
      return;
    }
    if (description.trim().length < 15) {
      setErrorMsg('Please provide a detailed description of the issue (at least 15 characters).');
      return;
    }

    let targetName = '';
    let targetUser = null;
    let targetRole = isBuyer ? 'Industry' : 'Buyer';

    if (targetType === 'select' && selectedTargetId) {
      targetUser = selectedTargetId;
      const foundUser = counterparties.find(u => u._id === selectedTargetId);
      targetName = foundUser ? (foundUser.organization || foundUser.name) : (isBuyer ? 'Seller Facility' : 'Buyer Facility');
    } else if (customTargetName.trim()) {
      targetName = customTargetName.trim();
    } else {
      setErrorMsg(`Please specify the ${isBuyer ? 'Seller' : 'Buyer'} entity you are filing this complaint against.`);
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        targetUser,
        targetRole,
        targetName,
        targetPhone: contactPhone,
        relatedOrder: selectedOrderId || null,
        category,
        priority,
        subject: subject.trim(),
        description: description.trim()
      };

      const res = await api.post('/complaints', payload);
      if (res.data?.success) {
        setSuccessData(res.data.data);
      } else {
        setErrorMsg(res.data?.message || 'Failed to submit complaint.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit complaint. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const currentCategories = isBuyer ? BUYER_CATEGORIES : SELLER_CATEGORIES;

  const modalContent = (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      
      {/* Click outside backdrop to close */}
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      {/* Modal Dialog Card */}
      <div 
        className="relative bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full text-slate-100 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden z-10 animate-in zoom-in-95 duration-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="shrink-0 p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-base text-white">File Complaint / Grievance</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  ResourceX Governance
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Report operational discrepancies, non-compliance, or escrow disputes
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Confirmation State */}
        {successData ? (
          <div className="p-6 space-y-5 text-center overflow-y-auto">
            <div className="w-14 h-14 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-lg font-bold text-white">Complaint Registered Successfully</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Your grievance has been assigned tracking ticket{' '}
                <span className="font-mono font-bold text-amber-400">{successData.complaintNumber}</span>.
                The ResourceX Governance Desk has been alerted and will review the case.
              </p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-left text-xs space-y-2">
              <div className="flex justify-between text-slate-400">
                <span>Reported Entity:</span>
                <span className="font-bold text-white">{successData.targetName}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Grievance Category:</span>
                <span className="font-bold text-amber-300">{successData.category}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Priority:</span>
                <span className="font-bold text-white">{successData.priority}</span>
              </div>
              {successData.relatedOrderNumber && (
                <div className="flex justify-between text-slate-400">
                  <span>Linked Order:</span>
                  <span className="font-mono font-bold text-emerald-400">{successData.relatedOrderNumber}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors"
            >
              Done & Return to Workspace
            </button>
          </div>
        ) : (
          /* Form State */
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
            
            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              
              {errorMsg && (
                <div className="p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-rose-300 text-xs flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Perspective Selector (Buyer vs Seller Mode) */}
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  I am filing this grievance as:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPerspective('Buyer')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-1.5 ${
                      isBuyer 
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300' 
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>🛒 Buyer</span>
                    <span className="text-[10px] text-slate-400 font-normal">(Reporting Seller)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPerspective('Seller')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-1.5 ${
                      !isBuyer 
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300' 
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>🏷️ Seller</span>
                    <span className="text-[10px] text-slate-400 font-normal">(Reporting Buyer)</span>
                  </button>
                </div>
              </div>

              {/* Target Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Entity You Are Reporting ({isBuyer ? 'Seller / Industry' : 'Buyer / Recycler'}) *</span>
                  <span className="text-[11px] text-slate-500 font-normal">
                    {targetType === 'select' ? (
                      <button type="button" onClick={() => setTargetType('custom')} className="text-amber-400 hover:underline">
                        + Enter Custom Name
                      </button>
                    ) : (
                      <button type="button" onClick={() => setTargetType('select')} className="text-amber-400 hover:underline">
                        Choose from registered list
                      </button>
                    )}
                  </span>
                </label>

                {targetType === 'select' ? (
                  <select
                    value={selectedTargetId}
                    onChange={(e) => setSelectedTargetId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                    disabled={loadingOptions}
                  >
                    <option value="">-- Select {isBuyer ? 'Seller' : 'Buyer'} Organization --</option>
                    {counterparties.map(cp => (
                      <option key={cp._id} value={cp._id}>
                        {cp.organization} ({cp.name})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder={`Enter ${isBuyer ? 'seller factory / company' : 'buyer recycler'} name...`}
                    value={customTargetName}
                    onChange={(e) => setCustomTargetName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 placeholder-slate-600 transition-colors"
                  />
                )}
              </div>

              {/* Optional Associated Order */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Associated Order (Optional)</span>
                  <span className="text-[10px] text-slate-500">Links grievance to escrow tracking</span>
                </label>
                <select
                  value={selectedOrderId}
                  onChange={handleOrderChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                >
                  <option value="">-- No specific order / General platform dispute --</option>
                  {orders.map(ord => (
                    <option key={ord._id} value={ord._id}>
                      {ord.orderNumber} (₹{ord.totalAmount?.toLocaleString()} - {ord.status})
                    </option>
                  ))}
                </select>
              </div>

              {/* Category & Priority Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Grievance Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    {currentCategories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="Low">Low - Informational / Non-urgent</option>
                    <option value="Medium">Medium - Normal Operational Query</option>
                    <option value="High">High - Delayed Delivery / Escrow Blocked</option>
                    <option value="Urgent">Urgent - Material Contamination / Breach</option>
                  </select>
                </div>
              </div>

              {/* Subject */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Subject / One-Line Summary *</label>
                <input
                  type="text"
                  placeholder="e.g. Chemical drums delivered without certificate of analysis"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={180}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 placeholder-slate-600 transition-colors"
                />
              </div>

              {/* Detailed Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Detailed Problem Description *</span>
                  <span className="text-[10px] text-slate-500">Min 15 characters</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Provide specific details such as batch weights, dates, driver logs, and the desired resolution..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500 placeholder-slate-600 transition-colors"
                />
              </div>

              {/* Contact Phone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Callback Contact Number</label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 placeholder-slate-600 transition-colors"
                />
              </div>

              {/* Compliance Guarantee Note */}
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl flex items-start space-x-2 text-[11px] text-slate-400">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Complaints are processed under ResourceX Governance rules. False or malicious claims may result in trading restrictions.
                </span>
              </div>

            </div>

            {/* Sticky Action Footer */}
            <div className="shrink-0 p-4 sm:px-6 bg-slate-900 border-t border-slate-800 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl border border-slate-800 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs transition-all shadow-md flex items-center space-x-1.5 disabled:opacity-50"
              >
                {submitting ? (
                  <span>Submitting...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Complaint</span>
                  </>
                )}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ComplaintModal;
