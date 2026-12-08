import React, { useState } from 'react';
import {
  User,
  Bell,
  Printer,
  Smartphone,
  Search,
  Save,
  RotateCcw,
  CheckCircle2,
  Lock,
  Upload,
  ShieldCheck,
  Globe,
  KeyRound,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react';
import { MOCK_AUDIT_LOGS } from '../../data/mockData';
import { AuditLog } from '../../types';
import { useToast } from '../../components/common/Toast';
import {
  SettingsTabId,
  ProfileSettingsState,
  INITIAL_PROFILE_SETTINGS
} from './profileSettingsTypes';
import { VoterSlipCampaignsTab } from './VoterSlipCampaignsTab';
import { KaryakartaMobileAppTab } from './KaryakartaMobileAppTab';

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
}> = ({ checked, onChange, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => !disabled && onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
      checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
    } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export const ProfilePartySettingsView: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<SettingsTabId>('general');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [settings, setSettings] = useState<ProfileSettingsState>(INITIAL_PROFILE_SETTINGS);
  const [savedSnapshot, setSavedSnapshot] = useState<ProfileSettingsState>(INITIAL_PROFILE_SETTINGS);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  // Change Password Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleFieldChange = <K extends keyof ProfileSettingsState>(
    key: K,
    value: ProfileSettingsState[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  };

  const appendAuditEntry = (action: 'UPDATE_PROFILE_SETTINGS' | 'TRIGGER_KARYAKARTA_APK_BUILD', details: string) => {
    const now = new Date();
    const timestamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 8)}`;
    const entry: AuditLog = {
      id: `aud-${Date.now().toString().slice(-4)}`,
      timestamp,
      actor: `${settings.candidateNameEn} (Candidate)`,
      role: 'CANDIDATE_ADMIN',
      module: 'Profile & Party Settings',
      action,
      relatedRecord: `Config v${settings.configVersion + 1} (${settings.constituencyArea})`,
      ipAddress: '192.168.1.105 (Pune)',
      device: 'Web Portal / Desktop',
      outcome: 'SUCCESS',
      details
    };
    MOCK_AUDIT_LOGS.unshift(entry);
  };

  const handleSaveSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const nextVersion = settings.configVersion + 1;
    const updated = { ...settings, configVersion: nextVersion };
    setSettings(updated);
    setSavedSnapshot(updated);
    setHasUnsavedChanges(false);

    appendAuditEntry(
      'UPDATE_PROFILE_SETTINGS',
      `Candidate updated portal & Karyakarta mobile app configuration (config_version v${nextVersion}).`
    );
    showToast(
      `Settings saved (config_version v${nextVersion}) and synced to Karyakarta Mobile App.`,
      'success'
    );
  };

  const handleResetChanges = () => {
    setSettings(savedSnapshot);
    setHasUnsavedChanges(false);
    showToast('Unsaved settings changes discarded.', 'info');
  };

  const handleSymbolUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleFieldChange('votingSymbolImageUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNotificationToggle = (
    rowId: string,
    channel: 'webPortal' | 'mobileWhatsApp',
    value: boolean
  ) => {
    const updated = settings.notificationMatrix.map((row) =>
      row.id === rowId ? { ...row, [channel]: value } : row
    );
    handleFieldChange('notificationMatrix', updated);
  };

  const handleEnableDisableAllNotifications = (enable: boolean) => {
    const updated = settings.notificationMatrix.map((row) => ({
      ...row,
      webPortal: enable,
      mobileWhatsApp: enable
    }));
    handleFieldChange('notificationMatrix', updated);
    showToast(
      enable
        ? 'All section-wise Web Portal & Mobile/WhatsApp alerts enabled.'
        : 'All optional section-wise alerts disabled (Compulsory system alerts remain ON).',
      'info'
    );
  };

  const q = searchQuery.trim().toLowerCase();
  const isElectionLocked = settings.subscriptionStatus === 'ACTIVE';

  return (
    <form onSubmit={handleSaveSettings} className="max-w-5xl mx-auto space-y-5 pb-24 animate-fade-in">
      {/* ================================================================= */}
      {/* TOP HEADER + INSTANT SEARCH + SAVE/RESET BAR                      */}
      {/* ================================================================= */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Candidate Governance
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                Single Source of Truth
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                v{settings.configVersion}
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1">
              Candidate Profile Settings &amp; Karyakarta App Controls
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Configure Candidate identity, constituency jurisdiction, notifications, voter slip layout, and white-label Karyakarta APK settings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasUnsavedChanges && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                Unsaved Changes
              </span>
            )}
            <button
              type="button"
              onClick={handleResetChanges}
              disabled={!hasUnsavedChanges}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 disabled:opacity-40 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Settings</span>
            </button>
          </div>
        </div>

        {/* 4-Tab Navigation + Instant Search Settings Filter */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'general' as const, label: 'General & Constituency', icon: User },
              { id: 'notifications' as const, label: 'Notifications', icon: Bell },
              { id: 'slip_campaigns' as const, label: 'Voter Slip & Campaigns', icon: Printer },
              { id: 'karyakarta_app' as const, label: 'Karyakarta Mobile App', icon: Smartphone }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Settings..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: GENERAL & CONSTITUENCY                                     */}
      {/* ================================================================= */}
      {activeTab === 'general' && (
        <div className="space-y-6">
          {/* Card 1: #candidate-party-profile */}
          {(!q ||
            'candidate party symbol whatsapp helpline email address facebook instagram bilingual'.includes(q)) && (
            <div
              id="candidate-party-profile"
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5 text-xs"
            >
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white">
                    Candidate &amp; Party Identity
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Bilingual branding rendered automatically on voter slips, campaigns, and the Karyakarta Mobile App.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleFieldChange('showPersonFields', !settings.showPersonFields)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
                >
                  <span>Show Person Fields</span>
                  {settings.showPersonFields ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Candidate Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.candidateNameEn}
                    onChange={(e) => handleFieldChange('candidateNameEn', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    नाव (मराठी / Local Language) *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.candidateNameLocal}
                    onChange={(e) => handleFieldChange('candidateNameLocal', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>
              </div>

              {/* Expandable Optional Person Fields */}
              {settings.showPersonFields && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Additional Co-Candidate / Ward Coordinator Name
                    </label>
                    <input
                      type="text"
                      value={settings.coCandidateName}
                      onChange={(e) => handleFieldChange('coCandidateName', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Co-Candidate Photo URL / Upload
                    </label>
                    <input
                      type="text"
                      placeholder="https://example.com/co-candidate.jpg"
                      value={settings.coCandidatePhotoUrl}
                      onChange={(e) => handleFieldChange('coCandidatePhotoUrl', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Party Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.partyNameEn}
                    onChange={(e) => handleFieldChange('partyNameEn', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    पार्टी नाव (मराठी / Local Language) *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.partyNameLocal}
                    onChange={(e) => handleFieldChange('partyNameLocal', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Voting Symbol (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.votingSymbolEn}
                    onChange={(e) => handleFieldChange('votingSymbolEn', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    निवडणूक चिन्ह (मराठी / Local) *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.votingSymbolLocal}
                    onChange={(e) => handleFieldChange('votingSymbolLocal', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                    {settings.votingSymbolImageUrl ? (
                      <img
                        src={settings.votingSymbolImageUrl}
                        alt="Voting Symbol"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400">SVG/PNG</span>
                    )}
                  </div>
                  <label className="cursor-pointer flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-bold text-blue-600 text-center inline-flex items-center justify-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Symbol (JPG/PNG/SVG)</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.svg"
                      className="hidden"
                      onChange={(e) => handleSymbolUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              {/* Contact, Support & Social Links */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Primary Login &amp; WhatsApp Number (10-digit)
                    </label>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      OTP Verified ✓
                    </span>
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    value={settings.primaryWhatsAppNumber}
                    onChange={(e) => handleFieldChange('primaryWhatsAppNumber', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Support / Helpline Number (10-digit)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={settings.supportHelplineNumber}
                    onChange={(e) => handleFieldChange('supportHelplineNumber', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Official Email Address
                  </label>
                  <input
                    type="email"
                    value={settings.officialEmail}
                    onChange={(e) => handleFieldChange('officialEmail', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Campaign Head Office Address
                  </label>
                  <input
                    type="text"
                    value={settings.headOfficeAddress}
                    onChange={(e) => handleFieldChange('headOfficeAddress', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Facebook Link
                  </label>
                  <input
                    type="url"
                    placeholder="https://facebook.com/..."
                    value={settings.facebookLink}
                    onChange={(e) => handleFieldChange('facebookLink', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Instagram Link
                  </label>
                  <input
                    type="url"
                    placeholder="https://instagram.com/..."
                    value={settings.instagramLink}
                    onChange={(e) => handleFieldChange('instagramLink', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Card 2: #constituency-election-scope */}
          {(!q || 'constituency election scope assign polling day timings subscription'.includes(q)) && (
            <div
              id="constituency-election-scope"
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 text-xs"
            >
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Election &amp; Constituency Scope</span>
                    {isElectionLocked ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Verified by Super Admin</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        Subscription Pending (Editable)
                      </span>
                    )}
                  </h2>
                </div>

                {/* Subscription State Preview Toggle */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">Subscription State:</span>
                  <select
                    value={settings.subscriptionStatus}
                    onChange={(e) =>
                      handleFieldChange('subscriptionStatus', e.target.value as 'ACTIVE' | 'PENDING')
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-[11px]"
                  >
                    <option value="ACTIVE">Active (Locked)</option>
                    <option value="PENDING">Pending (Editable)</option>
                  </select>
                </div>
              </div>

              {/* Assign Election: Election Type * -> Sub-Part -> Name/Area */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Election Type *
                  </label>
                  <input
                    type="text"
                    disabled={isElectionLocked}
                    value={settings.electionType}
                    onChange={(e) => handleFieldChange('electionType', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold disabled:opacity-70"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sub-Part
                  </label>
                  <input
                    type="text"
                    disabled={isElectionLocked}
                    value={settings.electionSubPart}
                    onChange={(e) => handleFieldChange('electionSubPart', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold disabled:opacity-70"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Name / Area (Constituency Geography)
                  </label>
                  <input
                    type="text"
                    disabled={isElectionLocked}
                    value={settings.constituencyArea}
                    onChange={(e) => handleFieldChange('constituencyArea', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold disabled:opacity-70"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Election Name (English) *
                  </label>
                  <input
                    type="text"
                    disabled={isElectionLocked}
                    value={settings.electionNameEn}
                    onChange={(e) => handleFieldChange('electionNameEn', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold disabled:opacity-70"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    निवडणुकीचे नाव (मराठी / Local Language) *
                  </label>
                  <input
                    type="text"
                    disabled={isElectionLocked}
                    value={settings.electionNameLocal}
                    onChange={(e) => handleFieldChange('electionNameLocal', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold disabled:opacity-70"
                  />
                </div>
              </div>

              {/* Polling Day Timings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md pt-1">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Polling Day Start Time
                  </label>
                  <input
                    type="time"
                    value={settings.pollingStartTime}
                    onChange={(e) => handleFieldChange('pollingStartTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Polling Day End Time
                  </label>
                  <input
                    type="time"
                    value={settings.pollingEndTime}
                    onChange={(e) => handleFieldChange('pollingEndTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Card 3: #language-account-security */}
          {(!q || 'language print ai copilot password 2fa two factor security'.includes(q)) && (
            <div
              id="language-account-security"
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 text-xs"
            >
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-blue-600" />
                  <span>Language &amp; Account Security</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Portal &amp; Default App Language
                  </label>
                  <select
                    value={settings.portalDefaultLanguage}
                    onChange={(e) =>
                      handleFieldChange(
                        'portalDefaultLanguage',
                        e.target.value as ProfileSettingsState['portalDefaultLanguage']
                      )
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="English">English</option>
                    <option value="मराठी (Marathi)">मराठी (Marathi)</option>
                    <option value="हिन्दी (Hindi)">हिन्दी (Hindi)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Voter Slip Print Language
                  </label>
                  <select
                    value={settings.voterSlipPrintLanguage}
                    onChange={(e) =>
                      handleFieldChange(
                        'voterSlipPrintLanguage',
                        e.target.value as ProfileSettingsState['voterSlipPrintLanguage']
                      )
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Bilingual (English + Local)">Bilingual (English + Local)</option>
                    <option value="Local Language Only">Local Language Only</option>
                    <option value="English Only">English Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">AI Copilot (AI Mode)</div>
                    <div className="text-[10px] text-slate-500">Master toggle for Candidate Portal</div>
                  </div>
                  <ToggleSwitch
                    checked={settings.aiCopilotEnabled}
                    onChange={(v) => handleFieldChange('aiCopilotEnabled', v)}
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">Two-Factor Auth (2FA)</div>
                    <div className="text-[10px] text-slate-500">OTP required on new logins</div>
                  </div>
                  <ToggleSwitch
                    checked={settings.twoFactorEnabled}
                    onChange={(v) => handleFieldChange('twoFactorEnabled', v)}
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">Account Password</div>
                    <div className="text-[10px] text-slate-500">Update login credentials</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-blue-600 hover:bg-slate-100 inline-flex items-center gap-1"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Change Password</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: NOTIFICATIONS                                              */}
      {/* ================================================================= */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          {/* Compulsory System Alerts (Locked ON) */}
          <div
            id="compulsory-system-notifications"
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-3 text-xs"
          >
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Compulsory System Alerts (Locked ON)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Critical operational and security alerts are permanently active and cannot be disabled.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                'Subscription Status, Renewal & Expiry Alerts',
                'Quota Approval & Low Channel Credit Alerts',
                'Security Login & Critical System Maintenance Alerts'
              ].map((alertTitle) => (
                <div
                  key={alertTitle}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                >
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" />
                      <span>Required</span>
                    </span>
                    <div className="font-bold text-slate-900 dark:text-white">{alertTitle}</div>
                  </div>
                  <ToggleSwitch checked={true} disabled onChange={() => {}} />
                </div>
              ))}
            </div>
          </div>

          {/* 8-Row Section-Wise Notification Matrix */}
          <div
            id="module-notification-matrix"
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 text-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Section-Wise Notification Controls (Aligned with Audit Trails)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure independent Web Portal and Mobile / WhatsApp alerts for each portal module.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEnableDisableAllNotifications(true)}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 font-bold hover:bg-blue-100"
                >
                  Enable All
                </button>
                <button
                  type="button"
                  onClick={() => handleEnableDisableAllNotifications(false)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-200"
                >
                  Disable All
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 px-3">Portal Section</th>
                    <th className="py-2.5 px-3 text-center w-36">Web Portal</th>
                    <th className="py-2.5 px-3 text-center w-40">Mobile / WhatsApp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {settings.notificationMatrix
                    .filter(
                      (row) =>
                        !q ||
                        row.label.toLowerCase().includes(q) ||
                        row.description.toLowerCase().includes(q)
                    )
                    .map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-900 dark:text-white">{row.label}</div>
                          <div className="text-[11px] text-slate-500">{row.description}</div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="inline-flex justify-center">
                            <ToggleSwitch
                              checked={row.webPortal}
                              onChange={(v) => handleNotificationToggle(row.id, 'webPortal', v)}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="inline-flex justify-center">
                            <ToggleSwitch
                              checked={row.mobileWhatsApp}
                              onChange={(v) => handleNotificationToggle(row.id, 'mobileWhatsApp', v)}
                            />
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

      {/* ================================================================= */}
      {/* TAB 3: VOTER SLIP & CAMPAIGNS                                     */}
      {/* ================================================================= */}
      {activeTab === 'slip_campaigns' && (
        <VoterSlipCampaignsTab
          settings={settings}
          onChange={handleFieldChange}
          searchQuery={searchQuery}
        />
      )}

      {/* ================================================================= */}
      {/* TAB 4: KARYAKARTA MOBILE APP                                      */}
      {/* ================================================================= */}
      {activeTab === 'karyakarta_app' && (
        <KaryakartaMobileAppTab
          settings={settings}
          onChange={handleFieldChange}
          onTriggerApkBuild={() => {
            appendAuditEntry(
              'TRIGGER_KARYAKARTA_APK_BUILD',
              `Candidate triggered white-label Karyakarta APK build (${settings.appNameEn}, Theme: ${settings.appThemeColor}, Root: ${settings.electionProjectRoot}).`
            );
            showToast(
              `Karyakarta APK compiled successfully and logged to Audit Trails.`,
              'success'
            );
          }}
          searchQuery={searchQuery}
        />
      )}

      {/* ================================================================= */}
      {/* STICKY BOTTOM SAVE BAR                                            */}
      {/* ================================================================= */}
      <div className="sticky bottom-3 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          {hasUnsavedChanges ? (
            <span className="font-bold text-amber-600">
              You have unsaved configuration changes — save to push config_version v{settings.configVersion + 1} to Karyakarta apps.
            </span>
          ) : (
            <span className="text-slate-500 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>All settings synced (config_version v{settings.configVersion})</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetChanges}
            disabled={!hasUnsavedChanges}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 disabled:opacity-40"
          >
            Reset
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* INLINE CHANGE PASSWORD MODAL                                      */}
      {/* ================================================================= */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-blue-600" />
                <span>Change Candidate Password</span>
              </h3>
              <button type="button" onClick={() => setIsPasswordModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-bold block mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="px-4 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newPassword || newPassword !== confirmPassword) {
                    showToast('New password and confirmation do not match.', 'error');
                    return;
                  }
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setIsPasswordModalOpen(false);
                  appendAuditEntry('UPDATE_PROFILE_SETTINGS', 'Candidate updated account password.');
                  showToast('Candidate password updated successfully.', 'success');
                }}
                className="px-4 py-2 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
};
