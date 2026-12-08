import React, { useState, useMemo } from 'react';
import {
  Bell,
  Send,
  Users,
  UserCheck,
  Search,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  X,
  Smartphone
} from 'lucide-react';
import {
  CURRENT_ELECTION_CONTEXT,
  MOCK_KARYAKARTAS,
  MOCK_AUDIT_LOGS
} from '../../data/mockData';
import { AuditLog, Karyakarta } from '../../types';
import { useToast } from '../../components/common/Toast';

type TargetMode = 'ALL' | 'MULTI' | 'ONE_ON_ONE';
type IntentType = 'ORDER' | 'ANNOUNCEMENT' | 'REMINDER';
type ScreenShortcut =
  | 'None (Message Only)'
  | 'Open Voter Slip Delivery & Print'
  | 'Open Field Survey Entry'
  | 'Open Total Voters & Search'
  | 'Open Polling Day Mark Voted Counter';

interface RecipientReceipt {
  karyakartaId: string;
  karyakartaName: string;
  mobile: string;
  prabhaag: string;
  assignedBooth: number;
  status: 'PENDING' | 'SEEN' | 'ACKNOWLEDGED';
  timestampLabel: string;
}

interface SentNotificationRecord {
  id: string;
  sentAt: string;
  dateCategory: 'TODAY' | 'LAST_7_DAYS';
  intent: IntentType;
  targetMode: TargetMode;
  targetSummary: string;
  subject: string;
  body: string;
  shortcut: ScreenShortcut;
  requireAcknowledgment: boolean;
  deliveredCount: number;
  acknowledgedCount: number;
  totalRecipients: number;
  receipts: RecipientReceipt[];
}

const INTENT_META: Record<
  IntentType,
  { label: string; shortLabel: string; badgeClass: string; desc: string }
> = {
  ORDER: {
    label: 'Candidate Order / Instruction',
    shortLabel: 'Order / Instruction',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
    desc: 'Urgent field directive or task assignment'
  },
  ANNOUNCEMENT: {
    label: 'Campaign Announcement',
    shortLabel: 'Announcement',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800',
    desc: 'Rally, meeting, or schedule update'
  },
  REMINDER: {
    label: 'Booth / Slip Reminder',
    shortLabel: 'Reminder',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    desc: 'Targeted reminder for voter slip delivery or polling-day turnout'
  }
};

