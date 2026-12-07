import { Campaign } from '../../types';

export type ChannelMode = 'WHATSAPP' | 'SMS' | 'AI_VOICE';

export type WorkspaceTab = 'OVERVIEW' | ChannelMode | 'BILLING';

export type ChannelSubTab =
  | 'DASHBOARD'
  | 'LIVE'
  | 'CREATE'
  | 'INDIVIDUAL'
  | 'AUTOMATED'
  | 'TEMPLATES'
  | 'STATS'
  | 'RESPONSES';

export type WhatsAppTemplateCategory = 'Utility' | 'Marketing' | 'Voter Slip';

export interface WorkspaceTemplate {
  id: string;
  name: string;
  channel: ChannelMode;
  status: 'APPROVED' | 'PENDING' | 'REJECTED';
  category: string;
  content: string;
  variables: string[];
  // WhatsApp specific
  waCategory?: WhatsAppTemplateCategory;
  headerMediaType?: 'NONE' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';
  headerMediaLabel?: string;
  quickReplies?: string[];
  ctaButtons?: { label: string; type: 'URL' | 'PHONE'; value: string }[];
  // SMS specific
  dltTemplateId?: string;
  senderId?: string;
  smsRoute?: 'Transactional' | 'Service Implicit' | 'Promotional';
  // AI Voice specific
  voiceType?: 'PRE_RECORDED' | 'DYNAMIC_TTS';
  audioFileName?: string;
  audioDurationSec?: number;
  language?: string;
}

export interface WorkspaceAutomationRule {
  id: string;
  name: string;
  campaignType: string;
  channel: ChannelMode;
  trigger: string;
  audience: string;
  lastExecution: string;
  nextExecution: string;
  status: 'ACTIVE' | 'DISABLED';
  executionCount: number;
  creditsConsumed: number;
  sentToday: number;
  failedCount: number;
  skippedCount: number;
  templateSnippet: string;
  dltMode?: 'Transactional' | 'Promotional';
}

export interface WorkspaceResponse {
  id: string;
  voterId?: string;
  voterName: string;
  mobile: string;
  boothNumber: number;
  campaign: string;
  channel: ChannelMode;
  messageReceived: string;
  receivedDate: string;
  responseStatus: 'NEW' | 'ACTIONED' | 'ARCHIVED';
  // WhatsApp interactive button or opt-out
  interactiveButton?: 'Need Transport' | 'Confirmed Support' | 'Send Voter Slip';
  isOptOut?: boolean;
  // SMS keyword/shortcode
  smsKeyword?: string;
  // AI Voice DTMF + STT
  dtmfKey?: string;
  dtmfLabel?: string;
  callDuration?: string;
  transcriptSummary?: string;
  appliedTags?: string[];
  politicalLeaning?: string;
  ticketCreatedId?: string;
}

export interface IndividualCommEntry {
  id: string;
  voterId: string;
  channel: ChannelMode;
  direction: 'OUTBOUND' | 'INBOUND';
  timestamp: string;
  content: string;
  status: 'DELIVERED' | 'READ' | 'ANSWERED' | 'FAILED';
  attachment?: string;
  callDuration?: string;
  transcript?: string;
}

export const INITIAL_WALLET_CREDITS = {
  whatsapp: 142500,
  sms: 88200,
  voice: 24000,
  totalBalanceInr: 48500
};

