export type SettingsTabId = 'general' | 'notifications' | 'slip_campaigns' | 'karyakarta_app';

export interface NotificationModuleRow {
  id: string;
  label: string;
  description: string;
  webPortal: boolean;
  mobileWhatsApp: boolean;
}

export interface ProfileSettingsState {
  configVersion: number;

  // Tab 1: General & Constituency (#candidate-party-profile)
  candidateNameEn: string;
  candidateNameLocal: string;
  showPersonFields: boolean;
  coCandidateName: string;
  coCandidatePhotoUrl: string;
  partyNameEn: string;
  partyNameLocal: string;
  votingSymbolEn: string;
  votingSymbolLocal: string;
  votingSymbolImageUrl: string;

  primaryWhatsAppNumber: string;
  supportHelplineNumber: string;
  officialEmail: string;
  headOfficeAddress: string;
  facebookLink: string;
  instagramLink: string;

  // #constituency-election-scope
  subscriptionStatus: 'ACTIVE' | 'PENDING';
  electionType: string;
  electionSubPart: string;
  constituencyArea: string;
  electionNameEn: string;
  electionNameLocal: string;
  pollingStartTime: string;
  pollingEndTime: string;

  // #language-account-security
  portalDefaultLanguage: 'English' | 'मराठी (Marathi)' | 'हिन्दी (Hindi)';
  voterSlipPrintLanguage: 'Bilingual (English + Local)' | 'Local Language Only' | 'English Only';
  aiCopilotEnabled: boolean;
  twoFactorEnabled: boolean;

  // Tab 2: Notifications (#module-notification-matrix)
  notificationMatrix: NotificationModuleRow[];

  // Tab 3: Voter Slip & Campaigns (#voter-slip-designer)
  printerPreset: '58mm' | '80mm' | 'A6';
  slipWidthMm: number;
  slipHeightAuto: boolean;
  slipHeightMm: number;
  slipUrl: string;
  showOuterBorder: boolean;
  borderWidthPx: 0 | 1 | 2 | 3;
  borderStyle: 'solid' | 'dashed' | 'double';
  paddingTopMm: number;
  paddingBottomMm: number;
  paddingLeftMm: number;
  paddingRightMm: number;
  includeCandidatePhotoSymbol: boolean;
  includePollingTimings: boolean;
  includeQrBarcode: boolean;
  includeKaryakartaFooter: boolean;
  includeBilingualDetails: boolean;

  // #channel-campaign-settings
  waBusinessNumber: string;
  waDefaultAttachment: 'Image' | 'PDF';
  waDailyThrottleLimit: number;
  waAutoStopOnStop: boolean;

  smsEntityId: string;
  smsSenderId: string;
  smsUnicodeEnabled: boolean;
  smsDndFilterEnabled: boolean;

  voiceCallerId: string;
  voiceProfileName: string;
  voiceWindowStart: string;
  voiceWindowEnd: string;
  voiceMaxRetries: 0 | 1 | 2;
  voiceDtmfKey1: string;
  voiceDtmfKey2: string;

  // Tab 4: Karyakarta Mobile App (#mobile-apk-build-config)
  appNameEn: string;
  appThemeColor: 'Orange' | 'Blue' | 'Green' | 'Saffron' | 'Purple';
  appAccountType: 'Sale (Permanent Account)' | 'Demo / Trial Account';
  electionProjectRoot: string;
  buildPdfExcelImport: boolean;
  buildAllowImage: boolean;
  buildApkEnabled: boolean;

  // #mobile-app-image-assets
  splashScreenImage: string;
  appIconImage: string;
  whatsappSplashImage: string;
  printerSplashBwImage: string;

  // #mobile-core-modules-access
  modWarRoomDashboard: boolean;
  modTotalVotersSearch: boolean;
  modFieldSurveyEntry: boolean;
  modVoterSlipDeliveryPrint: boolean;
  modOfficeGrievanceVisitors: boolean;
  strictBoothSerialEnforcement: boolean;
  offlineBoothModeEnabled: boolean;
  offlineAutoSyncInterval: 'Real-Time' | 'Every 5 Mins' | 'Every 15 Mins' | 'Manual Only';

  // #mobile-slip-delivery-tools
  bluetoothThermalPrinterEnabled: boolean;
  directWhatsAppSlipSharingEnabled: boolean;
  maxSlipReprints: 'Unlimited' | 'Max 1 Reprint' | 'Max 2 Reprints';
  allowKaryakartaLanguageSwitch: boolean;

  // #mobile-security-privacy
  instantDeactivationKickOut: boolean;
  singlePhoneDeviceLock: boolean;
  maskVoterMobileNumbers: boolean;
  screenshotBlockerEnabled: boolean;
  autoLogoutIdleSession: '12 Hours' | '24 Hours' | 'Every Midnight' | 'Never';

  // #mobile-field-polling-controls
  mandatoryGpsGeoTagging: boolean;
  liveFieldMapTracking: boolean;
  householdBulkSurveyMode: boolean;
  pollingDayMarkVotedSos: boolean;
}

