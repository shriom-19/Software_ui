import React, { useState, useRef, useMemo } from 'react';
import {
  LayoutDashboard,
  Radio,
  PlusCircle,
  UserCheck,
  Repeat,
  FileCode2,
  BarChart3,
  MessageSquareText,
  ChevronLeft,
  ChevronRight,
  Plus,
  Send,
  Pause,
  Play,
  XCircle,
  RefreshCw,
  Gauge,
  Check,
  CheckCircle2,
  AlertTriangle,
  Search,
  MapPin,
  FileText,
  Upload,
  PhoneCall,
  Volume2,
  Headphones,
  Download,
  Tag,
  Ticket,
  Reply,
  ShieldAlert,
  Sparkles,
  Calendar,
  Clock,
  Sliders,
  Trash2,
  X,
  Image as ImageIcon,
  Paperclip,
  Users
} from 'lucide-react';
import { Campaign, Voter } from '../../types';
import { MOCK_BOOTHS, MOCK_VOTERS } from '../../data/mockData';
import {
  ChannelMode,
  ChannelSubTab,
  WorkspaceTemplate,
  WorkspaceAutomationRule,
  WorkspaceResponse,
  IndividualCommEntry,
  WhatsAppTemplateCategory,
  CHANNEL_FAILURE_DIAGNOSTICS,
  PRABHAAG_COST_BREAKDOWN
} from './campaignWorkspaceData';

