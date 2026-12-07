import React, { useState, useMemo } from 'react';
import {
  Megaphone,
  Plus,
  MessageSquare,
  PhoneCall,
  Mail,
  Send,
  ChevronRight,
  X,
  CreditCard,
  BarChart2,
  Headphones,
  Users,
  UserCheck,
  CheckSquare,
  Square,
  Play,
  Pause
} from 'lucide-react';
import { MOCK_CAMPAIGNS } from '../../data/mockData';
import { Campaign } from '../../types';
import { useToast } from '../../components/common/Toast';
import {
  ChannelMode,
  WorkspaceTab,
  ChannelSubTab,
  WorkspaceTemplate,
  WorkspaceAutomationRule,
  WorkspaceResponse,
  IndividualCommEntry,
  QuotaRequestRecord,
  INITIAL_WALLET_CREDITS,
  INITIAL_WORKSPACE_TEMPLATES,
  INITIAL_AUTOMATION_RULES,
  INITIAL_WORKSPACE_RESPONSES,
  INITIAL_INDIVIDUAL_COMMS,
  INITIAL_QUOTA_REQUESTS
} from './campaignWorkspaceData';
import { ChannelWorkspaceView } from './ChannelWorkspaceView';
import { RechargeBillingWorkspace } from './RechargeBillingWorkspace';

export type { ChannelMode };

