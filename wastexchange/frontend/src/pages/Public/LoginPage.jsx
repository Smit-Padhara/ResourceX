import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Lock, Mail, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

const LoginPage = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res?.success) {
      const userRole = (res.user?.role || '').toLowerCase();
      if (userRole === 'admin') {
        navigate('/admin/dashboard');
      } else {
        // Regular unified users go directly to unified User Dashboard
        navigate('/dashboard');
      }
    } else {
      setErrorMsg(res?.message || 'Invalid credentials');
    }
  };

  const fillDemoCreds = (demoEmail, demoPwd) => {
    setEmail(demoEmail);
    setPassword(demoPwd);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-xl">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center p-2 shadow-md overflow-hidden">
            <img src="/logo-white.png" alt="ResourceX Scrap Truck Logo" className="w-full h-full object-contain filter drop-shadow-sm" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Sign In to ResourceX</h2>
          <p className="text-xs text-slate-500 font-semibold">Unified B2B Marketplace Portal</p>
        </div>

        {/* Demo Quick Account Selectors */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
            ⚡ Quick Demo Auto-Fill
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button 
              type="button" 
              onClick={() => fillDemoCreds('seller@wastexchange.com', 'password123')}
              className="py-2 px-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl font-bold text-[11px] truncate transition-colors text-center"
            >
              Unified User
            </button>
            <Link 
              to="/admin/login" 
              className="py-2 px-2 bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-xl font-bold text-[11px] truncate transition-colors text-center flex items-center justify-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs text-center font-bold">
            {errorMsg}
          </div>
        )}

        {/* Sign-In Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              <Link to="/forgot-password" className="text-xs text-emerald-600 font-extrabold hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-transform transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center space-x-2 mt-2"
          >
            {loading ? <span>Signing In...</span> : (
              <>
                <span>Sign In to ResourceX</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

        </form>

        <div className="text-center pt-4 border-t border-slate-100 text-xs text-slate-500 font-semibold space-y-2">
          <div>
            Don't have an account?{' '}
            <Link to="/register" className="text-emerald-600 font-extrabold hover:underline">
              Register User Account
            </Link>
          </div>
          <div>
            Administrator?{' '}
            <Link to="/admin/login" className="text-purple-600 font-extrabold hover:underline">
              Access Admin Governance Portal
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
