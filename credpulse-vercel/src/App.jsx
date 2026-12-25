import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  TrendingUp,
  ShieldCheck,
  CreditCard,
  Landmark,
  Calendar,
  Search,
  Layers,
  CheckCircle2,
  Circle,
  Sliders,
  LayoutDashboard,
  Cpu,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Download,
  Upload,
  RotateCcw,
  Edit3,
  AlertTriangle,
  Sparkles,
  Lock,
  Copy,
  Check,
  Terminal,
  Globe,
  Database,
  Server,
  ChevronRight,
  X,
  Info,
  Award,
  ArrowUpRight
} from 'lucide-react';

const STORAGE_KEY = 'credpulse_user_profile_v1';

const EMPTY_PROFILE = {
  name: '',
  isNewToCredit: false,
  cibilScore: 720,
  cards: [],
  loans: [],
  latePayments30: 0,
  latePayments60: 0,
  latePayments90: 0,
  hardInquiries: 0,
  oldestAccountYears: 2,
  oldestAccountMonths: 0,
  completedTaskIds: [],
  createdAt: null,
  updatedAt: null
};

const NEW_TO_CREDIT_TASKS = [
  {
    id: 'ntc-1',
    title: 'Apply for a Secured FD-Backed Credit Card',
    description: 'Open a ₹15,000–₹25,000 Fixed Deposit with a bank (e.g., ICICI, Kotak, IDFC First) to get a guaranteed starter card with zero prior credit history.',
    impact: 'Foundation',
    category: 'Credit Mix',
    timeframe: 'Week 1'
  },
  {
    id: 'ntc-2',
    title: 'Keep Monthly Card Spending Below 10% of Limit',
    description: 'Use the card only for one small recurring bill (like a mobile recharge or OTT subscription) so your utilization stays ultra-low.',
    impact: 'High',
    category: 'Utilization',
    timeframe: 'Monthly'
  },
  {
    id: 'ntc-3',
    title: 'Enable Auto-Pay for 100% of Total Amount Due',
    description: 'Never pay just the Minimum Amount Due. Paying the full balance every month builds a spotless 35%-weight payment history.',
    impact: 'Critical',
    category: 'Payment History',
    timeframe: 'Immediate'
  },
  {
    id: 'ntc-4',
    title: 'Wait 6 Months Before Applying for Another Card',
    description: 'Avoid multiple hard inquiries while your credit profile is newly forming. Let your first 6 billing cycles report cleanly to CIBIL.',
    impact: 'Medium',
    category: 'Inquiries',
    timeframe: '6 Months'
  },
  {
    id: 'ntc-5',
    title: 'Verify Your First PAN-Linked CIBIL Report',
    description: 'After 3–6 months of reporting, check your official CIBIL report to ensure your name, PAN, and account status are recorded accurately.',
    impact: 'Medium',
    category: 'Monitoring',
    timeframe: 'Month 3–6'
  }
];

