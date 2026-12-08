import React, { useState } from 'react';
import {
  Smartphone,
  Upload,
  CheckCircle2,
  Download,
  QrCode,
  ShieldAlert,
  Lock,
  Printer,
  MapPin,
  Layers,
  RefreshCw,
  Link2
} from 'lucide-react';
import { ProfileSettingsState } from './profileSettingsTypes';

interface KaryakartaMobileAppTabProps {
  settings: ProfileSettingsState;
  onChange: <K extends keyof ProfileSettingsState>(key: K, value: ProfileSettingsState[K]) => void;
  onTriggerApkBuild: () => void;
  searchQuery: string;
}

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
      checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export const KaryakartaMobileAppTab: React.FC<KaryakartaMobileAppTabProps> = ({
  settings,
  onChange,
  onTriggerApkBuild,
  searchQuery
}) => {
  const [apkBuildStatus, setApkBuildStatus] = useState<'IDLE' | 'BUILDING' | 'READY'>('IDLE');
  const [apkBuildProgress, setApkBuildProgress] = useState<number>(0);

  const q = searchQuery.trim().toLowerCase();
  const matches = (keywords: string) => !q || keywords.includes(q);

  const isAppNameEnglish = /^[a-zA-Z0-9\s\-_]+$/.test(settings.appNameEn || '');

  const handleBuildApk = () => {
    setApkBuildStatus('BUILDING');
    setApkBuildProgress(25);
    setTimeout(() => setApkBuildProgress(65), 350);
    setTimeout(() => {
      setApkBuildProgress(100);
      setApkBuildStatus('READY');
      onTriggerApkBuild();
    }, 750);
  };

  const handleImageFileSelect = (
    key: 'splashScreenImage' | 'appIconImage' | 'whatsappSplashImage' | 'printerSplashBwImage',
    file?: File
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(key, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Synced Single-Source-of-Truth Banner */}
      <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Link2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-black text-slate-900 dark:text-white block">
              Single Source of Truth — Auto-Synced from Tabs 1 &amp; 3
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              Candidate: <strong>{settings.candidateNameEn}</strong> ({settings.candidateNameLocal}) • Party:{' '}
              <strong>{settings.partyNameEn}</strong> • Election: <strong>{settings.electionNameEn}</strong> • Helpline:{' '}
              <strong>{settings.supportHelplineNumber}</strong> • Slip URL:{' '}
              <strong className="font-mono">{settings.slipUrl}</strong>
            </span>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700 shrink-0">
          config_version v{settings.configVersion}
        </span>
      </div>

      {/* ================================================================= */}
      {/* 1. WHITE-LABEL APP IDENTITY & APK BUILD SETTINGS                  */}
      {/* ================================================================= */}
      {matches('application name theme account type election project pdf excel import allow image build apk') && (
        <div
          id="mobile-apk-build-config"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5 text-xs"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-blue-600" />
                <span>White-Label Karyakarta Mobile App Identity &amp; APK Build</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure white-label branding and compile a ready-to-install Karyakarta Android APK.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Application Name * (English Only)
              </label>
              <input
                type="text"
                value={settings.appNameEn}
                onChange={(e) => onChange('appNameEn', e.target.value)}
                className={`w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border ${
                  isAppNameEnglish
                    ? 'border-slate-200 dark:border-slate-700'
                    : 'border-rose-400 focus:ring-rose-500'
                } font-semibold`}
              />
              <span
                className={`text-[11px] block mt-1 ${
                  isAppNameEnglish ? 'text-slate-400' : 'text-rose-600 font-bold'
                }`}
              >
                Name should be in English (sets the Android/iOS home-screen app label)
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Theme *
              </label>
              <select
                value={settings.appThemeColor}
                onChange={(e) =>
                  onChange('appThemeColor', e.target.value as ProfileSettingsState['appThemeColor'])
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="Orange">Orange</option>
                <option value="Blue">Blue</option>
                <option value="Green">Green</option>
                <option value="Saffron">Saffron</option>
                <option value="Purple">Purple</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Account Type *
              </label>
              <select
                value={settings.appAccountType}
                onChange={(e) =>
                  onChange('appAccountType', e.target.value as ProfileSettingsState['appAccountType'])
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="Sale (Permanent Account)">Sale (Permanent Account)</option>
                <option value="Demo / Trial Account">Demo / Trial Account</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Election Project *
              </label>
              <select
                value={settings.electionProjectRoot}
                onChange={(e) => onChange('electionProjectRoot', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="Maharashtra Election">Maharashtra Election</option>
                <option value="Pune Municipal Corporation 2025">Pune Municipal Corporation 2025</option>
                <option value="Lok Sabha Constituency Suite">Lok Sabha Constituency Suite</option>
              </select>
              <span className="text-[11px] text-slate-400 block mt-1">
                Select the project root for APK builds
              </span>
            </div>
          </div>

          {/* Build Feature Checkboxes & APK Trigger */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.buildPdfExcelImport}
                  onChange={(e) => onChange('buildPdfExcelImport', e.target.checked)}
                />
                <span>PDF/Excel Import</span>
              </label>

              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.buildAllowImage}
                  onChange={(e) => onChange('buildAllowImage', e.target.checked)}
                />
                <span>Allow Image</span>
              </label>

              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.buildApkEnabled}
                  onChange={(e) => onChange('buildApkEnabled', e.target.checked)}
                />
                <span>Build APK</span>
              </label>
            </div>

            <button
              type="button"
              disabled={!settings.buildApkEnabled || !isAppNameEnglish || apkBuildStatus === 'BUILDING'}
              onClick={handleBuildApk}
              className="px-4 py-2.5 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-2 shadow-sm shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${apkBuildStatus === 'BUILDING' ? 'animate-spin' : ''}`} />
              <span>{apkBuildStatus === 'BUILDING' ? `Compiling APK (${apkBuildProgress}%)...` : 'Generate & Build APK'}</span>
            </button>
          </div>

          {apkBuildStatus === 'READY' && (
            <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <div className="font-black text-slate-900 dark:text-white">
                    Signed Karyakarta APK Ready ({settings.appNameEn.replace(/\s+/g, '_')}_v{settings.configVersion}.apk)
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                    Theme: {settings.appThemeColor} • Root: {settings.electionProjectRoot} • Logged to Audit Trails
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="#download-karyakarta-apk"
                  onClick={(e) => {
                    e.preventDefault();
                    const blob = new Blob([`APK Build Manifest: ${settings.appNameEn} v${settings.configVersion}`], {
                      type: 'application/vnd.android.package-archive'
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${settings.appNameEn.replace(/\s+/g, '_')}_v${settings.configVersion}.apk`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download APK</span>
                </a>
                <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800" title="Scan to install on Karyakarta phone">
                  <QrCode className="w-6 h-6 text-slate-900 dark:text-white" />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. UPLOAD IMAGES (4-SLOT APP & PRINT ASSET GRID)                  */}
      {/* ================================================================= */}
      {matches('upload images splash screen app icon whatsapp printer black white') && (
        <div
          id="mobile-app-image-assets"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 text-xs"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Upload Images (4-Slot App &amp; Thermal Print Assets)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Graphics bundled directly into the Karyakarta APK and thermal/WhatsApp voter slips.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                key: 'splashScreenImage' as const,
                title: 'Splash Screen Image',
                guide: 'Best size: 700px × 1280px',
                desc: 'Full-screen launch banner when Karyakartas open the app.'
              },
              {
                key: 'appIconImage' as const,
                title: 'App Icon Image',
                guide: 'Best size: 512px × 512px',
                desc: 'Launcher icon on Karyakarta smartphones.'
              },
              {
                key: 'whatsappSplashImage' as const,
                title: 'WhatsApp Splash',
                guide: 'Best size: 700px × 1280px',
                desc: 'Header/banner graphic attached to WhatsApp voter slip shares.'
              },
              {
                key: 'printerSplashBwImage' as const,
                title: 'Printer Splash (B&W)',
                guide: 'Image should be black & white',
                desc: 'Monochrome header graphic printed on 58mm/80mm thermal slips.'
              }
            ].map((slot) => {
              const previewUrl = settings[slot.key];
              return (
                <div
                  key={slot.key}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{slot.title}</div>
                    <div className="text-[10px] font-bold text-blue-600 mt-0.5">{slot.guide}</div>
                    <p className="text-[11px] text-slate-500 mt-1">{slot.desc}</p>
                  </div>

                  <div className="h-28 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden">
                    {previewUrl ? (
                      <img src={previewUrl} alt={slot.title} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-[11px] text-slate-400">No image uploaded</span>
                    )}
                  </div>

                  <label className="cursor-pointer w-full py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-center font-bold text-blue-600 inline-flex items-center justify-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{previewUrl ? 'Replace Image' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageFileSelect(slot.key, e.target.files?.[0])}
                    />
                  </label>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. EDITABLE MOBILE APP MODULES & DATA SCOPE                       */}
      {/* ================================================================= */}
      {matches('modules war room total voters field survey voter slip office grievance booth serial offline sync') && (
        <div
          id="mobile-core-modules-access"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 text-xs"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Editable Mobile App Modules &amp; Data Scope</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { key: 'modWarRoomDashboard' as const, label: 'War Room Dashboard' },
              { key: 'modTotalVotersSearch' as const, label: 'Total Voters & Search' },
              { key: 'modFieldSurveyEntry' as const, label: 'Field Survey Entry' },
              { key: 'modVoterSlipDeliveryPrint' as const, label: 'Voter Slip Delivery & Print' },
              { key: 'modOfficeGrievanceVisitors' as const, label: 'Office Grievance & Visitors' }
            ].map((mod) => (
              <div
                key={mod.key}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
              >
                <span className="font-bold text-slate-800 dark:text-slate-200">{mod.label}</span>
                <ToggleSwitch
                  checked={settings[mod.key]}
                  onChange={(v) => onChange(mod.key, v)}
                />
              </div>
            ))}
          </div>

          <div className="pt-2 space-y-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-slate-900 dark:text-white">
                  Strict Booth &amp; Serial Number Range Enforcement
                </div>
                <div className="text-[11px] text-slate-500">
                  Restrict Karyakartas strictly to their allotted Polling Booth(s) and Assigned Voter Serial Number Range.
                </div>
              </div>
              <ToggleSwitch
                checked={settings.strictBoothSerialEnforcement}
                onChange={(v) => onChange('strictBoothSerialEnforcement', v)}
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900 dark:text-white">
                  Offline Booth Mode &amp; Local Roll Caching
                </div>
                <div className="text-[11px] text-slate-500">
                  Encrypted local SQLite voter roll storage for zero-network booths with configurable sync interval.
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <select
                  value={settings.offlineAutoSyncInterval}
                  onChange={(e) =>
                    onChange(
                      'offlineAutoSyncInterval',
                      e.target.value as ProfileSettingsState['offlineAutoSyncInterval']
                    )
                  }
                  disabled={!settings.offlineBoothModeEnabled}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold disabled:opacity-50"
                >
                  <option value="Real-Time">Real-Time</option>
                  <option value="Every 5 Mins">Every 5 Mins</option>
                  <option value="Every 15 Mins">Every 15 Mins</option>
                  <option value="Manual Only">Manual Only</option>
                </select>
                <ToggleSwitch
                  checked={settings.offlineBoothModeEnabled}
                  onChange={(v) => onChange('offlineBoothModeEnabled', v)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. MOBILE VOTER SLIP & PRINTER CONTROLS                           */}
      {/* ================================================================= */}
      {matches('bluetooth thermal printer whatsapp slip reprints language switch') && (
        <div
          id="mobile-slip-delivery-tools"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-3 text-xs"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Printer className="w-4 h-4 text-blue-600" />
              <span>Mobile Voter Slip &amp; Printer Controls</span>
            </h2>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">Bluetooth Thermal Printer (58mm / 80mm)</div>
              <div className="text-[11px] text-slate-500">Enable built-in ESC/POS thermal printing on Karyakarta phones.</div>
            </div>
            <ToggleSwitch
              checked={settings.bluetoothThermalPrinterEnabled}
              onChange={(v) => onChange('bluetoothThermalPrinterEnabled', v)}
            />
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">Direct WhatsApp Slip Sharing</div>
              <div className="text-[11px] text-slate-500">Allow 1-tap WhatsApp voter slip sharing from the mobile app.</div>
            </div>
            <ToggleSwitch
              checked={settings.directWhatsAppSlipSharingEnabled}
              onChange={(v) => onChange('directWhatsAppSlipSharingEnabled', v)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
              <span className="font-bold text-slate-900 dark:text-white">Max Slip Reprints per Voter</span>
              <select
                value={settings.maxSlipReprints}
                onChange={(e) =>
                  onChange('maxSlipReprints', e.target.value as ProfileSettingsState['maxSlipReprints'])
                }
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
              >
                <option value="Unlimited">Unlimited</option>
                <option value="Max 1 Reprint">Max 1 Reprint</option>
                <option value="Max 2 Reprints">Max 2 Reprints</option>
              </select>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900 dark:text-white">Allow Karyakarta to Switch Language</div>
                <div className="text-[10px] text-slate-500">Default synced: {settings.portalDefaultLanguage}</div>
              </div>
              <ToggleSwitch
                checked={settings.allowKaryakartaLanguageSwitch}
                onChange={(v) => onChange('allowKaryakartaLanguageSwitch', v)}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 5. DEVICE SECURITY & VOTER PRIVACY CONTROLS                       */}
      {/* ================================================================= */}
      {matches('security privacy deactivation kick out device lock mask mobile screenshot auto logout') && (
        <div
          id="mobile-security-privacy"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-3 text-xs"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-rose-600" />
              <span>Device Security &amp; Voter Privacy Controls</span>
            </h2>
          </div>

          {[
            {
              key: 'instantDeactivationKickOut' as const,
              title: 'Instant Deactivation Kick-Out (Recommended ON)',
              desc: "When a Karyakarta's Account Status is set to Inactive, immediately revoke their session token and log them out."
            },
            {
              key: 'singlePhoneDeviceLock' as const,
              title: 'Single-Phone Device Lock',
              desc: "Binds a Karyakarta's Unique Key to their first smartphone; requires a Reactivation Key from the Candidate to switch devices."
            },
            {
              key: 'maskVoterMobileNumbers' as const,
              title: 'Mask Voter Mobile Numbers (98XXXXXX42)',
              desc: 'Allows 1-tap masked Call/WhatsApp without exposing or copying raw voter phone numbers.'
            },
            {
              key: 'screenshotBlockerEnabled' as const,
              title: 'Screenshot & Screen-Recording Blocker',
              desc: 'Blocks screenshots of voter lists on Karyakarta Android/iOS devices.'
            }
          ].map((sec) => (
            <div
              key={sec.key}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-bold text-slate-900 dark:text-white">{sec.title}</div>
                <div className="text-[11px] text-slate-500">{sec.desc}</div>
              </div>
              <ToggleSwitch
                checked={settings[sec.key]}
                onChange={(v) => onChange(sec.key, v)}
              />
            </div>
          ))}

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
            <span className="font-bold text-slate-900 dark:text-white">Auto-Logout Idle Session</span>
            <select
              value={settings.autoLogoutIdleSession}
              onChange={(e) =>
                onChange(
                  'autoLogoutIdleSession',
                  e.target.value as ProfileSettingsState['autoLogoutIdleSession']
                )
              }
              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
            >
              <option value="12 Hours">12 Hours</option>
              <option value="24 Hours">24 Hours</option>
              <option value="Every Midnight">Every Midnight</option>
              <option value="Never">Never</option>
            </select>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 6. FIELD SURVEY & POLLING-DAY CONTROLS                            */}
      {/* ================================================================= */}
      {matches('gps geo tagging live field map household bulk survey polling day mark voted sos') && (
        <div
          id="mobile-field-polling-controls"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-3 text-xs"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Field Survey &amp; Polling-Day Controls</span>
            </h2>
          </div>

          {[
            {
              key: 'mandatoryGpsGeoTagging' as const,
              title: 'Mandatory GPS Geo-Tagging',
              desc: 'Requires GPS coordinates when Karyakartas save Field Surveys or Slip Deliveries.'
            },
            {
              key: 'liveFieldMapTracking' as const,
              title: 'Live Field Map Location Tracking',
              desc: 'Pings Karyakarta location every 5 minutes during active campaign hours.'
            },
            {
              key: 'householdBulkSurveyMode' as const,
              title: 'Household Bulk-Survey Mode',
              desc: 'Lets Karyakartas apply survey tags/status to an entire house/family in one tap.'
            },
            {
              key: 'pollingDayMarkVotedSos' as const,
              title: 'Polling-Day Mark Voted & Booth SOS Alert',
              desc: 'Enables high-speed polling-booth turnout marking, Call Unvoted Supporter reminders, and Report Booth Issue SOS.'
            }
          ].map((ctrl) => (
            <div
              key={ctrl.key}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-bold text-slate-900 dark:text-white">{ctrl.title}</div>
                <div className="text-[11px] text-slate-500">{ctrl.desc}</div>
              </div>
              <ToggleSwitch
                checked={settings[ctrl.key]}
                onChange={(v) => onChange(ctrl.key, v)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
