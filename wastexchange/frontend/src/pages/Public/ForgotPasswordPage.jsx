import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle, ArrowLeft, ShieldCheck, HelpCircle, KeyRound } from 'lucide-react';
import api from '../../services/api';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  // Multi-step state: 'email' | 'questions' | 'new-password' | 'success'
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status & feedback
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  // Handle Answer Changes
  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  // STEP 1: Submit Email to fetch Security Questions
  const handleFetchQuestions = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessNotice('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/auth/security-questions', { email: email.trim() });
      if (res.data.success && Array.isArray(res.data.questions) && res.data.questions.length > 0) {
        setQuestions(res.data.questions);
        // Pre-fill blank answers
        const initialAnswers = {};
        res.data.questions.forEach(q => {
          initialAnswers[q.questionId] = '';
        });
        setAnswers(initialAnswers);
        setStep('questions');
        setSuccessNotice('Security questions retrieved. Please provide your answers below.');
      } else {
        setErrorMsg(res.data.message || 'Could not retrieve security questions for this account.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to connect to the authentication server.');
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify Answers
  const handleVerifyAnswers = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessNotice('');

    // Ensure all questions are answered
    for (const q of questions) {
      const ans = (answers[q.questionId] || '').trim();
      if (!ans) {
        setErrorMsg('Please answer all 3 security questions to proceed.');
        return;
      }
    }

    setLoading(true);

    try {
      const formattedAnswers = questions.map(q => ({
        questionId: q.questionId,
        answer: (answers[q.questionId] || '').trim()
      }));

      const res = await api.post('/auth/verify-security-answers', {
        email: email.trim(),
        answers: formattedAnswers
      });

      if (res.data.success && res.data.resetToken) {
        setResetToken(res.data.resetToken);
        setStep('new-password');
        setSuccessNotice('Security answers verified! You can now set your new password.');
      } else {
        setErrorMsg(res.data.message || 'Verification failed. Answers did not match.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Verification failed. One or more answers are incorrect.');
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: Reset Password with Reset Token
  const handleResetPassword = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (!newPassword || !confirmPassword) {
      setErrorMsg('Please enter and confirm your new password.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters in length.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please ensure both fields are identical.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/auth/reset-password', {
        resetToken,
        newPassword,
        confirmPassword
      });

      if (res.data.success) {
        setStep('success');
      } else {
        setErrorMsg(res.data.message || 'Failed to update password.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update password. Authorization token may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-xl">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center p-2 shadow-md overflow-hidden">
            <img src="/logo-white.png" alt="ResourceX Logo" className="w-full h-full object-contain filter drop-shadow-sm" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            {step === 'email' && 'Forgot Password?'}
            {step === 'questions' && 'Answer Security Questions'}
            {step === 'new-password' && 'Create New Password'}
            {step === 'success' && 'Password Updated!'}
          </h2>
          <p className="text-xs text-slate-500 font-semibold">
            {step === 'email' && 'Enter your registered email to begin recovery'}
            {step === 'questions' && `Security questions for ${email}`}
            {step === 'new-password' && 'Choose a strong, secure password'}
            {step === 'success' && 'Your credentials have been securely updated'}
          </p>
        </div>

        {/* Status / Error Alerts */}
        {errorMsg && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Recovery Alert</p>
              <p className="text-rose-700 mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {successNotice && step !== 'success' && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successNotice}</span>
          </div>
        )}

        {/* STEP 1: Enter Email */}
        {step === 'email' && (
          <form className="space-y-5" onSubmit={handleFetchQuestions}>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter your registered work email address. We'll load the <strong>Security Questions</strong> associated with your account.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Registered Work Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Password recovery via verified security answers. Zero SMS or email OTP required.</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-transform transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <span>Retrieving Questions...</span>
              ) : (
                <>
                  <span>Continue with Security Questions</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: Answer 3 Security Questions */}
        {step === 'questions' && (
          <form className="space-y-4" onSubmit={handleVerifyAnswers}>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
              <span className="font-semibold truncate max-w-[200px]">{email}</span>
              <button
                type="button"
                onClick={() => { setStep('email'); setErrorMsg(''); }}
                className="text-emerald-600 font-bold hover:underline text-[11px]"
              >
                Change Email
              </button>
            </div>

            <div className="space-y-3 pt-1">
              {questions.map((q, idx) => (
                <div key={q.questionId} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-800">
                    {idx + 1}. {q.question}
                  </label>
                  <input
                    type="text"
                    required
                    value={answers[q.questionId] || ''}
                    onChange={(e) => handleAnswerChange(q.questionId, e.target.value)}
                    placeholder="Enter your registered answer"
                    className="w-full bg-white border border-slate-200 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-transform transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center space-x-2 mt-4"
            >
              {loading ? (
                <span>Verifying Answers...</span>
              ) : (
                <>
                  <span>Verify Answers & Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 3: Set New Password */}
        {step === 'new-password' && (
          <form className="space-y-4" onSubmit={handleResetPassword}>
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-3 text-xs flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Identity confirmed. Set a new password for your unified account.</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-10 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-semibold rounded-xl pl-10 pr-10 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-transform transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center space-x-2 mt-4"
            >
              {loading ? (
                <span>Updating Password...</span>
              ) : (
                <>
                  <span>Save New Password</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 4: Success View */}
        {step === 'success' && (
          <div className="text-center space-y-5 py-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-900">Password Reset Complete!</h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                Your password has been securely updated. You can now log into your unified ResourceX account with your new credentials.
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => navigate('/login')}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg flex items-center justify-center space-x-2"
              >
                <span>Proceed to User Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Back to Login Footer */}
        <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-500 font-semibold">
          Remember your password?{' '}
          <Link to="/login" className="text-emerald-600 font-extrabold hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ForgotPasswordPage;
