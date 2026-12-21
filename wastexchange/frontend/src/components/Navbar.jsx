import React, { useContext, useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Recycle, Gavel, Cpu, ShoppingBag, ShieldCheck, LogOut, ChevronDown, Menu, X, CheckCircle2, AlertTriangle, LayoutDashboard } from 'lucide-react';
import StatusBadge from './StatusBadge';
import ComplaintModal from './ComplaintModal';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    };

    const handleOpenComplaint = () => {
      setComplaintModalOpen(true);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('open-complaint-modal', handleOpenComplaint);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('open-complaint-modal', handleOpenComplaint);
    };
  }, []);

  const handleLogout = () => {
    setUserDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;
  const isAdmin = (user?.role || '').toLowerCase() === 'admin';

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* ResourceX Logo & Branding */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center p-1.5 shadow-md group-hover:scale-105 transition-transform overflow-hidden">
              <img src="/logo-white.png" alt="ResourceX Scrap Truck Logo" className="w-full h-full object-contain filter drop-shadow-sm" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-1">
                Resource<span className="text-emerald-600">X</span>
              </span>
              <span className="block text-[9px] text-slate-500 uppercase tracking-widest font-bold -mt-1">
                Industrial Marketplace
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <Link 
              to="/marketplace" 
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                isActive('/marketplace') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'text-slate-700 hover:text-emerald-600 hover:bg-slate-50'
              }`}
            >
              <Recycle className="w-4 h-4 text-emerald-600" />
              <span>Waste Marketplace</span>
            </Link>

            <Link 
              to="/auctions" 
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                isActive('/auctions') ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'text-slate-700 hover:text-amber-600 hover:bg-slate-50'
              }`}
            >
              <Gavel className="w-4 h-4 text-amber-600" />
              <span>Machinery Auctions</span>
            </Link>

            {/* Unified User Navigation (when logged in as regular user) */}
            {user && !isAdmin && (
              <>
                <Link 
                  to="/dashboard" 
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                    isActive('/dashboard') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-emerald-600" />
                  <span>User Dashboard</span>
                </Link>
                <Link 
                  to="/buyer/orders" 
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                    isActive('/buyer/orders') ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 text-blue-600" />
                  <span>My Orders</span>
                </Link>
                <Link 
                  to="/industry/listings" 
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                    isActive('/industry/listings') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>My Listings</span>
                </Link>
              </>
            )}

            {/* Admin Governance */}
            {user && isAdmin && (
              <Link 
                to="/admin/dashboard" 
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  location.pathname.startsWith('/admin') ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'text-purple-700 hover:bg-purple-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-purple-600" />
                <span>Admin Governance</span>
              </Link>
            )}
          </nav>

          {/* User Profile / Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2.5 bg-slate-50 hover:bg-slate-100 p-1.5 pr-3 rounded-2xl border border-slate-200 transition-all focus:outline-none"
                >
                  <img 
                    src={user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"} 
                    alt="User Avatar" 
                    className="w-8 h-8 rounded-xl object-cover border border-emerald-500"
                  />
                  <div className="text-left leading-tight">
                    <span className="block text-xs font-extrabold text-slate-900 truncate max-w-[120px]">{user.name}</span>
                    <span className="block text-[10px] text-slate-500 truncate max-w-[120px]">{user.organization || 'Facility'}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${isAdmin ? 'bg-purple-600 text-white' : 'bg-emerald-600 text-white'}`}>
                    {isAdmin ? 'Admin' : 'Unified User'}
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-2xl py-2 z-50 text-slate-800 divide-y divide-slate-100">
                    <div className="px-4 py-2.5 text-xs space-y-1">
                      <p className="text-slate-400 text-[10px] uppercase font-bold">Signed in as</p>
                      <p className="font-bold text-slate-900 truncate">{user.email}</p>
                      <div className="pt-1 flex items-center justify-between text-[11px]">
                        <span className="font-mono text-slate-600 font-bold">{user.gstin || '24AAACG1234A1Z5'}</span>
                        <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                        </span>
                      </div>
                    </div>

                    <div className="py-1 text-xs font-semibold">
                      {!isAdmin && (
                        <>
                          <Link to="/dashboard" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-2 hover:bg-slate-50 font-bold text-emerald-700">
                            Unified Dashboard
                          </Link>
                          
                          <div className="px-4 pt-1 pb-0.5 text-[10px] uppercase font-black text-blue-600 tracking-wider">
                            Buying Tools
                          </div>
                          <Link to="/buyer/orders" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-1.5 hover:bg-slate-50 text-slate-700">
                            My Purchase Orders
                          </Link>
                          <Link to="/buyer/transactions" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-1.5 hover:bg-slate-50 text-slate-700">
                            Escrow Receipts
                          </Link>

                          <div className="px-4 pt-2 pb-0.5 text-[10px] uppercase font-black text-emerald-600 tracking-wider">
                            Selling Tools
                          </div>
                          <Link to="/industry/listings" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-1.5 hover:bg-slate-50 text-slate-700">
                            My Waste Listings
                          </Link>
                          <Link to="/industry/orders" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-1.5 hover:bg-slate-50 text-slate-700">
                            Sales Orders (Received)
                          </Link>
                          <Link to="/industry/recommendations" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-1.5 hover:bg-slate-50 text-slate-700">
                            AI Buyer Match
                          </Link>

                          <button 
                            type="button"
                            onClick={() => { setUserDropdownOpen(false); setComplaintModalOpen(true); }}
                            className="w-full text-left px-4 py-2 hover:bg-amber-50 text-amber-700 flex items-center space-x-2 transition-colors font-bold mt-1"
                          >
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Register Complaint</span>
                          </button>
                        </>
                      )}

                      {isAdmin && (
                        <>
                          <Link to="/admin/dashboard" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-2 text-purple-700 hover:bg-purple-50 font-bold">Admin Panel</Link>
                          <Link to="/admin/users" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-2 hover:bg-slate-50">User Governance</Link>
                          <Link to="/admin/listings" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-2 hover:bg-slate-50">Moderation Queue</Link>
                          <Link to="/admin/complaints" onClick={() => setUserDropdownOpen(false)} className="block px-4 py-2 text-amber-700 hover:bg-amber-50 font-bold flex items-center space-x-2">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                            <span>Complaints & Disputes</span>
                          </Link>
                        </>
                      )}
                    </div>

                    <div className="py-1">
                      <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center space-x-2"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link 
                  to="/login" 
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  to="/admin/login" 
                  className="px-3 py-2 text-xs font-bold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors"
                >
                  Admin Portal
                </Link>
                <Link 
                  to="/register" 
                  className="px-4 py-2 text-xs font-extrabold text-white bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 rounded-xl shadow-md transition-all transform hover:-translate-y-0.5"
                >
                  Register Account
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Toggle */}
          <div className="flex md:hidden">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-700 p-2">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-2 text-xs font-bold">
          <Link to="/marketplace" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800">Waste Marketplace</Link>
          <Link to="/auctions" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800">Machinery Auctions</Link>
          {user && !isAdmin && (
            <>
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-emerald-700">Unified Dashboard</Link>
              <Link to="/buyer/orders" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800">My Purchase Orders</Link>
              <Link to="/industry/listings" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800">My Waste Listings</Link>
              <button 
                onClick={() => { setMobileMenuOpen(false); setComplaintModalOpen(true); }} 
                className="block py-2 text-amber-700 font-bold flex items-center space-x-1.5"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Register Complaint</span>
              </button>
            </>
          )}
          {user && isAdmin && (
            <Link 
              to="/admin/dashboard" 
              onClick={() => setMobileMenuOpen(false)} 
              className="block py-2 text-purple-700 font-bold flex items-center space-x-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Admin Governance</span>
            </Link>
          )}
          {user ? (
            <button onClick={handleLogout} className="block py-2 text-rose-600">Sign Out</button>
          ) : (
            <div className="pt-2 border-t border-slate-200 flex flex-col space-y-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-700">User Sign In</Link>
              <Link to="/admin/login" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-purple-700">Admin Portal</Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-center text-white bg-emerald-600 rounded-lg">Register Account</Link>
            </div>
          )}
        </div>
      )}
      </header>

      {/* Global Complaint Modal */}
      <ComplaintModal 
        isOpen={complaintModalOpen} 
        onClose={() => setComplaintModalOpen(false)} 
      />
    </>
  );
};

export default Navbar;
