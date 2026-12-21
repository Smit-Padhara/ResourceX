import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  ShieldCheck, 
  ArrowLeft, 
  Scale, 
  Printer, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Building2, 
  Phone, 
  Mail, 
  ChevronRight,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { TERMS_METADATA, TERMS_SECTIONS } from '../../constants/termsContent';

const TermsPage = () => {
  const [activeSection, setActiveSection] = useState(TERMS_SECTIONS[0].id);
  const [searchFilter, setSearchFilter] = useState('');

  const filteredSections = searchFilter.trim()
    ? TERMS_SECTIONS.filter(s => 
        s.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
        s.content.toLowerCase().includes(searchFilter.toLowerCase())
      )
    : TERMS_SECTIONS;

  const handlePrint = () => {
    window.print();
  };

  const scrollToSection = (id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <Link 
          to="/marketplace" 
          className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400" />
          <span>Back to Marketplace</span>
        </Link>

        <div className="flex items-center space-x-3 text-xs">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-xl font-medium transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>Print Document</span>
          </button>
          <span className="text-slate-500 hidden sm:inline">|</span>
          <span className="text-slate-400 font-mono text-[11px] bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            Version: {TERMS_METADATA.version}
          </span>
        </div>
      </div>

      {/* Main Header Hero */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-bold">
            <Scale className="w-3.5 h-3.5" />
            <span>Legally Binding Agreement</span>
          </span>
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-slate-800 text-slate-300 rounded-full text-xs font-mono">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span>Effective: {TERMS_METADATA.effectiveDate}</span>
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          {TERMS_METADATA.title}
        </h1>

        <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
          This Agreement sets forth the statutory conditions, escrow requirements, physical inspection windows, and environmental mandates applicable to buyers procuring recyclable industrial waste, secondary raw materials, and surplus inventory on the ResourceX platform.
        </p>

        {/* Regulatory Alert Banner */}
        <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800 flex items-start space-x-3 text-xs text-slate-300">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-white block">
              Statutory Enforcement & Electronic Signatures
            </span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Acceptance of these terms during checkout constitutes an electronic contract pursuant to the Information Technology Act, 2000 and Section 10A thereof. All parties must comply with CPCB/SPCB waste management rules and maintain registered GST credentials.
            </p>
          </div>
        </div>
      </div>

      {/* Search / Filter Clauses */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Search clauses (e.g. escrow, 48-hour inspection, GST, hazardous)..."
            className="w-full bg-slate-900 border border-slate-800 text-white placeholder-slate-500 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <span className="text-xs text-slate-400 font-semibold hidden sm:inline">
          Showing {filteredSections.length} of {TERMS_SECTIONS.length} Clauses
        </span>
      </div>

      {/* Content Layout: Sticky Table of Contents & Clauses */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Table of Contents Sidebar */}
        <div className="lg:col-span-1 space-y-2 sticky top-24 self-start max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 block px-2 pb-1">
            Table of Contents
          </span>
          <div className="space-y-1">
            {TERMS_SECTIONS.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-between ${
                  activeSection === section.id
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span className="truncate mr-2">
                  {section.number}. {section.title}
                </span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
              </button>
            ))}
          </div>

          {/* Quick Support Badge */}
          <div className="pt-4 border-t border-slate-800 mt-4 px-2 space-y-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Legal Grievance Officer
            </span>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-1">
              <span className="font-bold text-white block">Compliance Bureau</span>
              <span className="text-slate-400 block">Sachin GIDC, Surat</span>
              <a href="mailto:grievance@resourcex.com" className="text-emerald-400 hover:underline block truncate">
                grievance@resourcex.com
              </a>
            </div>
          </div>
        </div>

        {/* Clauses Document Feed */}
        <div className="lg:col-span-3 space-y-6">
          {filteredSections.map((sec) => (
            <div
              key={sec.id}
              id={sec.id}
              className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-4 scroll-mt-24 shadow-sm hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
                <span className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 font-mono text-xs font-extrabold flex items-center justify-center border border-emerald-500/30">
                  {sec.number}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {sec.title}
                </h2>
              </div>

              {sec.summary && (
                <p className="text-[11px] font-semibold text-emerald-400/90 bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-900/40">
                  <b>Summary:</b> {sec.summary}
                </p>
              )}

              <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line space-y-2">
                {sec.content}
              </div>
            </div>
          ))}

          {/* Footer Contact and Acknowledgment */}
          <div className="p-6 bg-slate-900/60 rounded-3xl border border-slate-800 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-emerald-400 mx-auto" />
            <h3 className="font-bold text-sm text-white">
              ResourceX Enterprise Regulatory Compliance Bureau
            </h3>
            <p className="text-xs text-slate-400 max-w-xl mx-auto">
              These terms are reviewed on an ongoing basis to ensure alignment with Gujarat Pollution Control Board (GPCB), CPCB guidelines, and GST Council resolutions.
            </p>
            <div className="pt-2">
              <Link
                to="/marketplace"
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
              >
                <span>Return to Waste Marketplace</span>
              </Link>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default TermsPage;