export const INITIAL_WORKSPACE_TEMPLATES: WorkspaceTemplate[] = [
  // WhatsApp Templates
  {
    id: 'tpl-wa-01',
    name: 'Official Voter Slip with Booth Map',
    channel: 'WHATSAPP',
    status: 'APPROVED',
    category: 'Voter Slip',
    waCategory: 'Voter Slip',
    headerMediaType: 'DOCUMENT',
    headerMediaLabel: 'Digital_Voter_Slip_2024.pdf',
    content:
      'Namaskar {{1}} ji! Your polling station is Booth #{{2}} (Serial #{{3}}). Please carry your EPIC/Aadhaar card on voting day.',
    variables: ['{{Voter_Name}}', '{{Booth_No}}', '{{Serial_No}}'],
    quickReplies: ['Need Transport', 'Confirmed Support'],
    ctaButtons: [{ label: 'View Booth Map', type: 'URL', value: 'https://maps.eci.gov.in/booth' }]
  },
  {
    id: 'tpl-wa-02',
    name: 'Kothrud Mega Rally Invitation Card',
    channel: 'WHATSAPP',
    status: 'APPROVED',
    category: 'Marketing',
    waCategory: 'Marketing',
    headerMediaType: 'IMAGE',
    headerMediaLabel: 'Rally_Poster_HD.png',
    content:
      'Join Adv. Vikram Patil tomorrow at 6:00 PM at Karve Statue Chowk for the Vikas Sankalp Sabha. Dear {{1}} ji, your presence in Booth #{{2}} strengthens our movement!',
    variables: ['{{Voter_Name}}', '{{Booth_No}}'],
    quickReplies: ['Confirmed Support', 'Need Transport'],
    ctaButtons: [{ label: 'Call Office Helpline', type: 'PHONE', value: '+91 20 6720 4400' }]
  },
  {
    id: 'tpl-wa-03',
    name: 'Grievance Ticket Resolution Alert',
    channel: 'WHATSAPP',
    status: 'PENDING',
    category: 'Utility',
    waCategory: 'Utility',
    headerMediaType: 'NONE',
    content:
      'Hello {{1}} ji, your civic issue near Booth #{{2}} (Serial #{{3}}) has been assigned to our ward team and is scheduled for inspection today.',
    variables: ['{{Voter_Name}}', '{{Booth_No}}', '{{Serial_No}}'],
    quickReplies: ['Issue Resolved', 'Request Callback']
  },
  {
    id: 'tpl-wa-04',
    name: 'Unverified Cash Incentive Offer Draft',
    channel: 'WHATSAPP',
    status: 'REJECTED',
    category: 'Marketing',
    waCategory: 'Marketing',
    headerMediaType: 'NONE',
    content:
      'Dear {{1}}, reply with bank details to receive campaign promo benefits immediately.',
    variables: ['{{Voter_Name}}']
  },
  // SMS Templates
  {
    id: 'tpl-sms-01',
    name: 'Election Day Morning Turnout Alert',
    channel: 'SMS',
    status: 'APPROVED',
    category: 'Voter Slip',
    dltTemplateId: '1107170984210045123',
    senderId: 'VIKPAT',
    smsRoute: 'Transactional',
    content:
      'Namaskar {{Voter_Name}}, polling starts at 7 AM. Your Booth is #{{Booth_No}}, Serial #{{Serial_No}}. Helpline: 1800220101 - VIKPAT',
    variables: ['{{Voter_Name}}', '{{Booth_No}}', '{{Serial_No}}']
  },
  {
    id: 'tpl-sms-02',
    name: 'Marathi Voter Slip & Transport SMS',
    channel: 'SMS',
    status: 'APPROVED',
    category: 'Utility',
    dltTemplateId: '1107170984210088912',
    senderId: 'RAJTNT',
    smsRoute: 'Service Implicit',
    content:
      'नमस्कार {{Voter_Name}} जी, तुमचे मतदान केंद्र बूथ #{{Booth_No}} (अनुक्रमांक {{Serial_No}}) आहे. मदतीसाठी कॉल करा.',
    variables: ['{{Voter_Name}}', '{{Booth_No}}', '{{Serial_No}}']
  },
  {
    id: 'tpl-sms-03',
    name: 'Manifesto Highlights Shortlink Push',
    channel: 'SMS',
    status: 'PENDING',
    category: 'Marketing',
    dltTemplateId: '1107170984210099301',
    senderId: 'INDATA',
    smsRoute: 'Promotional',
    content:
      'Read Pune 2024 Manifesto by Adv Vikram Patil for Booth #{{Booth_No}}: https://punepolls.in/m24 Reply STOP to opt out.',
    variables: ['{{Booth_No}}']
  },
  // AI Voice Scripts & Audio
  {
    id: 'tpl-voice-01',
    name: 'Candidate Personal Appeal (Marathi TTS + Variable)',
    channel: 'AI_VOICE',
    status: 'APPROVED',
    category: 'Election Day',
    voiceType: 'DYNAMIC_TTS',
    audioDurationSec: 38,
    language: 'Marathi (Pune Dialect)',
    content:
      'Namaskar {{Voter_Name}} ji, mi Adv. Vikram Patil bolat ahe. Aplya Booth #{{Booth_No}} madhil sarvangin vikasasathi, sakali 7 te sandhyakali 6 ya velet avashya matadan kara. Dhanyawad!',
    variables: ['{{Voter_Name}}', '{{Booth_No}}']
  },
  {
    id: 'tpl-voice-02',
    name: 'Studio Recording - Healthcare & Metro Vision',
    channel: 'AI_VOICE',
    status: 'APPROVED',
    category: 'Manifesto',
    voiceType: 'PRE_RECORDED',
    audioFileName: 'Vikram_Patil_Studio_Appeal_Marathi.mp3',
    audioDurationSec: 45,
    language: 'Marathi (Original Studio Audio)',
    content:
      '[Pre-Recorded Studio MP3] Personal voice appeal by Adv. Vikram Patil covering Pune Metro Line-3, Free Health Clinics, and Women Safety. Press 1 to confirm support, Press 2 to report a civic issue.',
    variables: ['{{Candidate_Name}}']
  },
  {
    id: 'tpl-voice-03',
    name: 'Senior Citizen Transport Van Confirmation',
    channel: 'AI_VOICE',
    status: 'PENDING',
    category: 'Utility',
    voiceType: 'DYNAMIC_TTS',
    audioDurationSec: 28,
    language: 'Marathi / Hindi Bilingual',
    content:
      'Namaskar {{Voter_Name}} ji, tumchya Booth #{{Booth_No}} sathi matadan divashi sakali 9 vajta free pickup van book keli ahe. Confirm karnyasathi 1 daba.',
    variables: ['{{Voter_Name}}', '{{Booth_No}}']
  }
];

