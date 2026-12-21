import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { User, Mail, Building2, Lock, MapPin, Phone, ArrowRight, ShieldCheck, FileCheck, CheckCircle2, HelpCircle, Loader2, AlertCircle } from 'lucide-react';
import { PREDEFINED_SECURITY_QUESTIONS } from '../../constants/securityQuestions';

const RegisterPage = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contactPhone: '',
    organization: '',
    gstin: '24AAACG1234A1Z5',
    location: 'Ahmedabad, Gujarat',
    password: '',
    confirmPassword: ''
  });

  const [securityQuestions, setSecurityQuestions] = useState([
    { questionId: 'school_name', answer: '' },
    { questionId: 'childhood_friend', answer: '' },
    { questionId: 'birth_city', answer: '' }
  ]);

  const [loading, setLoading] = useState(false);
  const [gstVerifying, setGstVerifying] = useState(false);
  const [gstResult, setGstResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === 'gstin' ? value.toUpperCase() : value;
    setFormData({ ...formData, [name]: nextValue });
    if (name === 'gstin') {
      setGstResult(null);
    }
  };

  const handleVerifyGstin = async () => {
    const cleaned = (formData.gstin || '').trim().toUpperCase();
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstinRegex.test(cleaned)) {
      setGstResult({
        type: 'error',
        message: 'Enter a valid 15-character GSTIN (e.g., 24AAACG1234A1Z5 or 00AAAAA0000A1ZT).'
      });
      return;
    }

    setGstVerifying(true);
    setGstResult(null);
    try {
      const res = await api.get(`/gst/verify/${encodeURIComponent(cleaned)}`);
      const details = res.data?.data;
      const isActive = Boolean(res.data?.active);

      setGstResult({
        type: isActive ? 'success' : 'warning',
        message: res.data?.message || 'GSTIN checked.',
        details
      });

      if (isActive && details) {
        setFormData((prev) => ({
          ...prev,
          gstin: cleaned,
          organization: prev.organization.trim() ? prev.organization : (details.tradeName || details.legalName || prev.organization),
          location: (prev.location === 'Ahmedabad, Gujarat' || !prev.location.trim()) && details.address
            ? details.address
            : prev.location
        }));
      }
    } catch (err) {
      setGstResult({
        type: 'error',
        message: err.response?.data?.message || 'GSTIN verification service unavailable.'
      });
    } finally {
      setGstVerifying(false);
    }
  };

  const handleQuestionChange = (index, newQuestionId) => {
    // Check for duplicates
    const isAlreadyChosen = securityQuestions.some((sq, i) => i !== index && sq.questionId === newQuestionId);
    if (isAlreadyChosen) {
      setErrorMsg('This security question has already been selected. Please choose a different question.');
      return;
    }
    setErrorMsg('');
    const updated = [...securityQuestions];
    updated[index].questionId = newQuestionId;
    setSecurityQuestions(updated);
  };

  const handleAnswerChange = (index, value) => {
    const updated = [...securityQuestions];
    updated[index].answer = value;
    setSecurityQuestions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (formData.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter confirm password.');
      return;
    }

    // Validate 3 distinct questions
    const questionIds = securityQuestions.map(q => q.questionId);
    if (new Set(questionIds).size !== 3) {
      setErrorMsg('You must select 3 distinct security questions. Please ensure no duplicates.');
      return;
    }

    // Validate all 3 answers are provided
    for (let i = 0; i < securityQuestions.length; i++) {
      if (!securityQuestions[i].answer.trim()) {
        setErrorMsg(`Please answer Security Question #${i + 1}. All 3 answers are required.`);
        return;
      }
      if (securityQuestions[i].answer.trim().length < 2) {
        setErrorMsg(`Answer for Security Question #${i + 1} must be at least 2 characters long.`);
        return;
      }
    }

    // Basic GSTIN Regex Validation (15 alphanumeric characters) if entered
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (formData.gstin && !gstinRegex.test(formData.gstin.toUpperCase())) {
      setErrorMsg('Please enter a valid 15-digit GSTIN number (e.g., 24AAACG1234A1Z5).');
      return;
    }

    setLoading(true);
    const res = await register({
      name: formData.name,
      email: formData.email,
      contactPhone: formData.contactPhone,
      organization: formData.organization || `${formData.name} Trading Facility`,
      gstin: formData.gstin,
      location: formData.location,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      securityQuestions: securityQuestions.map(sq => ({
        questionId: sq.questionId,
        answer: sq.answer.trim()
      }))
    });
    setLoading(false);

    if (res?.success) {
      setSuccessMsg(res.message || 'Account registered successfully!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1200);
    } else {
      setErrorMsg(res?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-xl w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-xl">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center p-2 shadow-md overflow-hidden">
            <img src="/logo-white.png" alt="ResourceX Scrap Truck Logo" className="w-full h-full object-contain filter drop-shadow-sm" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Create ResourceX Account</h2>
          <p className="text-xs text-slate-500 font-semibold">
            One unified account to buy and sell industrial waste & machinery
          </p>
        </div>

        {/* Unified Account Benefits Notice */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs text-emerald-800 flex items-start space-x-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Unified Trading Profile:</strong> Every registered account can seamlessly buy waste materials, bid on plant machinery, and publish waste listings with no separate accounts required.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs text-center font-bold">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs text-center font-bold">
            {successMsg} Redirecting to your User Dashboard...
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Rajesh Kumar"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="rajesh@company.com"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  name="contactPhone"
                  required
                  value={formData.contactPhone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Organization / Enterprise</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="organization"
                  value={formData.organization}
                  onChange={handleChange}
                  placeholder="Gujarat Polymers & Scrap Ltd"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* GSTIN Number Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>GSTIN Identification</span>
                <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5">
                  <FileCheck className="w-3 h-3" /> gstinapi.in Check
                </span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    name="gstin"
                    maxLength={15}
                    value={formData.gstin}
                    onChange={handleChange}
                    placeholder="24AAACG1234A1Z5"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-mono font-extrabold uppercase rounded-xl pl-10 pr-3 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleVerifyGstin}
                  disabled={gstVerifying || !formData.gstin}
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-[11px] rounded-xl shadow-sm flex items-center gap-1 shrink-0 transition-colors"
                >
                  {gstVerifying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileCheck className="w-3.5 h-3.5" />}
                  <span>{gstVerifying ? 'Checking' : 'Verify'}</span>
                </button>
              </div>
              {gstResult && (
                <div
                  className={`mt-2 p-2.5 rounded-xl text-[11px] font-semibold border ${
                    gstResult.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : gstResult.type === 'warning'
                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <div className="flex items-start gap-1.5">
                    {gstResult.type === 'success' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-bold">{gstResult.message}</p>
                      {gstResult.details && (
                        <p className="text-[10px] opacity-90 mt-0.5">
                          {gstResult.details.legalName} • {gstResult.details.taxpayerType || 'Taxpayer'} • {gstResult.details.status}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City & State Location</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="location"
                  required
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Ahmedabad, Gujarat"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Security Questions Section */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Security Questions</h3>
                <p className="text-[11px] text-slate-500">
                  Select and answer 3 distinct questions. Used exclusively for password recovery without SMS/Email OTP.
                </p>
              </div>
            </div>

            <div className="space-y-3.5 mt-3">
              {securityQuestions.map((sq, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      Question {idx + 1}
                    </label>
                    <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                      Required
                    </span>
                  </div>

                  <select
                    value={sq.questionId}
                    onChange={(e) => handleQuestionChange(idx, e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    {PREDEFINED_SECURITY_QUESTIONS.map(q => {
                      const isSelectedInOther = securityQuestions.some((other, otherIdx) => otherIdx !== idx && other.questionId === q.id);
                      return (
                        <option key={q.id} value={q.id} disabled={isSelectedInOther}>
                          {q.text} {isSelectedInOther ? '(Already selected)' : ''}
                        </option>
                      );
                    })}
                  </select>

                  <div>
                    <input
                      type="text"
                      required
                      value={sq.answer}
                      onChange={(e) => handleAnswerChange(idx, e.target.value)}
                      placeholder={`Your answer to Question #${idx + 1}`}
                      className="w-full bg-white border border-slate-200 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-transform transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center space-x-2 mt-4"
          >
            {loading ? <span>Creating Account...</span> : (
              <>
                <span>Complete Registration (Unified Account)</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

        </form>

        <div className="text-center pt-4 border-t border-slate-100 text-xs text-slate-500 font-semibold">
          Already registered?{' '}
          <Link to="/login" className="text-emerald-600 font-extrabold hover:underline">
            Sign In here
          </Link>
        </div>

      </div>
    </div>
  );
};

export default RegisterPage;
