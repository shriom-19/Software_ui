import React from 'react';
import {
  Printer,
  QrCode,
  MessageSquare,
  Mail,
  Headphones,
  Link as LinkIcon
} from 'lucide-react';
import { ProfileSettingsState } from './profileSettingsTypes';

interface VoterSlipCampaignsTabProps {
  settings: ProfileSettingsState;
  onChange: <K extends keyof ProfileSettingsState>(key: K, value: ProfileSettingsState[K]) => void;
  searchQuery: string;
}

export const VoterSlipCampaignsTab: React.FC<VoterSlipCampaignsTabProps> = ({
  settings,
  onChange,
  searchQuery
}) => {
  const q = searchQuery.trim().toLowerCase();
  const showDesigner =
    !q ||
    'voter slip designer dimensions border padding preview printer roll thermal url qr'.includes(q);
  const showChannels =
    !q ||
    'whatsapp sms dlt ai voice call channel campaign throttle unicode dnd dtmf'.includes(q);

  const previewWidthPx = Math.min(340, Math.max(200, Math.round(settings.slipWidthMm * 3.8)));

  return (
    <div className="space-y-6">
      {/* ================================================================= */}
      {/* CARD 1: VOTER SLIP DESIGNER & LIVE INTERACTIVE PREVIEW            */}
      {/* ================================================================= */}
      {showDesigner && (
        <div
          id="voter-slip-designer"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Printer className="w-4 h-4 text-blue-600" />
              <span>Voter Slip Designer, Dimensions &amp; Live Thermal Preview</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure physical 58mm/80mm Bluetooth thermal roll or digital slip dimensions, borders, and content blocks. Syncs automatically with the Karyakarta Mobile App.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column (Controls - 7 cols) */}
            <div className="lg:col-span-7 space-y-4 text-xs">
              {/* Printer Preset */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Printer Preset
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: '58mm' as const, label: '2-Inch Thermal Roll (58 mm)', w: 58 },
                    { id: '80mm' as const, label: '3-Inch Thermal Roll (80 mm)', w: 80 },
                    { id: 'A6' as const, label: 'Digital / A6 Slip (105 mm)', w: 105 }
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onChange('printerPreset', preset.id);
                        onChange('slipWidthMm', preset.w);
                      }}
                      className={`p-2.5 rounded-xl border font-bold text-left transition ${
                        settings.printerPreset === preset.id
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-700 dark:text-blue-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Slip Width & Height */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Slip Width (mm)
                  </label>
                  <input
                    type="number"
                    min={40}
                    max={140}
                    value={settings.slipWidthMm}
                    onChange={(e) => onChange('slipWidthMm', Number(e.target.value) || 58)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Slip Height (mm)
                    </label>
                    <label className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.slipHeightAuto}
                        onChange={(e) => onChange('slipHeightAuto', e.target.checked)}
                      />
                      <span>Auto-Fit Content</span>
                    </label>
                  </div>
                  <input
                    type="number"
                    disabled={settings.slipHeightAuto}
                    min={60}
                    max={220}
                    value={settings.slipHeightMm}
                    onChange={(e) => onChange('slipHeightMm', Number(e.target.value) || 105)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Slip URL */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Slip URL (Optional — Synced to Karyakarta App &amp; QR)
                </label>
                <div className="relative">
                  <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    placeholder="https://example.com/slip"
                    value={settings.slipUrl}
                    onChange={(e) => onChange('slipUrl', e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs"
                  />
                </div>
              </div>

              {/* Border Controls */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200">Border &amp; Inner Padding</span>
                  <label className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.showOuterBorder}
                      onChange={(e) => onChange('showOuterBorder', e.target.checked)}
                    />
                    <span>Show Outer Border</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                      Border Width
                    </label>
                    <select
                      value={settings.borderWidthPx}
                      onChange={(e) => onChange('borderWidthPx', Number(e.target.value) as 0 | 1 | 2 | 3)}
                      className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                    >
                      <option value={0}>0px</option>
                      <option value={1}>1px</option>
                      <option value={2}>2px</option>
                      <option value={3}>3px</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                      Border Style
                    </label>
                    <select
                      value={settings.borderStyle}
                      onChange={(e) =>
                        onChange('borderStyle', e.target.value as 'solid' | 'dashed' | 'double')
                      }
                      className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                    >
                      <option value="solid">Solid</option>
                      <option value="dashed">Dashed</option>
                      <option value="double">Double</option>
                    </select>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                      Padding (T/B/L/R mm)
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      <input
                        type="number"
                        min={0}
                        max={15}
                        title="Top mm"
                        value={settings.paddingTopMm}
                        onChange={(e) => onChange('paddingTopMm', Number(e.target.value) || 0)}
                        className="p-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center font-mono"
                      />
                      <input
                        type="number"
                        min={0}
                        max={15}
                        title="Bottom mm"
                        value={settings.paddingBottomMm}
                        onChange={(e) => onChange('paddingBottomMm', Number(e.target.value) || 0)}
                        className="p-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center font-mono"
                      />
                      <input
                        type="number"
                        min={0}
                        max={15}
                        title="Left mm"
                        value={settings.paddingLeftMm}
                        onChange={(e) => onChange('paddingLeftMm', Number(e.target.value) || 0)}
                        className="p-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center font-mono"
                      />
                      <input
                        type="number"
                        min={0}
                        max={15}
                        title="Right mm"
                        value={settings.paddingRightMm}
                        onChange={(e) => onChange('paddingRightMm', Number(e.target.value) || 0)}
                        className="p-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Slip Content Checkboxes */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Slip Content Elements
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { key: 'includeCandidatePhotoSymbol' as const, label: 'Candidate Photo & Party Symbol' },
                    { key: 'includePollingTimings' as const, label: 'Polling Timings' },
                    { key: 'includeQrBarcode' as const, label: 'QR / Barcode' },
                    { key: 'includeKaryakartaFooter' as const, label: 'Karyakarta Name & Mobile Footer' },
                    { key: 'includeBilingualDetails' as const, label: 'Bilingual Voter Details' }
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer font-semibold"
                    >
                      <input
                        type="checkbox"
                        checked={settings[item.key]}
                        onChange={(e) => onChange(item.key, e.target.checked)}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Live Interactive Preview (5 cols) */}
            <div className="lg:col-span-5 flex flex-col items-center p-5 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3">
                Live Scaled Preview ({settings.slipWidthMm}mm × {settings.slipHeightAuto ? 'Auto' : `${settings.slipHeightMm}mm`})
              </span>

              <div
                className="bg-white text-slate-900 rounded-md shadow-md transition-all"
                style={{
                  width: `${previewWidthPx}px`,
                  minHeight: settings.slipHeightAuto ? undefined : `${Math.round(settings.slipHeightMm * 2.5)}px`,
                  borderWidth: settings.showOuterBorder ? `${settings.borderWidthPx}px` : '0px',
                  borderStyle: settings.borderStyle,
                  borderColor: '#0f172a',
                  paddingTop: `${settings.paddingTopMm * 2.5}px`,
                  paddingBottom: `${settings.paddingBottomMm * 2.5}px`,
                  paddingLeft: `${settings.paddingLeftMm * 2.5}px`,
                  paddingRight: `${settings.paddingRightMm * 2.5}px`
                }}
              >
                <div className="text-center border-b border-slate-300 pb-2 mb-2">
                  <div className="text-[10px] font-black uppercase tracking-wide">
                    {settings.electionNameEn}
                  </div>
                  {settings.includeBilingualDetails && (
                    <div className="text-[10px] font-bold text-slate-700">{settings.electionNameLocal}</div>
                  )}
                  <div className="text-[9px] text-slate-500 mt-0.5">{settings.constituencyArea}</div>
                </div>

                {settings.includeCandidatePhotoSymbol && (
                  <div className="flex items-center justify-between gap-2 bg-slate-50 p-2 rounded border border-slate-200 mb-2">
                    <div>
                      <div className="text-[11px] font-black">{settings.candidateNameEn}</div>
                      {settings.includeBilingualDetails && (
                        <div className="text-[10px] font-semibold text-slate-700">{settings.candidateNameLocal}</div>
                      )}
                      <div className="text-[9px] text-slate-500">{settings.partyNameEn}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="px-2 py-1 rounded bg-slate-900 text-white text-[9px] font-bold">
                        {settings.votingSymbolEn}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-1 text-[10px]">
                  <div>
                    <strong>Voter:</strong> Rajesh Ramchandra Patil
                    {settings.includeBilingualDetails && (
                      <span className="block text-slate-600">राजेश रामचंद्र पाटील</span>
                    )}
                  </div>
                  <div className="flex justify-between font-mono text-[10px]">
                    <span>EPIC: WXE5488123</span>
                    <span>Serial: #014</span>
                  </div>
                  <div>
                    <strong>Booth #101:</strong> Navbharat High School, Room 1
                  </div>
                  {settings.includePollingTimings && (
                    <div className="text-[9px] font-semibold text-slate-700">
                      Polling Hours: {settings.pollingStartTime} – {settings.pollingEndTime}
                    </div>
                  )}
                </div>

                {settings.includeQrBarcode && (
                  <div className="mt-2 pt-2 border-t border-dashed border-slate-300 flex items-center justify-between gap-2">
                    <div className="text-[8px] text-slate-500 break-all">
                      {settings.slipUrl || 'https://rajtantra.in/slip'}
                    </div>
                    <QrCode className="w-8 h-8 text-slate-900 shrink-0" />
                  </div>
                )}

                {settings.includeKaryakartaFooter && (
                  <div className="mt-2 pt-1.5 border-t border-slate-200 text-[9px] text-slate-600 flex justify-between">
                    <span>Karyakarta: Sanjay K.</span>
                    <span>Helpline: {settings.supportHelplineNumber}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* CARD 2: SEPARATED COMMUNICATION CHANNEL SETTINGS                  */}
      {/* ================================================================= */}
      {showChannels && (
        <div id="channel-campaign-settings" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* WhatsApp Settings Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 text-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white">WhatsApp Settings</h3>
                <span className="text-[10px] text-slate-500">Meta Business API Config</span>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Approved WhatsApp Business Number
              </label>
              <input
                type="text"
                value={settings.waBusinessNumber}
                onChange={(e) => onChange('waBusinessNumber', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Default Slip Attachment
              </label>
              <select
                value={settings.waDefaultAttachment}
                onChange={(e) => onChange('waDefaultAttachment', e.target.value as 'Image' | 'PDF')}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="PDF">PDF Document</option>
                <option value="Image">Image Graphic</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Daily Throttle Limit (Messages/Day)
              </label>
              <input
                type="number"
                value={settings.waDailyThrottleLimit}
                onChange={(e) => onChange('waDailyThrottleLimit', Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
              />
            </div>

            <label className="flex items-center justify-between pt-1 cursor-pointer font-bold">
              <span>Auto-Stop on STOP reply</span>
              <input
                type="checkbox"
                checked={settings.waAutoStopOnStop}
                onChange={(e) => onChange('waAutoStopOnStop', e.target.checked)}
              />
            </label>
          </div>

          {/* SMS Settings Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 text-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white">SMS Settings</h3>
                <span className="text-[10px] text-slate-500">TRAI DLT Gateway Config</span>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                DLT Principal Entity ID
              </label>
              <input
                type="text"
                value={settings.smsEntityId}
                onChange={(e) => onChange('smsEntityId', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Approved Sender ID
              </label>
              <input
                type="text"
                value={settings.smsSenderId}
                onChange={(e) => onChange('smsSenderId', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold"
              />
            </div>

            <label className="flex items-center justify-between pt-1 cursor-pointer font-bold">
              <span>Marathi / Hindi Unicode Encoding</span>
              <input
                type="checkbox"
                checked={settings.smsUnicodeEnabled}
                onChange={(e) => onChange('smsUnicodeEnabled', e.target.checked)}
              />
            </label>

            <label className="flex items-center justify-between pt-1 cursor-pointer font-bold">
              <span>DND Filter Enabled</span>
              <input
                type="checkbox"
                checked={settings.smsDndFilterEnabled}
                onChange={(e) => onChange('smsDndFilterEnabled', e.target.checked)}
              />
            </label>
          </div>

          {/* AI Voice Call Settings Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 text-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white">AI Voice Call Settings</h3>
                <span className="text-[10px] text-slate-500">Outbound Speech &amp; DTMF</span>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Outbound Caller ID
              </label>
              <input
                type="text"
                value={settings.voiceCallerId}
                onChange={(e) => onChange('voiceCallerId', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Approved Candidate Voice Profile
              </label>
              <input
                type="text"
                value={settings.voiceProfileName}
                onChange={(e) => onChange('voiceProfileName', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Window Start
                </label>
                <input
                  type="time"
                  value={settings.voiceWindowStart}
                  onChange={(e) => onChange('voiceWindowStart', e.target.value)}
                  className="w-full px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Window End
                </label>
                <input
                  type="time"
                  value={settings.voiceWindowEnd}
                  onChange={(e) => onChange('voiceWindowEnd', e.target.value)}
                  className="w-full px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">Max Retries</label>
                <select
                  value={settings.voiceMaxRetries}
                  onChange={(e) => onChange('voiceMaxRetries', Number(e.target.value) as 0 | 1 | 2)}
                  className="w-full p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                >
                  <option value={0}>0</option>
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">DTMF 1</label>
                <input
                  type="text"
                  value={settings.voiceDtmfKey1}
                  onChange={(e) => onChange('voiceDtmfKey1', e.target.value)}
                  className="w-full p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">DTMF 2</label>
                <input
                  type="text"
                  value={settings.voiceDtmfKey2}
                  onChange={(e) => onChange('voiceDtmfKey2', e.target.value)}
                  className="w-full p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