export const INITIAL_AUTOMATION_RULES: WorkspaceAutomationRule[] = [
  // WhatsApp
  {
    id: 'auto-wa-01',
    name: 'Auto-Send Voter Slip on Survey Completion',
    campaignType: 'Voter Slip Sharing',
    channel: 'WHATSAPP',
    trigger: 'Real-time when Karyakarta marks doorstep survey COMPLETED',
    audience: 'Surveyed Voters with Valid WhatsApp Number',
    lastExecution: '12 mins ago (18 sent)',
    nextExecution: 'Event-driven (Instant)',
    status: 'ACTIVE',
    executionCount: 1842,
    creditsConsumed: 1842,
    sentToday: 164,
    failedCount: 3,
    skippedCount: 12,
    templateSnippet: 'Namaskar {{Voter_Name}} ji! Here is your official digital voter slip for Booth #{{Booth_No}}...'
  },
  {
    id: 'auto-wa-02',
    name: 'Birthday & Anniversary Greetings Engine',
    campaignType: 'Birthday / Anniversary',
    channel: 'WHATSAPP',
    trigger: 'Daily at 08:00 AM (Matches Voter DOB / Anniversary)',
    audience: 'Registered Voters celebrating Birthday/Anniversary today',
    lastExecution: 'Today, 08:00 AM (48 sent)',
    nextExecution: 'Tomorrow, 08:00 AM',
    status: 'ACTIVE',
    executionCount: 924,
    creditsConsumed: 924,
    sentToday: 48,
    failedCount: 0,
    skippedCount: 4,
    templateSnippet: 'Happy Birthday {{Voter_Name}} ji! Wishing you health and prosperity — Adv. Vikram Patil.'
  },
  {
    id: 'auto-wa-03',
    name: 'Election-Day Morning Voting Reminder (7:00 AM)',
    campaignType: 'Election Day Reminder',
    channel: 'WHATSAPP',
    trigger: 'Election Day at 07:00 AM IST',
    audience: 'All Verified Supporters & Swing Voters (Booths #101–#108)',
    lastExecution: 'Scheduled for Poll Day',
    nextExecution: '19 Nov, 07:00 AM',
    status: 'ACTIVE',
    executionCount: 0,
    creditsConsumed: 0,
    sentToday: 0,
    failedCount: 0,
    skippedCount: 0,
    templateSnippet: 'Polling has started! Visit Booth #{{Booth_No}} early to beat queues. Reply Need Transport for van.'
  },
  {
    id: 'auto-wa-04',
    name: 'Office Grievance Ticket Status Update',
    campaignType: 'Utility Alert',
    channel: 'WHATSAPP',
    trigger: 'Instant on Office Ticket Status Change (OPEN → IN_PROGRESS / RESOLVED)',
    audience: 'Citizens with Active Grievance Tickets',
    lastExecution: 'Today, 11:20 AM (11 sent)',
    nextExecution: 'Event-driven (Instant)',
    status: 'DISABLED',
    executionCount: 412,
    creditsConsumed: 412,
    sentToday: 11,
    failedCount: 0,
    skippedCount: 1,
    templateSnippet: 'Update on your grievance ticket: Our ward engineer has completed field resolution.'
  },
  // SMS
  {
    id: 'auto-sms-01',
    name: 'DLT Transactional Voter Slip Dispatch on Survey',
    campaignType: 'Voter Slip Sharing',
    channel: 'SMS',
    trigger: 'Real-time after Field Survey Verification',
    audience: 'All Surveyed Electors (Fallback + Primary)',
    lastExecution: 'Today, 10:15 AM (94 sent)',
    nextExecution: 'Event-driven (Instant)',
    status: 'ACTIVE',
    executionCount: 2410,
    creditsConsumed: 2410,
    sentToday: 94,
    failedCount: 4,
    skippedCount: 9,
    dltMode: 'Transactional',
    templateSnippet: 'Your Booth is #{{Booth_No}}, Serial #{{Serial_No}}. Helpline: 1800220101 - VIKPAT'
  },
  {
    id: 'auto-sms-02',
    name: 'Election-Day 7:00 AM DLT Turnout Reminder',
    campaignType: 'Election Day Reminder',
    channel: 'SMS',
    trigger: 'Election Day at 07:00 AM (DLT Transactional Gate)',
    audience: 'Entire Constituency Voter Roll',
    lastExecution: 'Scheduled',
    nextExecution: '19 Nov, 07:00 AM',
    status: 'ACTIVE',
    executionCount: 0,
    creditsConsumed: 0,
    sentToday: 0,
    failedCount: 0,
    skippedCount: 0,
    dltMode: 'Transactional',
    templateSnippet: 'Polls are open from 7 AM to 6 PM! Cast your vote at Booth #{{Booth_No}} - RAJTNT'
  },
  {
    id: 'auto-sms-03',
    name: 'Festival & Birthday Promotional SMS (Non-DND)',
    campaignType: 'Festival / Birthday',
    channel: 'SMS',
    trigger: 'Daily at 08:30 AM (Non-DND Scrubbed List)',
    audience: 'Non-DND Electors with Matching DOB',
    lastExecution: 'Today, 08:30 AM (32 sent)',
    nextExecution: 'Tomorrow, 08:30 AM',
    status: 'DISABLED',
    executionCount: 680,
    creditsConsumed: 680,
    sentToday: 32,
    failedCount: 1,
    skippedCount: 14,
    dltMode: 'Promotional',
    templateSnippet: 'Warm Birthday wishes from Adv Vikram Patil & Team! Wishing you a great year ahead.'
  },
  // AI Voice
  {
    id: 'auto-voice-01',
    name: 'Election-Day 9:00 AM Turnout Reminder Call',
    campaignType: 'Election Day Reminder',
    channel: 'AI_VOICE',
    trigger: 'Election Day at 09:00 AM (Skip Already Voted)',
    audience: 'Selected Supporter Voters (Booths #101–#108)',
    lastExecution: 'Scheduled',
    nextExecution: '19 Nov, 09:00 AM',
    status: 'ACTIVE',
    executionCount: 0,
    creditsConsumed: 0,
    sentToday: 0,
    failedCount: 0,
    skippedCount: 0,
    templateSnippet: 'Namaskar {{Voter_Name}} ji, sakali 9 vajta matadan karun lokshahi majboot kara!'
  },
  {
    id: 'auto-voice-02',
    name: 'Senior Citizen Wheelchair Pickup Reminder Call',
    campaignType: 'Booth Assistance',
    channel: 'AI_VOICE',
    trigger: '1 Day Prior to Election at 04:00 PM',
    audience: 'Age 65+ Voters with Wheelchair Flag',
    lastExecution: 'Yesterday, 04:00 PM (120 calls)',
    nextExecution: '18 Nov, 04:00 PM',
    status: 'ACTIVE',
    executionCount: 465,
    creditsConsumed: 930,
    sentToday: 42,
    failedCount: 5,
    skippedCount: 2,
    templateSnippet: 'Namaskar {{Voter_Name}} ji, tumchya Booth #{{Booth_No}} sathi free pickup van book ahe. Press 1 to confirm.'
  }
];