function formatINR(val) {
  const num = Number(val) || 0;
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

function getScoreBand(score) {
  if (score >= 800) return { label: 'Excellent', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', stroke: '#059669' };
  if (score >= 750) return { label: 'Very Good', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', stroke: '#10b981' };
  if (score >= 700) return { label: 'Good', color: 'text-teal-700', bg: 'bg-teal-50', border: 'border-teal-200', stroke: '#0d9488' };
  if (score >= 650) return { label: 'Fair', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', stroke: '#d97706' };
  return { label: 'Needs Work', color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200', stroke: '#e11d48' };
}

export default function App() {
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(EMPTY_PROFILE);
  const [wizardStep, setWizardStep] = useState(0); // 0 = Welcome Landing, 1..4 = Steps
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [toast, setToast] = useState(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Simulator controls
  const [simPayDown, setSimPayDown] = useState(0);
  const [simLimitIncrease, setSimLimitIncrease] = useState(0);
  const [simStreakMonths, setSimStreakMonths] = useState(0);
  const [simNewInquiries, setSimNewInquiries] = useState(0);

  // Add card / loan inline form states for wizard
  const [newCard, setNewCard] = useState({ name: '', limit: '', balance: '', dueDate: '' });
  const [newLoan, setNewLoan] = useState({ type: 'Personal Loan', sanctioned: '', balance: '', emi: '' });

  const fileInputRef = useRef(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Load saved profile from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setProfile(parsed);
        setDraft(parsed);
      }
    } catch (e) {
      console.error('Failed to load saved profile', e);
    }
  }, []);

  const persistProfile = (next) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    setProfile(stamped);
    setDraft(stamped);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    } catch (e) {
      console.error('localStorage save error', e);
    }
  };

  // Derived metrics from active user profile
  const metrics = useMemo(() => {
    if (!profile) return null;
    const totalCardLimit = profile.cards.reduce((s, c) => s + (Number(c.limit) || 0), 0);
    const totalCardBalance = profile.cards.reduce((s, c) => s + (Number(c.balance) || 0), 0);
    const utilPct = totalCardLimit > 0 ? Math.round((totalCardBalance / totalCardLimit) * 100) : 0;

    const totalLoanBalance = profile.loans.reduce((s, l) => s + (Number(l.balance) || 0), 0);
    const totalLoanSanctioned = profile.loans.reduce((s, l) => s + (Number(l.sanctioned) || 0), 0);
    const totalMonthlyEmi = profile.loans.reduce((s, l) => s + (Number(l.emi) || 0), 0);

    const totalLate =
      (Number(profile.latePayments30) || 0) +
      (Number(profile.latePayments60) || 0) +
      (Number(profile.latePayments90) || 0);

    const creditAgeYears = (Number(profile.oldestAccountYears) || 0) + (Number(profile.oldestAccountMonths) || 0) / 12;

    const hasCards = profile.cards.length > 0;
    const hasLoans = profile.loans.length > 0;
    const mixLabel = hasCards && hasLoans ? 'Balanced' : hasCards || hasLoans ? 'Single Type' : 'None';

    return {
      totalCardLimit,
      totalCardBalance,
      utilPct,
      totalLoanBalance,
      totalLoanSanctioned,
      totalMonthlyEmi,
      totalLate,
      creditAgeYears,
      mixLabel,
      hasCards,
      hasLoans
    };
  }, [profile]);

  // Dynamic Action Plan generated from user's actual data
  const dynamicTasks = useMemo(() => {
    if (!profile || !metrics) return [];
    if (profile.isNewToCredit) return NEW_TO_CREDIT_TASKS;

    const list = [];

    // Per-card high utilization recommendations
    profile.cards.forEach((card) => {
      const limit = Number(card.limit) || 0;
      const balance = Number(card.balance) || 0;
      if (limit > 0) {
        const cardUtil = (balance / limit) * 100;
        if (cardUtil > 30) {
          const target30 = Math.round(balance - limit * 0.3);
          const target10 = Math.round(balance - limit * 0.1);
          list.push({
            id: `card-util-${card.id}`,
            title: `Pay down ${formatINR(target30)} on ${card.name}`,
            description: `Brings this card from ${Math.round(cardUtil)}% down to 30% utilization. For maximum points, pay ${formatINR(target10)} to hit 10%.`,
            impact: cardUtil > 60 ? '+25–40 pts' : '+12–22 pts',
            category: 'Utilization',
            timeframe: card.dueDate ? `Before ${card.dueDate}` : 'Next Billing Cycle',
            priority: 1
          });
        }
      }
    });

    // Overall utilization fallback if multiple cards combine > 30%
    if (metrics.utilPct > 30 && list.length === 0) {
      const needed = Math.round(metrics.totalCardBalance - metrics.totalCardLimit * 0.3);
      list.push({
        id: 'overall-util-30',
        title: `Reduce total card balance by ${formatINR(needed)}`,
        description: `Lowers your combined credit utilization from ${metrics.utilPct}% to the optimal 30% benchmark.`,
        impact: '+18–30 pts',
        category: 'Utilization',
        timeframe: 'Immediate',
        priority: 1
      });
    }

    // Late payments
    if (metrics.totalLate > 0) {
      list.push({
        id: 'late-recovery',
        title: 'Set up Auto-Pay on all active cards & EMIs',
        description: `You reported ${metrics.totalLate} late payment(s) in the last 12 months. Building 6 consecutive on-time months is the fastest way to recover payment history.`,
        impact: '+20–35 pts',
        category: 'Payment History',
        timeframe: 'Immediate',
        priority: 1
      });
    }

    // Hard inquiries
    if ((Number(profile.hardInquiries) || 0) >= 2) {
      list.push({
        id: 'pause-inquiries',
        title: 'Pause new credit card & loan applications for 6 months',
        description: `You have ${profile.hardInquiries} hard inquiries in the last 6 months. Each new check temporarily suppresses your score and signals credit hunger.`,
        impact: '+8–15 pts',
        category: 'Inquiries',
        timeframe: 'Next 6 Months',
        priority: 2
      });
    }

    // Credit age
    if (metrics.creditAgeYears < 3 && (metrics.hasCards || metrics.hasLoans)) {
      list.push({
        id: 'protect-age',
        title: 'Keep your oldest credit account open & active',
        description: `Your oldest account is ${profile.oldestAccountYears}y ${profile.oldestAccountMonths}m old. Put one small recurring expense on it to prevent automatic closure.`,
        impact: '+10–15 pts',
        category: 'Credit Age',
        timeframe: 'Ongoing',
        priority: 3
      });
    }

    // Credit mix
    if (metrics.hasCards && !metrics.hasLoans) {
      list.push({
        id: 'mix-note',
        title: 'Maintain low utilization without taking unnecessary debt',
        description: 'You only hold revolving credit cards. Keep balances under 10%—never take a loan solely to improve credit mix.',
        impact: 'Preventive',
        category: 'Credit Mix',
        timeframe: 'Ongoing',
        priority: 4
      });
    }

    // Always include report audit
    list.push({
      id: 'audit-report',
      title: 'Check official CIBIL report for errors or duplicate accounts',
      description: 'Dispute any incorrect late payment tags, wrong balances, or unauthorized hard inquiries immediately.',
      impact: 'Up to +40 pts',
      category: 'Monitoring',
      timeframe: 'Every Quarter',
      priority: 3
    });

    return list.sort((a, b) => a.priority - b.priority);
  }, [profile, metrics]);

  // Simulator calculation using user's actual numbers
  const simResult = useMemo(() => {
    if (!profile || !metrics || profile.isNewToCredit) return null;
    const baseScore = Number(profile.cibilScore) || 700;
    const newBalance = Math.max(0, metrics.totalCardBalance - simPayDown);
    const newLimit = metrics.totalCardLimit + simLimitIncrease;
    const newUtil = newLimit > 0 ? Math.round((newBalance / newLimit) * 100) : 0;

    let utilDelta = 0;
    if (metrics.totalCardLimit > 0) {
      utilDelta = Math.round((metrics.utilPct - newUtil) * 1.1);
      utilDelta = Math.max(-35, Math.min(45, utilDelta));
    }

    const streakDelta = simStreakMonths === 12 ? 30 : simStreakMonths === 6 ? 18 : simStreakMonths === 3 ? 9 : 0;
    const inquiryDelta = simNewInquiries * -11;

    const totalDelta = utilDelta + streakDelta + inquiryDelta;
    const projectedScore = Math.max(300, Math.min(900, baseScore + totalDelta));

    return { newBalance, newLimit, newUtil, utilDelta, streakDelta, inquiryDelta, totalDelta, projectedScore };
  }, [profile, metrics, simPayDown, simLimitIncrease, simStreakMonths, simNewInquiries]);

  // Toggle action item completion
  const toggleTask = (taskId) => {
    if (!profile) return;
    const current = profile.completedTaskIds || [];
    const nextIds = current.includes(taskId)
      ? current.filter(id => id !== taskId)
      : [...current, taskId];
    persistProfile({ ...profile, completedTaskIds: nextIds });
  };

  // Wizard Card/Loan Helpers
  const addCardToDraft = () => {
    if (!newCard.name.trim() || !newCard.limit) {
      showToast('Please enter a card name and credit limit.', 'error');
      return;
    }
    const cardObj = {
      id: 'c-' + Date.now(),
      name: newCard.name.trim(),
      limit: Math.max(0, Number(newCard.limit) || 0),
      balance: Math.max(0, Number(newCard.balance) || 0),
      dueDate: newCard.dueDate.trim()
    };
    setDraft(prev => ({ ...prev, cards: [...prev.cards, cardObj] }));
    setNewCard({ name: '', limit: '', balance: '', dueDate: '' });
  };

  const removeCardFromDraft = (id) => {
    setDraft(prev => ({ ...prev, cards: prev.cards.filter(c => c.id !== id) }));
  };

  const addLoanToDraft = () => {
    if (!newLoan.sanctioned && !newLoan.balance) {
      showToast('Please enter loan balance or sanctioned amount.', 'error');
      return;
    }
    const loanObj = {
      id: 'l-' + Date.now(),
      type: newLoan.type,
      sanctioned: Math.max(0, Number(newLoan.sanctioned) || 0),
      balance: Math.max(0, Number(newLoan.balance) || 0),
      emi: Math.max(0, Number(newLoan.emi) || 0)
    };
    setDraft(prev => ({ ...prev, loans: [...prev.loans, loanObj] }));
    setNewLoan({ type: 'Personal Loan', sanctioned: '', balance: '', emi: '' });
  };

  const removeLoanFromDraft = (id) => {
    setDraft(prev => ({ ...prev, loans: prev.loans.filter(l => l.id !== id) }));
  };

  const finishWizard = () => {
    persistProfile({
      ...draft,
      createdAt: draft.createdAt || new Date().toISOString()
    });
    setActiveTab('dashboard');
    setSimPayDown(0);
    setSimLimitIncrease(0);
    setSimStreakMonths(0);
    setSimNewInquiries(0);
    showToast('Profile saved privately in your browser!');
  };

  const handleExportJSON = () => {
    if (!profile) return;
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `credpulse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON backup downloaded.');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (typeof parsed !== 'object' || (!('cards' in parsed) && !('cibilScore' in parsed))) {
          throw new Error('Invalid format');
        }
        persistProfile({ ...EMPTY_PROFILE, ...parsed });
        setActiveTab('dashboard');
        showToast('Profile restored from JSON backup!');
      } catch {
        showToast('Invalid JSON file. Please upload a valid CredPulse backup.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetAll = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setProfile(null);
    setDraft(EMPTY_PROFILE);
    setWizardStep(0);
    setShowResetConfirm(false);
    showToast('All local data cleared.');
  };

  const copyCommand = (cmd) => {
    navigator.clipboard?.writeText(cmd);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  const completedCount = profile
    ? dynamicTasks.filter(t => (profile.completedTaskIds || []).includes(t.id)).length
    : 0;
  const progressPct = dynamicTasks.length > 0 ? Math.round((completedCount / dynamicTasks.length) * 100) : 0;

  // Render Hidden File Input for JSON Import
  const hiddenImportInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept=".json,application/json"
      onChange={handleImportJSON}
      className="hidden"
    />
  );

  // =========================================================================
  // VIEW A: LANDING & MULTI-STEP ONBOARDING WIZARD (No saved profile yet)
  // =========================================================================
  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased flex flex-col">
        {hiddenImportInput}

        {/* Minimal Header */}
        <header className="bg-white border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="font-bold text-lg tracking-tight">CredPulse</span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <Lock className="w-3 h-3" />
              100% Local & Private
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-10">
          {/* STEP 0: WELCOME LANDING */}
          {wizardStep === 0 && (
            <div className="max-w-2xl w-full text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-xs font-medium text-slate-600 mb-6">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Zero server storage • Data stays strictly in your browser
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Take control of your <span className="text-emerald-600">CIBIL score</span> with real numbers.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
                Enter your actual credit cards, loans, and payment history to get a personalized score breakdown, interactive what-if simulator, and step-by-step improvement plan.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setWizardStep(1)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-all shadow-sm"
                >
                  Start My Credit Profile
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-sm transition-all"
                >
                  <Upload className="w-4 h-4" />
                  Import JSON Backup
                </button>
              </div>

              <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                {[
                  { icon: Lock, title: 'Zero Login Required', desc: 'No PAN, phone number, or bank password ever requested.' },
                  { icon: Sliders, title: 'What-If Simulator', desc: 'Test exact paydown amounts before spending a rupee.' },
                  { icon: Sparkles, title: 'Actionable Roadmap', desc: 'Dynamic checklist tailored to your actual utilization & EMI load.' }
                ].map(item => (
                  <div key={item.title} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                    <item.icon className="w-4 h-4 text-emerald-600 mb-2" />
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEPS 1 - 4: GUIDED WIZARD */}
          {wizardStep >= 1 && (
            <div className="max-w-2xl w-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Wizard Progress Header */}
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
                  <span>Step {wizardStep} of 4</span>
                  <span>
                    {wizardStep === 1 && 'Score Status'}
                    {wizardStep === 2 && 'Credit Cards'}
                    {wizardStep === 3 && 'Active Loans'}
                    {wizardStep === 4 && 'History & Inquiries'}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                    style={{ width: `${(wizardStep / 4) * 100}%` }}
                  />
                </div>
              </div>

              <div className="p-6 sm:p-8">
                {/* STEP 1: SCORE STATUS */}
                {wizardStep === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Let's start with your current score</h2>
                      <p className="text-sm text-slate-500 mt-1">Don't have a score yet? Toggle the first-time borrower option below.</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Your Name <span className="text-slate-400 font-normal">(optional)</span></label>
                      <input
                        type="text"
                        placeholder="e.g., Rohan"
                        value={draft.name}
                        onChange={e => setDraft(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900">I'm New to Credit / First-Time Borrower</h4>
                        <p className="text-xs text-slate-500">No CIBIL score generated yet (NH / -1 status)</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDraft(prev => ({ ...prev, isNewToCredit: !prev.isNewToCredit }))}
                        className={`w-12 h-6 rounded-full transition-colors p-0.5 ${draft.isNewToCredit ? 'bg-emerald-600' : 'bg-slate-300'}`}
                      >
                        <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${draft.isNewToCredit ? 'translate-x-6' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    {!draft.isNewToCredit && (
                      <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-semibold text-slate-900">Current CIBIL Score (300–900)</label>
                          <input
                            type="number"
                            min={300}
                            max={900}
                            value={draft.cibilScore}
                            onChange={e => {
                              const val = Math.max(300, Math.min(900, Number(e.target.value) || 300));
                              setDraft(prev => ({ ...prev, cibilScore: val }));
                            }}
                            className="w-24 px-3 py-1.5 text-center font-bold text-lg rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <input
                          type="range"
                          min={300}
                          max={900}
                          value={draft.cibilScore}
                          onChange={e => setDraft(prev => ({ ...prev, cibilScore: Number(e.target.value) }))}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                        <div className="flex justify-between text-xs text-slate-400">
                          <span>300 (Poor)</span>
                          <span>650 (Fair)</span>
                          <span>750 (Very Good)</span>
                          <span>900</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 2: CREDIT CARDS */}
                {wizardStep === 2 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Add your credit cards</h2>
                      <p className="text-sm text-slate-500 mt-1">We use this to calculate your exact utilization %. Skip if you don't own any cards.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <input
                        type="text"
                        placeholder="Card Name (e.g., HDFC Millennia)"
                        value={newCard.name}
                        onChange={e => setNewCard(prev => ({ ...prev, name: e.target.value }))}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Total Credit Limit (₹)"
                        value={newCard.limit}
                        onChange={e => setNewCard(prev => ({ ...prev, limit: e.target.value }))}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Current Balance (₹)"
                        value={newCard.balance}
                        onChange={e => setNewCard(prev => ({ ...prev, balance: e.target.value }))}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Due Date (e.g., 5th of month)"
                        value={newCard.dueDate}
                        onChange={e => setNewCard(prev => ({ ...prev, dueDate: e.target.value }))}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                      <button
                        type="button"
                        onClick={addCardToDraft}
                        className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                      >
                        <Plus className="w-4 h-4" /> Add Card
                      </button>
                    </div>

                    {draft.cards.length > 0 ? (
                      <div className="space-y-2.5">
                        {draft.cards.map(c => {
                          const u = c.limit > 0 ? Math.round((c.balance / c.limit) * 100) : 0;
                          return (
                            <div key={c.id} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-white">
                              <div>
                                <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                                <p className="text-xs text-slate-500">
                                  {formatINR(c.balance)} / {formatINR(c.limit)} ({u}% used){c.dueDate ? ` • Due ${c.dueDate}` : ''}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeCardFromDraft(c.id)}
                                className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 text-center py-3">No credit cards added yet. You can skip this step.</p>
                    )}
                  </div>
                )}

                {/* STEP 3: ACTIVE LOANS */}
                {wizardStep === 3 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Add active loans (optional)</h2>
                      <p className="text-sm text-slate-500 mt-1">Track your total EMI burden and credit mix. Skip if you have no active loans.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <select
                        value={newLoan.type}
                        onChange={e => setNewLoan(prev => ({ ...prev, type: e.target.value }))}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      >
                        <option>Home Loan</option>
                        <option>Personal Loan</option>
                        <option>Auto Loan</option>
                        <option>Education Loan</option>
                        <option>Other</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Total Sanctioned Amount (₹)"
                        value={newLoan.sanctioned}
                        onChange={e => setNewLoan(prev => ({ ...prev, sanctioned: e.target.value }))}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Remaining Balance (₹)"
                        value={newLoan.balance}
                        onChange={e => setNewLoan(prev => ({ ...prev, balance: e.target.value }))}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Monthly EMI (₹)"
                        value={newLoan.emi}
                        onChange={e => setNewLoan(prev => ({ ...prev, emi: e.target.value }))}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                      <button
                        type="button"
                        onClick={addLoanToDraft}
                        className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                      >
                        <Plus className="w-4 h-4" /> Add Loan
                      </button>
                    </div>

                    {draft.loans.length > 0 ? (
                      <div className="space-y-2.5">
                        {draft.loans.map(l => (
                          <div key={l.id} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-white">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{l.type}</p>
                              <p className="text-xs text-slate-500">
                                Balance: {formatINR(l.balance)} • EMI: {formatINR(l.emi)}/mo
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeLoanFromDraft(l.id)}
                              className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 text-center py-3">No active loans added. You can skip this step.</p>
                    )}
                  </div>
                )}

                {/* STEP 4: HISTORY & INQUIRIES */}
                {wizardStep === 4 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Payment history & inquiries</h2>
                      <p className="text-sm text-slate-500 mt-1">Final step—this helps generate accurate recovery advice.</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Late payments in the last 12 months</label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { key: 'latePayments30', label: '30+ Days Late' },
                          { key: 'latePayments60', label: '60+ Days Late' },
                          { key: 'latePayments90', label: '90+ Days Late' }
                        ].map(item => (
                          <div key={item.key} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                            <span className="block text-[11px] font-medium text-slate-600 mb-1">{item.label}</span>
                            <input
                              type="number"
                              min={0}
                              max={24}
                              value={draft[item.key]}
                              onChange={e => setDraft(prev => ({ ...prev, [item.key]: Math.max(0, Number(e.target.value) || 0) }))}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-900 mb-1.5">Hard Inquiries (Last 6 months)</label>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={draft.hardInquiries}
                          onChange={e => setDraft(prev => ({ ...prev, hardInquiries: Math.max(0, Number(e.target.value) || 0) }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-900 mb-1.5">Oldest Credit Account Age</label>
                        <div className="flex gap-2">
                          <div className="flex-1 relative">
                            <input
                              type="number"
                              min={0}
                              max={40}
                              value={draft.oldestAccountYears}
                              onChange={e => setDraft(prev => ({ ...prev, oldestAccountYears: Math.max(0, Number(e.target.value) || 0) }))}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                            />
                            <span className="absolute right-3 top-2.5 text-xs text-slate-400">yrs</span>
                          </div>
                          <div className="flex-1 relative">
                            <input
                              type="number"
                              min={0}
                              max={11}
                              value={draft.oldestAccountMonths}
                              onChange={e => setDraft(prev => ({ ...prev, oldestAccountMonths: Math.max(0, Math.min(11, Number(e.target.value) || 0)) }))}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                            />
                            <span className="absolute right-3 top-2.5 text-xs text-slate-400">mo</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Wizard Footer Buttons */}
                <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setWizardStep(s => s - 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>

                  {wizardStep < 4 ? (
                    <button
                      type="button"
                      onClick={() => setWizardStep(s => s + 1)}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
                    >
                      Continue <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={finishWizard}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors shadow-sm"
                    >
                      Launch My Dashboard <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Toast */}
        {toast && (
          <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'}`}>
            {toast.msg}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW B: ACTIVE DASHBOARD (Uses ONLY User's Real Saved Data)
  // =========================================================================
  const band = getScoreBand(profile.cibilScore);
  const gaugeRadius = 82;
  const gaugeCirc = Math.PI * gaugeRadius;
  const gaugePct = Math.max(0, Math.min(1, (profile.cibilScore - 300) / 600));
  const gaugeOffset = gaugeCirc * (1 - gaugePct);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased">
      {hiddenImportInput}

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight">CredPulse</span>
              {profile.name && (
                <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-500">
                  • {profile.name}'s Profile
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setDraft(profile);
                setProfile(null);
                setWizardStep(1);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit Profile</span>
            </button>
            <button
              onClick={handleExportJSON}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
              title="Export JSON Backup"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Export</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
              title="Import JSON Backup"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Import</span>
            </button>
            <button
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 transition-colors"
              title="Reset Data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto">
          {[
            { id: 'dashboard', label: profile.isNewToCredit ? 'Starter Blueprint' : 'Overview', icon: LayoutDashboard },
            ...(!profile.isNewToCredit ? [{ id: 'simulator', label: 'What-If Simulator', icon: Sliders }] : []),
            { id: 'actions', label: 'Action Plan', icon: CheckCircle2, badge: `${completedCount}/${dynamicTasks.length}` },
            { id: 'architecture', label: 'Privacy & Deploy', icon: Cpu }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  active ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.badge && (
                  <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${active ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* NEW TO CREDIT VIEW */}
        {activeTab === 'dashboard' && profile.isNewToCredit && (
          <div className="space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-4">
                <Award className="w-3.5 h-3.5" /> New-to-Credit Starter Blueprint
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Build your first 750+ CIBIL score from scratch
              </h2>
              <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
                Every great credit score starts at zero. Follow the 5-step checklist below to generate a strong, error-free CIBIL profile in 6 months.
              </p>
              <div className="mt-6 max-w-md">
                <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5">
                  <span>Checklist Progress</span>
                  <span>{progressPct}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {NEW_TO_CREDIT_TASKS.map(t => {
                const done = (profile.completedTaskIds || []).includes(t.id);
                return (
                  <div
                    key={t.id}
                    onClick={() => toggleTask(t.id)}
                    className={`cursor-pointer bg-white rounded-xl border p-5 flex items-start gap-4 transition-all ${
                      done ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" /> : <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className={`text-sm font-semibold ${done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>{t.title}</h4>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{t.timeframe}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{t.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* EXISTING SCORE DASHBOARD */}
        {activeTab === 'dashboard' && !profile.isNewToCredit && metrics && (
          <div className="space-y-6">
            {/* Key Metrics Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <span className="text-xs font-medium text-slate-500">Utilization</span>
                <div className={`text-2xl font-extrabold mt-1 ${metrics.utilPct > 30 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {metrics.totalCardLimit > 0 ? `${metrics.utilPct}%` : 'N/A'}
                </div>
                <span className="text-[11px] text-slate-400">Target &lt;30%</span>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <span className="text-xs font-medium text-slate-500">Card Balance</span>
                <div className="text-xl font-bold text-slate-900 mt-1">{formatINR(metrics.totalCardBalance)}</div>
                <span className="text-[11px] text-slate-400">of {formatINR(metrics.totalCardLimit)} limit</span>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <span className="text-xs font-medium text-slate-500">Loan Balance</span>
                <div className="text-xl font-bold text-slate-900 mt-1">{formatINR(metrics.totalLoanBalance)}</div>
                <span className="text-[11px] text-slate-400">{profile.loans.length} active loan(s)</span>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <span className="text-xs font-medium text-slate-500">Monthly EMI</span>
                <div className="text-xl font-bold text-slate-900 mt-1">{formatINR(metrics.totalMonthlyEmi)}</div>
                <span className="text-[11px] text-slate-400">Total loan outflow</span>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm col-span-2 lg:col-span-1">
                <span className="text-xs font-medium text-slate-500">Inquiries (6m)</span>
                <div className={`text-2xl font-extrabold mt-1 ${profile.hardInquiries > 2 ? 'text-rose-600' : 'text-slate-900'}`}>
                  {profile.hardInquiries}
                </div>
                <span className="text-[11px] text-slate-400">Hard checks</span>
              </div>
            </div>

            {/* Score Gauge + Factor Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col items-center justify-between">
                <div className="w-full flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Your CIBIL Score</h3>
                    <p className="text-xs text-slate-500">Self-reported • 300–900 scale</p>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${band.bg} ${band.color} ${band.border}`}>
                    {band.label}
                  </span>
                </div>

                <div className="relative flex flex-col items-center my-6">
                  <svg width="216" height="122" viewBox="0 0 216 122">
                    <path d="M 26 106 A 82 82 0 0 1 190 106" fill="none" stroke="#e2e8f0" strokeWidth="15" strokeLinecap="round" />
                    <path
                      d="M 26 106 A 82 82 0 0 1 190 106"
                      fill="none"
                      stroke={band.stroke}
                      strokeWidth="15"
                      strokeLinecap="round"
                      strokeDasharray={gaugeCirc}
                      strokeDashoffset={gaugeOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute bottom-1 text-center">
                    <div className="text-5xl font-extrabold tracking-tight text-slate-900">{profile.cibilScore}</div>
                    <div className="text-xs font-medium text-slate-500 mt-1">
                      {profile.cibilScore >= 750 ? 'Prime lending tier' : `${750 - profile.cibilScore} pts to Very Good (750)`}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('simulator')}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                >
                  Open What-If Simulator <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 mb-4">Factor Health Breakdown</h3>
                <div className="space-y-3">
                  {[
                    { name: 'Payment History (35%)', value: metrics.totalLate === 0 ? '0 late payments' : `${metrics.totalLate} late in 12m`, status: metrics.totalLate === 0 ? 'Excellent' : 'Action Needed', tone: metrics.totalLate === 0 ? 'emerald' : 'rose', icon: Calendar },
                    { name: 'Credit Utilization (30%)', value: metrics.totalCardLimit > 0 ? `${metrics.utilPct}% used` : 'No cards added', status: metrics.utilPct <= 30 ? 'Optimal' : 'High', tone: metrics.utilPct <= 30 ? 'emerald' : 'amber', icon: CreditCard },
                    { name: 'Credit Age (15%)', value: `${profile.oldestAccountYears}y ${profile.oldestAccountMonths}m oldest`, status: metrics.creditAgeYears >= 3 ? 'Strong' : 'Building', tone: metrics.creditAgeYears >= 3 ? 'emerald' : 'amber', icon: ShieldCheck },
                    { name: 'Credit Mix (10%)', value: `${profile.cards.length} Card(s) • ${profile.loans.length} Loan(s)`, status: metrics.mixLabel, tone: 'emerald', icon: Layers },
                    { name: 'Hard Inquiries (10%)', value: `${profile.hardInquiries} in last 6 months`, status: profile.hardInquiries <= 1 ? 'Low' : profile.hardInquiries === 2 ? 'Moderate' : 'High', tone: profile.hardInquiries <= 1 ? 'emerald' : profile.hardInquiries === 2 ? 'amber' : 'rose', icon: Search }
                  ].map(f => {
                    const Icon = f.icon;
                    const badgeCls = f.tone === 'emerald' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : f.tone === 'amber' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-rose-50 text-rose-700 border-rose-200';
                    return (
                      <div key={f.name} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/70">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{f.name}</p>
                            <p className="text-xs text-slate-500">{f.value}</p>
                          </div>
                        </div>
                        <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badgeCls}`}>{f.status}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WHAT-IF SIMULATOR */}
        {activeTab === 'simulator' && !profile.isNewToCredit && simResult && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">What-If Score Simulator</h3>
                  <p className="text-xs text-slate-500">Powered by your actual card limits & balances</p>
                </div>
                <button
                  onClick={() => { setSimPayDown(0); setSimLimitIncrease(0); setSimStreakMonths(0); setSimNewInquiries(0); }}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span>Pay Down Card Balance</span>
                  <span className="text-emerald-700">{formatINR(simPayDown)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1000, metrics.totalCardBalance)}
                  step={500}
                  value={simPayDown}
                  onChange={e => setSimPayDown(Number(e.target.value))}
                  disabled={metrics.totalCardBalance === 0}
                  className="w-full accent-emerald-600"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>₹0</span>
                  <span>New Utilization: <strong>{simResult.newUtil}%</strong></span>
                  <span>{formatINR(metrics.totalCardBalance)}</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span>Credit Limit Increase</span>
                  <span className="text-emerald-700">+{formatINR(simLimitIncrease)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={200000}
                  step={10000}
                  value={simLimitIncrease}
                  onChange={e => setSimLimitIncrease(Number(e.target.value))}
                  disabled={metrics.totalCardLimit === 0}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">On-Time Payment Streak</label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 3, 6, 12].map(mo => (
                    <button
                      key={mo}
                      onClick={() => setSimStreakMonths(mo)}
                      className={`py-2.5 rounded-xl text-xs font-semibold border ${simStreakMonths === mo ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'}`}
                    >
                      {mo === 0 ? 'Current' : `${mo} Mo`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">New Hard Inquiries</label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map(cnt => (
                    <button
                      key={cnt}
                      onClick={() => setSimNewInquiries(cnt)}
                      className={`py-2.5 rounded-xl text-xs font-semibold border ${simNewInquiries === cnt ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-200'}`}
                    >
                      +{cnt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <span>Projected CIBIL Score</span>
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-6xl font-extrabold tracking-tight">{simResult.projectedScore}</span>
                  <span className={`px-2.5 py-1 rounded-full text-sm font-bold ${simResult.totalDelta >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                    {simResult.totalDelta >= 0 ? `+${simResult.totalDelta}` : simResult.totalDelta} pts
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-2">Estimated from your baseline of {profile.cibilScore}.</p>
                <div className="mt-6 pt-5 border-t border-slate-800 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Utilization Impact</span>
                    <span className="font-semibold text-emerald-400">{simResult.utilDelta >= 0 ? `+${simResult.utilDelta}` : simResult.utilDelta} pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Payment Streak</span>
                    <span className="font-semibold text-emerald-400">+{simResult.streakDelta} pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Inquiry Impact</span>
                    <span className="font-semibold text-rose-400">{simResult.inquiryDelta} pts</span>
                  </div>
                </div>
                <p className="mt-6 text-[11px] text-slate-400 leading-relaxed">
                  * Note: Estimates use industry-standard scoring weights (35% payment history, 30% utilization, 10% inquiries). Actual bureau changes vary by issuer reporting cycle.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ACTION PLAN TAB */}
        {activeTab === 'actions' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Your Personalized Action Plan</h3>
                  <p className="text-xs text-slate-500">Generated dynamically from your real entries</p>
                </div>
                <span className="text-xl font-extrabold text-emerald-600">{progressPct}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="space-y-3">
              {dynamicTasks.map(task => {
                const done = (profile.completedTaskIds || []).includes(task.id);
                return (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={`cursor-pointer bg-white rounded-xl border p-5 flex items-start gap-4 transition-all ${done ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 hover:border-slate-300'}`}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" /> : <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className={`text-sm font-semibold ${done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>{task.title}</h4>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">{task.impact}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{task.description}</p>
                      <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">{task.category}</span>
                        <span>• {task.timeframe}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PRIVACY, ARCHITECTURE & VERCEL DEPLOY TAB */}
        {activeTab === 'architecture' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <Lock className="w-6 h-6 text-emerald-600 mb-3" />
                <h4 className="text-base font-bold text-slate-900">100% Client-Side Privacy</h4>
                <p className="text-sm text-slate-600 mt-2">
                  All user credit data is stored exclusively inside browser <code className="text-xs bg-slate-100 px-1 rounded">localStorage</code>. Zero backend servers, zero tracking, zero data leaks.
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <Database className="w-6 h-6 text-emerald-600 mb-3" />
                <h4 className="text-base font-bold text-slate-900">Portable JSON Backups</h4>
                <p className="text-sm text-slate-600 mt-2">
                  Users can export their full credit profile as a JSON file and re-import it on any device seamlessly using the header controls.
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <Globe className="w-6 h-6 text-emerald-600 mb-3" />
                <h4 className="text-base font-bold text-slate-900">Vercel Edge Ready</h4>
                <p className="text-sm text-slate-600 mt-2">
                  Zero-config static React build optimized for instant global CDN delivery on Vercel with no environment variables required.
                </p>
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md">
              <div className="flex items-center gap-2 mb-4">
                <Terminal className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold">3-Step Vercel Deployment Guide</h3>
              </div>
              <ol className="space-y-2.5 text-sm text-slate-300 list-decimal list-inside">
                <li>Create a Vite + React project and install <code className="text-emerald-300">lucide-react</code> + Tailwind CSS.</li>
                <li>Replace <code className="text-emerald-300">src/App.jsx</code> with <code className="text-emerald-300">CredPulse.jsx</code> and push to GitHub.</li>
                <li>Import the repo on Vercel (or run the CLI command below) for instant live deployment.</li>
              </ol>
              <div className="mt-5 flex items-center justify-between bg-slate-800 border border-slate-700 rounded-xl px-4 py-3">
                <code className="text-xs sm:text-sm font-mono text-emerald-300">npm create vite@latest credpulse -- --template react && npx vercel --prod</code>
                <button
                  onClick={() => copyCommand('npm create vite@latest credpulse -- --template react && npx vercel --prod')}
                  className="shrink-0 ml-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg"
                >
                  {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCmd ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900">Clear all saved data?</h3>
            <p className="text-sm text-slate-600 mt-2">
              This will permanently remove your credit profile from this browser's local storage. Consider exporting a JSON backup first.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleResetAll}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-sm font-semibold text-white"
              >
                Yes, Clear Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
