import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ShieldCheck, Lock, Mail, ArrowRight, AlertTriangle } from 'lucide-react';
import api from '../../services/api';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await api.post('/auth/admin-login', { email, password });
      setLoading(false);

      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        // Force full page reload or navigate so context picks up the admin session
        window.location.href = '/admin/dashboard';
      } else {
        setErrorMsg(res.data.message || 'Admin authentication failed');
      }
    } catch (err) {
      setLoading(false);
      setErrorMsg(err.response?.data?.message || 'Invalid admin credentials or unauthorized account.');
    }
  };

  const fillAdminCreds = () => {
    setEmail('admin@wastexchange.com');
    setPassword('admin123');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-900">
      <div className="max-w-md w-full space-y-8 bg-slate-800 p-8 sm:p-10 rounded-3xl border border-slate-700 shadow-2xl text-slate-100">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center p-2 shadow-lg">
            <ShieldCheck className="w-8 h-8 text-purple-400" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Admin Portal Sign In</h2>
          <p className="text-xs text-purple-300 font-semibold uppercase tracking-wider">
            System Governance Authority & Platform Moderation
          </p>
        </div>

        {/* Demo Admin Auto-fill */}
        <div className="bg-slate-700/60 p-4 rounded-2xl border border-slate-600 space-y-2 text-xs">
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            ⚡ Quick Demo Admin Credentials
          </span>
          <button 
            type="button" 
            onClick={fillAdminCreds}
            className="w-full py-2 px-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Auto-fill Admin (admin@wastexchange.com)</span>
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-950/80 border border-rose-700 text-rose-300 rounded-2xl text-xs text-center font-bold flex items-center gap-2 justify-center">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Sign-In Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Admin Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@wastexchange.com"
                className="w-full bg-slate-900 border border-slate-700 text-white font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-300">Password</label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900 border border-slate-700 text-white font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-transform transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center space-x-2 mt-4"
          >
            {loading ? <span>Authenticating Admin...</span> : (
              <>
                <span>Sign In to Governance Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

        </form>

        <div className="text-center pt-4 border-t border-slate-700 text-xs text-slate-400 font-semibold space-y-2">
          <div>
            Regular marketplace member?{' '}
            <Link to="/login" className="text-emerald-400 font-extrabold hover:underline">
              User Login
            </Link>
          </div>
          <div>
            Don't have an account?{' '}
            <Link to="/register" className="text-emerald-400 font-extrabold hover:underline">
              Register User Account
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminLoginPage;