export const INITIAL_WORKSPACE_RESPONSES: WorkspaceResponse[] = [
  // WhatsApp
  {
    id: 'resp-wa-01',
    voterId: '46250582',
    voterName: 'Rajesh Ramchandra Patil',
    mobile: '+91 98221 44001',
    boothNumber: 101,
    campaign: 'Voter Slip Broadcast - Booths 101 to 105',
    channel: 'WHATSAPP',
    messageReceived: 'Got the digital voter slip. Please send a transport van at 9 AM for my elderly parents.',
    receivedDate: 'Today, 10:45 AM',
    responseStatus: 'NEW',
    interactiveButton: 'Need Transport',
    appliedTags: ['Transport Needed']
  },
  {
    id: 'resp-wa-02',
    voterId: '46251584',
    voterName: 'Kavita Ashok Patil',
    mobile: '+91 98230 99887',
    boothNumber: 108,
    campaign: 'Kothrud Mega Rally Invitation Card',
    channel: 'WHATSAPP',
    messageReceived: 'Confirmed Support button tapped! Our entire society wing (32 families) is voting together at 8 AM.',
    receivedDate: 'Today, 09:30 AM',
    responseStatus: 'ACTIONED',
    interactiveButton: 'Confirmed Support',
    politicalLeaning: 'STRONG_SUPPORTER',
    appliedTags: ['Society Lead']
  },
  {
    id: 'resp-wa-03',
    voterId: '46251585',
    voterName: 'Surendra Mohan Joshi',
    mobile: '+91 99221 00398',
    boothNumber: 105,
    campaign: 'Shiv Jayanti Greetings Broadcast',
    channel: 'WHATSAPP',
    messageReceived: 'STOP — Please unsubscribe my number from campaign promotional messages.',
    receivedDate: 'Yesterday, 06:12 PM',
    responseStatus: 'NEW',
    isOptOut: true,
    appliedTags: ['Opt-Out Requested']
  },
  // SMS
  {
    id: 'resp-sms-01',
    voterId: '46250582',
    voterName: 'Rajesh Ramchandra Patil',
    mobile: '+91 98221 44001',
    boothNumber: 101,
    campaign: 'Youth First-Time Voter Drive',
    channel: 'SMS',
    messageReceived: 'SLIP 101 — Requested booth address & serial number via SMS shortcode 56161.',
    receivedDate: 'Today, 11:05 AM',
    responseStatus: 'NEW',
    smsKeyword: 'SLIP'
  },
  {
    id: 'resp-sms-02',
    voterName: 'Manoj Prabhakar Kulkarni',
    mobile: '+91 97650 88214',
    boothNumber: 103,
    campaign: 'Election Day Morning Turnout Alert',
    channel: 'SMS',
    messageReceived: 'HELP WATER — Water supply pressure low in Ganesh Nagar Lane 3 since yesterday.',
    receivedDate: 'Today, 08:40 AM',
    responseStatus: 'NEW',
    smsKeyword: 'HELP'
  },
  {
    id: 'resp-sms-03',
    voterName: 'Anjali Deepak Gokhale',
    mobile: '+91 98501 77412',
    boothNumber: 106,
    campaign: 'Manifesto Highlights Shortlink Push',
    channel: 'SMS',
    messageReceived: 'STOP — Logged in TRAI DLT opt-out suppression list.',
    receivedDate: 'Yesterday, 04:55 PM',
    responseStatus: 'ACTIONED',
    smsKeyword: 'STOP',
    isOptOut: true
  },
  // AI Voice
  {
    id: 'resp-voice-01',
    voterId: '46251585',
    voterName: 'Surendra Mohan Joshi',
    mobile: '+91 99221 00398',
    boothNumber: 105,
    campaign: 'Candidate Audio Message by Adv. Vikram Patil',
    channel: 'AI_VOICE',
    messageReceived: 'Pressed Key 1 (Confirmed Support) — Requested morning cab pickup.',
    receivedDate: 'Today, 09:12 AM',
    responseStatus: 'NEW',
    dtmfKey: '1',
    dtmfLabel: 'Press 1: Confirmed Support',
    callDuration: '44s',
    transcriptSummary:
      'AI STT Summary: "Yes, we listened to Vikram Patil\'s entire speech. I pressed 1 to confirm our household support. Please arrange pickup for Booth 105."'
  },
  {
    id: 'resp-voice-02',
    voterName: 'Sunita Ramesh Chavan',
    mobile: '+91 98225 66109',
    boothNumber: 104,
    campaign: 'Senior Citizen Wheelchair Van Coordination',
    channel: 'AI_VOICE',
    messageReceived: 'Pressed Key 2 (Report Civic Issue) — Streetlight outage near Paud Road School.',
    receivedDate: 'Today, 10:02 AM',
    responseStatus: 'NEW',
    dtmfKey: '2',
    dtmfLabel: 'Press 2: Civic Issue Reported',
    callDuration: '52s',
    transcriptSummary:
      'AI STT Summary: "Streetlights outside Pune Municipal Primary School No. 18 are off for 3 days. Need immediate repair before polling day."'
  }
];

