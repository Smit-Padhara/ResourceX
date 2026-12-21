import React, { useContext } from 'react';
import Sidebar from '../../components/Sidebar';
import { AuthContext } from '../../context/AuthContext';
import { User, Building2, Mail, MapPin, Phone, ShieldCheck, FileCheck } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import GstinVerificationCard, { getGstBadgeProps } from '../../components/GstinVerificationCard';

const BuyerProfilePage = () => {
  const { user } = useContext(AuthContext);
  const gstBadge = getGstBadgeProps(user);
  const GstBadgeIcon = gstBadge.Icon;

  return (
    <div className="flex bg-slate-50 text-slate-900 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Buyer" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Recycler Facility Profile</h1>
          <p className="text-xs text-slate-500 font-semibold">Manage procurement preferences, GSTIN number, and facility information</p>
        </div>

        <div className="max-w-2xl bg-white rounded-3xl border border-slate-200 p-8 space-y-6 shadow-md">
          <div className="flex items-center space-x-4 border-b border-slate-100 pb-6">
            <img 
              src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"} 
              alt="Avatar" 
              className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
            />
            <div>
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                {user?.name}
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </h2>
              <p className="text-xs text-slate-500 font-semibold">{user?.organization}</p>
              <div className="mt-2 flex items-center space-x-2">
                <StatusBadge status={user?.role} />
                <span className={`inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full border ${gstBadge.className}`}>
                  <GstBadgeIcon className={`w-3.5 h-3.5 mr-1 ${gstBadge.iconClass}`} /> {gstBadge.label}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-slate-500 block font-bold flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-emerald-600" /> GSTIN Tax Identification
              </span>
              <span className="font-mono font-extrabold text-slate-900 text-sm block">{user?.gstin || '24BBBCG5678B1Z2'}</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-slate-500 block font-bold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address
              </span>
              <span className="font-bold text-slate-900 block">{user?.email}</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-slate-500 block font-bold flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Contact
              </span>
              <span className="font-bold text-slate-900 block">{user?.contactPhone || '+91 98980 44556'}</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-slate-500 block font-bold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> Facility Location
              </span>
              <span className="font-bold text-slate-900 block">{user?.location || 'Surat, Gujarat'}</span>
            </div>
          </div>

          <GstinVerificationCard />

        </div>
      </main>
    </div>
  );
};

export default BuyerProfilePage;
