import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { 
  AlertTriangle, ShieldCheck, CheckCircle2, Clock, Search, 
  Filter, Eye, Edit3, X, ArrowUpDown, ChevronDown, CheckCircle, 
  XCircle, FileText, Building2, User, Phone, Mail, ShoppingBag
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const PRIORITY_BADGES = {
  Urgent: 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse font-extrabold',
  High: 'bg-red-500/10 text-red-400 border-red-500/30 font-bold',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/30 font-semibold',
  Low: 'bg-slate-700/50 text-slate-300 border-slate-600 font-medium'
};

const STATUS_BADGES = {
  Pending: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'In Review': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Resolved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  Dismissed: 'bg-slate-800 text-slate-400 border-slate-700'
};

const AdminComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');

  // Modal State for Review/Resolve
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('In Review');
  const [adminNotes, setAdminNotes] = useState('');
  const [resolution, setResolution] = useState('');
  const [updating, setUpdating] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.get('/complaints');
      if (res.data.success) {
        setComplaints(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load complaints', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleOpenReviewModal = (complaint) => {
    setActiveComplaint(complaint);
    setNewStatus(complaint.status);
    setAdminNotes(complaint.adminNotes || '');
    setResolution(complaint.resolution || '');
    setModalOpen(true);
  };

  const handleSaveResolution = async (e) => {
    e.preventDefault();
    if (!activeComplaint) return;

    setUpdating(true);
    try {
      const res = await api.put(`/complaints/${activeComplaint._id}/status`, {
        status: newStatus,
        adminNotes,
        resolution
      });

      if (res.data.success) {
        setModalOpen(false);
        setActionSuccessMsg(`Complaint ${activeComplaint.complaintNumber} updated successfully to '${newStatus}'.`);
        setTimeout(() => setActionSuccessMsg(''), 5000);
        fetchComplaints();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update complaint status');
    } finally {
      setUpdating(false);
    }
  };

  // Filter complaints
  const filteredComplaints = complaints.filter(c => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || c.priority === priorityFilter;
    const matchesRole = roleFilter === 'All' || c.complainantRole === roleFilter;

    const q = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || (
      (c.complaintNumber && c.complaintNumber.toLowerCase().includes(q)) ||
      (c.subject && c.subject.toLowerCase().includes(q)) ||
      (c.targetName && c.targetName.toLowerCase().includes(q)) ||
      (c.relatedOrderNumber && c.relatedOrderNumber.toLowerCase().includes(q)) ||
      (c.complainant?.name && c.complainant.name.toLowerCase().includes(q)) ||
      (c.complainant?.organization && c.complainant.organization.toLowerCase().includes(q)) ||
      (c.category && c.category.toLowerCase().includes(q))
    );

    return matchesStatus && matchesPriority && matchesRole && matchesSearch;
  });

  const totalComplaints = complaints.length;
  const pendingCount = complaints.filter(c => c.status === 'Pending').length;
  const inReviewCount = complaints.filter(c => c.status === 'In Review').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Admin" />

      <main className="flex-1 p-6 space-y-6 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
          <div>
            <div className="flex items-center space-x-2.5">
              <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">Disputes & Grievance Governance</h1>
                <p className="text-xs text-slate-400 font-medium">
                  Moderate quality disputes, delivery discrepancies, and terms compliance between buyers and sellers
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={fetchComplaints}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1.5"
            >
              <span>Refresh Desk</span>
            </button>
          </div>
        </div>

        {/* Action Alert */}
        {actionSuccessMsg && (
          <div className="p-4 bg-emerald-950/70 border border-emerald-800 rounded-2xl text-emerald-300 text-xs flex items-center justify-between shadow-lg">
            <div className="flex items-center space-x-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{actionSuccessMsg}</span>
            </div>
            <button onClick={() => setActionSuccessMsg('')} className="text-emerald-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Complaints</span>
            <div className="text-2xl font-black text-white">{totalComplaints}</div>
            <span className="text-[10px] text-slate-500">Platform grievance records</span>
          </div>

          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm space-y-1">
            <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">Pending Review</span>
            <div className="text-2xl font-black text-sky-300">{pendingCount}</div>
            <span className="text-[10px] text-slate-500">Awaiting initial inspection</span>
          </div>

          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm space-y-1">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Under Investigation</span>
            <div className="text-2xl font-black text-amber-300">{inReviewCount}</div>
            <span className="text-[10px] text-slate-500">Active dialogue with parties</span>
          </div>

          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm space-y-1">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Resolved / Closed</span>
            <div className="text-2xl font-black text-emerald-300">{resolvedCount}</div>
            <span className="text-[10px] text-slate-500">Arbitrated & finalized</span>
          </div>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search ticket #, counterparty, subject, or order..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-amber-500 placeholder-slate-500"
              />
            </div>

            {/* Select Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
              >
                <option value="All">All Priorities</option>
                <option value="Urgent">Urgent Priority</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
              >
                <option value="All">All Complainant Roles</option>
                <option value="Buyer">Filed by Buyers</option>
                <option value="Industry">Filed by Sellers (Industry)</option>
              </select>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pt-1 border-t border-slate-800/80">
            {['All', 'Pending', 'In Review', 'Resolved', 'Dismissed'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  statusFilter === st 
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {st} {st !== 'All' && `(${complaints.filter(c => c.status === st).length})`}
              </button>
            ))}
          </div>
        </div>

        {/* Complaints Listing */}
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading complaints & dispute records...</div>
        ) : filteredComplaints.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl p-12 text-center border border-slate-800 space-y-3">
            <CheckCircle className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="font-bold text-white">No Complaints Found</h3>
            <p className="text-xs text-slate-400">
              {searchTerm || statusFilter !== 'All' 
                ? 'No dispute records match the selected filter criteria.' 
                : 'There are currently no open buyer or seller complaints lodged on ResourceX.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredComplaints.map((c) => {
              const priorityClass = PRIORITY_BADGES[c.priority] || PRIORITY_BADGES.Medium;
              const statusClass = STATUS_BADGES[c.status] || STATUS_BADGES.Pending;

              return (
                <div key={c._id} className="bg-slate-900 rounded-3xl border border-slate-800 p-5 space-y-4 shadow-xl hover:border-slate-700 transition-colors">
                  
                  {/* Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black text-amber-400 bg-amber-950/60 px-2.5 py-1 rounded-lg border border-amber-800/80">
                        {c.complaintNumber}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] border ${priorityClass}`}>
                        ● {c.priority} Priority
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusClass}`}>
                        {c.status}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(c.createdAt).toLocaleDateString()} {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <button
                      onClick={() => handleOpenReviewModal(c)}
                      className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-black rounded-xl transition-all shadow-md flex items-center space-x-1 self-start sm:self-auto"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Review & Resolve</span>
                    </button>
                  </div>

                  {/* Parties In Dispute Bar */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 bg-slate-950 rounded-2xl border border-slate-800 text-xs">
                    
                    {/* Complainant Info */}
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1.5 text-slate-400 text-[11px]">
                        <User className="w-3.5 h-3.5 text-blue-400" />
                        <span className="font-bold uppercase tracking-wider text-slate-300">Complainant ({c.complainantRole}):</span>
                      </div>
                      <div className="font-extrabold text-white text-sm">
                        {c.complainant?.organization || c.complainant?.name || 'Complainant User'}
                      </div>
                      <div className="text-[11px] text-slate-400 flex flex-wrap gap-x-3">
                        {c.complainant?.email && <span>Email: <strong className="text-slate-300">{c.complainant.email}</strong></span>}
                        {c.complainant?.contactPhone && <span>Phone: <strong className="text-slate-300">{c.complainant.contactPhone}</strong></span>}
                        {c.complainant?.gstin && <span className="font-mono text-emerald-400">{c.complainant.gstin}</span>}
                      </div>
                    </div>

                    {/* Reported Target Party Info */}
                    <div className="space-y-1 md:border-l md:border-slate-800 md:pl-4">
                      <div className="flex items-center space-x-1.5 text-slate-400 text-[11px]">
                        <Building2 className="w-3.5 h-3.5 text-rose-400" />
                        <span className="font-bold uppercase tracking-wider text-slate-300">Reported Against ({c.targetRole}):</span>
                      </div>
                      <div className="font-extrabold text-white text-sm">
                        {c.targetName}
                      </div>
                      <div className="text-[11px] text-slate-400 flex flex-wrap gap-x-3">
                        {c.relatedOrderNumber && (
                          <span className="flex items-center space-x-1 text-emerald-400 font-mono font-bold">
                            <ShoppingBag className="w-3 h-3" />
                            <span>Order #{c.relatedOrderNumber}</span>
                          </span>
                        )}
                        {c.targetPhone && <span>Phone: <strong className="text-slate-300">{c.targetPhone}</strong></span>}
                      </div>
                    </div>

                  </div>

                  {/* Complaint Details */}
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                        {c.category}
                      </span>
                      <h4 className="text-sm font-extrabold text-white">{c.subject}</h4>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                      {c.description}
                    </p>
                  </div>

                  {/* Resolution Notes (if any) */}
                  {(c.adminNotes || c.resolution) && (
                    <div className="p-3 bg-slate-950/90 rounded-2xl border border-amber-900/40 text-xs space-y-1.5">
                      <div className="flex items-center space-x-1.5 text-amber-400 font-bold text-[11px]">
                        <ShieldCheck className="w-4 h-4" />
                        <span>ResourceX Governance Record & Arbitration:</span>
                      </div>
                      {c.adminNotes && (
                        <p className="text-slate-300 text-[11px]">
                          <strong>Internal Notes:</strong> {c.adminNotes}
                        </p>
                      )}
                      {c.resolution && (
                        <p className="text-emerald-300 text-[11px] font-medium">
                          <strong>Arbitration Decision:</strong> {c.resolution}
                        </p>
                      )}
                      {c.resolvedAt && (
                        <span className="text-[10px] text-slate-500 block">
                          Resolved on {new Date(c.resolvedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* Admin Review & Resolution Modal */}
      {modalOpen && activeComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 text-slate-100 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Dispute Arbitration Desk</h3>
                  <p className="text-[11px] text-slate-400">
                    Ticket <span className="font-mono text-amber-400 font-bold">{activeComplaint.complaintNumber}</span> • {activeComplaint.category}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setModalOpen(false)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Complainant:</span>
                <span className="font-bold text-white">{activeComplaint.complainant?.organization || activeComplaint.complainant?.name}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Reported Party:</span>
                <span className="font-bold text-white">{activeComplaint.targetName}</span>
              </div>
              {activeComplaint.relatedOrderNumber && (
                <div className="flex justify-between text-slate-400">
                  <span>Linked Order:</span>
                  <span className="font-mono font-bold text-emerald-400">{activeComplaint.relatedOrderNumber}</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSaveResolution} className="space-y-4">
              
              {/* Status Update */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Set Investigation Status *</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-bold"
                >
                  <option value="Pending">Pending (Queue for investigation)</option>
                  <option value="In Review">In Review (Contacting buyer and seller for evidence)</option>
                  <option value="Resolved">Resolved (Arbitration complete / Escrow adjustment issued)</option>
                  <option value="Dismissed">Dismissed (Unsubstantiated or invalid grievance)</option>
                </select>
              </div>

              {/* Internal Admin Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Internal Governance Notes (Admin Only)</label>
                <textarea
                  rows={3}
                  placeholder="Record call logs, weighbridge receipts verification, transporter statements..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500 placeholder-slate-600 transition-colors"
                />
              </div>

              {/* Official Arbitration Resolution */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Official Arbitration Decision / Instructions</label>
                <textarea
                  rows={3}
                  placeholder="Official ruling shared with complainant and counterparty (e.g. Escrow deposit release instructions, re-sampling directives)..."
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500 placeholder-slate-600 transition-colors"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={updating}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 text-xs font-bold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-md transition-all disabled:opacity-50"
                >
                  {updating ? 'Saving Changes...' : 'Save Arbitration Decision'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminComplaintsPage;