export const KaryakartaNotificationsView: React.FC = () => {
  const { showToast } = useToast();

  // Strict Candidate-Only Scoping: Active Karyakartas registered under this Candidate
  const activeKaryakartas: Karyakarta[] = useMemo(
    () => MOCK_KARYAKARTAS.filter((k) => k.status === 'APPROVED'),
    []
  );

  // Composer State
  const [targetMode, setTargetMode] = useState<TargetMode>('ALL');
  const [multiSearch, setMultiSearch] = useState<string>('');
  const [selectedKaryakartaIds, setSelectedKaryakartaIds] = useState<string[]>(() =>
    activeKaryakartas.slice(0, 2).map((k) => k.id)
  );
  const [oneOnOneSearch, setOneOnOneSearch] = useState<string>('');
  const [oneOnOneId, setOneOnOneId] = useState<string>(activeKaryakartas[0]?.id || '');

  const [intent, setIntent] = useState<IntentType>('ORDER');
  const [subject, setSubject] = useState<string>('');
  const [body, setBody] = useState<string>('');
  const [shortcut, setShortcut] = useState<ScreenShortcut>('Open Voter Slip Delivery & Print');
  const [requireAck, setRequireAck] = useState<boolean>(true);

  // Ledger Filter State
  const [ledgerSearch, setLedgerSearch] = useState<string>('');
  const [ledgerIntentFilter, setLedgerIntentFilter] = useState<'ALL' | IntentType>('ALL');
  const [ledgerModeFilter, setLedgerModeFilter] = useState<'ALL' | TargetMode>('ALL');
  const [ledgerDateFilter, setLedgerDateFilter] = useState<'ALL' | 'TODAY' | 'LAST_7_DAYS'>('ALL');

  // Receipt Slide-Over Drawer State
  const [selectedReceiptNotification, setSelectedReceiptNotification] =
    useState<SentNotificationRecord | null>(null);

  // Initial Sent Notifications Ledger
  const [sentNotifications, setSentNotifications] = useState<SentNotificationRecord[]>(() => {
    const receiptsAll: RecipientReceipt[] = activeKaryakartas.map((k, idx) => ({
      karyakartaId: k.id,
      karyakartaName: k.name,
      mobile: k.phone,
      prabhaag: k.prabhaag,
      assignedBooth: k.assignedBooth,
      status: idx % 3 === 0 ? 'ACKNOWLEDGED' : idx % 3 === 1 ? 'SEEN' : 'PENDING',
      timestampLabel:
        idx % 3 === 0
          ? 'Acknowledged at 10:14 AM'
          : idx % 3 === 1
          ? 'Seen at 10:08 AM'
          : 'Pending'
    }));

    return [
      {
        id: 'kn-102',
        sentAt: 'Today, 10:05 AM',
        dateCategory: 'TODAY',
        intent: 'ORDER',
        targetMode: 'ALL',
        targetSummary: `All Karyakartas (${activeKaryakartas.length})`,
        subject: 'Complete Booth #101–#108 Voter Slip Delivery by 6:00 PM',
        body: 'All Karyakartas must finish doorstep voter slip distribution before 6:00 PM today and mark households visited in the mobile app.',
        shortcut: 'Open Voter Slip Delivery & Print',
        requireAcknowledgment: true,
        deliveredCount: activeKaryakartas.length,
        acknowledgedCount: receiptsAll.filter((r) => r.status === 'ACKNOWLEDGED').length,
        totalRecipients: activeKaryakartas.length,
        receipts: receiptsAll
      },
      {
        id: 'kn-101',
        sentAt: 'Yesterday, 04:30 PM',
        dateCategory: 'LAST_7_DAYS',
        intent: 'ANNOUNCEMENT',
        targetMode: 'MULTI',
        targetSummary: 'Multi-Select (2)',
        subject: 'Prabhaag 12 Evening Strategy Coordination Briefing',
        body: 'Karyakartas assigned to Kothrud West booths please assemble at the campaign office at 7:00 PM for ward route review.',
        shortcut: 'None (Message Only)',
        requireAcknowledgment: false,
        deliveredCount: 2,
        acknowledgedCount: 2,
        totalRecipients: 2,
        receipts: activeKaryakartas.slice(0, 2).map((k) => ({
          karyakartaId: k.id,
          karyakartaName: k.name,
          mobile: k.phone,
          prabhaag: k.prabhaag,
          assignedBooth: k.assignedBooth,
          status: 'ACKNOWLEDGED',
          timestampLabel: 'Acknowledged at 04:42 PM'
        }))
      }
    ];
  });

  // Distinct Prabhaags for Quick-Select Filter Chips
  const distinctPrabhaags = useMemo(
    () => Array.from(new Set(activeKaryakartas.map((k) => k.prabhaag))),
    [activeKaryakartas]
  );

  // Filtered Multi-Select Checklist
  const filteredMultiKaryakartas = useMemo(() => {
    const q = multiSearch.trim().toLowerCase();
    if (!q) return activeKaryakartas;
    return activeKaryakartas.filter(
      (k) =>
        k.name.toLowerCase().includes(q) ||
        k.phone.toLowerCase().includes(q) ||
        k.prabhaag.toLowerCase().includes(q) ||
        String(k.assignedBooth).includes(q)
    );
  }, [activeKaryakartas, multiSearch]);

  // Filtered 1-on-1 Dropdown List
  const filteredOneOnOneList = useMemo(() => {
    const q = oneOnOneSearch.trim().toLowerCase();
    if (!q) return activeKaryakartas;
    return activeKaryakartas.filter(
      (k) =>
        k.name.toLowerCase().includes(q) ||
        k.phone.toLowerCase().includes(q) ||
        String(k.assignedBooth).includes(q)
    );
  }, [activeKaryakartas, oneOnOneSearch]);

  const selectedOneOnOneKaryakarta = useMemo(
    () => activeKaryakartas.find((k) => k.id === oneOnOneId) || activeKaryakartas[0],
    [activeKaryakartas, oneOnOneId]
  );

  // Target Summary Label & Recipient List
  const resolvedRecipients: Karyakarta[] = useMemo(() => {
    if (targetMode === 'ALL') return activeKaryakartas;
    if (targetMode === 'MULTI') {
      return activeKaryakartas.filter((k) => selectedKaryakartaIds.includes(k.id));
    }
    return selectedOneOnOneKaryakarta ? [selectedOneOnOneKaryakarta] : [];
  }, [targetMode, activeKaryakartas, selectedKaryakartaIds, selectedOneOnOneKaryakarta]);

  const targetSummaryText = useMemo(() => {
    if (targetMode === 'ALL') return `All My Karyakartas (${activeKaryakartas.length})`;
    if (targetMode === 'MULTI') return `Multi-Select (${resolvedRecipients.length})`;
    return selectedOneOnOneKaryakarta
      ? `1-on-1: ${selectedOneOnOneKaryakarta.name}`
      : '1-on-1 Karyakarta';
  }, [targetMode, activeKaryakartas.length, resolvedRecipients.length, selectedOneOnOneKaryakarta]);

  const handleIntentChange = (nextIntent: IntentType) => {
    setIntent(nextIntent);
    if (nextIntent === 'ORDER') {
      setRequireAck(true);
    }
  };

  const handleSelectByPrabhaag = (prabhaagName: string) => {
    const matchingIds = activeKaryakartas
      .filter((k) => k.prabhaag === prabhaagName)
      .map((k) => k.id);
    setSelectedKaryakartaIds((prev) => Array.from(new Set([...prev, ...matchingIds])));
  };

  const handleSelectBoothRange101To104 = () => {
    const matchingIds = activeKaryakartas
      .filter((k) => k.assignedBooth >= 101 && k.assignedBooth <= 104)
      .map((k) => k.id);
    setSelectedKaryakartaIds((prev) => Array.from(new Set([...prev, ...matchingIds])));
  };

  const handleSendInAppNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedRecipients.length === 0) {
      showToast('Select at least one Active Karyakarta recipient.', 'error');
      return;
    }
    if (!subject.trim() || !body.trim()) {
      showToast('Please enter both a Subject/Headline and Message Body.', 'error');
      return;
    }

    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newReceipts: RecipientReceipt[] = resolvedRecipients.map((k) => ({
      karyakartaId: k.id,
      karyakartaName: k.name,
      mobile: k.phone,
      prabhaag: k.prabhaag,
      assignedBooth: k.assignedBooth,
      status: 'PENDING',
      timestampLabel: 'Pending'
    }));

    const newRecord: SentNotificationRecord = {
      id: `kn-${Date.now().toString().slice(-4)}`,
      sentAt: `Today, ${timeLabel}`,
      dateCategory: 'TODAY',
      intent,
      targetMode,
      targetSummary:
        targetMode === 'ALL'
          ? `All Karyakartas (${resolvedRecipients.length})`
          : targetMode === 'MULTI'
          ? `Multi-Select (${resolvedRecipients.length})`
          : `1-on-1: ${resolvedRecipients[0].name}`,
      subject: subject.trim(),
      body: body.trim(),
      shortcut,
      requireAcknowledgment: requireAck,
      deliveredCount: resolvedRecipients.length,
      acknowledgedCount: 0,
      totalRecipients: resolvedRecipients.length,
      receipts: newReceipts
    };

    setSentNotifications((prev) => [newRecord, ...prev]);

    // Automatic Audit Trail logging
    const auditEntry: AuditLog = {
      id: `aud-${Date.now().toString().slice(-4)}`,
      timestamp: `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 8)}`,
      actor: `${CURRENT_ELECTION_CONTEXT.candidateName} (Candidate)`,
      role: 'CANDIDATE_ADMIN',
      module: 'Karyakarta Notifications',
      action: 'SEND_KARYAKARTA_IN_APP_NOTIFICATION',
      relatedRecord: `${newRecord.targetSummary} — ${newRecord.subject}`,
      ipAddress: '192.168.1.105 (Pune)',
      device: 'Web Portal / Desktop',
      outcome: 'SUCCESS',
      details: `Candidate sent In-App Notification (${INTENT_META[intent].shortLabel}) to ${resolvedRecipients.length} Karyakarta(s). Shortcut: ${shortcut}.`
    };
    MOCK_AUDIT_LOGS.unshift(auditEntry);

    showToast(
      `In-app notification sent to ${resolvedRecipients.length} Karyakarta${
        resolvedRecipients.length > 1 ? 's' : ''
      }.`,
      'success'
    );

    // Reset composer
    setSubject('');
    setBody('');
  };

  // Filtered Sent Ledger
  const filteredLedger = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    return sentNotifications.filter((item) => {
      if (ledgerIntentFilter !== 'ALL' && item.intent !== ledgerIntentFilter) return false;
      if (ledgerModeFilter !== 'ALL' && item.targetMode !== ledgerModeFilter) return false;
      if (ledgerDateFilter !== 'ALL' && item.dateCategory !== ledgerDateFilter) return false;
      if (q) {
        return (
          item.subject.toLowerCase().includes(q) ||
          item.body.toLowerCase().includes(q) ||
          item.targetSummary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [sentNotifications, ledgerSearch, ledgerIntentFilter, ledgerModeFilter, ledgerDateFilter]);

  return (
    <div className="space-y-6 pb-16 animate-fade-in text-slate-800 dark:text-slate-100">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Users / Field Operations
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
              In-App Mobile Channel Only
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Zero External Credits
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            <span>Karyakarta Notifications</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Send direct Candidate orders, campaign announcements, and booth/slip reminders exclusively to your Active Karyakartas&apos; mobile apps.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs shrink-0">
          <Users className="w-4 h-4 text-blue-600" />
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block leading-tight">
              Candidate Scope
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {activeKaryakartas.length} Active Karyakartas
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* A. TWO-COLUMN COMPOSER & PLAIN TEMPLATE PREVIEW (grid-cols-12)    */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (col-span-7): Notification Composer Card */}
        <form
          onSubmit={handleSendInAppNotification}
          className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5 text-xs"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Compose In-App Karyakarta Notification
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Delivered only to Active Karyakartas registered under {CURRENT_ELECTION_CONTEXT.candidateName}.
            </p>
          </div>

          {/* 1. Recipient Targeting Mode (3-Tab Selector) */}
          <div className="space-y-3">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              1. Recipient Targeting Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                {
                  id: 'ALL' as const,
                  title: 'All My Karyakartas',
                  badge: `${activeKaryakartas.length} Active Karyakartas`
                },
                {
                  id: 'MULTI' as const,
                  title: 'Multi-Select Karyakartas',
                  badge: `${selectedKaryakartaIds.length} Selected`
                },
                {
                  id: 'ONE_ON_ONE' as const,
                  title: 'One-on-One Karyakarta',
                  badge: 'Direct 1-to-1'
                }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setTargetMode(m.id)}
                  className={`p-3 rounded-xl border text-left transition ${
                    targetMode === m.id
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-800 dark:text-blue-200 ring-1 ring-blue-500/20'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-300'
                  }`}
                >
                  <div className="font-bold">{m.title}</div>
                  <div className="text-[10px] font-semibold mt-0.5 opacity-80">{m.badge}</div>
                </button>
              ))}
            </div>

            {/* Mode 2: Multi-Select Checklist + Quick-Select Chips */}
            {targetMode === 'MULTI' && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase text-slate-400 mr-1">
                    Quick-Select:
                  </span>
                  {distinctPrabhaags.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleSelectByPrabhaag(p)}
                      className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-blue-600 hover:bg-blue-50"
                    >
                      Select All in {p.split(' - ')[0]}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleSelectBoothRange101To104}
                    className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-blue-600 hover:bg-blue-50"
                  >
                    Select Booth #101–#104
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedKaryakartaIds([])}
                    className="px-2 py-1 text-[11px] font-semibold text-slate-500 hover:underline ml-auto"
                  >
                    Clear ({selectedKaryakartaIds.length})
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={multiSearch}
                    onChange={(e) => setMultiSearch(e.target.value)}
                    placeholder="Search Karyakarta by name, mobile, Prabhaag, or booth..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  />
                </div>

                <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                  {filteredMultiKaryakartas.map((k) => {
                    const checked = selectedKaryakartaIds.includes(k.id);
                    return (
                      <label
                        key={k.id}
                        className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition ${
                          checked
                            ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-400'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedKaryakartaIds((prev) =>
                                checked ? prev.filter((id) => id !== k.id) : [...prev, k.id]
                              )
                            }
                          />
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">{k.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              {k.phone} • {k.prabhaag} • Booth #{k.assignedBooth}
                            </div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mode 3: One-on-One Searchable Dropdown */}
            {targetMode === 'ONE_ON_ONE' && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={oneOnOneSearch}
                    onChange={(e) => setOneOnOneSearch(e.target.value)}
                    placeholder="Filter Karyakarta by name, mobile, or booth..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  />
                </div>
                <select
                  value={oneOnOneId}
                  onChange={(e) => setOneOnOneId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  {filteredOneOnOneList.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name} • {k.phone} • Booth #{k.assignedBooth} ({k.prabhaag})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* 2. Notification Intent / Category Tag (Radio Pills) */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              2. Notification Intent / Category Tag
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(['ORDER', 'ANNOUNCEMENT', 'REMINDER'] as const).map((typeKey) => {
                const meta = INTENT_META[typeKey];
                const active = intent === typeKey;
                return (
                  <button
                    key={typeKey}
                    type="button"
                    onClick={() => handleIntentChange(typeKey)}
                    className={`p-3 rounded-xl border text-left transition ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 ring-1 ring-blue-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                    }`}
                  >
                    <div className="font-bold text-slate-900 dark:text-white">{meta.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{meta.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Subject / Headline Input (max 80 chars) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                3. Subject / Headline *
              </label>
              <span className="text-[10px] font-mono text-slate-400">{subject.length} / 80</span>
            </div>
            <input
              type="text"
              required
              maxLength={80}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Complete Booth #104 Slip Delivery by 6:00 PM"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 4. Instruction / Announcement Message Body (max 500 chars) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                4. Instruction / Announcement Message Body * (English / मराठी / हिन्दी)
              </label>
              <span className="text-[10px] font-mono text-slate-400">{body.length} / 500</span>
            </div>
            <textarea
              rows={4}
              required
              maxLength={500}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write direct order, rally update, or booth reminder for your Karyakartas..."
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 5. Optional Mobile App Screen Shortcut & 6. Require Acknowledgment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                5. Optional Mobile App Screen Shortcut
              </label>
              <select
                value={shortcut}
                onChange={(e) => setShortcut(e.target.value as ScreenShortcut)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="None (Message Only)">None (Message Only)</option>
                <option value="Open Voter Slip Delivery & Print">Open Voter Slip Delivery &amp; Print</option>
                <option value="Open Field Survey Entry">Open Field Survey Entry</option>
                <option value="Open Total Voters & Search">Open Total Voters &amp; Search</option>
                <option value="Open Polling Day Mark Voted Counter">Open Polling Day Mark Voted Counter</option>
              </select>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900 dark:text-white">6. Require Acknowledgment</div>
                <div className="text-[10px] text-slate-500">
                  Karyakarta must tap &ldquo;Acknowledge / Understood&rdquo; on mobile
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={requireAck}
                onClick={() => setRequireAck(!requireAck)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  requireAck ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                    requireAck ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 7. Primary Action Button */}
          <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] text-slate-500">
              Target: <strong className="text-slate-800 dark:text-slate-200">{targetSummaryText}</strong>
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 shadow-sm inline-flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send In-App Notification</span>
            </button>
          </div>
        </form>

        {/* RIGHT COLUMN (col-span-5): Plain Static Notification Template Preview */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              NOTIFICATION TEMPLATE PREVIEW
            </h2>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              Plain template preview — shows message layout only. Actual pop-ups appear only on targeted Karyakarta Mobile App screens.
            </p>
          </div>

          {/* Flat Static Template Card (No Phone Bezel / No Pop-Up Overlay) */}
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-3.5 text-xs">
            {/* Top Tag Row */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                MESSAGE FROM CANDIDATE
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${INTENT_META[intent].badgeClass}`}
              >
                {INTENT_META[intent].shortLabel}
              </span>
            </div>

            {/* Sender Row */}
            <div className="pb-3 border-b border-slate-200 dark:border-slate-700 space-y-0.5">
              <div className="font-bold text-slate-900 dark:text-white">
                {CURRENT_ELECTION_CONTEXT.candidateName}
              </div>
              <div className="text-[11px] text-slate-500">To: {targetSummaryText}</div>
            </div>

            {/* Plain Message Content */}
            <div className="space-y-1.5">
              <div className="font-extrabold text-sm text-slate-900 dark:text-white leading-snug">
                {subject.trim() || 'Subject / Headline preview will appear here'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {body.trim() ||
                  'Type your instruction, campaign announcement, or booth reminder on the left to preview the plain template layout.'}
              </p>
            </div>

            {/* Template Footer */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-1 text-[11px] text-slate-500">
              <div>
                <strong className="text-slate-700 dark:text-slate-300">Action Button:</strong> {shortcut}
              </div>
              <div>
                <strong className="text-slate-700 dark:text-slate-300">Acknowledgment Required:</strong>{' '}
                {requireAck ? 'Yes' : 'No'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* B. SENT IN-APP NOTIFICATIONS & ACKNOWLEDGMENT LEDGER              */}
      {/* ================================================================= */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Sent In-App Notifications &amp; Acknowledgment Ledger
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track delivery and Karyakarta acknowledgment receipts across all broadcasts and 1-on-1 orders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
                placeholder="Search title or message..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>

            <select
              value={ledgerIntentFilter}
              onChange={(e) => setLedgerIntentFilter(e.target.value as 'ALL' | IntentType)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            >
              <option value="ALL">All Intents</option>
              <option value="ORDER">Order / Instruction</option>
              <option value="ANNOUNCEMENT">Announcement</option>
              <option value="REMINDER">Reminder</option>
            </select>

            <select
              value={ledgerModeFilter}
              onChange={(e) => setLedgerModeFilter(e.target.value as 'ALL' | TargetMode)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            >
              <option value="ALL">All Modes</option>
              <option value="ALL">All Karyakartas</option>
              <option value="MULTI">Multi-Select</option>
              <option value="ONE_ON_ONE">1-on-1</option>
            </select>

            <select
              value={ledgerDateFilter}
              onChange={(e) =>
                setLedgerDateFilter(e.target.value as 'ALL' | 'TODAY' | 'LAST_7_DAYS')
              }
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            >
              <option value="ALL">All Dates</option>
              <option value="TODAY">Today</option>
              <option value="LAST_7_DAYS">Last 7 Days</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-3 whitespace-nowrap">DATE &amp; TIME SENT</th>
                <th className="py-2.5 px-3">INTENT TYPE</th>
                <th className="py-2.5 px-3">TITLE &amp; MESSAGE PREVIEW</th>
                <th className="py-2.5 px-3">RECIPIENTS</th>
                <th className="py-2.5 px-3 min-w-[210px]">READ &amp; ACKNOWLEDGMENT PROGRESS</th>
                <th className="py-2.5 px-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredLedger.map((item) => {
                const ackPct = Math.round(
                  (item.acknowledgedCount / Math.max(1, item.totalRecipients)) * 100
                );
                return (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                      {item.sentAt}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${INTENT_META[item.intent].badgeClass}`}
                      >
                        {INTENT_META[item.intent].shortLabel}
                      </span>
                    </td>
                    <td className="py-3 px-3 max-w-xs">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {item.subject}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{item.body}</div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {item.targetSummary}
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        {item.deliveredCount} / {item.totalRecipients} Delivered •{' '}
                        {item.acknowledgedCount} Acknowledged
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-600 transition-all"
                          style={{ width: `${ackPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedReceiptNotification(item)}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Receipt Details</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SLIDE-OVER RECEIPT DETAILS DRAWER                                 */}
      {/* ================================================================= */}
      {selectedReceiptNotification && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between bg-slate-50 dark:bg-slate-900">
              <div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${INTENT_META[selectedReceiptNotification.intent].badgeClass}`}
                >
                  {INTENT_META[selectedReceiptNotification.intent].shortLabel}
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white mt-1.5">
                  {selectedReceiptNotification.subject}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Sent {selectedReceiptNotification.sentAt} • {selectedReceiptNotification.targetSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceiptNotification(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-2.5 text-xs">
              {selectedReceiptNotification.receipts.map((rec) => (
                <div
                  key={rec.karyakartaId}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {rec.karyakartaName}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {rec.mobile} • {rec.prabhaag} • Booth #{rec.assignedBooth}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap inline-flex items-center gap-1 ${
                      rec.status === 'ACKNOWLEDGED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : rec.status === 'SEEN'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {rec.status === 'ACKNOWLEDGED' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    <span>{rec.timestampLabel}</span>
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedReceiptNotification(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