export const INITIAL_INDIVIDUAL_COMMS: IndividualCommEntry[] = [
  {
    id: 'ic-1',
    voterId: '46250582',
    channel: 'WHATSAPP',
    direction: 'OUTBOUND',
    timestamp: 'Yesterday, 04:30 PM',
    content: 'Namaskar Rajesh Ramchandra Patil ji! Your polling station is Booth #101 (Navbharat High School, Room 1). Attached is your official Voter Slip PDF.',
    status: 'READ',
    attachment: 'Voter_Slip_WXE5488123.pdf'
  },
  {
    id: 'ic-2',
    voterId: '46250582',
    channel: 'SMS',
    direction: 'OUTBOUND',
    timestamp: '16 Apr, 06:00 PM',
    content: 'Reminder: Your Booth is #101, Serial #1. Helpline: 1800220101 - VIKPAT',
    status: 'DELIVERED'
  },
  {
    id: 'ic-3',
    voterId: '46250582',
    channel: 'AI_VOICE',
    direction: 'OUTBOUND',
    timestamp: '15 Apr, 11:15 AM',
    content: 'Candidate Audio Broadcast - Healthcare & Metro Appeal (Marathi HD)',
    status: 'ANSWERED',
    callDuration: '41s',
    transcript: 'Voter listened to full audio (41s) and pressed DTMF key 1 to confirm attendance at Kothrud Sabha.'
  }
];

