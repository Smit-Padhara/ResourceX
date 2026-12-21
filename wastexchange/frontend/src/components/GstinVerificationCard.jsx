import React, { useState, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle2, AlertCircle, Clock, Loader2, ShieldCheck, Building2, MapPin, FileCheck } from 'lucide-react';

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const getGstBadgeProps = (user) => {
  const status = user?.gstVerificationStatus;
  if (status === 'Verified' || (user?.isVerified && status !== 'Rejected')) {
    return {
      label: 'GST Verified',
      className: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      Icon: CheckCircle2,
      iconClass: 'text-emerald-600'
    };
  }
  if (status === 'Rejected') {
    return {
      label: 'GST Rejected',
      className: 'text-rose-700 bg-rose-50 border-rose-200',
      Icon: AlertCircle,
      iconClass: 'text-rose-600'
    };
  }
  return {
    label: 'GST Pending Verification',
    className: 'text-amber-700 bg-amber-50 border-amber-200',
    Icon: Clock,
    iconClass: 'text-amber-600'
  };
};

const GstinVerificationCard = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [gstinInput, setGstinInput] = useState(user?.gstin || '');
  const [verifying, setVerifying] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const badge = getGstBadgeProps(user);
  const BadgeIcon = badge.Icon;
  const details = user?.gstDetails;

  const handleVerifyAccountGst = async (e) => {
    e.preventDefault();
    const cleaned = gstinInput.trim().toUpperCase();
    if (!GSTIN_REGEX.test(cleaned)) {
      setFeedback({
        type: 'error',
        message: 'Please enter a valid 15-character GSTIN (e.g., 24AAACG1234A1Z5).'
      });
      return;
    }

    setVerifying(true);
    setFeedback(null);
    try {
      const res = await api.post('/gst/verify-account', { gstin: cleaned });
      if (res.data?.user) {
        updateUser(res.data.user);
      }
      setFeedback({
        type: res.data?.active ? 'success' : 'warning',
        message: res.data?.message || 'GSTIN verification completed.'
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Unable to verify GSTIN via gstinapi.in.'
      });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Live GSTIN Verification (gstinapi.in)</span>
          </h3>
          <p className="text-[11px] text-slate-500 font-medium">
            Verify your 15-digit GSTIN directly against the GST network to unlock verified facility status.
          </p>
        </div>
        <span className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full border w-max ${badge.className}`}>
          <BadgeIcon className={`w-3.5 h-3.5 mr-1 ${badge.iconClass}`} />
          {badge.label}
        </span>
      </div>

      <form onSubmit={handleVerifyAccountGst} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          maxLength={15}
          value={gstinInput}
          onChange={(e) => setGstinInput(e.target.value.toUpperCase())}
          placeholder="Enter 15-digit GSTIN (e.g. 24AAACG1234A1Z5)"
          className="flex-1 bg-white border border-slate-200 text-slate-900 font-mono font-extrabold uppercase rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={verifying}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-colors"
        >
          {verifying ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Verifying...</span>
            </>
          ) : (
            <>
              <FileCheck className="w-3.5 h-3.5" />
              <span>Verify GSTIN</span>
            </>
          )}
        </button>
      </form>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-bold border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : feedback.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {details && (details.legalName || details.tradeName || details.status) && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 flex items-center gap-1">
              <Building2 className="w-3 h-3" /> Legal Name
            </span>
            <p className="font-bold text-slate-900 mt-0.5">{details.legalName || '—'}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Trade Name</span>
            <p className="font-bold text-slate-900 mt-0.5">{details.tradeName || '—'}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">GST Network Status</span>
            <p className="font-bold text-slate-900 mt-0.5">
              {details.status || '—'} {details.taxpayerType ? `(${details.taxpayerType})` : ''}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Registration Date</span>
            <p className="font-bold text-slate-900 mt-0.5">{details.registrationDate || '—'}</p>
          </div>
          {details.address && (
            <div className="sm:col-span-2">
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Registered Principal Place of Business
              </span>
              <p className="font-semibold text-slate-700 mt-0.5">
                {details.address}{details.pincode ? ` - ${details.pincode}` : ''}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GstinVerificationCard;