interface ChannelWorkspaceViewProps {
  channel: ChannelMode;
  subTab: ChannelSubTab;
  onChangeSubTab: (tab: ChannelSubTab) => void;
  availableCredits: number;
  campaigns: Campaign[];
  onUpdateCampaigns: React.Dispatch<React.SetStateAction<Campaign[]>>;
  onDeductCredits: (channel: ChannelMode, amount: number) => void;
  onSelectCampaignDetail: (campaign: Campaign) => void;
  templates: WorkspaceTemplate[];
  onAddTemplate: (tpl: WorkspaceTemplate) => void;
  automations: WorkspaceAutomationRule[];
  onToggleAutomation: (id: string) => void;
  onAddAutomation: (rule: WorkspaceAutomationRule) => void;
  onRunAutomationTest: (rule: WorkspaceAutomationRule) => void;
  responses: WorkspaceResponse[];
  onUpdateResponse: (id: string, patch: Partial<WorkspaceResponse>) => void;
  individualComms: IndividualCommEntry[];
  onAddIndividualComm: (entry: IndividualCommEntry) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

const SUB_TABS: { id: ChannelSubTab; label: string; icon: React.ReactNode }[] = [
  { id: 'DASHBOARD', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
  { id: 'LIVE', label: 'Live Campaigns', icon: <Radio className="w-4 h-4 shrink-0" /> },
  { id: 'CREATE', label: 'Create Campaign', icon: <PlusCircle className="w-4 h-4 shrink-0" /> },
  { id: 'INDIVIDUAL', label: 'Individual Comms', icon: <UserCheck className="w-4 h-4 shrink-0" /> },
  { id: 'AUTOMATED', label: 'Automated Campaigns', icon: <Repeat className="w-4 h-4 shrink-0" /> },
  { id: 'TEMPLATES', label: 'Template Library', icon: <FileCode2 className="w-4 h-4 shrink-0" /> },
  { id: 'STATS', label: 'Statistics & Analytics', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
  { id: 'RESPONSES', label: 'Responses', icon: <MessageSquareText className="w-4 h-4 shrink-0" /> }
];

export const ChannelWorkspaceView: React.FC<ChannelWorkspaceViewProps> = ({
  channel,
  subTab,
  onChangeSubTab,
  availableCredits,
  campaigns,
  onUpdateCampaigns,
  onDeductCredits,
  onSelectCampaignDetail,
  templates,
  onAddTemplate,
  automations,
  onToggleAutomation,
  onAddAutomation,
  onRunAutomationTest,
  responses,
  onUpdateResponse,
  individualComms,
  onAddIndividualComm,
  showToast
}) => {
  const navScrollRef = useRef<HTMLDivElement>(null);

  const scrollSubNav = (delta: number) => {
    navScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const channelLabel =
    channel === 'WHATSAPP' ? 'WhatsApp' : channel === 'SMS' ? 'SMS' : 'AI Voice Call';

  const channelCampaigns = useMemo(
    () => campaigns.filter((c) => c.channel === channel),
    [campaigns, channel]
  );

  const channelTemplates = useMemo(
    () => templates.filter((t) => t.channel === channel),
    [templates, channel]
  );

  const channelAutomations = useMemo(
    () => automations.filter((a) => a.channel === channel),
    [automations, channel]
  );

  const channelResponses = useMemo(
    () => responses.filter((r) => r.channel === channel),
    [responses, channel]
  );

  // -----------------------------------------------------------
  // LIVE CAMPAIGNS STATE (Throttle, DLT Queue, Concurrent Lines)
  // -----------------------------------------------------------
  const [waThrottleRate, setWaThrottleRate] = useState<Record<string, number>>({});
  const [voiceConcurrentLines, setVoiceConcurrentLines] = useState<number>(48);
  const [smsBatchSize, setSmsBatchSize] = useState<number>(2500);

  const handlePauseResumeCampaign = (camp: Campaign) => {
    const nextStatus = camp.status === 'RUNNING' ? 'PAUSED' : 'RUNNING';
    onUpdateCampaigns((prev) =>
      prev.map((c) => (c.id === camp.id ? { ...c, status: nextStatus } : c))
    );
    showToast(
      `"${camp.name}" ${nextStatus === 'RUNNING' ? 'resumed live' : 'paused'}.`,
      'info'
    );
  };

  const handleCancelCampaign = (camp: Campaign) => {
    onUpdateCampaigns((prev) =>
      prev.map((c) => (c.id === camp.id ? { ...c, status: 'CANCELLED' } : c))
    );
    showToast(`Campaign "${camp.name}" stopped and marked CANCELLED.`, 'warning');
  };

  const handleRetryFailed = (camp: Campaign) => {
    const failed = camp.failedCount || 0;
    if (failed === 0) {
      showToast('No failed messages in queue to retry.', 'info');
      return;
    }
    const recovered = Math.max(1, Math.round(failed * 0.75));
    onUpdateCampaigns((prev) =>
      prev.map((c) =>
        c.id === camp.id
          ? {
              ...c,
              deliveredCount: Math.min(c.recipientCount, c.deliveredCount + recovered),
              failedCount: Math.max(0, failed - recovered)
            }
          : c
      )
    );
    showToast(`Retry queue processed: ${recovered} records recovered & delivered.`, 'success');
  };

  // -----------------------------------------------------------
  // 4-STEP CREATE CAMPAIGN WIZARD STATE
  // -----------------------------------------------------------
  const [createStep, setCreateStep] = useState<1 | 2 | 3 | 4>(1);
  const [campName, setCampName] = useState<string>('');
  const [campObjective, setCampObjective] = useState<
    'Voter Slip Sharing' | 'Rally Invite' | 'Manifesto' | 'Festival Greeting'
  >('Voter Slip Sharing');
  // Step 2: Audience
  const [audPrabhaag, setAudPrabhaag] = useState<string>('ALL');
  const [audBooths, setAudBooths] = useState<number[]>([101, 102, 103]);
  const [audInterest, setAudInterest] = useState<string>('ALL');
  const [audWelfareScheme, setAudWelfareScheme] = useState<string>('ALL');
  const [audTags, setAudTags] = useState<string[]>(['Women Voters']);
  const [csvFileName, setCsvFileName] = useState<string>('');
  const [csvRowCount, setCsvRowCount] = useState<number>(0);
  // Step 3: Template & Channel-Specific Vars
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [varVoterName, setVarVoterName] = useState<string>('{{Voter_Name}}');
  const [varBoothNo, setVarBoothNo] = useState<string>('{{Booth_No}}');
  const [varSerialNo, setVarSerialNo] = useState<string>('{{Serial_No}}');
  const [waAttachment, setWaAttachment] = useState<'NONE' | 'VOTER_SLIP_PDF' | 'RALLY_IMAGE'>('VOTER_SLIP_PDF');
  const [smsDltId, setSmsDltId] = useState<string>('1107170984210045123');
  const [smsSenderId, setSmsSenderId] = useState<string>('VIKPAT');
  const [smsBody, setSmsBody] = useState<string>(
    'Namaskar {{Voter_Name}}, polling starts at 7 AM. Your Booth is #{{Booth_No}}, Serial #{{Serial_No}}. Helpline: 1800220101 - VIKPAT'
  );
  const [voiceMode, setVoiceMode] = useState<'PRE_RECORDED' | 'DYNAMIC_TTS'>('DYNAMIC_TTS');
  const [voiceScript, setVoiceScript] = useState<string>(
    'Namaskar {{Voter_Name}} ji, mi Adv. Vikram Patil bolat ahe. Aplya Booth #{{Booth_No}} madhil vikasasathi matadan kara.'
  );
  const [voiceMaxRetries, setVoiceMaxRetries] = useState<number>(2);
  const [voiceRetryDelay, setVoiceRetryDelay] = useState<string>('30 min');
  const [voicePreviewPlaying, setVoicePreviewPlaying] = useState<boolean>(false);
  // Step 4: Scheduling
  const [scheduleType, setScheduleType] = useState<'NOW' | 'SCHEDULED'>('NOW');
  const [scheduleDate, setScheduleDate] = useState<string>('2024-11-19');
  const [scheduleTime, setScheduleTime] = useState<string>('08:30');
  const [testPhone] = useState<string>('+91 98220 99000');

  const selectedTemplate = useMemo(
    () =>
      channelTemplates.find((t) => t.id === selectedTemplateId) ||
      channelTemplates.find((t) => t.status === 'APPROVED') ||
      channelTemplates[0],
    [channelTemplates, selectedTemplateId]
  );

  // Audience estimation logic
  const estimatedRecipients = useMemo(() => {
    if (csvRowCount > 0) return csvRowCount;
    const basePerBooth = 1150;
    const boothFactor = audBooths.length > 0 ? audBooths.length * basePerBooth : 9600;
    const prabhaagFactor = audPrabhaag === 'ALL' ? 1 : 0.65;
    const interestFactor = audInterest === 'ALL' ? 1 : 0.55;
    const schemeFactor = audWelfareScheme === 'ALL' ? 1 : 0.48;
    const tagFactor = audTags.length > 0 ? 0.85 : 1;
    return Math.max(120, Math.round(boothFactor * prabhaagFactor * interestFactor * schemeFactor * tagFactor));
  }, [audBooths, audPrabhaag, audInterest, audWelfareScheme, audTags, csvRowCount]);

  // SMS Unicode / Marathi-Hindi character counter
  const smsAnalysis = useMemo(() => {
    const hasUnicode = /[^\u0000-\u007F]/.test(smsBody);
    const len = smsBody.length;
    const perSegment = hasUnicode ? 70 : 160;
    const segments = Math.max(1, Math.ceil(len / perSegment));
    return { hasUnicode, len, perSegment, segments };
  }, [smsBody]);

  const estimatedCreditsRequired =
    channel === 'SMS'
      ? estimatedRecipients * smsAnalysis.segments
      : channel === 'AI_VOICE'
      ? estimatedRecipients * 2
      : estimatedRecipients;

  const handleLaunchCreatedCampaign = () => {
    const finalName =
      campName.trim() || `${channelLabel} - ${campObjective} (${audBooths.length || 'All'} Booths)`;
    const audienceDesc =
      csvRowCount > 0
        ? `Imported CSV (${csvFileName}, ${csvRowCount.toLocaleString()} electors)`
        : `${audPrabhaag === 'ALL' ? 'All Prabhaags' : audPrabhaag} • Booths ${
            audBooths.length > 0 ? audBooths.map((b) => `#${b}`).join(', ') : 'All'
          }`;

    const messagePreview =
      channel === 'SMS'
        ? smsBody
        : channel === 'AI_VOICE'
        ? voiceScript
        : selectedTemplate?.content || '';

    const isNow = scheduleType === 'NOW';
    const newCamp: Campaign = {
      id: `cmp-${Date.now().toString().slice(-4)}`,
      name: finalName,
      channel,
      campaignType: campObjective,
      targetAudience: audienceDesc,
      recipientCount: estimatedRecipients,
      deliveredCount: isNow ? Math.round(estimatedRecipients * 0.28) : 0,
      readCount: isNow && channel !== 'AI_VOICE' ? Math.round(estimatedRecipients * 0.16) : 0,
      answeredCount: isNow && channel === 'AI_VOICE' ? Math.round(estimatedRecipients * 0.22) : undefined,
      callDurationSeconds: channel === 'AI_VOICE' ? 39 : undefined,
      failedCount: isNow ? Math.round(estimatedRecipients * 0.015) : 0,
      status: isNow ? 'RUNNING' : 'SCHEDULED',
      scheduledTime: isNow ? 'Live Now (Dispatching)' : `${scheduleDate} ${scheduleTime}`,
      createdDate: new Date().toISOString().split('T')[0],
      messageTemplate: messagePreview,
      estimatedCostCredits: estimatedCreditsRequired,
      booths: audBooths
    };

    onUpdateCampaigns((prev) => [newCamp, ...prev]);
    onDeductCredits(channel, estimatedCreditsRequired);
    setCampName('');
    setCreateStep(1);
    onChangeSubTab('LIVE');
    showToast(
      `${channelLabel} campaign "${finalName}" ${isNow ? 'launched live!' : 'scheduled successfully!'}`,
      'success'
    );
  };

  // -----------------------------------------------------------
  // INDIVIDUAL COMMS STATE
  // -----------------------------------------------------------
  const [indSearch, setIndSearch] = useState<string>('');
  const [selectedVoter, setSelectedVoter] = useState<Voter>(MOCK_VOTERS[0]);
  const [indWaAttachSlip, setIndWaAttachSlip] = useState<boolean>(true);
  const [indWaIncludeMapPin, setIndWaIncludeMapPin] = useState<boolean>(true);
  const [indMessage, setIndMessage] = useState<string>(
    'Namaskar {{Voter_Name}} ji, here are your polling details for Booth #{{Booth_No}}. Reply anytime if you need transport assistance.'
  );
  const [indCallPlayingId, setIndCallPlayingId] = useState<string | null>(null);

  const filteredVoters = useMemo(() => {
    const q = indSearch.trim().toLowerCase();
    if (!q) return MOCK_VOTERS.slice(0, 12);
    return MOCK_VOTERS.filter(
      (v) =>
        v.fullName.toLowerCase().includes(q) ||
        v.epicNumber.toLowerCase().includes(q) ||
        v.mobile.toLowerCase().includes(q)
    );
  }, [indSearch]);

  const voterCommsHistory = useMemo(
    () =>
      individualComms.filter(
        (c) => c.voterId === selectedVoter.id && c.channel === channel
      ),
    [individualComms, selectedVoter.id, channel]
  );

  const handleDispatchIndividual = () => {
    const rendered = indMessage
      .replace(/\{\{Voter_Name\}\}|\{Voter Name\}/g, selectedVoter.fullName)
      .replace(/\{\{Booth_No\}\}|\{Booth Number\}/g, String(selectedVoter.boothNumber))
      .replace(/\{\{Serial_No\}\}/g, String(selectedVoter.serialNo));

    const entry: IndividualCommEntry = {
      id: `ic-${Date.now()}`,
      voterId: selectedVoter.id,
      channel,
      direction: 'OUTBOUND',
      timestamp: 'Just now',
      content: rendered,
      status: channel === 'AI_VOICE' ? 'ANSWERED' : 'DELIVERED',
      attachment:
        channel === 'WHATSAPP' && indWaAttachSlip
          ? `Voter_Slip_${selectedVoter.epicNumber}.pdf`
          : undefined,
      callDuration: channel === 'AI_VOICE' ? '36s' : undefined,
      transcript:
        channel === 'AI_VOICE'
          ? `Connected to ${selectedVoter.fullName}. AI Voice delivered personalized appeal for Booth #${selectedVoter.boothNumber}.`
          : undefined
    };

    onAddIndividualComm(entry);
    onDeductCredits(channel, channel === 'AI_VOICE' ? 2 : 1);
    showToast(
      channel === 'AI_VOICE'
        ? `Instant 1-on-1 AI Voice call connected to ${selectedVoter.fullName} (${selectedVoter.mobile}).`
        : `${channelLabel} sent directly to ${selectedVoter.fullName} (${selectedVoter.mobile}).`,
      'success'
    );
  };

  // -----------------------------------------------------------
  // AUTOMATED CAMPAIGNS MODAL STATE
  // -----------------------------------------------------------
  const [isAutoModalOpen, setIsAutoModalOpen] = useState(false);
  const [newAutoName, setNewAutoName] = useState('');
  const [newAutoTrigger, setNewAutoTrigger] = useState('On Survey Completion');
  const [newAutoAudience, setNewAutoAudience] = useState('Verified Booth Supporters');
  const [newAutoSnippet, setNewAutoSnippet] = useState(
    'Namaskar {{Voter_Name}} ji! Your polling alert for Booth #{{Booth_No}}.'
  );

  // -----------------------------------------------------------
  // TEMPLATE LIBRARY STATE & MODAL
  // -----------------------------------------------------------
  const [tplCategoryFilter, setTplCategoryFilter] = useState<'ALL' | WhatsAppTemplateCategory>('ALL');
  const [previewTemplateId, setPreviewTemplateId] = useState<string>('');
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [tplFormName, setTplFormName] = useState('');
  const [tplFormWaCat, setTplFormWaCat] = useState<WhatsAppTemplateCategory>('Utility');
  const [tplFormHeaderType, setTplFormHeaderType] = useState<'NONE' | 'IMAGE' | 'DOCUMENT'>('NONE');
  const [tplFormBody, setTplFormBody] = useState(
    'Namaskar {{1}} ji, your voting booth is #{{2}}, Serial #{{3}}.'
  );
  const [tplFormQuickReply, setTplFormQuickReply] = useState('Confirmed Support');
  const [tplFormCtaLabel, setTplFormCtaLabel] = useState('View Booth Map');
  const [tplFormDltId, setTplFormDltId] = useState('1107170984210077201');
  const [tplFormSenderId, setTplFormSenderId] = useState('VIKPAT');
  const [tplFormVoiceType, setTplFormVoiceType] = useState<'PRE_RECORDED' | 'DYNAMIC_TTS'>('DYNAMIC_TTS');
  const [tplFormAudioFile, setTplFormAudioFile] = useState('');
  const [playingTemplateAudioId, setPlayingTemplateAudioId] = useState<string | null>(null);

  const visibleTemplates = useMemo(() => {
    if (channel !== 'WHATSAPP' || tplCategoryFilter === 'ALL') return channelTemplates;
    return channelTemplates.filter((t) => t.waCategory === tplCategoryFilter);
  }, [channel, channelTemplates, tplCategoryFilter]);

  const activePreviewTemplate = useMemo(
    () =>
      visibleTemplates.find((t) => t.id === previewTemplateId) || visibleTemplates[0],
    [visibleTemplates, previewTemplateId]
  );

  // -----------------------------------------------------------
  // STATISTICS & ANALYTICS STATE
  // -----------------------------------------------------------
  const [statsDateRange, setStatsDateRange] = useState<'7D' | '30D' | 'ALL'>('30D');
  const [statsBoothFilter, setStatsBoothFilter] = useState<string>('ALL');

  const analyticsSummary = useMemo(() => {
    const sent = channelCampaigns.reduce((acc, c) => acc + c.recipientCount, 0) || 12000;
    const delivered = channelCampaigns.reduce((acc, c) => acc + c.deliveredCount, 0) || 11200;
    const engaged =
      channel === 'AI_VOICE'
        ? channelCampaigns.reduce((acc, c) => acc + (c.answeredCount || 0), 0) || 9600
        : channelCampaigns.reduce((acc, c) => acc + c.readCount, 0) || 9400;
    const failed = channelCampaigns.reduce((acc, c) => acc + (c.failedCount || 0), 0) || 450;
    const repliedOrDtmf = Math.round(engaged * (channel === 'WHATSAPP' ? 0.24 : channel === 'SMS' ? 0.14 : 0.19));
    return { sent, delivered, engaged, failed, repliedOrDtmf };
  }, [channelCampaigns, channel]);

  const handleExportAnalyticsCsv = () => {
    const headers = ['Booth #', 'Polling Station', 'Locality', 'Total Voters', 'Targeted', 'Delivered', 'Engaged/Read/Answered', 'Delivery %'];
    const rows = MOCK_BOOTHS.filter(
      (b) => statsBoothFilter === 'ALL' || b.boothNumber.toString() === statsBoothFilter
    ).map((b) => {
      const targeted = b.totalVoters;
      const delivered = Math.round(targeted * 0.94);
      const engaged = Math.round(delivered * 0.82);
      return [b.boothNumber, `"${b.name}"`, `"${b.locality}"`, b.totalVoters, targeted, delivered, engaged, '94.0%'].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${channel}_Analytics_Report_${statsDateRange}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${channelLabel} analytics CSV report.`, 'success');
  };

  // -----------------------------------------------------------
  // RESPONSES STATE & ACTIONS
  // -----------------------------------------------------------
  const [respSearch, setRespSearch] = useState('');
  const [respFilter, setRespFilter] = useState<'ALL' | 'NEW' | 'ACTIONED' | 'OPT_OUT'>('ALL');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [quickReplyText, setQuickReplyText] = useState<string>('');
  const [taggingRespId, setTaggingRespId] = useState<string | null>(null);
  const [interestRespId, setInterestRespId] = useState<string | null>(null);

  const filteredResponses = useMemo(() => {
    return channelResponses.filter((r) => {
      if (respFilter === 'NEW' && r.responseStatus !== 'NEW') return false;
      if (respFilter === 'ACTIONED' && r.responseStatus !== 'ACTIONED') return false;
      if (respFilter === 'OPT_OUT' && !r.isOptOut) return false;
      if (respSearch.trim()) {
        const q = respSearch.toLowerCase();
        return (
          r.voterName.toLowerCase().includes(q) ||
          r.mobile.toLowerCase().includes(q) ||
          r.messageReceived.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [channelResponses, respFilter, respSearch]);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* =================================================================== */}
      {/* SECONDARY WORKSPACE NAVIGATION BAR (Section 2 - Min 54px + Arrows)  */}
      {/* =================================================================== */}
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs flex items-center min-h-[54px] px-2">
        {/* Left Scroll Arrow */}
        <button
          type="button"
          onClick={() => scrollSubNav(-250)}
          aria-label="Scroll tabs left"
          className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 transition mr-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Scrollable 8-Tab Strip */}
        <div
          ref={navScrollRef}
          className="flex-1 flex items-center gap-2 overflow-x-auto scroll-smooth py-1.5 px-1"
        >
          {SUB_TABS.map((tab) => {
            const isActive = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeSubTab(tab.id)}
                className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-[15px] font-semibold transition-all whitespace-nowrap border-b-2 ${
                  isActive
                    ? 'bg-blue-50/90 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-600 shadow-2xs'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Scroll Arrow */}
        <button
          type="button"
          onClick={() => scrollSubNav(250)}
          aria-label="Scroll tabs right"
          className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 transition ml-1.5"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* =================================================================== */}
      {/* SUB-SECTION 3.1: DASHBOARD                                          */}
      {/* =================================================================== */}
      {subTab === 'DASHBOARD' && (
        <div className="space-y-5 animate-fade-in">
          {/* 6 Channel KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Available Credits
              </span>
              <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1 font-tabular">
                {availableCredits.toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 mt-0.5 block">{channelLabel} Pool</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Active Campaigns
              </span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-tabular">
                {channelCampaigns.filter((c) => c.status === 'RUNNING').length}
              </div>
              <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">Live Queue Running</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                {channel === 'SMS'
                  ? 'DLT Delivered'
                  : channel === 'AI_VOICE'
                  ? 'Calls Connected'
                  : 'Delivered Messages'}
              </span>
              <div className="text-2xl font-black text-blue-600 mt-1 font-tabular">
                {channelCampaigns.reduce((acc, c) => acc + (c.deliveredCount || 0), 0).toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 mt-0.5 block">Verified Gateway Receipts</span>
            </div>

            {channel === 'WHATSAPP' && (
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">
                  Read / Engaged
                </span>
                <div className="text-2xl font-black text-purple-600 mt-1 font-tabular">
                  {channelCampaigns.reduce((acc, c) => acc + (c.readCount || 0), 0).toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-500 mt-0.5 block">Blue-Tick Read Rate</span>
              </div>
            )}

            {channel === 'SMS' && (
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">
                  Clicked / DLT Verified
                </span>
                <div className="text-2xl font-black text-purple-600 mt-1 font-tabular">
                  {channelCampaigns.reduce((acc, c) => acc + (c.readCount || 0), 0).toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-500 mt-0.5 block">96.9% DLT Delivery</span>
              </div>
            )}

            {channel === 'AI_VOICE' && (
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">
                  Calls Answered • Avg Dur
                </span>
                <div className="text-2xl font-black text-purple-600 mt-1 font-tabular">
                  {channelCampaigns.reduce((acc, c) => acc + (c.answeredCount || 0), 0).toLocaleString()}{' '}
                  <span className="text-sm font-bold text-slate-500">• 41s</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-0.5 block">79.6% Pickup Rate</span>
              </div>
            )}

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                {channel === 'AI_VOICE' ? 'Busy / Unanswered' : 'Failed / Undelivered'}
              </span>
              <div className="text-2xl font-black text-rose-600 mt-1 font-tabular">
                {channelCampaigns.reduce((acc, c) => acc + (c.failedCount || 0), 0).toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 mt-0.5 block">Auto-Retry Tracked</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block">
                Active Automations
              </span>
              <div className="text-2xl font-black text-amber-600 mt-1 font-tabular">
                {channelAutomations.filter((a) => a.status === 'ACTIVE').length}
              </div>
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                of {channelAutomations.length} Rules Configured
              </span>
            </div>
          </div>

          {/* Quick Launch Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm border border-blue-800/40">
            <div>
              <h3 className="text-base font-black">
                {channel === 'WHATSAPP'
                  ? 'WhatsApp Business Cloud Quick Launch'
                  : channel === 'SMS'
                  ? 'TRAI DLT SMS Gateway Quick Launch'
                  : 'AI Voice Cloned Speech Outbound Quick Launch'}
              </h3>
              <p className="text-xs text-blue-200/90 max-w-2xl mt-0.5">
                {channel === 'WHATSAPP'
                  ? 'Target verified voters across booths #101–#108 with Meta-approved templates, dynamic voter slips, and real-time reply buttons.'
                  : channel === 'SMS'
                  ? 'Broadcast transactional or promotional DLT-registered SMS with Unicode Marathi/Hindi counting and instant shortlink analytics.'
                  : 'Launch personalized TTS Marathi voice calls or pre-recorded candidate audio with live DTMF keypad tracking.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  setCreateStep(1);
                  onChangeSubTab('CREATE');
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 shadow-sm inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-blue-600" />
                <span>+ Quick Campaign Wizard</span>
              </button>
              <button
                onClick={() => onChangeSubTab('INDIVIDUAL')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-700/80 hover:bg-blue-600 border border-blue-400/40"
              >
                1-on-1 Individual Comms
              </button>
            </div>
          </div>

          {/* Active and Past Campaigns Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Active & Past {channelLabel} Campaigns
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Complete campaign execution ledger for the {channelLabel} channel.
                </p>
              </div>
              <button
                onClick={() => onChangeSubTab('LIVE')}
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                <span>Open Live Queue</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 px-3">Campaign Name</th>
                    <th className="py-2.5 px-3">Campaign Type</th>
                    <th className="py-2.5 px-3">Target Audience</th>
                    <th className="py-2.5 px-3">
                      {channel === 'SMS' ? 'DLT Delivered' : channel === 'AI_VOICE' ? 'Calls Connected' : 'Delivered'}
                    </th>
                    <th className="py-2.5 px-3">
                      {channel === 'SMS'
                        ? 'Clicked / CTR'
                        : channel === 'AI_VOICE'
                        ? 'Answered / Avg Dur.'
                        : 'Read'}
                    </th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {channelCampaigns.map((camp) => (
                    <tr key={camp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">{camp.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{camp.scheduledTime}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        {camp.campaignType || 'General Outreach'}
                      </td>
                      <td className="py-3 px-3 max-w-xs">
                        <div className="truncate font-semibold text-slate-800 dark:text-slate-200">
                          {camp.targetAudience}
                        </div>
                        <div className="text-[10px] text-slate-400 font-tabular">
                          {camp.recipientCount.toLocaleString()} Contacts
                        </div>
                      </td>
                      <td className="py-3 px-3 font-bold text-blue-600 font-tabular">
                        {camp.deliveredCount.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 font-bold text-purple-600 font-tabular">
                        {channel === 'AI_VOICE'
                          ? `${(camp.answeredCount || camp.deliveredCount).toLocaleString()} (${
                              camp.callDurationSeconds || 38
                            }s)`
                          : camp.readCount.toLocaleString()}
                      </td>
                      <td className="py-3 px-3">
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
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {camp.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => onSelectCampaignDetail(camp)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                        >
                          Details
                        </button>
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
      {/* SUB-SECTION 3.2: LIVE CAMPAIGNS                                     */}
      {/* =================================================================== */}
      {subTab === 'LIVE' && (
        <div className="space-y-5 animate-fade-in">
          {/* Live Gateway & Queue Telemetry Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {channel === 'WHATSAPP' && (
              <>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Meta Cloud API Throughput</span>
                  <div className="text-xl font-black text-blue-600 mt-1">1,250 msgs / min</div>
                  <span className="text-[11px] text-emerald-600 font-semibold">Tier-3 Green Quality Rating</span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Live Retry Queue</span>
                  <div className="text-xl font-black text-amber-600 mt-1">
                    {channelCampaigns.reduce((acc, c) => acc + (c.failedCount || 0), 0)} queued
                  </div>
                  <span className="text-[11px] text-slate-500">Auto exponential backoff enabled</span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Active Running Streams</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    {channelCampaigns.filter((c) => c.status === 'RUNNING').length} Active Broadcast(s)
                  </div>
                  <span className="text-[11px] text-slate-500">Real-time webhook sync active</span>
                </div>
              </>
            )}

            {channel === 'SMS' && (
              <>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Live DLT Gateway Queue</span>
                  <div className="text-xl font-black text-blue-600 mt-1">4,820 SMS Queued</div>
                  <span className="text-[11px] text-emerald-600 font-semibold">TRAI DLT Latency: 1.8s avg</span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Batch Delivery Progress</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    {smsBatchSize.toLocaleString()} SMS / batch
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    {[1000, 2500, 5000].map((sz) => (
                      <button
                        key={sz}
                        onClick={() => {
                          setSmsBatchSize(sz);
                          showToast(`SMS DLT batch size set to ${sz.toLocaleString()} / batch.`, 'info');
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          smsBatchSize === sz
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Operator Link Status</span>
                  <div className="text-xl font-black text-emerald-600 mt-1">Jio / Airtel / Vi Live</div>
                  <span className="text-[11px] text-slate-500">97.2% DLT scrubbing pass rate</span>
                </div>
              </>
            )}

            {channel === 'AI_VOICE' && (
              <>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Active Concurrent Call Lines</span>
                  <div className="text-xl font-black text-purple-600 mt-1">{voiceConcurrentLines} / 50 Lines</div>
                  <div className="flex items-center gap-1.5 mt-1">
                    {[15, 30, 48, 50].map((lines) => (
                      <button
                        key={lines}
                        onClick={() => {
                          setVoiceConcurrentLines(lines);
                          showToast(`Allocated ${lines} concurrent SIP call channels.`, 'info');
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          voiceConcurrentLines === lines
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {lines}L
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Live Call Pickup Rate</span>
                  <div className="text-xl font-black text-emerald-600 mt-1">79.6% Answered</div>
                  <span className="text-[11px] text-slate-500">Avg listen duration: 41 seconds</span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">TTS Speech Engine</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white mt-1">Marathi HD Neural</div>
                  <span className="text-[11px] text-slate-500">Real-time DTMF listener active</span>
                </div>
              </>
            )}
          </div>

          {/* Per-Campaign Real-Time Progress Cards */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Live & Queued {channelLabel} Broadcast Monitor
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Control delivery speed, pause/resume queues, stop broadcasts, and process failure retries.
                </p>
              </div>
              <button
                onClick={() => onChangeSubTab('CREATE')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Launch New</span>
              </button>
            </div>

            <div className="space-y-4">
              {channelCampaigns.map((camp) => {
                const total = Math.max(1, camp.recipientCount);
                const sent = Math.min(total, camp.deliveredCount + (camp.failedCount || 0));
                const pending = Math.max(0, total - sent);
                const pct = Math.min(100, Math.round((sent / total) * 100));
                const throttle = waThrottleRate[camp.id] || 500;

                return (
                  <div
                    key={camp.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">{camp.name}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              camp.status === 'RUNNING'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : camp.status === 'PAUSED'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : camp.status === 'CANCELLED'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {camp.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Audience: {camp.targetAudience} • Scheduled: {camp.scheduledTime}
                        </p>
                      </div>

                      {/* Controls */}
                      <div className="flex flex-wrap items-center gap-2">
                        {channel === 'WHATSAPP' && (
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]">
                            <Gauge className="w-3.5 h-3.5 text-blue-600" />
                            <span className="text-slate-500 font-semibold">Throttle:</span>
                            <select
                              value={throttle}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setWaThrottleRate((prev) => ({ ...prev, [camp.id]: val }));
                                showToast(`Throttle speed updated to ${val} msgs/min.`, 'info');
                              }}
                              className="bg-transparent font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
                            >
                              <option value={250}>250 / min</option>
                              <option value={500}>500 / min</option>
                              <option value={1000}>1,000 / min</option>
                              <option value={2500}>2,500 / min</option>
                            </select>
                          </div>
                        )}

                        {camp.status !== 'COMPLETED' && camp.status !== 'CANCELLED' && (
                          <>
                            <button
                              onClick={() => handlePauseResumeCampaign(camp)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 inline-flex items-center gap-1"
                            >
                              {camp.status === 'RUNNING' ? (
                                <>
                                  <Pause className="w-3.5 h-3.5 text-amber-600" />
                                  <span>Pause</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Resume</span>
                                </>
                              )}
                            </button>

                            <button
                              onClick={() => handleCancelCampaign(camp)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-100 inline-flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>{channel === 'AI_VOICE' ? 'Stop' : 'Cancel'}</span>
                            </button>
                          </>
                        )}

                        {(camp.failedCount || 0) > 0 && (
                          <button
                            onClick={() => handleRetryFailed(camp)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-100 inline-flex items-center gap-1"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Retry Failed ({camp.failedCount})</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                        <span className="text-slate-600 dark:text-slate-400">Batch Completion</span>
                        <span className="font-mono font-bold text-blue-600">{pct}%</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            camp.status === 'PAUSED'
                              ? 'bg-amber-500'
                              : camp.status === 'CANCELLED'
                              ? 'bg-rose-500'
                              : 'bg-blue-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Counters Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs pt-1">
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Sent</span>
                        <span className="font-black text-slate-900 dark:text-white font-tabular">{sent.toLocaleString()}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] uppercase font-bold text-amber-600 block">Pending</span>
                        <span className="font-black text-amber-600 font-tabular">{pending.toLocaleString()}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] uppercase font-bold text-blue-600 block">
                          {channel === 'AI_VOICE' ? 'Connected' : 'Delivered'}
                        </span>
                        <span className="font-black text-blue-600 font-tabular">{camp.deliveredCount.toLocaleString()}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] uppercase font-bold text-purple-600 block">
                          {channel === 'SMS' ? 'Clicked' : channel === 'AI_VOICE' ? 'Answered' : 'Read'}
                        </span>
                        <span className="font-black text-purple-600 font-tabular">
                          {(channel === 'AI_VOICE' ? camp.answeredCount || camp.deliveredCount : camp.readCount).toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] uppercase font-bold text-rose-600 block">Retry / Failed</span>
                        <span className="font-black text-rose-600 font-tabular">{camp.failedCount || 0}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-SECTION 3.3: CREATE CAMPAIGN (4-Step Interactive Wizard)        */}
      {/* =================================================================== */}
      {subTab === 'CREATE' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6 animate-fade-in">
          {/* Stepper Header */}
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Create {channelLabel} Campaign
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  4-Step guided setup for {channelLabel} audience targeting, dynamic template mapping, and scheduled execution.
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 self-start">
                Step {createStep} of 4
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { num: 1, title: '1. Campaign Info' },
                { num: 2, title: '2. Audience Selection' },
                { num: 3, title: '3. Template & Variables' },
                { num: 4, title: '4. Scheduling & Test' }
              ].map((s) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setCreateStep(s.num as 1 | 2 | 3 | 4)}
                  className={`p-2.5 rounded-xl text-xs font-bold border text-left transition ${
                    createStep === s.num
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : createStep > s.num
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>

          {/* STEP 1: CAMPAIGN INFORMATION */}
          {createStep === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Campaign Name *
                </label>
                <input
                  type="text"
                  placeholder={`e.g. Kothrud Polling Booth ${channelLabel} Outreach`}
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  className="w-full max-w-xl px-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Campaign Objective *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {(
                    [
                      { id: 'Voter Slip Sharing', desc: 'Dispatch booth details, serial no. & polling map' },
                      { id: 'Rally Invite', desc: 'Sabha, padayatra & public meeting invitations' },
                      { id: 'Manifesto', desc: 'Share ward development promises & vision card' },
                      { id: 'Festival Greeting', desc: 'Cultural, community & auspicious wishes' }
                    ] as const
                  ).map((obj) => (
                    <div
                      key={obj.id}
                      onClick={() => setCampObjective(obj.id)}
                      className={`cursor-pointer p-4 rounded-2xl border transition ${
                        campObjective === obj.id
                          ? 'bg-blue-50/80 dark:bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/20'
                          : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-900 dark:text-white">{obj.id}</div>
                      <p className="text-[11px] text-slate-500 mt-1">{obj.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {channel === 'SMS' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Approved DLT Sender ID
                    </label>
                    <select
                      value={smsSenderId}
                      onChange={(e) => setSmsSenderId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                    >
                      <option value="VIKPAT">VIKPAT (Candidate Office)</option>
                      <option value="RAJTNT">RAJTNT (Rajtantra Portal)</option>
                      <option value="INDATA">INDATA (Voter Helpline)</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: AUDIENCE SELECTION */}
          {createStep === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Prabhaag / Ward
                  </label>
                  <select
                    value={audPrabhaag}
                    onChange={(e) => setAudPrabhaag(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    <option value="ALL">All Prabhaags / Wards</option>
                    <option value="Prabhaag 12 - Kothrud West">Prabhaag 12 - Kothrud West</option>
                    <option value="Prabhaag 13 - Erandwane">Prabhaag 13 - Erandwane</option>
                    <option value="Prabhaag 14 - Shivajinagar">Prabhaag 14 - Shivajinagar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Political Interest
                  </label>
                  <select
                    value={audInterest}
                    onChange={(e) => setAudInterest(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    <option value="ALL">All Voters</option>
                    <option value="STRONG_SUPPORTER">Strong Supporter</option>
                    <option value="SUPPORTER">Supporter</option>
                    <option value="NEUTRAL">Neutral / Swing Voter</option>
                    <option value="UNDECIDED">Undecided</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Welfare Schemes
                  </label>
                  <select
                    value={audWelfareScheme}
                    onChange={(e) => setAudWelfareScheme(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    <option value="ALL">All Schemes</option>
                    <option value="Ladki Bahin Yojana">Ladki Bahin Yojana</option>
                    <option value="Ayushman Bharat">Ayushman Bharat</option>
                    <option value="PM Awas Yojana">PM Awas Yojana</option>
                    <option value="Jan Arogya Yojana">Jan Arogya Yojana</option>
                  </select>
                </div>
              </div>

              {/* Polling Booths (#101–#108) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Polling Booths (#101–#108)
                  </label>
                  <div className="flex gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setAudBooths(MOCK_BOOTHS.map((b) => b.boothNumber))}
                      className="text-blue-600 font-bold hover:underline"
                    >
                      Select All 8
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => setAudBooths([])}
                      className="text-slate-500 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {MOCK_BOOTHS.map((b) => {
                    const checked = audBooths.includes(b.boothNumber);
                    return (
                      <button
                        type="button"
                        key={b.boothNumber}
                        onClick={() =>
                          setAudBooths((prev) =>
                            checked
                              ? prev.filter((x) => x !== b.boothNumber)
                              : [...prev, b.boothNumber]
                          )
                        }
                        className={`p-2.5 rounded-xl border text-left text-xs transition ${
                          checked
                            ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 font-bold text-blue-900 dark:text-blue-200'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>Booth #{b.boothNumber}</span>
                          {checked && <Check className="w-3.5 h-3.5 text-blue-600" />}
                        </div>
                        <span className="text-[10px] text-slate-400 block truncate">{b.locality}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Tags & CSV Upload */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Custom Tags
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Women Voters',
                      'Youth 18-25',
                      'Senior Citizens 60+',
                      'First-Time Voters',
                      'Society Presidents'
                    ].map((tag) => {
                      const active = audTags.includes(tag);
                      return (
                        <button
                          type="button"
                          key={tag}
                          onClick={() =>
                            setAudTags((prev) =>
                              active ? prev.filter((t) => t !== tag) : [...prev, tag]
                            )
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                            active
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    CSV Upload (Optional Custom Contact List)
                  </label>
                  <div className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between gap-3">
                    <div className="text-xs">
                      {csvFileName ? (
                        <span className="font-bold text-emerald-600">
                          {csvFileName} ({csvRowCount.toLocaleString()} contacts loaded)
                        </span>
                      ) : (
                        <span className="text-slate-500">Upload .CSV with Name, Mobile, Booth_No columns</span>
                      )}
                    </div>
                    <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-blue-600 hover:bg-slate-100 shrink-0 inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload CSV</span>
                      <input
                        type="file"
                        accept=".csv"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setCsvFileName(file.name);
                            setCsvRowCount(2840);
                            showToast(`Parsed "${file.name}" — 2,840 valid contacts ready.`, 'success');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Estimated Reach Summary */}
              <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  Target Audience Reach: <strong className="text-blue-700 dark:text-blue-300">{estimatedRecipients.toLocaleString()} verified contacts</strong>
                </span>
                <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                  Est. Cost: {estimatedCreditsRequired.toLocaleString()} credits
                </span>
              </div>
            </div>
          )}

          {/* STEP 3: TEMPLATE & VARIABLES (CHANNEL SPECIFIC) */}
          {createStep === 3 && (
            <div className="space-y-5">
              {/* WHATSAPP STEP 3 */}
              {channel === 'WHATSAPP' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Select Approved WhatsApp Template
                      </label>
                      <select
                        value={selectedTemplate?.id || ''}
                        onChange={(e) => setSelectedTemplateId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                      >
                        {channelTemplates
                          .filter((t) => t.status === 'APPROVED')
                          .map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name} ({t.waCategory})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="space-y-2.5">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Dynamic Variable Mapping
                      </label>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 block mb-1">{'{{1}}'} Field</span>
                          <input
                            type="text"
                            value={varVoterName}
                            onChange={(e) => setVarVoterName(e.target.value)}
                            className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 block mb-1">{'{{2}}'} Field</span>
                          <input
                            type="text"
                            value={varBoothNo}
                            onChange={(e) => setVarBoothNo(e.target.value)}
                            className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 block mb-1">{'{{3}}'} Field</span>
                          <input
                            type="text"
                            value={varSerialNo}
                            onChange={(e) => setVarSerialNo(e.target.value)}
                            className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Attach Voter Slip PDF or Image
                      </label>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {[
                          { id: 'VOTER_SLIP_PDF', label: 'Voter Slip PDF' },
                          { id: 'RALLY_IMAGE', label: 'Campaign Image' },
                          { id: 'NONE', label: 'Text Only' }
                        ].map((att) => (
                          <button
                            type="button"
                            key={att.id}
                            onClick={() => setWaAttachment(att.id as any)}
                            className={`p-2.5 rounded-xl border font-bold text-center transition ${
                              waAttachment === att.id
                                ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {att.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Live WhatsApp Preview */}
                  <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Live WhatsApp Message Preview
                    </span>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5 text-xs">
                      {waAttachment !== 'NONE' && (
                        <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center gap-2 text-blue-700 dark:text-blue-300 font-bold">
                          {waAttachment === 'VOTER_SLIP_PDF' ? (
                            <FileText className="w-4 h-4" />
                          ) : (
                            <ImageIcon className="w-4 h-4" />
                          )}
                          <span>
                            {waAttachment === 'VOTER_SLIP_PDF'
                              ? 'Digital_Voter_Slip_{{Booth_No}}.pdf'
                              : 'Campaign_Banner_HD.png'}
                          </span>
                        </div>
                      )}
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                        {(selectedTemplate?.content || '')
                          .replace('{{1}}', varVoterName)
                          .replace('{{2}}', varBoothNo)
                          .replace('{{3}}', varSerialNo)}
                      </p>
                      {selectedTemplate?.quickReplies && (
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                          {selectedTemplate.quickReplies.map((qr) => (
                            <span
                              key={qr}
                              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 text-blue-600 font-bold text-[11px] border border-slate-200 dark:border-slate-700"
                            >
                              {qr}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* SMS STEP 3 */}
              {channel === 'SMS' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          DLT Template ID Selection
                        </label>
                        <select
                          value={smsDltId}
                          onChange={(e) => {
                            setSmsDltId(e.target.value);
                            const match = channelTemplates.find((t) => t.dltTemplateId === e.target.value);
                            if (match) setSmsBody(match.content);
                          }}
                          className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
                        >
                          {channelTemplates.map((t) => (
                            <option key={t.id} value={t.dltTemplateId || t.id}>
                              {t.dltTemplateId} — {t.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Sender ID Selection
                        </label>
                        <select
                          value={smsSenderId}
                          onChange={(e) => setSmsSenderId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
                        >
                          <option value="VIKPAT">VIKPAT</option>
                          <option value="RAJTNT">RAJTNT</option>
                          <option value="INDATA">INDATA</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          SMS Body (Supports English & Marathi/Hindi Unicode)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setSmsBody(
                              'नमस्कार {{Voter_Name}} जी, तुमचे मतदान केंद्र बूथ #{{Booth_No}} (अनुक्रमांक {{Serial_No}}) आहे. मतदान करा!'
                            )
                          }
                          className="text-[11px] font-bold text-blue-600 hover:underline"
                        >
                          Load Marathi Sample
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={smsBody}
                        onChange={(e) => setSmsBody(e.target.value)}
                        className="w-full p-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex items-center justify-between mt-1.5 text-[11px]">
                        <span className="font-semibold text-slate-500">
                          Encoding:{' '}
                          <strong className={smsAnalysis.hasUnicode ? 'text-purple-600' : 'text-blue-600'}>
                            {smsAnalysis.hasUnicode ? 'Unicode (Marathi/Hindi — 70 chars/SMS)' : 'GSM-7 ASCII (160 chars/SMS)'}
                          </strong>
                        </span>
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                          {smsAnalysis.len} chars • {smsAnalysis.segments} SMS credit(s)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Handset SMS Render Preview ({smsSenderId})
                    </span>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                      <div className="text-[10px] font-mono text-slate-400">
                        AD-{smsSenderId} • DLT ID: {smsDltId}
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{smsBody}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* AI VOICE STEP 3 */}
              {channel === 'AI_VOICE' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Audio Source Mode
                      </label>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setVoiceMode('DYNAMIC_TTS')}
                          className={`p-3 rounded-xl border font-bold text-left ${
                            voiceMode === 'DYNAMIC_TTS'
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          Dynamic AI Voice Script (TTS)
                          <span className="block text-[10px] font-normal text-slate-500 mt-0.5">
                            Speaks {'{{Voter_Name}}'} & {'{{Booth_No}}'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setVoiceMode('PRE_RECORDED')}
                          className={`p-3 rounded-xl border font-bold text-left ${
                            voiceMode === 'PRE_RECORDED'
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          Pre-Recorded Candidate Audio
                          <span className="block text-[10px] font-normal text-slate-500 mt-0.5">
                            Studio MP3 / WAV broadcast
                          </span>
                        </button>
                      </div>
                    </div>

                    {voiceMode === 'PRE_RECORDED' ? (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Select Candidate Studio Recording
                        </label>
                        <select className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold">
                          <option>Vikram_Patil_Studio_Appeal_Marathi.mp3 (45s)</option>
                          <option>Election_Morning_Booth_Appeal.wav (32s)</option>
                        </select>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Dynamic AI TTS Script
                          </label>
                          <div className="flex gap-1.5 text-[10px]">
                            <button
                              type="button"
                              onClick={() => setVoiceScript((p) => p + ' {{Voter_Name}}')}
                              className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold"
                            >
                              + {'{{Voter_Name}}'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setVoiceScript((p) => p + ' {{Booth_No}}')}
                              className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold"
                            >
                              + {'{{Booth_No}}'}
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={4}
                          value={voiceScript}
                          onChange={(e) => setVoiceScript(e.target.value)}
                          className="w-full p-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </div>
                    )}
                  </div>

                  {/* Retry Rules + Audio Preview */}
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        Retry Rules for Unanswered / Busy Calls
                      </span>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                            Max Auto-Retries
                          </label>
                          <select
                            value={voiceMaxRetries}
                            onChange={(e) => setVoiceMaxRetries(Number(e.target.value))}
                            className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                          >
                            <option value={0}>No Retry (1 Attempt)</option>
                            <option value={1}>1 Retry</option>
                            <option value={2}>2 Retries</option>
                            <option value={3}>3 Retries</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                            Retry Interval
                          </label>
                          <select
                            value={voiceRetryDelay}
                            onChange={(e) => setVoiceRetryDelay(e.target.value)}
                            className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                          >
                            <option value="15 min">After 15 minutes</option>
                            <option value="30 min">After 30 minutes</option>
                            <option value="1 hr">After 1 hour</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-purple-900 dark:text-purple-200 block">
                          Sample Audio Synthesis Preview
                        </span>
                        <span className="text-[11px] text-purple-700 dark:text-purple-400">
                          {voicePreviewPlaying ? 'Playing Marathi neural sample...' : 'Test voice pronunciation before launch'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setVoicePreviewPlaying(!voicePreviewPlaying);
                          showToast(
                            voicePreviewPlaying ? 'Audio preview stopped.' : 'Playing Marathi TTS voice preview.',
                            'info'
                          );
                        }}
                        className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        {voicePreviewPlaying ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{voicePreviewPlaying ? 'Stop' : 'Preview Audio'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: SCHEDULING & TEST SEND */}
          {createStep === 4 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  onClick={() => setScheduleType('NOW')}
                  className={`cursor-pointer p-4 rounded-2xl border transition ${
                    scheduleType === 'NOW'
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Send className="w-4 h-4 text-blue-600" />
                    <span>Send Immediately</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Starts dispatching immediately via Live Campaigns queue upon launch.
                  </p>
                </div>

                <div
                  onClick={() => setScheduleType('SCHEDULED')}
                  className={`cursor-pointer p-4 rounded-2xl border transition ${
                    scheduleType === 'SCHEDULED'
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <span>Schedule Date & Time</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Queue broadcast for a future polling window or festival morning slot.
                  </p>
                </div>
              </div>

              {scheduleType === 'SCHEDULED' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div>
                    <label className="block text-xs font-bold mb-1">Schedule Date</label>
                    <input
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="w-full p-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Schedule Time</label>
                    <input
                      type="time"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className="w-full p-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* Test Send to Candidate Registered Number */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    Test Send to Candidate&apos;s Registered Number
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Dispatch a single live preview ({channelLabel}) to Adv. Vikram Patil ({testPhone}) before bulk launch.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      `Test ${channelLabel} dispatched to Candidate registered phone ${testPhone}.`,
                      'success'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-xs font-bold text-blue-600 shrink-0 inline-flex items-center gap-1.5 shadow-2xs"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Send Test to {testPhone}</span>
                </button>
              </div>

              {/* Cost Audit Summary */}
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Channel</span>
                  <span className="font-black text-slate-900 dark:text-white">{channelLabel}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Objective</span>
                  <span className="font-bold text-slate-900 dark:text-white">{campObjective}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Audience Reach</span>
                  <span className="font-black text-blue-600">{estimatedRecipients.toLocaleString()} Electors</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Credits Deducted</span>
                  <span className="font-black text-amber-600">{estimatedCreditsRequired.toLocaleString()} Credits</span>
                </div>
              </div>
            </div>
          )}

          {/* Wizard Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              disabled={createStep === 1}
              onClick={() => setCreateStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 disabled:opacity-40"
            >
              Previous Step
            </button>

            {createStep < 4 ? (
              <button
                type="button"
                onClick={() => setCreateStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1.5 shadow-xs"
              >
                <span>Next Step</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLaunchCreatedCampaign}
                className="px-5 py-2.5 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1.5 shadow-sm"
              >
                <Send className="w-4 h-4" />
                <span>{scheduleType === 'NOW' ? 'Launch Live Campaign' : 'Schedule Campaign'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-SECTION 3.4: INDIVIDUAL COMMS                                   */}
      {/* =================================================================== */}
      {subTab === 'INDIVIDUAL' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5 animate-fade-in">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>Individual 1-on-1 Voter Communication ({channelLabel})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Search any elector by Name, EPIC ID, or Mobile Number and dispatch direct {channelLabel} outreach with full interaction history.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Voter Directory Selector (5 cols) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Voter Name, EPIC ID, or Mobile..."
                  value={indSearch}
                  onChange={(e) => setIndSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                {filteredVoters.map((v) => {
                  const isSel = selectedVoter.id === v.id;
                  return (
                    <div
                      key={v.id}
                      onClick={() => setSelectedVoter(v)}
                      className={`cursor-pointer p-3 rounded-xl border text-xs flex items-center justify-between transition ${
                        isSel
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 font-bold text-blue-900 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{v.fullName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {v.epicNumber} • {v.mobile} • Booth #{v.boothNumber}
                        </div>
                      </div>
                      {isSel && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 1-to-1 Action & History Panel (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Target Voter Banner */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-black text-slate-900 dark:text-white text-sm">{selectedVoter.fullName}</span>
                  <span className="text-slate-500 block">
                    EPIC: <strong className="font-mono">{selectedVoter.epicNumber}</strong> • Mobile:{' '}
                    <strong className="font-mono">{selectedVoter.mobile}</strong> • Booth #{selectedVoter.boothNumber}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {selectedVoter.politicalLeaning.replace('_', ' ')}
                </span>
              </div>

              {/* Channel Quick Tools */}
              {channel === 'WHATSAPP' && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIndWaAttachSlip(!indWaAttachSlip)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 ${
                      indWaAttachSlip
                        ? 'bg-blue-50 text-blue-700 border-blue-300'
                        : 'bg-white dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{indWaAttachSlip ? 'Voter Slip PDF Attached ✓' : '+ Attach Voter Slip PDF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIndWaIncludeMapPin(!indWaIncludeMapPin);
                      if (!indWaIncludeMapPin) {
                        setIndMessage((m) => m + ' Booth GPS: https://maps.eci.gov.in/booth-' + selectedVoter.boothNumber);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 ${
                      indWaIncludeMapPin
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : 'bg-white dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{indWaIncludeMapPin ? 'Booth Location Pin Added ✓' : '+ Booth Location Pin'}</span>
                  </button>
                </div>
              )}

              {/* Message / Script Box */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {channel === 'AI_VOICE' ? 'Personalized AI Voice Call Script (TTS)' : `${channelLabel} Message Composer`}
                  </label>
                  <span className="text-[10px] font-mono text-slate-400">
                    {indMessage.length} chars
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={indMessage}
                  onChange={(e) => setIndMessage(e.target.value)}
                  className="w-full p-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[11px] text-slate-500">
                    Cost: {channel === 'AI_VOICE' ? '2 Voice Credits' : '1 Credit'}
                  </span>
                  <button
                    type="button"
                    onClick={handleDispatchIndividual}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1.5 shadow-xs"
                  >
                    {channel === 'AI_VOICE' ? <PhoneCall className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
                    <span>
                      {channel === 'AI_VOICE'
                        ? `Trigger AI Call to ${selectedVoter.fullName}`
                        : `Send ${channelLabel} Now`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Individual History Log */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  Individual {channelLabel} History for {selectedVoter.fullName} ({voterCommsHistory.length})
                </span>
                {voterCommsHistory.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">
                    No prior {channelLabel} logs recorded for this elector yet. Dispatch above to log live.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {voterCommsHistory.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{item.timestamp}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {item.status} {item.callDuration ? `(${item.callDuration})` : ''}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{item.content}</p>
                        {item.attachment && (
                          <div className="text-[11px] text-blue-600 font-semibold flex items-center gap-1">
                            <Paperclip className="w-3 h-3" />
                            <span>{item.attachment}</span>
                          </div>
                        )}
                        {item.transcript && (
                          <div className="p-2 rounded-lg bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-purple-800 dark:text-purple-300">
                              <strong>Transcript:</strong> {item.transcript}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setIndCallPlayingId(indCallPlayingId === item.id ? null : item.id)
                              }
                              className="px-2 py-1 rounded-lg bg-purple-600 text-white text-[10px] font-bold shrink-0 inline-flex items-center gap-1"
                            >
                              {indCallPlayingId === item.id ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                              <span>{indCallPlayingId === item.id ? 'Pause' : 'Play'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-SECTION 3.5: AUTOMATED CAMPAIGNS                                */}
      {/* =================================================================== */}
      {subTab === 'AUTOMATED' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Repeat className="w-4 h-4 text-purple-600" />
                <span>Automated Event & Schedule Triggers ({channelLabel})</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {channel === 'SMS'
                  ? 'Event-driven DLT transactional & promotional triggers subject to TRAI scrubbing.'
                  : channel === 'AI_VOICE'
                  ? 'Automated voice call reminders for polling day turnout & voter assistance.'
                  : 'Event-driven WhatsApp triggers for survey voter slips, birthdays, reminders, and grievance tickets.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAutoModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Automation Rule</span>
            </button>
          </div>

          <div className="space-y-3">
            {channelAutomations.map((auto) => {
              const isOn = auto.status === 'ACTIVE';
              return (
                <div
                  key={auto.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{auto.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                        {auto.campaignType}
                      </span>
                      {auto.dltMode && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          DLT {auto.dltMode}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <strong>Trigger:</strong> {auto.trigger} • <strong>Audience:</strong> {auto.audience}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500">
                      &ldquo;{auto.templateSnippet}&rdquo;
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    <div className="grid grid-cols-2 gap-3 text-right text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Executions</span>
                        <span className="font-black text-blue-600 font-tabular">
                          {auto.executionCount.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Credits Used</span>
                        <span className="font-black text-amber-600 font-tabular">
                          {auto.creditsConsumed.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRunAutomationTest(auto)}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                    >
                      Run Test
                    </button>

                    {/* ON / OFF Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => onToggleAutomation(auto.id)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black border transition ${
                        isOn
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          isOn ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      <span>{isOn ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-SECTION 3.6: TEMPLATE LIBRARY                                   */}
      {/* =================================================================== */}
      {subTab === 'TEMPLATES' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {channel === 'WHATSAPP'
                  ? 'Meta-Approved WhatsApp Template Library'
                  : channel === 'SMS'
                  ? 'TRAI DLT-Approved SMS Template Library'
                  : 'Audio & AI Voice Script Library'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {channel === 'WHATSAPP'
                  ? 'Manage Utility, Marketing, and Voter Slip templates with header media, quick replies, and CTA buttons.'
                  : channel === 'SMS'
                  ? 'DLT-registered templates with official Template ID, Sender Header, and character length validation.'
                  : 'Upload MP3/WAV candidate voice recordings or author dynamic Marathi/Hindi TTS scripts.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsTemplateModalOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {channel === 'AI_VOICE' ? '+ Add Audio / TTS Script' : '+ Create New Template'}
              </span>
            </button>
          </div>

          {/* WhatsApp Category Filters */}
          {channel === 'WHATSAPP' && (
            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', 'Utility', 'Marketing', 'Voter Slip'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTplCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                    tplCategoryFilter === cat
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {cat === 'ALL' ? 'All Categories' : cat}
                </button>
              ))}
            </div>
          )}

          {/* Split Grid: Templates List/Table + Preview Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 space-y-3">
              {channel === 'SMS' ? (
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase text-slate-500">
                        <th className="py-2.5 px-3">Template Name</th>
                        <th className="py-2.5 px-3">DLT Template ID</th>
                        <th className="py-2.5 px-3">Header / Sender</th>
                        <th className="py-2.5 px-3">Length</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {visibleTemplates.map((tpl) => (
                        <tr
                          key={tpl.id}
                          onClick={() => setPreviewTemplateId(tpl.id)}
                          className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                            activePreviewTemplate?.id === tpl.id ? 'bg-blue-50/50 dark:bg-blue-950/30' : ''
                          }`}
                        >
                          <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{tpl.name}</td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                            {tpl.dltTemplateId}
                          </td>
                          <td className="py-3 px-3 font-mono font-bold text-blue-600">{tpl.senderId}</td>
                          <td className="py-3 px-3 font-tabular">{tpl.content.length} chars</td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                tpl.status === 'APPROVED'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : tpl.status === 'PENDING'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {tpl.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTemplateId(tpl.id);
                                setSmsBody(tpl.content);
                                setCreateStep(3);
                                onChangeSubTab('CREATE');
                              }}
                              className="text-blue-600 font-bold hover:underline"
                            >
                              Use
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {visibleTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      onClick={() => setPreviewTemplateId(tpl.id)}
                      className={`cursor-pointer p-4 rounded-2xl border transition flex flex-col justify-between space-y-3 ${
                        activePreviewTemplate?.id === tpl.id
                          ? 'bg-blue-50/50 dark:bg-blue-950/30 border-blue-500 shadow-xs'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {tpl.waCategory || tpl.voiceType || tpl.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              tpl.status === 'APPROVED'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : tpl.status === 'PENDING'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {tpl.status}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{tpl.name}</h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-3">
                          {tpl.content}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                        {channel === 'AI_VOICE' ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPlayingTemplateAudioId(
                                playingTemplateAudioId === tpl.id ? null : tpl.id
                              );
                              showToast(
                                playingTemplateAudioId === tpl.id
                                  ? 'Audio playback paused.'
                                  : `Playing audio preview for "${tpl.name}".`,
                                'info'
                              );
                            }}
                            className="font-bold text-purple-600 inline-flex items-center gap-1"
                          >
                            {playingTemplateAudioId === tpl.id ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            <span>{playingTemplateAudioId === tpl.id ? 'Pause' : 'Play Preview'}</span>
                          </button>
                        ) : (
                          <span className="text-slate-400 truncate max-w-[160px]">
                            Vars: {tpl.variables.join(', ')}
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={tpl.status === 'REJECTED'}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTemplateId(tpl.id);
                            if (channel === 'AI_VOICE') setVoiceScript(tpl.content);
                            setCreateStep(3);
                            onChangeSubTab('CREATE');
                          }}
                          className="font-bold text-blue-600 hover:underline disabled:opacity-40"
                        >
                          Use Template
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Template Preview Panel (4 cols) */}
            <div className="lg:col-span-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3 sticky top-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Template Preview Panel
                  </span>
                  {activePreviewTemplate && (
                    <span className="text-[10px] font-mono font-bold text-blue-600">
                      {activePreviewTemplate.id}
                    </span>
                  )}
                </div>

                {activePreviewTemplate ? (
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {activePreviewTemplate.name}
                    </div>

                    {activePreviewTemplate.headerMediaType &&
                      activePreviewTemplate.headerMediaType !== 'NONE' && (
                        <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-bold flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          <span className="truncate">
                            {activePreviewTemplate.headerMediaLabel || activePreviewTemplate.headerMediaType}
                          </span>
                        </div>
                      )}

                    {activePreviewTemplate.audioFileName && (
                      <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 font-bold flex items-center gap-2">
                        <Headphones className="w-4 h-4" />
                        <span className="truncate">{activePreviewTemplate.audioFileName}</span>
                      </div>
                    )}

                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
                      {activePreviewTemplate.content}
                    </p>

                    {activePreviewTemplate.quickReplies && activePreviewTemplate.quickReplies.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Quick Reply Buttons
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {activePreviewTemplate.quickReplies.map((q) => (
                            <span
                              key={q}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 font-bold text-[11px]"
                            >
                              {q}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {activePreviewTemplate.ctaButtons && activePreviewTemplate.ctaButtons.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Call-To-Action Buttons
                        </span>
                        {activePreviewTemplate.ctaButtons.map((cta) => (
                          <div
                            key={cta.label}
                            className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold text-center"
                          >
                            {cta.label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Select a template to preview.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-SECTION 3.7: STATISTICS & ANALYTICS                             */}
      {/* =================================================================== */}
      {subTab === 'STATS' && (
        <div className="space-y-5 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-5">
            {/* Header & Filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {channelLabel} Delivery Funnel, Cost & Failure Analytics
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Booth-wise breakdown, Prabhaag credit spend, and carrier diagnostic telemetry.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={statsDateRange}
                  onChange={(e) => setStatsDateRange(e.target.value as '7D' | '30D' | 'ALL')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="7D">Last 7 Days</option>
                  <option value="30D">Last 30 Days</option>
                  <option value="ALL">Full Campaign</option>
                </select>

                <select
                  value={statsBoothFilter}
                  onChange={(e) => setStatsBoothFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="ALL">All Booths (#101–#108)</option>
                  {MOCK_BOOTHS.map((b) => (
                    <option key={b.boothNumber} value={b.boothNumber.toString()}>
                      Booth #{b.boothNumber} ({b.locality})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleExportAnalyticsCsv}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Report CSV</span>
                </button>
              </div>
            </div>

            {/* Delivery Funnel Stages */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                {channel === 'WHATSAPP'
                  ? 'WhatsApp Conversion Funnel (Sent → Delivered → Read → Replied)'
                  : channel === 'SMS'
                  ? 'SMS DLT Funnel (Submitted → DLT Accepted → Delivered → Clicked)'
                  : 'AI Voice Call Pickup Funnel (Dialed → Connected → Answered → DTMF Action)'}
              </h4>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    label: channel === 'AI_VOICE' ? 'Total Dialed' : 'Total Sent',
                    value: analyticsSummary.sent,
                    pct: '100%',
                    color: 'border-slate-200 bg-slate-50/70 dark:bg-slate-800/50 text-slate-900 dark:text-white'
                  },
                  {
                    label: channel === 'SMS' ? 'DLT Delivered' : channel === 'AI_VOICE' ? 'Ringing / Connected' : 'Delivered',
                    value: analyticsSummary.delivered,
                    pct: `${Math.round((analyticsSummary.delivered / analyticsSummary.sent) * 100)}%`,
                    color: 'border-blue-200 bg-blue-50/60 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300'
                  },
                  {
                    label: channel === 'SMS' ? 'Link Clicked' : channel === 'AI_VOICE' ? 'Calls Answered' : 'Read / Opened',
                    value: analyticsSummary.engaged,
                    pct: `${Math.round((analyticsSummary.engaged / analyticsSummary.sent) * 100)}%`,
                    color: 'border-purple-200 bg-purple-50/60 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300'
                  },
                  {
                    label: channel === 'AI_VOICE' ? 'DTMF Responses' : 'Voter Replied',
                    value: analyticsSummary.repliedOrDtmf,
                    pct: `${Math.round((analyticsSummary.repliedOrDtmf / analyticsSummary.sent) * 100)}%`,
                    color: 'border-emerald-200 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                  }
                ].map((stage, idx) => (
                  <div key={idx} className={`p-4 rounded-2xl border ${stage.color}`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-80 block">
                      {stage.label}
                    </span>
                    <div className="flex items-baseline justify-between mt-1">
                      <span className="text-2xl font-black font-tabular">{stage.value.toLocaleString()}</span>
                      <span className="text-xs font-mono font-bold">{stage.pct}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Channel-Specific Listening Duration (AI Voice) + Failure Diagnostics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Left: Failure Diagnostics / DND & Operator Breakdown */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {channel === 'SMS'
                    ? 'DND & Operator Failure Breakdown'
                    : channel === 'AI_VOICE'
                    ? 'Busy & No Answer Diagnostics'
                    : 'WhatsApp Failure Diagnostics'}
                </h4>
                <div className="space-y-3">
                  {CHANNEL_FAILURE_DIAGNOSTICS[channel].map((diag) => (
                    <div key={diag.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{diag.label}</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {diag.count} ({diag.percent}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${diag.color}`} style={{ width: `${diag.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: AI Voice Listening Duration OR Prabhaag Cost & Credits */}
              {channel === 'AI_VOICE' ? (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Listening-Duration Distribution
                  </h4>
                  <div className="space-y-3">
                    {[
                      { label: 'Under 10 seconds (Early Hangup)', count: 1420, percent: 15, color: 'bg-amber-500' },
                      { label: '10 – 30 seconds (Partial Appeal)', count: 2940, percent: 31, color: 'bg-blue-500' },
                      { label: 'Full Audio (> 30s Completed)', count: 5320, percent: 54, color: 'bg-emerald-500' }
                    ].map((dur) => (
                      <div key={dur.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{dur.label}</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {dur.count.toLocaleString()} ({dur.percent}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div className={`h-full rounded-full ${dur.color}`} style={{ width: `${dur.percent}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Cost & Credit Consumption by Prabhaag
                  </h4>
                  <div className="space-y-2">
                    {PRABHAAG_COST_BREAKDOWN.map((p) => (
                      <div
                        key={p.prabhaag}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{p.prabhaag}</div>
                          <div className="text-[10px] text-slate-500">Booths: {p.booths}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-black text-blue-600 font-tabular">
                            {p.creditsUsed.toLocaleString()} credits
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">₹{p.costInr.toLocaleString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Booth-wise Delivery Analytics Table */}
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase text-slate-500">
                    <th className="py-2.5 px-3">Booth #</th>
                    <th className="py-2.5 px-3">Polling Station & Locality</th>
                    <th className="py-2.5 px-3">Targeted Voters</th>
                    <th className="py-2.5 px-3">Delivered</th>
                    <th className="py-2.5 px-3">
                      {channel === 'SMS' ? 'Clicked' : channel === 'AI_VOICE' ? 'Answered' : 'Read'}
                    </th>
                    <th className="py-2.5 px-3">Success Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {MOCK_BOOTHS.filter(
                    (b) => statsBoothFilter === 'ALL' || b.boothNumber.toString() === statsBoothFilter
                  ).map((b) => {
                    const deliv = Math.round(b.totalVoters * 0.94);
                    const eng = Math.round(deliv * (channel === 'AI_VOICE' ? 0.78 : 0.84));
                    return (
                      <tr key={b.boothNumber} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-mono font-bold text-blue-600">#{b.boothNumber}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-900 dark:text-white">{b.name}</div>
                          <div className="text-[10px] text-slate-500">{b.locality}</div>
                        </td>
                        <td className="py-2.5 px-3 font-tabular">{b.totalVoters.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-bold text-blue-600 font-tabular">{deliv.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-bold text-purple-600 font-tabular">{eng.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-emerald-600">94.0%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-SECTION 3.8: RESPONSES (Interactive Reply, Tag, Ticket, Interest) */}
      {/* =================================================================== */}
      {subTab === 'RESPONSES' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {channel === 'WHATSAPP'
                  ? 'WhatsApp Voter Replies, Interactive Buttons & Opt-Outs'
                  : channel === 'SMS'
                  ? 'Two-Way SMS Replies, Keywords & STOP Opt-Out Logs'
                  : 'AI Voice DTMF Keypad Responses & STT Summaries'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Take instant action on voter feedback: tag voters, update political leaning, raise civic tickets, or reply directly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search voter or message..."
                  value={respSearch}
                  onChange={(e) => setRespSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl text-xs font-bold">
                {(['ALL', 'NEW', 'ACTIONED', 'OPT_OUT'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setRespFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] ${
                      respFilter === f
                        ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {f === 'OPT_OUT' ? 'Opt-Outs / STOP' : f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filteredResponses.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">
                No {channelLabel} responses match the active filter.
              </div>
            ) : (
              filteredResponses.map((resp) => (
                <div
                  key={resp.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {resp.voterName}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {resp.mobile} • Booth #{resp.boothNumber}
                        </span>
                        {resp.interactiveButton && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                            Button: {resp.interactiveButton}
                          </span>
                        )}
                        {resp.smsKeyword && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 font-mono">
                            Keyword: {resp.smsKeyword}
                          </span>
                        )}
                        {resp.dtmfKey && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                            {resp.dtmfLabel}
                          </span>
                        )}
                        {resp.isOptOut && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            OPT-OUT / STOP
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            resp.responseStatus === 'ACTIONED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {resp.responseStatus}
                        </span>
                      </div>

                      <p className="text-xs text-slate-800 dark:text-slate-200 font-medium">
                        &ldquo;{resp.messageReceived}&rdquo;
                      </p>

                      {resp.transcriptSummary && (
                        <div className="p-2.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-900 dark:text-purple-200">
                          {resp.transcriptSummary} (Call Duration: {resp.callDuration})
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                        <span>Campaign: {resp.campaign}</span>
                        <span>•</span>
                        <span>{resp.receivedDate}</span>
                        {resp.appliedTags?.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-bold"
                          >
                            #{t}
                          </span>
                        ))}
                        {resp.politicalLeaning && (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold">
                            Interest: {resp.politicalLeaning}
                          </span>
                        )}
                        {resp.ticketCreatedId && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold font-mono">
                            Ticket: {resp.ticketCreatedId}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons: Tag Voter, Update Interest, Create Ticket, Reply Directly */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setTaggingRespId(taggingRespId === resp.id ? null : resp.id)}
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <Tag className="w-3 h-3 text-blue-600" />
                        <span>Tag Voter</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setInterestRespId(interestRespId === resp.id ? null : resp.id)}
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <Users className="w-3 h-3 text-purple-600" />
                        <span>Political Interest</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
                          onUpdateResponse(resp.id, {
                            ticketCreatedId: ticketId,
                            responseStatus: 'ACTIONED'
                          });
                          showToast(`Grievance Ticket ${ticketId} created for ${resp.voterName}.`, 'success');
                        }}
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <Ticket className="w-3 h-3 text-amber-600" />
                        <span>Create Ticket</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setReplyingToId(replyingToId === resp.id ? null : resp.id);
                          setQuickReplyText(
                            `Namaskar ${resp.voterName} ji, our Booth #${resp.boothNumber} coordinator has noted your message and will assist shortly.`
                          );
                        }}
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1"
                      >
                        <Reply className="w-3 h-3" />
                        <span>Reply Directly</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick Tag Selector */}
                  {taggingRespId === resp.id && (
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-600 dark:text-slate-300">Apply Tag:</span>
                      {['Confirmed Supporter', 'Transport Needed', 'Civic Issue', 'VIP / Influencer', 'Do Not Disturb'].map(
                        (t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              const current = resp.appliedTags || [];
                              const updated = current.includes(t) ? current : [...current, t];
                              onUpdateResponse(resp.id, {
                                appliedTags: updated,
                                responseStatus: 'ACTIONED'
                              });
                              setTaggingRespId(null);
                              showToast(`Tag "${t}" applied to ${resp.voterName}.`, 'success');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold hover:bg-blue-100"
                          >
                            + {t}
                          </button>
                        )
                      )}
                    </div>
                  )}

                  {/* Quick Political Interest Selector */}
                  {interestRespId === resp.id && (
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-600 dark:text-slate-300">Set Political Interest:</span>
                      {['STRONG_SUPPORTER', 'SUPPORTER', 'NEUTRAL', 'OPPOSITION'].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => {
                            onUpdateResponse(resp.id, {
                              politicalLeaning: lvl,
                              responseStatus: 'ACTIONED'
                            });
                            setInterestRespId(null);
                            showToast(`Updated ${resp.voterName} interest to ${lvl}.`, 'success');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 font-bold hover:bg-purple-100"
                        >
                          {lvl.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quick Inline Reply */}
                  {replyingToId === resp.id && (
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 flex flex-col sm:flex-row gap-2 text-xs">
                      <input
                        type="text"
                        value={quickReplyText}
                        onChange={(e) => setQuickReplyText(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateResponse(resp.id, { responseStatus: 'ACTIONED' });
                          onDeductCredits(channel, 1);
                          setReplyingToId(null);
                          showToast(`Direct ${channelLabel} reply sent to ${resp.voterName}.`, 'success');
                        }}
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shrink-0 inline-flex items-center gap-1"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Reply</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: CREATE AUTOMATION RULE                                       */}
      {/* =================================================================== */}
      {isAutoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                New {channelLabel} Automation Rule
              </h3>
              <button type="button" onClick={() => setIsAutoModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Rule Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Election-Day Afternoon Turnout Nudge"
                  value={newAutoName}
                  onChange={(e) => setNewAutoName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Event / Schedule Trigger</label>
                <input
                  type="text"
                  value={newAutoTrigger}
                  onChange={(e) => setNewAutoTrigger(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Target Segment</label>
                <input
                  type="text"
                  value={newAutoAudience}
                  onChange={(e) => setNewAutoAudience(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Message / Script Snippet</label>
                <textarea
                  rows={3}
                  value={newAutoSnippet}
                  onChange={(e) => setNewAutoSnippet(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAutoModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddAutomation({
                    id: `auto-${Date.now()}`,
                    name: newAutoName.trim() || `${channelLabel} Custom Trigger Rule`,
                    campaignType: 'Custom Automation',
                    channel,
                    trigger: newAutoTrigger,
                    audience: newAutoAudience,
                    lastExecution: 'Ready',
                    nextExecution: 'Active Listener',
                    status: 'ACTIVE',
                    executionCount: 0,
                    creditsConsumed: 0,
                    sentToday: 0,
                    failedCount: 0,
                    skippedCount: 0,
                    templateSnippet: newAutoSnippet,
                    dltMode: channel === 'SMS' ? 'Transactional' : undefined
                  });
                  setNewAutoName('');
                  setIsAutoModalOpen(false);
                  showToast('New automation rule saved and activated!', 'success');
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700"
              >
                Save & Activate Rule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: + CREATE NEW TEMPLATE / VOICE SCRIPT                         */}
      {/* =================================================================== */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Create New {channelLabel} {channel === 'AI_VOICE' ? 'Audio / TTS Script' : 'Template'}
              </h3>
              <button type="button" onClick={() => setIsTemplateModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Template / Script Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Booth 101 Afternoon Turnout Reminder"
                  value={tplFormName}
                  onChange={(e) => setTplFormName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              {channel === 'WHATSAPP' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold block mb-1">Category</label>
                    <select
                      value={tplFormWaCat}
                      onChange={(e) => setTplFormWaCat(e.target.value as WhatsAppTemplateCategory)}
                      className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                    >
                      <option value="Utility">Utility</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Voter Slip">Voter Slip</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Header Media</label>
                    <select
                      value={tplFormHeaderType}
                      onChange={(e) => setTplFormHeaderType(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                    >
                      <option value="NONE">None</option>
                      <option value="IMAGE">Image Banner</option>
                      <option value="DOCUMENT">Voter Slip PDF</option>
                    </select>
                  </div>
                </div>
              )}

              {channel === 'SMS' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold block mb-1">DLT Template ID</label>
                    <input
                      type="text"
                      value={tplFormDltId}
                      onChange={(e) => setTplFormDltId(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Sender Header ID</label>
                    <input
                      type="text"
                      value={tplFormSenderId}
                      onChange={(e) => setTplFormSenderId(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                    />
                  </div>
                </div>
              )}

              {channel === 'AI_VOICE' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTplFormVoiceType('DYNAMIC_TTS')}
                      className={`p-2 rounded-xl border font-bold ${
                        tplFormVoiceType === 'DYNAMIC_TTS'
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Dynamic TTS Script
                    </button>
                    <button
                      type="button"
                      onClick={() => setTplFormVoiceType('PRE_RECORDED')}
                      className={`p-2 rounded-xl border font-bold ${
                        tplFormVoiceType === 'PRE_RECORDED'
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Upload MP3 / WAV
                    </button>
                  </div>

                  {tplFormVoiceType === 'PRE_RECORDED' && (
                    <label className="cursor-pointer p-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-800">
                      <span>{tplFormAudioFile || 'Select .mp3 or .wav file...'}</span>
                      <span className="font-bold text-blue-600">Browse</span>
                      <input
                        type="file"
                        accept=".mp3,.wav"
                        className="hidden"
                        onChange={(e) => setTplFormAudioFile(e.target.files?.[0]?.name || 'Candidate_Speech.mp3')}
                      />
                    </label>
                  )}
                </div>
              )}

              <div>
                <label className="font-bold block mb-1">
                  Message Body / Script (Use {'{{1}}'} or {'{{Voter_Name}}'} variables)
                </label>
                <textarea
                  rows={3}
                  value={tplFormBody}
                  onChange={(e) => setTplFormBody(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              {channel === 'WHATSAPP' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold block mb-1">Quick Reply Button</label>
                    <input
                      type="text"
                      value={tplFormQuickReply}
                      onChange={(e) => setTplFormQuickReply(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">CTA Button Label</label>
                    <input
                      type="text"
                      value={tplFormCtaLabel}
                      onChange={(e) => setTplFormCtaLabel(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsTemplateModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const newTpl: WorkspaceTemplate = {
                    id: `tpl-${Date.now().toString().slice(-4)}`,
                    name: tplFormName.trim() || `New ${channelLabel} Template`,
                    channel,
                    status: 'PENDING',
                    category: channel === 'WHATSAPP' ? tplFormWaCat : 'Election Communication',
                    waCategory: channel === 'WHATSAPP' ? tplFormWaCat : undefined,
                    headerMediaType: channel === 'WHATSAPP' ? tplFormHeaderType : undefined,
                    content: tplFormBody,
                    variables: ['{{Voter_Name}}', '{{Booth_No}}'],
                    quickReplies:
                      channel === 'WHATSAPP' && tplFormQuickReply.trim()
                        ? [tplFormQuickReply.trim()]
                        : undefined,
                    ctaButtons:
                      channel === 'WHATSAPP' && tplFormCtaLabel.trim()
                        ? [{ label: tplFormCtaLabel.trim(), type: 'URL', value: 'https://maps.eci.gov.in' }]
                        : undefined,
                    dltTemplateId: channel === 'SMS' ? tplFormDltId : undefined,
                    senderId: channel === 'SMS' ? tplFormSenderId : undefined,
                    voiceType: channel === 'AI_VOICE' ? tplFormVoiceType : undefined,
                    audioFileName:
                      channel === 'AI_VOICE' && tplFormVoiceType === 'PRE_RECORDED'
                        ? tplFormAudioFile || 'Candidate_Speech.mp3'
                        : undefined
                  };
                  onAddTemplate(newTpl);
                  setPreviewTemplateId(newTpl.id);
                  setTplFormName('');
                  setIsTemplateModalOpen(false);
                  showToast(
                    `${channelLabel} template "${newTpl.name}" submitted for approval (Status: PENDING).`,
                    'success'
                  );
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700"
              >
                Submit Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
