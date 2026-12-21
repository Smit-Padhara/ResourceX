import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center p-1.5 shadow-md overflow-hidden">
                <img src="/logo-white.png" alt="ResourceX Scrap Truck Logo" className="w-full h-full object-contain filter drop-shadow-sm" />
              </div>
              <span className="text-xl font-black text-slate-900">Resource<span className="text-emerald-600">X</span></span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Premier B2B industrial resource monetization & machinery auction marketplace. Powered by AI buyer matching, GST verification, and Escrow protection.
            </p>
            <div className="flex items-center space-x-2 text-xs text-emerald-700 font-bold bg-emerald-50 p-2 rounded-xl border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>GSTIN Verified Enterprise Network</span>
            </div>
          </div>

          {/* Marketplace Column */}
          <div>
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-4">Marketplace Material Streams</h4>
            <ul className="space-y-2 text-xs font-semibold">
              <li><a href="/marketplace?wasteType=Metals" className="hover:text-emerald-600 transition-colors">Scrap Metals & Alloys</a></li>
              <li><a href="/marketplace?wasteType=Plastics" className="hover:text-emerald-600 transition-colors">HDPE Drums & Polymer Granules</a></li>
              <li><a href="/marketplace?wasteType=Chemicals%20%26%20Liquids" className="hover:text-emerald-600 transition-colors">Chemical & Solvent Residues</a></li>
              <li><a href="/marketplace?wasteType=E-Waste" className="hover:text-emerald-600 transition-colors">Industrial E-Waste & Circuitry</a></li>
              <li><a href="/auctions" className="hover:text-emerald-600 transition-colors">Machinery & Plant Auctions</a></li>
            </ul>
          </div>

          {/* Role Portals */}
          <div>
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-4">Role Portals</h4>
            <ul className="space-y-2 text-xs font-semibold">
              <li><a href="/industry/dashboard" className="hover:text-emerald-600 transition-colors">Industry Seller Portal</a></li>
              <li><a href="/buyer/dashboard" className="hover:text-emerald-600 transition-colors">Recycler Buyer Workspace</a></li>
              <li><a href="/industry/recommendations" className="hover:text-emerald-600 transition-colors">AI Buyer Match Engine</a></li>
              <li><a href="/admin/dashboard" className="hover:text-emerald-600 transition-colors">Admin Governance Hub</a></li>
              <li><a href="/register" className="hover:text-emerald-600 transition-colors">Register Industrial Unit</a></li>
            </ul>
          </div>

          {/* Trust Box */}
          <div className="space-y-4">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">GST & Escrow Security</h4>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center space-x-2 text-slate-900 font-extrabold">
                <Lock className="w-4 h-4 text-emerald-600" />
                <span>Verified Escrow Lock</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Buyer funds are locked in Escrow until physical weight verification and GST compliance check.
              </p>
            </div>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 font-medium">
          <p>© 2026 ResourceX Industrial Marketplace. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span className="hover:text-slate-800 cursor-pointer">Privacy Policy</span>
            <Link to="/terms" className="text-emerald-600 hover:text-emerald-700 font-semibold transition-colors">
              Terms & Conditions
            </Link>
            <span className="hover:text-slate-800 cursor-pointer">GST Verification Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