export const CHANNEL_FAILURE_DIAGNOSTICS: Record<
  ChannelMode,
  { label: string; count: number; percent: number; color: string }[]
> = {
  WHATSAPP: [
    { label: 'Invalid / Non-WhatsApp Number', count: 294, percent: 58, color: 'bg-rose-500' },
    { label: 'User Opt-Out (STOP / Block)', count: 118, percent: 23, color: 'bg-amber-500' },
    { label: 'Meta Cloud Rate Limit / 24h Window', count: 96, percent: 19, color: 'bg-blue-500' }
  ],
  SMS: [
    { label: 'TRAI DND Scrubbed / Blocked', count: 142, percent: 52, color: 'bg-amber-500' },
    { label: 'Operator Timeout / Out of Coverage', count: 88, percent: 32, color: 'bg-rose-500' },
    { label: 'DLT Header / Variable Mismatch', count: 44, percent: 16, color: 'bg-blue-500' }
  ],
  AI_VOICE: [
    { label: 'No Answer / Ringing Timeout', count: 920, percent: 56, color: 'bg-amber-500' },
    { label: 'Line Busy / Call Rejected', count: 485, percent: 29, color: 'bg-rose-500' },
    { label: 'Switched Off / Unreachable', count: 245, percent: 15, color: 'bg-slate-500' }
  ]
};

