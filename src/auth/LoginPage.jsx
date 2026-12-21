import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '../store/AppStoreContext.jsx';
import { userRepo } from '../services/userRepo.js';
import { clearSession, getSession, setSession } from './session.js';
import { validateOtp, validatePhone } from '../lib/validators.js';
import { SimulatedBadge } from '../components/SimulatedBadge.jsx';
import { Wordmark } from '../components/Brand.jsx';

const ROLE_VIEWS = ['customer', 'partner', 'ops'];

export function LoginPage() {
  const { state, dispatch, clock } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role');
  // The landing page links here with ?role=customer|partner|ops to skip the chooser.
  const [roleView, setRoleView] = useState(
    ROLE_VIEWS.includes(requestedRole) ? requestedRole : 'chooser'
  ); // chooser | customer | partner | ops
  const [banner, setBanner] = useState(location.state?.message || '');

  // Customer flow state
  const [custStep, setCustStep] = useState('phone'); // phone | otp | profile
  const [phone, setPhone] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custError, setCustError] = useState('');
  const otpRefs = useRef([]);

  // Partner flow state
  const [partnerId, setPartnerId] = useState('');
  const [partnerPw, setPartnerPw] = useState('');
  const [showPartnerPw, setShowPartnerPw] = useState(false);
  const [partnerError, setPartnerError] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  // Ops flow state
  const [opsEmail, setOpsEmail] = useState('');
  const [opsPw, setOpsPw] = useState('');
  const [showOpsPw, setShowOpsPw] = useState(false);
  const [opsError, setOpsError] = useState('');

  const [existingSession, setExistingSession] = useState(() => getSession());
  const requestedFrom = location.state?.from;

  const getLandingPath = (role) => {
    const defaultPath =
      role === 'customer' ? '/app' : role === 'partner' ? '/partner' : '/ops';
    if (typeof requestedFrom === 'string' && requestedFrom.startsWith(defaultPath)) {
      return requestedFrom;
    }
    return defaultPath;
  };

  // 30-second OTP resend countdown
  useEffect(() => {
    if (roleView !== 'customer' || custStep !== 'otp' || resendTimer <= 0) return;
    const id = setInterval(() => setResendTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [roleView, custStep, resendTimer]);

  const handlePhoneContinue = (e) => {
    e.preventDefault();
    if (!validatePhone(phone)) {
      setCustError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setCustError('');
    setOtpDigits(['', '', '', '', '', '']);
    setResendTimer(30);
    setCustStep('otp');
  };

  const handleOtpChange = (index, value) => {
    const digits = value.replace(/\D/g, '');
    setCustError('');
    // Paste, SMS autofill or fast typing can deliver several digits at once:
    // spread them across the boxes starting here.
    if (digits.length > 1) {
      setOtpDigits((prev) => {
        const next = [...prev];
        digits.split('').slice(0, 6 - index).forEach((d, i) => {
          next[index + i] = d;
        });
        return next;
      });
      const last = Math.min(5, index + digits.length);
      otpRefs.current[last]?.focus();
      return;
    }
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digits;
      return next;
    });
    if (digits && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (!validateOtp(code)) {
      setCustError('Invalid OTP. Use Demo OTP: 123456.');
      return;
    }
    const existing = await userRepo.findCustomerByPhone(state, phone);
    if (existing) {
      setSession({ role: 'customer', userId: existing.id, name: existing.name });
      navigate(getLandingPath('customer'));
    } else {
      setCustStep('profile');
    }
  };

  const handleProfileContinue = async (e) => {
    e.preventDefault();
    if (!custName.trim() || !custEmail.includes('@')) {
      setCustError('Please enter your name and a valid email.');
      return;
    }
    const created = await userRepo.createCustomer(state, dispatch, {
      phone,
      name: custName,
      email: custEmail,
    });
    setSession({ role: 'customer', userId: created.id, name: created.name });
    navigate(getLandingPath('customer'));
  };

  const handlePartnerSubmit = async (e) => {
    e.preventDefault();
    setForgotMsg('');
    if (!partnerId.trim() || !partnerPw) {
      setPartnerError('Enter your Restaurant ID or email and password.');
      return;
    }
    const user = await userRepo.authenticatePartner(state, partnerId, partnerPw);
    if (!user) {
      setPartnerError('Invalid restaurant credentials.');
      return;
    }
    setSession({
      role: 'partner',
      userId: user.id,
      name: user.name,
      restaurantId: user.restaurantId,
    });
    navigate(getLandingPath('partner'));
  };

  const handleOpsSubmit = async (e) => {
    e.preventDefault();
    if (!opsEmail.trim() || !opsPw) {
      setOpsError('Enter operations email and password.');
      return;
    }
    const user = await userRepo.authenticateOps(state, opsEmail, opsPw);
    if (!user) {
      setOpsError('Invalid operations credentials.');
      return;
    }
    setSession({ role: 'ops', userId: user.id, name: user.name });
    navigate(getLandingPath('ops'));
  };

  const partners = state.users.filter((u) => u.role === 'partner');

  const statusLine = clock.isLive
    ? `Night Drop is live. Orders close in ${clock.countdownText}.`
    : clock.isClosed
      ? `Tonight is done. Next drop in ${clock.countdownText}.`
      : `Tonight's drop opens at 10 PM, in ${clock.countdownText}.`;

  return (
    <div className="min-h-[100dvh] bg-paper lg:grid lg:grid-cols-[1fr_minmax(480px,560px)]">
      <aside className="relative overflow-hidden bg-night px-5 py-5 text-white sm:px-8 lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-10">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" aria-label="Night Drop home">
            <Wordmark tone="dark" />
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-zinc-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">What is Night Drop?</span>
            <span className="sm:hidden">About</span>
          </Link>
        </div>
        <div className="mt-6 lg:mt-0">
          <p className="hidden font-display text-6xl font-extrabold leading-[0.95] tracking-[-0.03em] lg:block xl:text-7xl">
            Every night has a new menu.
            <span className="block text-[#FC8019]">Every meal gets a chance.</span>
          </p>
          <p className="tabular text-sm font-semibold text-zinc-300 lg:mt-8 lg:text-lg" aria-live="polite">
            <span className={`mr-2 inline-block h-2 w-2 rounded-full ${clock.isLive ? 'bg-[#FC8019] animate-pulse-soft' : 'bg-zinc-500'}`} />
            {statusLine}
          </p>
        </div>
        <p className="hidden max-w-md text-sm text-zinc-500 lg:block">
          Student prototype, not an official Swiggy product. Sign-in is simulated: no real Swiggy account,
          password or payment is used.
        </p>
      </aside>

      <main className="flex justify-center px-4 py-8 sm:py-12 lg:items-center">
        <div className="w-full max-w-[440px]">
          <div className="mb-5 flex justify-end">
            <SimulatedBadge label="Simulated sign-in" />
          </div>
        <div className="rounded-3xl bg-white p-6 ring-1 ring-zinc-200 sm:p-8">
          {banner && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {banner}
            </div>
          )}

          {roleView === 'chooser' && (
            <div className="space-y-4">
              {existingSession && (
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-orange-200 bg-orange-50/70 p-3.5">
                  <div>
                    <div className="text-xs font-bold text-[#1B1B1F]">
                      Continue as {existingSession.name}
                    </div>
                    <div className="text-[11px] text-zinc-600">
                      Signed in as {existingSession.role} in this tab
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(getLandingPath(existingSession.role))}
                      className="rounded-lg bg-[#FC8019] px-3 py-1.5 text-xs font-bold text-night hover:bg-[#E66E0D]"
                    >
                      Continue
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearSession();
                        setExistingSession(null);
                      }}
                      className="text-xs font-semibold text-zinc-600 underline hover:text-zinc-900"
                    >
                      Switch account
                    </button>
                  </div>
                </div>
              )}

              <div>
                <h1 className="font-display text-3xl font-extrabold text-night">
                  Sign in to Night Drop
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                  Pick how you use Night Drop tonight.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBanner('');
                  setRoleView('customer');
                }}
                className="flex w-full items-center gap-3.5 rounded-2xl border border-zinc-200 p-4 text-left transition hover:border-[#FC8019] hover:bg-orange-wash"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-[#FC8019]">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-base font-bold text-night">
                    Order Tonight&apos;s Night Box
                  </div>
                  <div className="text-sm text-zinc-600">
                    Customer app · Mobile-first · 10 PM drops
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBanner('');
                  setRoleView('partner');
                }}
                className="flex w-full items-center gap-3.5 rounded-2xl border border-zinc-200 p-4 text-left transition hover:border-[#FC8019] hover:bg-orange-wash"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-base font-bold text-night">
                    Restaurant Partner Dashboard
                  </div>
                  <div className="text-sm text-zinc-600">
                    Declare safe ingredients, publish Night Boxes, fulfil orders
                  </div>
                </div>
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setBanner('');
                    setRoleView('ops');
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-zinc-600 underline-offset-2 hover:text-orange-ink hover:underline"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Swiggy team sign-in
                </button>
              </div>
            </div>
          )}

          {roleView === 'customer' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setRoleView('chooser');
                  setCustStep('phone');
                  setCustError('');
                }}
                className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              {custStep === 'phone' && (
                <form onSubmit={handlePhoneContinue} className="space-y-4">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold">
                      Login or sign up
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Login with your Swiggy account
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="cust-phone"
                      className="mb-1 block text-xs font-medium text-zinc-700"
                    >
                      Phone number
                    </label>
                    <div className="flex overflow-hidden rounded-xl border border-zinc-300 focus-within:border-[#FC8019] focus-within:ring-2 focus-within:ring-orange-100">
                      <span className="flex items-center bg-zinc-50 px-3 text-sm font-semibold text-zinc-600">
                        +91
                      </span>
                      <input
                        id="cust-phone"
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value.replace(/\D/g, ''));
                          setCustError('');
                        }}
                        placeholder="9999900001"
                        className="w-full px-3 py-2.5 text-sm outline-none"
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-500">
                      <span>Returning demo: 9999900001 (Aarav)</span>
                      <button
                        type="button"
                        onClick={() => setPhone('9999900001')}
                        className="font-semibold text-orange-ink hover:underline"
                      >
                        Autofill
                      </button>
                    </div>
                  </div>

                  {custError && (
                    <p className="text-xs font-medium text-red-600">{custError}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#FC8019] py-3 text-sm font-bold text-night transition hover:bg-[#E66E0D]"
                  >
                    Continue
                  </button>
                  <p className="text-center text-[11px] text-zinc-400">
                    Simulated Swiggy sign-in. No real Swiggy account is used.
                  </p>
                </form>
              )}

              {custStep === 'otp' && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold">
                      Verify with OTP
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Sent to +91 {phone}{' '}
                      <button
                        type="button"
                        onClick={() => setCustStep('phone')}
                        className="font-semibold text-orange-ink hover:underline"
                      >
                        Edit number
                      </button>
                    </p>
                  </div>

                  <div className="rounded-xl bg-orange-50 px-3 py-2 text-xs font-medium text-orange-800">
                    Demo OTP: <span className="font-mono font-bold">123456</span>
                  </div>

                  <div className="grid grid-cols-6 gap-2">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (otpRefs.current[idx] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={idx === 0 ? 6 : 1}
                        autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                        aria-label={`OTP digit ${idx + 1}`}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="h-12 rounded-xl border border-zinc-300 text-center font-mono text-lg font-bold outline-none focus:border-[#FC8019] focus:ring-2 focus:ring-orange-100"
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>
                      {resendTimer > 0
                        ? `Resend OTP in ${resendTimer}s`
                        : 'Did not receive code?'}
                    </span>
                    <button
                      type="button"
                      disabled={resendTimer > 0}
                      onClick={() => setResendTimer(30)}
                      className="font-semibold text-orange-ink disabled:text-zinc-400"
                    >
                      Resend OTP
                    </button>
                  </div>

                  {custError && (
                    <p className="text-xs font-medium text-red-600">{custError}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#FC8019] py-3 text-sm font-bold text-night transition hover:bg-[#E66E0D]"
                  >
                    Verify &amp; Continue
                  </button>
                  <p className="text-center text-[11px] text-zinc-400">
                    Simulated Swiggy sign-in. No real Swiggy account is used.
                  </p>
                </form>
              )}

              {custStep === 'profile' && (
                <form onSubmit={handleProfileContinue} className="space-y-4">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold">
                      Almost there
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Complete your Night Drop profile for +91 {phone}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="cust-name"
                      className="mb-1 block text-xs font-medium text-zinc-700"
                    >
                      Full name
                    </label>
                    <input
                      id="cust-name"
                      type="text"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-[#FC8019]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cust-email"
                      className="mb-1 block text-xs font-medium text-zinc-700"
                    >
                      Email address
                    </label>
                    <input
                      id="cust-email"
                      type="email"
                      value={custEmail}
                      onChange={(e) => setCustEmail(e.target.value)}
                      placeholder="you@campus.edu"
                      className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-[#FC8019]"
                    />
                  </div>

                  {custError && (
                    <p className="text-xs font-medium text-red-600">{custError}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#FC8019] py-3 text-sm font-bold text-night transition hover:bg-[#E66E0D]"
                  >
                    Continue to Night Drop
                  </button>
                </form>
              )}
            </div>
          )}

          {roleView === 'partner' && (
            <form onSubmit={handlePartnerSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setRoleView('chooser');
                  setPartnerError('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              <div>
                <h2 className="font-display text-2xl font-extrabold">
                  Restaurant Partner Sign In
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Manage your kitchen&apos;s safe ingredients &amp; Night Boxes
                </p>
              </div>

              <div>
                <label
                  htmlFor="partner-id"
                  className="mb-1 block text-xs font-medium text-zinc-700"
                >
                  Restaurant ID or email
                </label>
                <input
                  id="partner-id"
                  type="text"
                  value={partnerId}
                  onChange={(e) => {
                    setPartnerId(e.target.value);
                    setPartnerError('');
                  }}
                  placeholder="owner@spiceroute.demo"
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-[#FC8019]"
                />
              </div>

              <div>
                <label
                  htmlFor="partner-pw"
                  className="mb-1 block text-xs font-medium text-zinc-700"
                >
                  Password
                </label>
                <div className="flex overflow-hidden rounded-xl border border-zinc-300 focus-within:border-[#FC8019]">
                  <input
                    id="partner-pw"
                    type={showPartnerPw ? 'text' : 'password'}
                    value={partnerPw}
                    onChange={(e) => {
                      setPartnerPw(e.target.value);
                      setPartnerError('');
                    }}
                    placeholder="Enter password"
                    className="w-full px-3 py-2.5 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPartnerPw(!showPartnerPw)}
                    aria-label={showPartnerPw ? 'Hide password' : 'Show password'}
                    className="px-3 text-zinc-500 hover:text-zinc-800"
                  >
                    {showPartnerPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setForgotMsg(
                        'Simulated reset: use demo password Night@123 for any seeded partner.'
                      )
                    }
                    className="text-[11px] font-medium text-orange-ink hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              {forgotMsg && (
                <p className="rounded-lg bg-zinc-100 px-3 py-2 text-xs text-zinc-700">
                  {forgotMsg}
                </p>
              )}
              {partnerError && (
                <p className="text-xs font-medium text-red-600">{partnerError}</p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#FC8019] py-3 text-sm font-bold text-night transition hover:bg-[#E66E0D]"
              >
                Sign in
              </button>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-zinc-600">
                  <Sparkles className="h-3 w-3 text-[#FC8019]" />
                  Demo Partner Accounts (password: Night@123)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {partners.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      title={`${p.email} (${p.restaurantId})`}
                      onClick={() => {
                        setPartnerId(p.email);
                        setPartnerPw(p.password);
                        setPartnerError('');
                        setForgotMsg('');
                      }}
                      className="min-h-[36px] rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-[#FC8019]"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}

          {roleView === 'ops' && (
            <form onSubmit={handleOpsSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setRoleView('chooser');
                  setOpsError('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              <div>
                <h2 className="font-display text-2xl font-extrabold">
                  Swiggy Operations Sign In
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Command view, economics &amp; guardrails (Simulated)
                </p>
              </div>

              <div>
                <label
                  htmlFor="ops-email"
                  className="mb-1 block text-xs font-medium text-zinc-700"
                >
                  Ops email
                </label>
                <input
                  id="ops-email"
                  type="email"
                  value={opsEmail}
                  onChange={(e) => setOpsEmail(e.target.value)}
                  placeholder="ops@nightdrop.demo"
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-[#FC8019]"
                />
              </div>

              <div>
                <label
                  htmlFor="ops-pw"
                  className="mb-1 block text-xs font-medium text-zinc-700"
                >
                  Password
                </label>
                <div className="flex overflow-hidden rounded-xl border border-zinc-300 focus-within:border-[#FC8019]">
                  <input
                    id="ops-pw"
                    type={showOpsPw ? 'text' : 'password'}
                    value={opsPw}
                    onChange={(e) => setOpsPw(e.target.value)}
                    placeholder="Ops@123"
                    className="w-full px-3 py-2.5 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOpsPw(!showOpsPw)}
                    aria-label={showOpsPw ? 'Hide password' : 'Show password'}
                    className="px-3 text-zinc-500 hover:text-zinc-800"
                  >
                    {showOpsPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>Demo: ops@nightdrop.demo / Ops@123</span>
                <button
                  type="button"
                  onClick={() => {
                    setOpsEmail('ops@nightdrop.demo');
                    setOpsPw('Ops@123');
                    setOpsError('');
                  }}
                  className="font-semibold text-orange-ink hover:underline"
                >
                  Autofill
                </button>
              </div>

              {opsError && (
                <p className="text-xs font-medium text-red-600">{opsError}</p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#1B1B1F] py-3 text-sm font-bold text-white transition hover:bg-zinc-800"
              >
                Sign in to Ops
              </button>
            </form>
          )}
        </div>
        </div>
      </main>
    </div>
  );
}
