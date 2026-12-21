import React from 'react';

const statusStyles = {
  // Listing & Auction Statuses
  'Active': 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold',
  'Pending Verification': 'bg-amber-100 text-amber-800 border-amber-300 font-bold',
  'Draft': 'bg-slate-100 text-slate-700 border-slate-300 font-bold',
  'Sold': 'bg-blue-100 text-blue-800 border-blue-300 font-bold',
  'Expired': 'bg-rose-100 text-rose-800 border-rose-300 font-bold',
  'Scheduled': 'bg-purple-100 text-purple-800 border-purple-300 font-bold',
  'Ended': 'bg-slate-200 text-slate-700 border-slate-400 font-bold',
  
  // Order Statuses
  'Placed': 'bg-sky-100 text-sky-800 border-sky-300 font-bold',
  'Verified': 'bg-indigo-100 text-indigo-800 border-indigo-300 font-bold',
  'Confirmed': 'bg-teal-100 text-teal-800 border-teal-300 font-bold',
  'In Transit': 'bg-amber-100 text-amber-800 border-amber-300 font-bold animate-pulse',
  'Completed': 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold',
  'Cancelled': 'bg-rose-100 text-rose-800 border-rose-300 font-bold',
  
  // Role & GST Badges
  'user': 'bg-emerald-600 text-white font-bold',
  'User': 'bg-emerald-600 text-white font-bold',
  'admin': 'bg-purple-600 text-white font-bold',
  'Admin': 'bg-purple-600 text-white font-bold',
  'Industry': 'bg-emerald-600 text-white font-bold',
  'Buyer': 'bg-blue-600 text-white font-bold',
  'GST Verified': 'bg-teal-500 text-white font-extrabold',
  'GST Pending': 'bg-amber-500 text-slate-950 font-extrabold'
};

const StatusBadge = ({ status, className = '' }) => {
  const style = statusStyles[status] || 'bg-slate-100 text-slate-800 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs border shadow-sm ${style} ${className}`}>
      <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-current opacity-75"></span>
      {status}
    </span>
  );
};

export default StatusBadge;