export const PRABHAAG_COST_BREAKDOWN = [
  { prabhaag: 'Prabhaag 12 - Kothrud West', booths: '101, 102, 103', sent: 14200, creditsUsed: 14200, costInr: 4260 },
  { prabhaag: 'Prabhaag 13 - Erandwane', booths: '104, 105', sent: 9850, creditsUsed: 9850, costInr: 2955 },
  { prabhaag: 'Prabhaag 14 - Shivajinagar', booths: '106, 107, 108', sent: 11400, creditsUsed: 11400, costInr: 3420 }
];

// -------------------------------------------------------------
// Recharge & Billing: Combo Plans, Top-Up Slabs & Quota Requests
// -------------------------------------------------------------
export interface ComboPlanTier {
  id: string;
  name: string;
  popular?: boolean;
  whatsappQuota: number;
  smsQuota: number;
  voiceQuota: number;
  packagePriceInr: number;
  description: string;
}

export const COMBO_PLAN_TIERS: ComboPlanTier[] = [
  {
    id: 'combo-starter',
    name: 'Starter Ward Combo',
    whatsappQuota: 25000,
    smsQuota: 25000,
    voiceQuota: 5000,
    packagePriceInr: 18500,
    description: 'Ideal for ward-level voter slip dispatch & event outreach.'
  },
  {
    id: 'combo-booster',
    name: 'Constituency Booster Combo',
    popular: true,
    whatsappQuota: 50000,
    smsQuota: 50000,
    voiceQuota: 15000,
    packagePriceInr: 35000,
    description: 'High-impact multi-channel coverage across all constituency booths.'
  },
  {
    id: 'combo-mega',
    name: 'Mega Election Blitz Combo',
    whatsappQuota: 200000,
    smsQuota: 200000,
    voiceQuota: 50000,
    packagePriceInr: 115000,
    description: 'Full-scale constituency blitz covering polling day & runoff bursts.'
  }
];

export interface QuotaSlabOption {
  value: number;
  shortLabel: string;
}