export const CampaignControlView: React.FC = () => {
  const { showToast } = useToast();

  // Top Level Workspace Hierarchy
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceTab>('OVERVIEW');

  // Preserved sub-tab state across WHATSAPP / SMS / AI_VOICE channel switches
  const [channelSubTab, setChannelSubTab] = useState<ChannelSubTab>('DASHBOARD');

  // Campaigns State
  const [campaigns, setCampaigns] = useState<Campaign[]>(MOCK_CAMPAIGNS);
  const [selectedCampaignForDetail, setSelectedCampaignForDetail] = useState<Campaign | null>(null);
  const [detailModalTab, setDetailModalTab] = useState<
    'OVERVIEW' | 'AUDIENCE' | 'CONTENT' | 'PERFORMANCE' | 'RESPONSES' | 'BILLING'
  >('OVERVIEW');

  // Balances (Initialized to 142,500 WhatsApp / 88,200 SMS / 24,000 AI Voice)
  const [walletCredits, setWalletCredits] = useState(INITIAL_WALLET_CREDITS);

  // Table Filters on Overview
  const [overviewChannelFilter, setOverviewChannelFilter] = useState<string>('ALL');
  const [overviewStatusFilter, setOverviewStatusFilter] = useState<string>('ALL');
  const [overviewSearchQuery, setOverviewSearchQuery] = useState<string>('');

  // Shared Workspace Data Stores
  const [templates, setTemplates] = useState<WorkspaceTemplate[]>(INITIAL_WORKSPACE_TEMPLATES);
  const [automations, setAutomations] = useState<WorkspaceAutomationRule[]>(INITIAL_AUTOMATION_RULES);
  const [responses, setResponses] = useState<WorkspaceResponse[]>(INITIAL_WORKSPACE_RESPONSES);
  const [individualComms, setIndividualComms] = useState<IndividualCommEntry[]>(INITIAL_INDIVIDUAL_COMMS);

  // Quota Requests & Super Admin Approval State
  const [quotaRequests, setQuotaRequests] = useState<QuotaRequestRecord[]>(INITIAL_QUOTA_REQUESTS);
  const pendingQuotaCount = quotaRequests.filter((r) => r.status === 'PENDING_SUPER_ADMIN').length;

  const handleSubmitQuotaRequest = (
    req: Omit<QuotaRequestRecord, 'id' | 'requestedAt' | 'status'>
  ) => {
    const nextNum = 101 + quotaRequests.length;
    const reqId = `REQ-${nextNum}`;
    const nowStr = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    const newRecord: QuotaRequestRecord = {
      ...req,
      id: reqId,
      requestedAt: nowStr,
      status: 'PENDING_SUPER_ADMIN'
    };
    setQuotaRequests((prev) => [newRecord, ...prev]);
    showToast(`Quota request (#${reqId}) sent to Super Admin for approval.`, 'success');
  };

  const handleSuperAdminApprove = (requestId: string) => {
    const target = quotaRequests.find((r) => r.id === requestId);
    if (!target || target.status !== 'PENDING_SUPER_ADMIN') return;
    const nowStr = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    setWalletCredits((prev) => ({
      ...prev,
      whatsapp: prev.whatsapp + target.whatsappQuota,
      sms: prev.sms + target.smsQuota,
      voice: prev.voice + target.voiceQuota
    }));
    setQuotaRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'APPROVED',
              reviewedBy: 'Super Admin',
              reviewedAt: nowStr
            }
          : r
      )
    );
    showToast(`Super Admin approved #${requestId}. Credits added to balances in real time.`, 'success');
  };

  const handleSuperAdminReject = (requestId: string) => {
    const nowStr = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    setQuotaRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'REJECTED',
              reviewedBy: 'Super Admin',
              reviewedAt: nowStr
            }
          : r
      )
    );
    showToast(`Quota request #${requestId} marked REJECTED by Super Admin.`, 'warning');
  };

  // Legacy Guided Modal Wizard (Accessible from Overview "Generate Campaign")
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [wizardMode, setWizardMode] = useState<'BULK' | 'INDIVIDUAL'>('BULK');
  const [wizardChannel, setWizardChannel] = useState<ChannelMode>('WHATSAPP');
  const [wizardCategory, setWizardCategory] = useState<string>('Voter Slip Sharing');
  const [wizardCampaignName, setWizardCampaignName] = useState<string>('Polling Day Turnout Push');
  const [wizardAudienceScope, setWizardAudienceScope] = useState<string>('CONSTITUENCY');
  const [wizardSelectedBooths, setWizardSelectedBooths] = useState<number[]>([101, 102, 103]);
  const [wizardContent, setWizardContent] = useState<string>(
    'Namaskar {{Voter_Name}} ji! Here is your official voter slip for Booth #{{Booth_No}}. Vote for change and development on Election Day!'
  );
  const [wizardScheduleOption, setWizardScheduleOption] = useState<'NOW' | 'LATER' | 'DRAFT'>('NOW');
  const [wizardScheduleTime, setWizardScheduleTime] = useState<string>('2024-04-20 09:30 AM');
  const [wizardLanguage, setWizardLanguage] = useState<string>('Marathi (Pune dialect)');
  const [wizardAiVoice, setWizardAiVoice] = useState<string>('Candidate Voice Clone HD (Marathi)');

  // Deduct credits helper
  const handleDeductCredits = (ch: ChannelMode, amount: number) => {
    setWalletCredits((prev) => ({
      ...prev,
      whatsapp: ch === 'WHATSAPP' ? Math.max(0, prev.whatsapp - amount) : prev.whatsapp,
      sms: ch === 'SMS' ? Math.max(0, prev.sms - amount) : prev.sms,
      voice: ch === 'AI_VOICE' ? Math.max(0, prev.voice - amount) : prev.voice
    }));
  };

  // Summary Metrics calculations
  const stats = useMemo(() => {
    const total = campaigns.length;
    const active = campaigns.filter((c) => c.status === 'RUNNING').length;
    const scheduled = campaigns.filter((c) => c.status === 'SCHEDULED').length;
    const completed = campaigns.filter((c) => c.status === 'COMPLETED').length;
    const totalSent = campaigns.reduce((acc, c) => acc + (c.deliveredCount || 0) + (c.failedCount || 0), 0);
    const totalDelivered = campaigns.reduce((acc, c) => acc + (c.deliveredCount || 0), 0);
    const totalFailed = campaigns.reduce((acc, c) => acc + (c.failedCount || 0), 0);
    const totalCredits = walletCredits.whatsapp + walletCredits.sms + walletCredits.voice;
    return { total, active, scheduled, completed, totalSent, totalDelivered, totalFailed, totalCredits };
  }, [campaigns, walletCredits]);

  // Channel specific stats
  const channelStats = useMemo(() => {
    const getStats = (ch: ChannelMode) => {
      const filtered = campaigns.filter((c) => c.channel === ch);
      const active = filtered.filter((c) => c.status === 'RUNNING').length;
      const sent = filtered.reduce((acc, c) => acc + (c.recipientCount || 0), 0);
      const delivered = filtered.reduce((acc, c) => acc + (c.deliveredCount || 0), 0);
      const read = filtered.reduce((acc, c) => acc + (c.readCount || 0), 0);
      const failed = filtered.reduce((acc, c) => acc + (c.failedCount || 0), 0);
      const answered = filtered.reduce((acc, c) => acc + (c.answeredCount || 0), 0);
      return { active, sent, delivered, read, failed, answered };
    };

    return {
      whatsapp: getStats('WHATSAPP'),
      sms: getStats('SMS'),
      voice: getStats('AI_VOICE')
    };
  }, [campaigns]);

  // Filtered campaigns for Overview table
  const filteredOverviewCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      if (overviewChannelFilter !== 'ALL' && c.channel !== overviewChannelFilter) return false;
      if (overviewStatusFilter !== 'ALL' && c.status !== overviewStatusFilter) return false;
      if (overviewSearchQuery.trim()) {
        const q = overviewSearchQuery.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.targetAudience.toLowerCase().includes(q) ||
          c.channel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [campaigns, overviewChannelFilter, overviewStatusFilter, overviewSearchQuery]);

  // Toggle Campaign status
  const handleToggleCampaignStatus = (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'RUNNING' ? 'PAUSED' : 'RUNNING';
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: nextStatus as any } : c))
    );
    showToast(`Campaign ${nextStatus === 'RUNNING' ? 'resumed' : 'paused'} successfully.`, 'info');
  };

  // Launch New Campaign Modal Wizard Submission
  const handleLaunchCampaign = () => {
    const recipientCount = wizardAudienceScope === 'BOOTH' ? wizardSelectedBooths.length * 1140 : 24865;
    const newCamp: Campaign = {
      id: `cmp-0${campaigns.length + 1}`,
      name: wizardCampaignName || `${wizardChannel} Campaign - ${wizardCategory}`,
      channel: wizardChannel,
      campaignType: wizardCategory,
      targetAudience:
        wizardAudienceScope === 'BOOTH'
          ? `Booths ${wizardSelectedBooths.join(', ')} (Verified Contacts)`
          : 'Constituency All Verified Contacts',
      recipientCount,
      deliveredCount: wizardScheduleOption === 'NOW' ? Math.floor(recipientCount * 0.25) : 0,
      readCount: wizardScheduleOption === 'NOW' ? Math.floor(recipientCount * 0.14) : 0,
      failedCount: 0,
      status: wizardScheduleOption === 'NOW' ? 'RUNNING' : wizardScheduleOption === 'LATER' ? 'SCHEDULED' : 'DRAFT',
      scheduledTime: wizardScheduleOption === 'NOW' ? new Date().toLocaleString() : wizardScheduleTime,
      createdDate: new Date().toISOString().split('T')[0],
      messageTemplate: wizardContent,
      estimatedCostCredits: recipientCount,
      booths: wizardSelectedBooths
    };

    setCampaigns((prev) => [newCamp, ...prev]);
    handleDeductCredits(wizardChannel, recipientCount);
    setIsWizardOpen(false);
    setWizardStep(1);
    showToast(
      `Campaign "${newCamp.name}" ${
        wizardScheduleOption === 'NOW' ? 'launched live' : 'scheduled'
      } across provider network!`,
      'success'
    );
  };

  return (
    <div className="space-y-5 pb-16 animate-fade-in text-slate-800 dark:text-slate-100">
      {/* 1. Header with Breadcrumb & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Outreach & Communication
            </span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
              Campaign Control Centre
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 ml-1">
              215 - Kasba Peth
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Multi-Channel Communication Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Execute and monitor WhatsApp blasts, DLT SMS broadcasts, AI Voice outbound calls, and automated trigger sequences with end-to-end delivery verification.
          </p>
        </div>

        {/* Balance & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            <CreditCard className="w-4 h-4 text-amber-500" />
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block leading-tight">
                Quota Approvals
              </span>
              <span className="font-bold text-slate-900 dark:text-white font-tabular">
                {pendingQuotaCount} Pending Approval
              </span>
            </div>
          </div>

          <button
            onClick={() => setActiveWorkspace('BILLING')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
          >
            <Plus className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>+ Request Quota</span>
          </button>

          <button
            onClick={() => {
              if (activeWorkspace === 'WHATSAPP' || activeWorkspace === 'SMS' || activeWorkspace === 'AI_VOICE') {
                setChannelSubTab('CREATE');
              } else {
                setIsWizardOpen(true);
                setWizardStep(1);
              }
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Campaign</span>
          </button>
        </div>
      </div>

      {/* 2. PRIMARY CHANNEL NAVIGATION – 100% FULL WIDTH EQUAL 5-COLUMN BAR */}
      <nav
        aria-label="Primary Communication Channels"
        className="w-full bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs"
      >
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {/* Tab 1: Campaign Dashboard */}
          <button
            type="button"
            onClick={() => setActiveWorkspace('OVERVIEW')}
            className={`w-full flex flex-col items-center justify-center text-center px-3 py-3 rounded-xl transition-all border ${
              activeWorkspace === 'OVERVIEW'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200/70 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2 font-bold text-xs sm:text-[13px]">
              <BarChart2 className="w-4 h-4 shrink-0" />
              <span>Campaign Dashboard</span>
            </div>
            <span
              className={`mt-1 text-[11px] font-semibold font-tabular ${
                activeWorkspace === 'OVERVIEW' ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Unified Overview ({stats.total} Campaigns)
            </span>
          </button>

          {/* Tab 2: WhatsApp Workspace – 142,500 Credits */}
          <button
            type="button"
            onClick={() => setActiveWorkspace('WHATSAPP')}
            className={`w-full flex flex-col items-center justify-center text-center px-3 py-3 rounded-xl transition-all border ${
              activeWorkspace === 'WHATSAPP'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200/70 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2 font-bold text-xs sm:text-[13px]">
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>WhatsApp Workspace</span>
            </div>
            <span
              className={`mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-tabular ${
                activeWorkspace === 'WHATSAPP'
                  ? 'bg-white/20 text-white'
                  : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
              }`}
            >
              {walletCredits.whatsapp.toLocaleString()} Credits
            </span>
          </button>

          {/* Tab 3: SMS Workspace – 88,200 Credits */}
          <button
            type="button"
            onClick={() => setActiveWorkspace('SMS')}
            className={`w-full flex flex-col items-center justify-center text-center px-3 py-3 rounded-xl transition-all border ${
              activeWorkspace === 'SMS'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200/70 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2 font-bold text-xs sm:text-[13px]">
              <Mail className="w-4 h-4 shrink-0" />
              <span>SMS Workspace</span>
            </div>
            <span
              className={`mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-tabular ${
                activeWorkspace === 'SMS'
                  ? 'bg-white/20 text-white'
                  : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
              }`}
            >
              {walletCredits.sms.toLocaleString()} Credits
            </span>
          </button>

          {/* Tab 4: AI Voice Call Workspace – 24,000 Credits */}
          <button
            type="button"
            onClick={() => setActiveWorkspace('AI_VOICE')}
            className={`w-full flex flex-col items-center justify-center text-center px-3 py-3 rounded-xl transition-all border ${
              activeWorkspace === 'AI_VOICE'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200/70 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2 font-bold text-xs sm:text-[13px]">
              <Headphones className="w-4 h-4 shrink-0" />
              <span>AI Voice Call Workspace</span>
            </div>
            <span
              className={`mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-tabular ${
                activeWorkspace === 'AI_VOICE'
                  ? 'bg-white/20 text-white'
                  : 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
              }`}
            >
              {walletCredits.voice.toLocaleString()} Credits
            </span>
          </button>

          {/* Tab 5: Recharge & Billing */}
          <button
            type="button"
            onClick={() => setActiveWorkspace('BILLING')}
            className={`w-full flex flex-col items-center justify-center text-center px-3 py-3 rounded-xl transition-all border ${
              activeWorkspace === 'BILLING'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200/70 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2 font-bold text-xs sm:text-[13px]">
              <CreditCard className="w-4 h-4 shrink-0" />
              <span>Recharge & Billing</span>
            </div>
            <span
              className={`mt-1 text-[11px] font-semibold font-tabular ${
                activeWorkspace === 'BILLING' ? 'text-blue-100' : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {pendingQuotaCount} Pending Approval
            </span>
          </button>
        </div>
      </nav>

      {/* =================================================================== */}
      {/* WORKSPACE 1: MAIN CAMPAIGN OVERVIEW DASHBOARD                       */}
      {/* =================================================================== */}
      {activeWorkspace === 'OVERVIEW' && (
        <div className="space-y-6 animate-fade-in">
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total Campaigns</span>
              <div className="text-xl font-black text-slate-900 dark:text-white mt-1">{stats.total}</div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">Active Live</span>
              <div className="text-xl font-black text-blue-600 mt-1">{stats.active}</div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">Scheduled</span>
              <div className="text-xl font-black text-purple-600 mt-1">{stats.scheduled}</div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">Completed</span>
              <div className="text-xl font-black text-blue-700 mt-1">{stats.completed}</div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total Sent</span>
              <div className="text-xl font-black text-slate-900 dark:text-white mt-1 font-tabular">
                {stats.totalSent.toLocaleString()}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">Calls Made</span>
              <div className="text-xl font-black text-blue-600 mt-1 font-tabular">
                {channelStats.voice.sent.toLocaleString()}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">Failed Comms</span>
              <div className="text-xl font-black text-rose-600 mt-1 font-tabular">{stats.totalFailed}</div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block">Avail Credits</span>
              <div className="text-xl font-black text-amber-600 mt-1 font-tabular">
                {(stats.totalCredits / 100000).toFixed(2)}L
              </div>
            </div>
          </div>

          {/* Three Channel Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* WhatsApp Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">WhatsApp Business API</h3>
                      <span className="text-[10px] text-blue-600 font-bold">Meta Cloud Verified</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                    {walletCredits.whatsapp.toLocaleString()} Credits
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center text-xs py-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl my-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Sent</span>
                    <span className="font-bold text-slate-900 dark:text-white font-tabular">
                      {channelStats.whatsapp.sent.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-blue-600 block">Delivered</span>
                    <span className="font-bold text-blue-600 font-tabular">
                      {channelStats.whatsapp.delivered.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-blue-700 block">Read</span>
                    <span className="font-bold text-blue-700 font-tabular">
                      {channelStats.whatsapp.read.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-rose-600 block">Failed</span>
                    <span className="font-bold text-rose-600 font-tabular">{channelStats.whatsapp.failed}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveWorkspace('WHATSAPP');
                  setChannelSubTab('DASHBOARD');
                }}
                className="w-full mt-2 py-2 rounded-xl text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/40 border border-blue-200 dark:border-blue-800/60 transition flex items-center justify-center gap-1.5"
              >
                <span>Open WhatsApp Workspace</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* SMS Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">DLT Transactional SMS</h3>
                      <span className="text-[10px] text-blue-600 font-bold">TRAI DLT Registered Header</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                    {walletCredits.sms.toLocaleString()} Credits
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center text-xs py-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl my-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Sent</span>
                    <span className="font-bold text-slate-900 dark:text-white font-tabular">
                      {channelStats.sms.sent.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-blue-600 block">Delivered</span>
                    <span className="font-bold text-blue-600 font-tabular">
                      {channelStats.sms.delivered.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Segments</span>
                    <span className="font-bold text-slate-900 dark:text-white">1.0 avg</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-rose-600 block">Failed</span>
                    <span className="font-bold text-rose-600 font-tabular">{channelStats.sms.failed}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveWorkspace('SMS');
                  setChannelSubTab('DASHBOARD');
                }}
                className="w-full mt-2 py-2 rounded-xl text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/40 border border-blue-200 dark:border-blue-800/60 transition flex items-center justify-center gap-1.5"
              >
                <span>Open SMS Workspace</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* AI Voice Calls Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                      <Headphones className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">AI Voice Outbound Engine</h3>
                      <span className="text-[10px] text-purple-600 font-bold">Marathi Cloned Speech</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                    {walletCredits.voice.toLocaleString()} Credits
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center text-xs py-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl my-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Calls Made</span>
                    <span className="font-bold text-slate-900 dark:text-white font-tabular">
                      {channelStats.voice.sent.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-purple-600 block">Answered</span>
                    <span className="font-bold text-purple-600 font-tabular">
                      {channelStats.voice.answered.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Avg Dur.</span>
                    <span className="font-bold text-slate-900 dark:text-white">41s</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-rose-600 block">Failed</span>
                    <span className="font-bold text-rose-600 font-tabular">{channelStats.voice.failed}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveWorkspace('AI_VOICE');
                  setChannelSubTab('DASHBOARD');
                }}
                className="w-full mt-2 py-2 rounded-xl text-xs font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 dark:hover:bg-purple-900/40 border border-purple-200 dark:border-purple-800/60 transition flex items-center justify-center gap-1.5"
              >
                <span>Open AI Voice Workspace</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Unified Campaign Activity Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-blue-600" />
                  <span>Recent Multi-Channel Broadcast Activity</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Real-time broadcast execution pipeline across WhatsApp, SMS, and Outbound Voice Agents.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="Search campaign name or audience..."
                  value={overviewSearchQuery}
                  onChange={(e) => setOverviewSearchQuery(e.target.value)}
                  className="px-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />

                <select
                  value={overviewChannelFilter}
                  onChange={(e) => setOverviewChannelFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  <option value="ALL">All Channels</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="SMS">SMS</option>
                  <option value="AI_VOICE">AI Voice</option>
                </select>

                <select
                  value={overviewStatusFilter}
                  onChange={(e) => setOverviewStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="RUNNING">Running</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="PAUSED">Paused</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3">Campaign Name</th>
                    <th className="py-2.5 px-3">Channel</th>
                    <th className="py-2.5 px-3">Campaign Type</th>
                    <th className="py-2.5 px-3">Audience & Reach</th>
                    <th className="py-2.5 px-3">Scheduled / Sent Date</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {filteredOverviewCampaigns.map((camp) => (
                    <tr
                      key={camp.id}
                      onClick={() => {
                        setSelectedCampaignForDetail(camp);
                        setDetailModalTab('OVERVIEW');
                      }}
                      className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">{camp.name}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{camp.id}</div>
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                            camp.channel === 'WHATSAPP'
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                              : camp.channel === 'SMS'
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                              : 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                          }`}
                        >
                          {camp.channel}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        {camp.campaignType || 'General Announcement'}
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900 dark:text-white truncate max-w-xs">
                          {camp.targetAudience}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {camp.recipientCount.toLocaleString()} Contacts
                        </div>
                      </td>

                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {camp.scheduledTime}
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            camp.status === 'RUNNING'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : camp.status === 'COMPLETED'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : camp.status === 'SCHEDULED'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : camp.status === 'PAUSED'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {camp.status}
                        </span>
                      </td>

                      <td
                        className="py-3 px-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {camp.status === 'RUNNING' || camp.status === 'PAUSED' ? (
                            <button
                              onClick={() => handleToggleCampaignStatus(camp.id, camp.status)}
                              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                              title={camp.status === 'RUNNING' ? 'Pause Campaign' : 'Resume Campaign'}
                            >
                              {camp.status === 'RUNNING' ? (
                                <Pause className="w-3.5 h-3.5 text-amber-600" />
                              ) : (
                                <Play className="w-3.5 h-3.5 text-blue-600" />
                              )}
                            </button>
                          ) : null}

                          <button
                            onClick={() => {
                              setSelectedCampaignForDetail(camp);
                              setDetailModalTab('OVERVIEW');
                            }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* WORKSPACES 2, 3, 4: WHATSAPP | SMS | AI VOICE (8 SUB-SECTIONS EACH) */}
      {/* =================================================================== */}
      {(activeWorkspace === 'WHATSAPP' ||
        activeWorkspace === 'SMS' ||
        activeWorkspace === 'AI_VOICE') && (
        <ChannelWorkspaceView
          channel={activeWorkspace}
          subTab={channelSubTab}
          onChangeSubTab={setChannelSubTab}
          availableCredits={
            activeWorkspace === 'WHATSAPP'
              ? walletCredits.whatsapp
              : activeWorkspace === 'SMS'
              ? walletCredits.sms
              : walletCredits.voice
          }
          campaigns={campaigns}
          onUpdateCampaigns={setCampaigns}
          onDeductCredits={handleDeductCredits}
          onSelectCampaignDetail={(camp) => {
            setSelectedCampaignForDetail(camp);
            setDetailModalTab('OVERVIEW');
          }}
          templates={templates}
          onAddTemplate={(tpl) => setTemplates((prev) => [tpl, ...prev])}
          automations={automations}
          onToggleAutomation={(id) => {
            setAutomations((prev) =>
              prev.map((a) =>
                a.id === id
                  ? { ...a, status: a.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE' }
                  : a
              )
            );
            showToast('Automation rule status updated.', 'info');
          }}
          onAddAutomation={(rule) => setAutomations((prev) => [rule, ...prev])}
          onRunAutomationTest={(rule) => {
            setAutomations((prev) =>
              prev.map((a) =>
                a.id === rule.id
                  ? {
                      ...a,
                      executionCount: a.executionCount + 1,
                      creditsConsumed: a.creditsConsumed + (rule.channel === 'AI_VOICE' ? 2 : 1),
                      sentToday: a.sentToday + 1
                    }
                  : a
              )
            );
            handleDeductCredits(rule.channel, rule.channel === 'AI_VOICE' ? 2 : 1);
            showToast(`Triggered test execution for "${rule.name}".`, 'success');
          }}
          responses={responses}
          onUpdateResponse={(id, patch) => {
            setResponses((prev) =>
              prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
            );
          }}
          individualComms={individualComms}
          onAddIndividualComm={(entry) =>
            setIndividualComms((prev) => [entry, ...prev])
          }
          showToast={showToast}
        />
      )}

      {/* =================================================================== */}
      {/* WORKSPACE 5: RECHARGE & BILLING (QUOTA REQUEST & APPROVAL FLOW)     */}
      {/* =================================================================== */}
      {activeWorkspace === 'BILLING' && (
        <RechargeBillingWorkspace
          walletCredits={walletCredits}
          quotaRequests={quotaRequests}
          onSubmitQuotaRequest={handleSubmitQuotaRequest}
          onSuperAdminApprove={handleSuperAdminApprove}
          onSuperAdminReject={handleSuperAdminReject}
        />
      )}

      {/* =================================================================== */}
      {/* GUIDED CREATE CAMPAIGN WIZARD MODAL                                 */}
      {/* =================================================================== */}
      {isWizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900">
              <div>
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                  Step {wizardStep} of 7 • Guided Campaign Engine
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                  {wizardStep === 1 && 'Step 1: Select Communication Mode'}
                  {wizardStep === 2 && 'Step 2: Select Communication Channel'}
                  {wizardStep === 3 && 'Step 3: Select Campaign Type & Goal'}
                  {wizardStep === 4 && 'Step 4: Select Target Voter Audience'}
                  {wizardStep === 5 && 'Step 5: Configure Message Content & Script'}
                  {wizardStep === 6 && 'Step 6: Schedule Execution Time'}
                  {wizardStep === 7 && 'Step 7: Final Cost Audit & Launch Confirmation'}
                </h3>
              </div>
              <button
                onClick={() => setIsWizardOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Campaign Name..."
                    value={wizardCampaignName}
                    onChange={(e) => setWizardCampaignName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <div
                      onClick={() => setWizardMode('BULK')}
                      className={`cursor-pointer p-5 rounded-2xl border transition ${
                        wizardMode === 'BULK'
                          ? 'bg-blue-50/70 dark:bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <Users className="w-6 h-6 text-blue-600 mb-2" />
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">A. Bulk Campaign</h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Broadcast to thousands of verified electors, entire booths, or segmented lists.
                      </p>
                    </div>

                    <div
                      onClick={() => setWizardMode('INDIVIDUAL')}
                      className={`cursor-pointer p-5 rounded-2xl border transition ${
                        wizardMode === 'INDIVIDUAL'
                          ? 'bg-blue-50/70 dark:bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <UserCheck className="w-6 h-6 text-purple-600 mb-2" />
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">B. Individual Communication</h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Send a 1-to-1 message or audio call to a single voter with CRM history tracking.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: 'WHATSAPP', label: 'WhatsApp API', desc: 'Rich media, cards, buttons', bal: walletCredits.whatsapp },
                    { id: 'SMS', label: 'DLT SMS Broadcast', desc: '160-char text alerts', bal: walletCredits.sms },
                    { id: 'AI_VOICE', label: 'AI Voice Call Agent', desc: 'Cloned Marathi speech calls', bal: walletCredits.voice }
                  ].map((ch) => (
                    <div
                      key={ch.id}
                      onClick={() => setWizardChannel(ch.id as ChannelMode)}
                      className={`cursor-pointer p-4 rounded-2xl border transition ${
                        wizardChannel === ch.id
                          ? 'bg-blue-50/70 dark:bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">{ch.label}</h4>
                      <p className="text-xs text-slate-500 mt-1">{ch.desc}</p>
                      <div className="mt-3 text-[11px] font-mono font-bold text-blue-600">
                        {ch.bal.toLocaleString()} credits available
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {wizardStep === 3 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto">
                  {[
                    'Election Day Reminder',
                    'Voter Slip Sharing',
                    'Rally Invite',
                    'Manifesto',
                    'Festival Greeting',
                    'General Announcement'
                  ].map((type) => (
                    <div
                      key={type}
                      onClick={() => setWizardCategory(type)}
                      className={`cursor-pointer p-3 rounded-xl border text-xs transition ${
                        wizardCategory === type
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 font-bold text-blue-900 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {type}
                    </div>
                  ))}
                </div>
              )}

              {wizardStep === 4 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      onClick={() => setWizardAudienceScope('CONSTITUENCY')}
                      className={`cursor-pointer p-3.5 rounded-xl border text-xs ${
                        wizardAudienceScope === 'CONSTITUENCY' ? 'bg-blue-50 border-blue-500 font-bold' : 'border-slate-200'
                      }`}
                    >
                      All Verified Contacts in Constituency (24,865 voters)
                    </div>
                    <div
                      onClick={() => setWizardAudienceScope('BOOTH')}
                      className={`cursor-pointer p-3.5 rounded-xl border text-xs ${
                        wizardAudienceScope === 'BOOTH' ? 'bg-blue-50 border-blue-500 font-bold' : 'border-slate-200'
                      }`}
                    >
                      Specific Polling Booths (Select 1 or more)
                    </div>
                  </div>
                  {wizardAudienceScope === 'BOOTH' && (
                    <div className="grid grid-cols-4 gap-2 text-xs">
                      {[101, 102, 103, 104, 105, 106, 107, 108].map((b) => {
                        const isSel = wizardSelectedBooths.includes(b);
                        return (
                          <div
                            key={b}
                            onClick={() =>
                              setWizardSelectedBooths((prev) =>
                                prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]
                              )
                            }
                            className={`cursor-pointer p-2.5 rounded-xl border flex items-center justify-between ${
                              isSel ? 'bg-blue-50 border-blue-500 font-bold text-blue-900' : 'border-slate-200'
                            }`}
                          >
                            <span>Booth #{b}</span>
                            {isSel ? <CheckSquare className="w-3.5 h-3.5 text-blue-600" /> : <Square className="w-3.5 h-3.5 text-slate-400" />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {wizardStep === 5 && (
                <div className="space-y-4">
                  <textarea
                    rows={4}
                    value={wizardContent}
                    onChange={(e) => setWizardContent(e.target.value)}
                    className="w-full p-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                  {wizardChannel === 'AI_VOICE' && (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <select
                        value={wizardAiVoice}
                        onChange={(e) => setWizardAiVoice(e.target.value)}
                        className="p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                      >
                        <option>Candidate Voice Clone HD (Marathi)</option>
                        <option>Professional Marathi Female Voice Agent</option>
                      </select>
                      <select
                        value={wizardLanguage}
                        onChange={(e) => setWizardLanguage(e.target.value)}
                        className="p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                      >
                        <option>Marathi (Pune dialect)</option>
                        <option>Hindi (Formal)</option>
                      </select>
                    </div>
                  )}
                </div>
              )}

              {wizardStep === 6 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'NOW', label: 'Send Immediately' },
                      { id: 'LATER', label: 'Schedule Execution' },
                      { id: 'DRAFT', label: 'Save as Draft' }
                    ].map((opt) => (
                      <div
                        key={opt.id}
                        onClick={() => setWizardScheduleOption(opt.id as any)}
                        className={`cursor-pointer p-4 rounded-xl border text-center text-xs font-bold ${
                          wizardScheduleOption === opt.id ? 'bg-blue-50 border-blue-500 text-blue-900' : 'border-slate-200'
                        }`}
                      >
                        {opt.label}
                      </div>
                    ))}
                  </div>
                  {wizardScheduleOption === 'LATER' && (
                    <input
                      type="text"
                      value={wizardScheduleTime}
                      onChange={(e) => setWizardScheduleTime(e.target.value)}
                      className="p-2 rounded-xl text-xs border w-full max-w-sm"
                    />
                  )}
                </div>
              )}

              {wizardStep === 7 && (
                <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 text-xs space-y-2">
                  <div><strong>Channel:</strong> {wizardChannel}</div>
                  <div><strong>Objective:</strong> {wizardCategory}</div>
                  <div><strong>Preview:</strong> &ldquo;{wizardContent}&rdquo;</div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
              <button
                disabled={wizardStep === 1}
                onClick={() => setWizardStep((prev) => Math.max(1, prev - 1))}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-30"
              >
                Back
              </button>
              {wizardStep < 7 ? (
                <button
                  onClick={() => setWizardStep((prev) => Math.min(7, prev + 1))}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700"
                >
                  Continue
                </button>
              ) : (
                <button
                  onClick={handleLaunchCampaign}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700"
                >
                  Confirm & Launch Campaign
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* CAMPAIGN DETAILS MODAL                                              */}
      {/* =================================================================== */}
      {selectedCampaignForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-600">{selectedCampaignForDetail.id}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {selectedCampaignForDetail.status}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                  {selectedCampaignForDetail.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedCampaignForDetail(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4 px-5 pt-3 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-400">
              {(['OVERVIEW', 'AUDIENCE', 'CONTENT', 'PERFORMANCE', 'RESPONSES', 'BILLING'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setDetailModalTab(t)}
                  className={`pb-2.5 transition ${
                    detailModalTab === t ? 'text-blue-600 border-b-2 border-blue-600 font-extrabold' : 'hover:text-slate-900'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              {detailModalTab === 'OVERVIEW' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Channel</span>
                      <span className="font-bold text-slate-900 dark:text-white">{selectedCampaignForDetail.channel}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Recipients</span>
                      <span className="font-bold text-slate-900 dark:text-white font-tabular">
                        {selectedCampaignForDetail.recipientCount.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Delivered</span>
                      <span className="font-bold text-blue-600 font-tabular">
                        {selectedCampaignForDetail.deliveredCount.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Credits Spent</span>
                      <span className="font-bold text-amber-600 font-tabular">
                        {selectedCampaignForDetail.estimatedCostCredits.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="font-bold block mb-1">Target Audience Scope:</span>
                    <p className="text-slate-600 dark:text-slate-300">{selectedCampaignForDetail.targetAudience}</p>
                  </div>
                </div>
              )}

              {detailModalTab === 'CONTENT' && (
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Approved Message Template / Script:
                  </span>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                    &ldquo;{selectedCampaignForDetail.messageTemplate}&rdquo;
                  </p>
                </div>
              )}

              {detailModalTab === 'PERFORMANCE' && (
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-4 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200">
                    <span className="text-[10px] uppercase font-bold text-blue-700 block">Delivery Rate</span>
                    <div className="text-2xl font-black text-blue-700 mt-1">
                      {Math.round((selectedCampaignForDetail.deliveredCount / Math.max(1, selectedCampaignForDetail.recipientCount)) * 100)}%
                    </div>
                  </div>
                  <div className="p-4 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200">
                    <span className="text-[10px] uppercase font-bold text-purple-700 block">Engagement Rate</span>
                    <div className="text-2xl font-black text-purple-700 mt-1">
                      {Math.round((selectedCampaignForDetail.readCount / Math.max(1, selectedCampaignForDetail.recipientCount)) * 100)}%
                    </div>
                  </div>
                  <div className="p-4 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200">
                    <span className="text-[10px] uppercase font-bold text-rose-700 block">Failed / Barred</span>
                    <div className="text-2xl font-black text-rose-700 mt-1">
                      {selectedCampaignForDetail.failedCount || 0}
                    </div>
                  </div>
                </div>
              )}

              {(detailModalTab === 'AUDIENCE' || detailModalTab === 'RESPONSES' || detailModalTab === 'BILLING') && (
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border text-slate-600 dark:text-slate-300 space-y-1">
                  <div><strong>Target Scope:</strong> {selectedCampaignForDetail.targetAudience}</div>
                  <div><strong>Estimated Cost:</strong> {selectedCampaignForDetail.estimatedCostCredits.toLocaleString()} Credits</div>
                  <div><strong>Scheduled Time:</strong> {selectedCampaignForDetail.scheduledTime}</div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-end">
              <button
                onClick={() => setSelectedCampaignForDetail(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
