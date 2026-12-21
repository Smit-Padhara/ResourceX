import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { ShieldCheck, UserX, UserCheck, CheckCircle2, FileCheck, Loader2, AlertCircle, Globe } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState(null);
  const [gstFeedback, setGstFeedback] = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleVerify = async (userId, currentVerified) => {
    try {
      const res = await api.put(`/admin/users/${userId}`, { 
        isVerified: !currentVerified,
        gstVerificationStatus: !currentVerified ? 'Verified' : 'Pending Verification'
      });
      if (res.data.success) {
        fetchUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleToggleSuspend = async (userId, currentSuspended) => {
    try {
      const res = await api.put(`/admin/users/${userId}`, { isSuspended: !currentSuspended });
      if (res.data.success) {
        fetchUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleLiveVerifyGst = async (userId) => {
    setVerifyingId(userId);
    setGstFeedback(null);
    try {
      const res = await api.post(`/admin/users/${userId}/verify-gst`);
      if (res.data.success) {
        setGstFeedback({
          type: res.data.active ? 'success' : 'warning',
          message: res.data.message
        });
        fetchUsers();
      }
    } catch (err) {
      setGstFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Live GST verification via gstinapi.in failed.'
      });
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="flex bg-slate-50 text-slate-900 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Admin" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-black text-slate-900">GSTIN & User Account Governance</h1>
          <p className="text-xs text-slate-500 font-semibold">Verify seller manufacturing credentials, GSTIN tax identification numbers, and recycler accounts</p>
        </div>

        {gstFeedback && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-bold border ${
              gstFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : gstFeedback.type === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {gstFeedback.message}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading user & GST records...</div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 uppercase text-[10px] text-slate-500 font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="p-3">User / Facility</th>
                    <th className="p-3">GSTIN Identification</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">GST Status</th>
                    <th className="p-3">Account Status</th>
                    <th className="p-3 text-right">Admin Governance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">
                        {u.name}
                        <span className="block text-[11px] font-semibold text-slate-500">{u.organization} • {u.email}</span>
                      </td>
                      <td className="p-3">
                        <span className="font-mono font-extrabold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                          {u.gstin || '24AAACG1234A1Z5'}
                        </span>
                        {u.gstDetails?.legalName && (
                          <span className="block text-[10px] font-semibold text-slate-500 mt-1">
                            {u.gstDetails.legalName} ({u.gstDetails.status || 'Checked'})
                          </span>
                        )}
                      </td>
                      <td className="p-3"><StatusBadge status={u.role} /></td>
                      <td className="p-3">
                        {u.gstVerificationStatus === 'Verified' || (u.isVerified && u.gstVerificationStatus !== 'Rejected') ? (
                          <span className="text-emerald-700 font-extrabold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 w-max">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> GST Verified
                          </span>
                        ) : u.gstVerificationStatus === 'Rejected' ? (
                          <span className="text-rose-700 font-extrabold flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 w-max">
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600" /> GST Rejected
                          </span>
                        ) : (
                          <span className="text-amber-700 font-extrabold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 w-max">
                            Pending Verification
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        {u.isSuspended ? (
                          <span className="text-rose-600 font-extrabold">Suspended</span>
                        ) : (
                          <span className="text-slate-600 font-semibold">Active</span>
                        )}
                      </td>
                      <td className="p-3 text-right space-x-2 whitespace-nowrap">
                        {(u.role || '').toLowerCase() !== 'admin' && (
                          <>
                            <button
                              onClick={() => handleLiveVerifyGst(u._id)}
                              disabled={verifyingId === u._id}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold text-[11px] bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 disabled:opacity-50 transition-all"
                              title="Verify GSTIN live via gstinapi.in"
                            >
                              {verifyingId === u._id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Globe className="w-3 h-3" />
                              )}
                              <span>{verifyingId === u._id ? 'Checking...' : 'Check gstinapi.in'}</span>
                            </button>

                            <button
                              onClick={() => handleToggleVerify(u._id, u.isVerified)}
                              className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all shadow-sm ${
                                u.isVerified ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-emerald-600 text-white hover:bg-emerald-500'
                              }`}
                            >
                              {u.isVerified ? 'Revoke GST' : 'Verify GSTIN & Account'}
                            </button>

                            <button
                              onClick={() => handleToggleSuspend(u._id, u.isSuspended)}
                              className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all ${
                                u.isSuspended ? 'bg-slate-100 text-slate-700' : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                              }`}
                            >
                              {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminUsersPage;