export const QUOTA_SLAB_OPTIONS: QuotaSlabOption[] = [
  { value: 5000, shortLabel: '5,000' },
  { value: 10000, shortLabel: '10,000' },
  { value: 100000, shortLabel: '1,00,000 (1 Lakh)' },
  { value: 500000, shortLabel: '5,00,000 (5 Lakh)' }
];

export type QuotaRequestStatus = 'PENDING_SUPER_ADMIN' | 'APPROVED' | 'REJECTED';

export interface QuotaRequestRecord {
  id: string;
  requestedAt: string;
  candidateName: string;
  constituency: string;
  requestKind: 'COMBO' | ChannelMode;
  planOrChannelLabel: string;
  whatsappQuota: number;
  smsQuota: number;
  voiceQuota: number;
  estimatedAmountInr: number;
  remarks?: string;
  status: QuotaRequestStatus;
  reviewedBy?: string;
  reviewedAt?: string;
}

export const INITIAL_QUOTA_REQUESTS: QuotaRequestRecord[] = [
  {
    id: 'REQ-104',
    requestedAt: 'Today, 11:30 AM',
    candidateName: 'Adv. Vikram Patil',
    constituency: '34 - Pune Parliamentary Constituency (215 - Kasba Peth)',
    requestKind: 'WHATSAPP',
    planOrChannelLabel: 'WhatsApp Top-Up — 1,00,000 Messages',
    whatsappQuota: 100000,
    smsQuota: 0,
    voiceQuota: 0,
    estimatedAmountInr: 65000,
    remarks: 'For pre-polling Booth #101–#108 digital voter slip blast.',
    status: 'PENDING_SUPER_ADMIN'
  },
  {
    id: 'REQ-103',
    requestedAt: '18 Nov 2024, 04:15 PM',
    candidateName: 'Adv. Vikram Patil',
    constituency: '34 - Pune Parliamentary Constituency (215 - Kasba Peth)',
    requestKind: 'COMBO',
    planOrChannelLabel: 'Constituency Booster Combo',
    whatsappQuota: 50000,
    smsQuota: 50000,
    voiceQuota: 15000,
    estimatedAmountInr: 35000,
    remarks: 'PO #IND-2024-089 approved for phase 2 outreach.',
    status: 'APPROVED',
    reviewedBy: 'Super Admin (HQ Finance)',
    reviewedAt: '18 Nov 2024, 05:05 PM'
  },
  {
    id: 'REQ-102',
    requestedAt: '15 Nov 2024, 10:20 AM',
    candidateName: 'Adv. Vikram Patil',
    constituency: '34 - Pune Parliamentary Constituency (215 - Kasba Peth)',
    requestKind: 'SMS',
    planOrChannelLabel: 'DLT SMS Top-Up — 1,00,000 SMS',
    whatsappQuota: 0,
    smsQuota: 100000,
    voiceQuota: 0,
    estimatedAmountInr: 15000,
    remarks: 'Youth voter awareness DLT batch.',
    status: 'APPROVED',
    reviewedBy: 'Super Admin (State War Room)',
    reviewedAt: '15 Nov 2024, 11:10 AM'
  },
  {
    id: 'REQ-101',
    requestedAt: '10 Nov 2024, 02:40 PM',
    candidateName: 'Adv. Vikram Patil',
    constituency: '34 - Pune Parliamentary Constituency (215 - Kasba Peth)',
    requestKind: 'AI_VOICE',
    planOrChannelLabel: 'AI Voice Calling Top-Up — 5,00,000 Calls / Mins',
    whatsappQuota: 0,
    smsQuota: 0,
    voiceQuota: 500000,
    estimatedAmountInr: 425000,
    remarks: 'Exceeded ward phase limit — resubmit with 1 Lakh slab.',
    status: 'REJECTED',
    reviewedBy: 'Super Admin (HQ Finance)',
    reviewedAt: '10 Nov 2024, 03:45 PM'
  }
];