export const INITIAL_PROFILE_SETTINGS: ProfileSettingsState = {
  configVersion: 14,

  candidateNameEn: 'Adv. Vikram Patil',
  candidateNameLocal: 'अॅड. विक्रम पाटील',
  showPersonFields: false,
  coCandidateName: 'Sunita Deshmukh (Ward Co-Candidate)',
  coCandidatePhotoUrl: '',
  partyNameEn: 'Rashtriya Vikas Morcha',
  partyNameLocal: 'राष्ट्रीय विकास मोर्चा',
  votingSymbolEn: 'Rising Sun & Wheel',
  votingSymbolLocal: 'उगवता सूर्य व चक्र',
  votingSymbolImageUrl: '',

  primaryWhatsAppNumber: '9822099000',
  supportHelplineNumber: '9822011223',
  officialEmail: 'vikram.patil@indata-election.in',
  headOfficeAddress: '124, Fergusson College Road, Shivaji Nagar, Pune 411005',
  facebookLink: 'https://facebook.com/VikramPatilOfficial',
  instagramLink: 'https://instagram.com/vikrampatil.pune',

  subscriptionStatus: 'ACTIVE',
  electionType: 'Parliamentary / Municipal General Election',
  electionSubPart: 'Maharashtra State',
  constituencyArea: '34 - Pune Parliamentary Constituency (215 - Kasba Peth)',
  electionNameEn: 'Municipal Election 2025',
  electionNameLocal: 'महानगरपालिका निवडणूक २०२५',
  pollingStartTime: '07:00',
  pollingEndTime: '18:00',

  portalDefaultLanguage: 'English',
  voterSlipPrintLanguage: 'Bilingual (English + Local)',
  aiCopilotEnabled: true,
  twoFactorEnabled: true,

  notificationMatrix: [
    {
      id: 'notif-voter-survey',
      label: 'Voter Profile & Survey Updates',
      description: 'Field survey submissions & voter profile edits',
      webPortal: true,
      mobileWhatsApp: true
    },
    {
      id: 'notif-slip-whatsapp',
      label: 'Voter Slip & WhatsApp Delivery',
      description: 'Bulk slip dispatch completions & delivery failures',
      webPortal: true,
      mobileWhatsApp: true
    },
    {
      id: 'notif-karyakarta-activity',
      label: 'Karyakarta Provisioning & Activity',
      description: 'Karyakarta logins, status changes & field check-ins',
      webPortal: true,
      mobileWhatsApp: false
    },
    {
      id: 'notif-master-filters',
      label: 'Master Filters & Dropdown Changes',
      description: 'Updates made in Filters & Master Options',
      webPortal: true,
      mobileWhatsApp: false
    },
    {
      id: 'notif-campaigns',
      label: 'Campaign Broadcasts (WhatsApp / SMS / AI Voice)',
      description: 'Campaign start, completion & reply spikes',
      webPortal: true,
      mobileWhatsApp: true
    },
    {
      id: 'notif-exports',
      label: 'Data Exports & Report Downloads',
      description: 'Every CSV / Excel / PDF / Word report download',
      webPortal: true,
      mobileWhatsApp: false
    },
    {
      id: 'notif-live-polling',
      label: 'Election-Day & Live Polling Edits',
      description: 'Hourly turnout milestones & polling overrides',
      webPortal: true,
      mobileWhatsApp: true
    },
    {
      id: 'notif-office-grievances',
      label: 'Office Grievances & Visitor Logs',
      description: 'New citizen complaints & overdue grievance tickets',
      webPortal: true,
      mobileWhatsApp: true
    }
  ],

  printerPreset: '58mm',
  slipWidthMm: 58,
  slipHeightAuto: true,
  slipHeightMm: 105,
  slipUrl: 'https://rajtantra.in/slip/vikram-patil',
  showOuterBorder: true,
  borderWidthPx: 1,
  borderStyle: 'solid',
  paddingTopMm: 4,
  paddingBottomMm: 4,
  paddingLeftMm: 4,
  paddingRightMm: 4,
  includeCandidatePhotoSymbol: true,
  includePollingTimings: true,
  includeQrBarcode: true,
  includeKaryakartaFooter: true,
  includeBilingualDetails: true,

  waBusinessNumber: '+91 98220 99000',
  waDefaultAttachment: 'PDF',
  waDailyThrottleLimit: 25000,
  waAutoStopOnStop: true,

  smsEntityId: '1101598421000048219',
  smsSenderId: 'INDATA',
  smsUnicodeEnabled: true,
  smsDndFilterEnabled: true,

  voiceCallerId: '020-6720-4400',
  voiceProfileName: 'Candidate Voice Clone HD (Marathi)',
  voiceWindowStart: '09:00',
  voiceWindowEnd: '20:30',
  voiceMaxRetries: 2,
  voiceDtmfKey1: 'Confirm Support',
  voiceDtmfKey2: 'Report Civic Issue',

  appNameEn: 'Vikram Patil Karyakarta App',
  appThemeColor: 'Blue',
  appAccountType: 'Sale (Permanent Account)',
  electionProjectRoot: 'Maharashtra Election',
  buildPdfExcelImport: true,
  buildAllowImage: true,
  buildApkEnabled: true,

  splashScreenImage: '',
  appIconImage: '',
  whatsappSplashImage: '',
  printerSplashBwImage: '',

  modWarRoomDashboard: true,
  modTotalVotersSearch: true,
  modFieldSurveyEntry: true,
  modVoterSlipDeliveryPrint: true,
  modOfficeGrievanceVisitors: true,
  strictBoothSerialEnforcement: true,
  offlineBoothModeEnabled: true,
  offlineAutoSyncInterval: 'Every 5 Mins',

  bluetoothThermalPrinterEnabled: true,
  directWhatsAppSlipSharingEnabled: true,
  maxSlipReprints: 'Max 2 Reprints',
  allowKaryakartaLanguageSwitch: true,

  instantDeactivationKickOut: true,
  singlePhoneDeviceLock: true,
  maskVoterMobileNumbers: true,
  screenshotBlockerEnabled: true,
  autoLogoutIdleSession: 'Every Midnight',

  mandatoryGpsGeoTagging: true,
  liveFieldMapTracking: true,
  householdBulkSurveyMode: true,
  pollingDayMarkVotedSos: true
};
