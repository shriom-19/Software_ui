import React, { useState, useRef } from 'react';
import {
  MessageSquare,
  Mail,
  Headphones,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Plus,
  X,
  FileText,
  Layers,
  Check
} from 'lucide-react';
import {
  ChannelMode,
  ComboPlanTier,
  COMBO_PLAN_TIERS,
  QUOTA_SLAB_OPTIONS,
  QuotaRequestRecord
} from './campaignWorkspaceData';

interface PendingDraftRequest {
  requestKind: 'COMBO' | ChannelMode;
  planOrChannelLabel: string;
  whatsappQuota: number;
  smsQuota: number;
  voiceQuota: number;
  estimatedAmountInr: number;
  rateBreakdown?: string;
}

interface RechargeBillingWorkspaceProps {
  walletCredits: {
    whatsapp: number;
    sms: number;
    voice: number;
  };
  quotaRequests: QuotaRequestRecord[];
  onSubmitQuotaRequest: (req: Omit<QuotaRequestRecord, 'id' | 'requestedAt' | 'status'>) => void;
  onSuperAdminApprove: (requestId: string) => void;
  onSuperAdminReject: (requestId: string) => void;
}

export const RechargeBillingWorkspace: React.FC<RechargeBillingWorkspaceProps> = ({
  walletCredits,
  quotaRequests,
  onSubmitQuotaRequest,
  onSuperAdminApprove,
  onSuperAdminReject
}) => {
  const comboSectionRef = useRef<HTMLDivElement>(null);

  // Selected Quota Slabs for Section B Individual Top-Up Cards
  const [waSlab, setWaSlab] = useState<number>(100000);
  const [smsSlab, setSmsSlab] = useState<number>(100000);
  const [voiceSlab, setVoiceSlab] = useState<number>(10000);

  // Confirmation Modal State
  const [draftRequest, setDraftRequest] = useState<PendingDraftRequest | null>(null);
  const [requestRemarks, setRequestRemarks] = useState<string>('');

  // Super Admin Portal Preview Queue Toggle
  const [showSuperAdminQueue, setShowSuperAdminQueue] = useState<boolean>(false);

  const pendingRequests = quotaRequests.filter((r) => r.status === 'PENDING_SUPER_ADMIN');

  const scrollToComboSection = () => {
    comboSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openComboRequestModal = (plan: ComboPlanTier) => {
    setRequestRemarks('');
    setDraftRequest({
      requestKind: 'COMBO',
      planOrChannelLabel: plan.name,
      whatsappQuota: plan.whatsappQuota,
      smsQuota: plan.smsQuota,
      voiceQuota: plan.voiceQuota,
      estimatedAmountInr: plan.packagePriceInr
    });
  };

  const openIndividualRequestModal = (
    channel: ChannelMode,
    quantity: number,
    unitRate: number,
    unitLabel: string,
    title: string
  ) => {
    const amount = Math.round(quantity * unitRate);
    setRequestRemarks('');
    setDraftRequest({
      requestKind: channel,
      planOrChannelLabel: `${title} — ${quantity.toLocaleString('en-IN')} ${unitLabel}`,
      whatsappQuota: channel === 'WHATSAPP' ? quantity : 0,
      smsQuota: channel === 'SMS' ? quantity : 0,
      voiceQuota: channel === 'AI_VOICE' ? quantity : 0,
      estimatedAmountInr: amount,
      rateBreakdown: `${quantity.toLocaleString('en-IN')} × ₹${unitRate.toFixed(2)} = ₹${amount.toLocaleString('en-IN')}`
    });
  };

  const handleConfirmSubmitRequest = () => {
    if (!draftRequest) return;
    onSubmitQuotaRequest({
      candidateName: 'Adv. Vikram Patil',
      constituency: '34 - Pune Parliamentary Constituency (215 - Kasba Peth)',
      requestKind: draftRequest.requestKind,
      planOrChannelLabel: draftRequest.planOrChannelLabel,
      whatsappQuota: draftRequest.whatsappQuota,
      smsQuota: draftRequest.smsQuota,
      voiceQuota: draftRequest.voiceQuota,
      estimatedAmountInr: draftRequest.estimatedAmountInr,
      remarks: requestRemarks.trim() || undefined
    });
    setDraftRequest(null);
    setRequestRemarks('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ================================================================= */}
      {/* HEADER & 1. TOP BALANCE SUMMARY CARDS                             */}
      {/* ================================================================= */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Communication Credits, Billing &amp; Quota Ledger
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Request multi-channel Combo Plans or individual volume top-ups for Super Admin approval and instant credit allocation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSuperAdminQueue(!showSuperAdminQueue)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                showSuperAdminQueue
                  ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Super Admin Approval Queue ({pendingRequests.length})</span>
            </button>

            <button
              type="button"
              onClick={scrollToComboSection}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Request Quota</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 block">
              WhatsApp Balance
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-tabular">
              {walletCredits.whatsapp.toLocaleString()}
            </div>
            <span className="text-[11px] text-slate-500 block mt-0.5">₹0.65 / utility conversation</span>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 block">
              DLT SMS Balance
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-tabular">
              {walletCredits.sms.toLocaleString()}
            </div>
            <span className="text-[11px] text-slate-500 block mt-0.5">₹0.15 / 160-char segment</span>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 block">
              AI Voice Call Balance
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-tabular">
              {walletCredits.voice.toLocaleString()}
            </div>
            <span className="text-[11px] text-slate-500 block mt-0.5">₹0.85 / connected minute</span>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 block">
              Pending Quota Requests
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-tabular">
              {pendingRequests.length} Pending Approval
            </div>
            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold block mt-0.5">
              Awaiting Super Admin review
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUPER ADMIN APPROVAL QUEUE (Interactive Disbursal Simulator)      */}
      {/* ================================================================= */}
      {showSuperAdminQueue && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-purple-300 dark:border-purple-800 p-6 shadow-sm space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300">
                  Super Admin Portal Queue
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Pending Candidate Quota Approval Requests
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Approving a quota request automatically credits the requested WhatsApp, DLT SMS, or AI Voice balance in real time.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSuperAdminQueue(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white self-start sm:self-auto"
            >
              Close Queue
            </button>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
              All submitted quota requests have been reviewed. Submit a new request below to test approval disbursal.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-blue-600">#{req.id}</span>
                      <span className="font-black text-slate-900 dark:text-white">{req.candidateName}</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-600 dark:text-slate-300">{req.constituency}</span>
                    </div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">
                      Requested: {req.planOrChannelLabel} (Est. ₹{req.estimatedAmountInr.toLocaleString('en-IN')})
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-500">
                      {req.whatsappQuota > 0 && (
                        <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                          +{req.whatsappQuota.toLocaleString()} WhatsApp
                        </span>
                      )}
                      {req.smsQuota > 0 && (
                        <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                          +{req.smsQuota.toLocaleString()} SMS
                        </span>
                      )}
                      {req.voiceQuota > 0 && (
                        <span className="px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                          +{req.voiceQuota.toLocaleString()} AI Voice
                        </span>
                      )}
                      {req.remarks && <span className="italic">Note: &ldquo;{req.remarks}&rdquo;</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSuperAdminReject(req.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSuperAdminApprove(req.id)}
                      className="px-4 py-2 rounded-xl text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve Quota</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. SECTION A: ALL-THREE COMBO PLANS (3 TIERS)                     */}
      {/* ================================================================= */}
      <div
        ref={comboSectionRef}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>Section A: All-Three Combo Plans (WhatsApp + SMS + AI Voice)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Discounted multi-channel quota bundles provisioned together upon Super Admin approval.
            </p>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 self-start">
            Bundled Savings
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COMBO_PLAN_TIERS.map((plan) => (
            <div
              key={plan.id}
              className={`relative p-5 rounded-2xl border flex flex-col justify-between transition-all ${
                plan.popular
                  ? 'bg-gradient-to-b from-blue-50/70 to-white dark:from-blue-950/40 dark:to-slate-900 border-blue-400 dark:border-blue-700 shadow-sm ring-1 ring-blue-500/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-300'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-600 text-white shadow-xs flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Popular</span>
                </span>
              )}

              <div>
                <div className="text-xs font-bold text-blue-600 dark:text-blue-400">{plan.name}</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-tabular">
                  ₹{plan.packagePriceInr.toLocaleString('en-IN')}
                </div>
                <p className="text-xs text-slate-500 mt-1">{plan.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                      <span>WhatsApp Quota</span>
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white font-tabular">
                      {plan.whatsappQuota.toLocaleString('en-IN')} Messages
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-600" />
                      <span>DLT SMS Quota</span>
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white font-tabular">
                      {plan.smsQuota.toLocaleString('en-IN')} SMS
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Headphones className="w-3.5 h-3.5 text-purple-600" />
                      <span>AI Voice Quota</span>
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white font-tabular">
                      {plan.voiceQuota.toLocaleString('en-IN')} Voice Calls
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openComboRequestModal(plan)}
                className={`mt-5 w-full py-2.5 rounded-xl text-xs font-bold text-white shadow-xs transition inline-flex items-center justify-center gap-1.5 ${
                  plan.popular ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Make Request</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ================================================================= */}
      {/* 3. SECTION B: INDIVIDUAL CHANNEL TOP-UP CARDS (SELECTABLE SLABS)  */}
      {/* ================================================================= */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            Section B: Individual Channel Top-Up Cards (Select Volume Slab)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose a quota slab for WhatsApp, DLT SMS, or AI Voice Calling to auto-calculate cost and submit a request to Super Admin.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card 1: WhatsApp Message Top-Up */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">WhatsApp Message Top-Up</h4>
                    <span className="text-[11px] text-slate-500">₹0.65 per message</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Select Message Quota Slab
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {QUOTA_SLAB_OPTIONS.map((slab) => {
                    const selected = waSlab === slab.value;
                    return (
                      <button
                        type="button"
                        key={slab.value}
                        onClick={() => setWaSlab(slab.value)}
                        className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition text-left ${
                          selected
                            ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {slab.shortLabel} Messages
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">
                  {waSlab.toLocaleString('en-IN')} × ₹0.65
                </span>
                <span className="text-base font-black text-blue-600 font-tabular">
                  ₹{Math.round(waSlab * 0.65).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                openIndividualRequestModal(
                  'WHATSAPP',
                  waSlab,
                  0.65,
                  'Messages',
                  'WhatsApp Top-Up'
                )
              }
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs inline-flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Make Request</span>
            </button>
          </div>

          {/* Card 2: DLT SMS Top-Up */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">DLT SMS Top-Up</h4>
                    <span className="text-[11px] text-slate-500">₹0.15 per 160-char SMS</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Select SMS Quota Slab
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {QUOTA_SLAB_OPTIONS.map((slab) => {
                    const selected = smsSlab === slab.value;
                    return (
                      <button
                        type="button"
                        key={slab.value}
                        onClick={() => setSmsSlab(slab.value)}
                        className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition text-left ${
                          selected
                            ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {slab.shortLabel} SMS
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">
                  {smsSlab.toLocaleString('en-IN')} × ₹0.15
                </span>
                <span className="text-base font-black text-blue-600 font-tabular">
                  ₹{Math.round(smsSlab * 0.15).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                openIndividualRequestModal(
                  'SMS',
                  smsSlab,
                  0.15,
                  'SMS',
                  'DLT SMS Top-Up'
                )
              }
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs inline-flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Make Request</span>
            </button>
          </div>

          {/* Card 3: AI Voice Calling Top-Up */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300 flex items-center justify-center">
                    <Headphones className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">AI Voice Calling Top-Up</h4>
                    <span className="text-[11px] text-slate-500">₹0.85 per call / minute</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Select Call / Min Slab
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {QUOTA_SLAB_OPTIONS.map((slab) => {
                    const selected = voiceSlab === slab.value;
                    return (
                      <button
                        type="button"
                        key={slab.value}
                        onClick={() => setVoiceSlab(slab.value)}
                        className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition text-left ${
                          selected
                            ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                        }`}
                      >
                        {slab.shortLabel} Calls / Mins
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">
                  {voiceSlab.toLocaleString('en-IN')} × ₹0.85
                </span>
                <span className="text-base font-black text-purple-600 font-tabular">
                  ₹{Math.round(voiceSlab * 0.85).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                openIndividualRequestModal(
                  'AI_VOICE',
                  voiceSlab,
                  0.85,
                  'Calls / Mins',
                  'AI Voice Calling Top-Up'
                )
              }
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-xs inline-flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Make Request</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 4. QUOTA REQUEST HISTORY TABLE (LEDGER)                           */}
      {/* ================================================================= */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Quota Request History &amp; Super Admin Approval Ledger</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete audit log of candidate quota requests, estimated budgets, and Super Admin credit disbursals.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 font-tabular">
            {quotaRequests.length} Total Requests
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-3">Request ID</th>
                <th className="py-2.5 px-3">Date &amp; Time</th>
                <th className="py-2.5 px-3">Channel / Plan Type</th>
                <th className="py-2.5 px-3">Estimated Amount</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Approved By / Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {quotaRequests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-3 font-mono font-bold text-blue-600 whitespace-nowrap">
                    #{req.id}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {req.requestedAt}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900 dark:text-white">{req.planOrChannelLabel}</div>
                    {req.remarks && (
                      <div className="text-[11px] text-slate-500 truncate max-w-xs">{req.remarks}</div>
                    )}
                  </td>
                  <td className="py-3 px-3 font-black text-slate-900 dark:text-white font-tabular whitespace-nowrap">
                    ₹{req.estimatedAmountInr.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    {req.status === 'PENDING_SUPER_ADMIN' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>PENDING APPROVAL</span>
                      </span>
                    )}
                    {req.status === 'APPROVED' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>APPROVED &amp; CREDITED</span>
                      </span>
                    )}
                    {req.status === 'REJECTED' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center gap-1">
                        <XCircle className="w-3 h-3" />
                        <span>REJECTED</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-slate-500 dark:text-slate-400">
                    {req.reviewedBy ? (
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                          {req.reviewedBy}
                        </span>
                        <span className="text-[10px] font-mono">{req.reviewedAt}</span>
                      </div>
                    ) : (
                      <span className="text-[11px] italic text-amber-600">Awaiting Super Admin Review</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================================================================= */}
      {/* QUOTA REQUEST CONFIRMATION MODAL (No Direct Payment Gateway)      */}
      {/* ================================================================= */}
      {draftRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Confirm Quota Request</span>
              </h3>
              <button
                type="button"
                onClick={() => setDraftRequest(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Selected Quota / Plan:</span>
                <span className="font-bold text-slate-900 dark:text-white text-right">
                  {draftRequest.planOrChannelLabel}
                </span>
              </div>

              {draftRequest.whatsappQuota > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-500">WhatsApp Messages:</span>
                  <span className="font-bold text-blue-600 font-tabular">
                    +{draftRequest.whatsappQuota.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {draftRequest.smsQuota > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-500">DLT SMS Credits:</span>
                  <span className="font-bold text-blue-600 font-tabular">
                    +{draftRequest.smsQuota.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {draftRequest.voiceQuota > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-500">AI Voice Calls / Mins:</span>
                  <span className="font-bold text-purple-600 font-tabular">
                    +{draftRequest.voiceQuota.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {draftRequest.rateBreakdown && (
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Calculation:</span>
                  <span className="font-mono">{draftRequest.rateBreakdown}</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <span className="font-bold text-slate-700 dark:text-slate-300">Estimated Budget:</span>
                <span className="text-lg font-black text-slate-900 dark:text-white font-tabular">
                  ₹{draftRequest.estimatedAmountInr.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Optional Remarks / PO Note
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Booth #101–#108 Election Day push, PO ref..."
                value={requestRemarks}
                onChange={(e) => setRequestRemarks(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDraftRequest(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmitRequest}
                className="px-4 py-2 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 shadow-xs inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Submit Quota Request</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
