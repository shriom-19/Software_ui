import {
  CURRENT_ELECTION_CONTEXT,
  MOCK_BOOTHS,
  MOCK_VOTERS,
  MOCK_KARYAKARTAS,
  MOCK_BLOS,
  MOCK_TICKETS,
  MOCK_CAMPAIGNS,
  MOCK_AUDIT_LOGS,
  MOCK_USERS
} from '../../data/mockData';

export type ExportFormat = 'EXCEL' | 'PDF' | 'DOC' | 'CSV';

export interface RowFilterDef {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

export interface ReportItemDef {
  id: string;
  auditActionName: string;
  title: string;
  description: string;
  formats: ExportFormat[];
  rowFilters: RowFilterDef[];
}

export interface ReportSectionDef {
  id: string;
  number: number;
  title: string;
  shortLabel: string;
  subtitle: string;
  reports: ReportItemDef[];
}

export interface GlobalReportFilters {
  prabhaag: string;
  booth: string;
  karyakarta: string;
  dateRange: 'ALL' | 'TODAY' | 'LAST_7_DAYS' | 'CUSTOM';
  customFrom: string;
  customTo: string;
  defaultFormat: ExportFormat;
}

export const REPORT_SECTIONS: ReportSectionDef[] = [
  {
    id: 'war-room',
    number: 1,
    title: 'War Room Dashboard',
    shortLabel: '1. War Room',
    subtitle: 'Executive KPI snapshots, constituency sentiment, and booth readiness grades.',
    reports: [
      {
        id: 'wr-exec-summary',
        auditActionName: 'EXPORT_EXECUTIVE_WAR_ROOM_SUMMARY_REPORT',
        title: 'Executive War Room Summary Report',
        description: 'Overall booth grade, voter sentiment, turnout telemetry & KPI snapshot',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'scope',
            label: 'Summary Scope',
            options: [
              { value: 'FULL', label: 'Full Constituency' },
              { value: 'PRIORITY', label: 'Swing & Vulnerable Booths' }
            ]
          }
        ]
      },
      {
        id: 'wr-booth-matrix',
        auditActionName: 'EXPORT_BOOTH_READINESS_GRADE_MATRIX',
        title: 'Booth-wise Readiness & Grade Matrix',
        description: 'Grade A/B/C booth health breakdown, BLO mapping & slip readiness',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'grade',
            label: 'Booth Grade',
            options: [
              { value: 'ALL', label: 'All Grades (A–D)' },
              { value: 'A', label: 'Grade A Only' },
              { value: 'B', label: 'Grade B Only' },
              { value: 'C', label: 'Grade C Only' },
              { value: 'D', label: 'Grade D Only' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'live-polling',
    number: 2,
    title: 'Polling Day & Live Polling',
    shortLabel: '2. Live Polling',
    subtitle: 'Turnout tallies, unvoted supporter mobilization lists, and hourly velocity sheets.',
    reports: [
      {
        id: 'lp-final-tally',
        auditActionName: 'EXPORT_POST_POLLING_FINAL_TURNOUT_REPORT',
        title: 'Post-Polling Final Turnout & Vote Tally Report',
        description: 'Booth-by-booth voted vs. unvoted count & % (available once polling closes)',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'sort',
            label: 'Sort By',
            options: [
              { value: 'BOOTH', label: 'Booth Number' },
              { value: 'HIGH_TURNOUT', label: 'Highest Turnout %' },
              { value: 'LOW_TURNOUT', label: 'Lowest Turnout %' }
            ]
          }
        ]
      },
      {
        id: 'lp-unvoted-supporters',
        auditActionName: 'EXPORT_UNVOTED_SUPPORTERS_LIST',
        title: 'Unvoted Supporters List',
        description: 'Voters marked Supporter who have not voted yet for immediate mobilization',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'leaning',
            label: 'Supporter Tier',
            options: [
              { value: 'ALL_SUPPORTERS', label: 'All Supporters' },
              { value: 'STRONG_SUPPORTER', label: 'Strong Supporters Only' }
            ]
          }
        ]
      },
      {
        id: 'lp-hourly-velocity',
        auditActionName: 'EXPORT_LIVE_POLLING_HOURLY_VELOCITY_SHEET',
        title: 'Live Polling Hour-by-Hour Velocity Sheet',
        description: 'Time-slot cumulative voting progression (07:00 AM to 06:00 PM)',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'slot',
            label: 'Checkpoint Window',
            options: [
              { value: 'ALL', label: 'All Checkpoints' },
              { value: 'MORNING', label: '07:00 AM – 01:00 PM' },
              { value: 'AFTERNOON', label: '01:00 PM – 06:00 PM' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'office-issues',
    number: 3,
    title: 'Office & Issues (Grievances)',
    shortLabel: '3. Office & Issues',
    subtitle: 'Citizen grievance tracking, resolution status, and constituency visitor registers.',
    reports: [
      {
        id: 'oi-grievances-list',
        auditActionName: 'EXPORT_OFFICE_ISSUES_GRIEVANCES_LIST',
        title: 'All Office Issues & Grievances List',
        description: 'Complete citizen grievance register with resolution notes and ward mapping',
        formats: ['PDF', 'EXCEL', 'DOC'],
        rowFilters: [
          {
            key: 'category',
            label: 'Issue Category',
            options: [
              { value: 'ALL', label: 'All Categories' },
              { value: 'Water Supply', label: 'Water Supply' },
              { value: 'Roads & Potholes', label: 'Roads & Potholes' },
              { value: 'Streetlights', label: 'Streetlights' },
              { value: 'Sanitation', label: 'Sanitation' }
            ]
          },
          {
            key: 'status',
            label: 'Status',
            options: [
              { value: 'ALL', label: 'All Statuses' },
              { value: 'OPEN', label: 'Open' },
              { value: 'IN_PROGRESS', label: 'In Progress' },
              { value: 'RESOLVED', label: 'Resolved' }
            ]
          },
          {
            key: 'priority',
            label: 'Priority',
            options: [
              { value: 'ALL', label: 'All Priorities' },
              { value: 'HIGH', label: 'High' },
              { value: 'MEDIUM', label: 'Medium' },
              { value: 'LOW', label: 'Low' }
            ]
          }
        ]
      },
      {
        id: 'oi-visitor-register',
        auditActionName: 'EXPORT_VISITOR_LOG_APPOINTMENT_REGISTER',
        title: 'Visitor Log & Citizen Appointment Register',
        description: 'Daily office walk-in visitors, appointment reasons, and staff follow-ups',
        formats: ['PDF', 'EXCEL', 'DOC'],
        rowFilters: [
          {
            key: 'visitStatus',
            label: 'Appointment Status',
            options: [
              { value: 'ALL', label: 'All Visits' },
              { value: 'COMPLETED', label: 'Completed' },
              { value: 'PENDING', label: 'Follow-up Pending' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'total-voters',
    number: 4,
    title: 'Total Voters & Segmentation',
    shortLabel: '4. Total Voters',
    subtitle: 'Full electoral rolls, phone-verified lists, duplicate audits, and voter segments.',
    reports: [
      {
        id: 'tv-full-roll',
        auditActionName: 'EXPORT_COMPLETE_ELECTORAL_ROLL_REPORT',
        title: 'Complete Electoral Roll Report',
        description: 'Full verified voter directory with EPIC, Part/Serial, Booth & address',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'verified',
            label: 'Verification',
            options: [
              { value: 'ALL', label: 'All Electors' },
              { value: 'VERIFIED', label: 'Verified Only' }
            ]
          }
        ]
      },
      {
        id: 'tv-phone-available',
        auditActionName: 'EXPORT_PHONE_AVAILABLE_VOTERS_LIST',
        title: 'Phone-Available Voters List',
        description: 'Voters with verified mobile numbers ready for SMS/WhatsApp/Voice outreach',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'channelReady',
            label: 'Contactability',
            options: [
              { value: 'ALL_MOBILE', label: 'All Mobile Numbers' },
              { value: 'WHATSAPP_ACTIVE', label: 'WhatsApp Active Only' }
            ]
          }
        ]
      },
      {
        id: 'tv-dubar-voters',
        auditActionName: 'EXPORT_DUBAR_DUPLICATE_VOTERS_REPORT',
        title: 'Dubar (Duplicate) Voters Report',
        description: 'Flagged duplicate / multi-entry voters detected across polling booths',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'matchType',
            label: 'Duplicate Match',
            options: [
              { value: 'ALL', label: 'All Flagged Entries' },
              { value: 'EPIC', label: 'Exact EPIC Match' },
              { value: 'DEMOGRAPHIC', label: 'Name + Age + Relative' }
            ]
          }
        ]
      },
      {
        id: 'tv-community-caste',
        auditActionName: 'EXPORT_COMMUNITY_CASTE_WISE_VOTER_REPORT',
        title: 'Community / Caste-wise Voter Report',
        description: 'Elector directory grouped by community cluster and social category',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'caste',
            label: 'Category',
            options: [
              { value: 'ALL', label: 'All Categories' },
              { value: 'Maratha', label: 'Maratha' },
              { value: 'Brahmin', label: 'Brahmin' },
              { value: 'OBC', label: 'OBC' },
              { value: 'SC', label: 'SC / Neo-Buddhist' }
            ]
          }
        ]
      },
      {
        id: 'tv-political-segment',
        auditActionName: 'EXPORT_POLITICAL_INTEREST_AGE_GENDER_REPORT',
        title: 'Political Interest & Age/Gender Segment Reports',
        description: 'Supporters, Neutrals, Opponents, Youth (18–25) & Senior Citizens (60+)',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'segment',
            label: 'Target Segment',
            options: [
              { value: 'ALL', label: 'All Segments' },
              { value: 'SUPPORTERS', label: 'Supporters' },
              { value: 'NEUTRAL', label: 'Neutrals / Swing' },
              { value: 'OPPONENTS', label: 'Opponents' },
              { value: 'YOUTH', label: 'Youth (18–25)' },
              { value: 'SENIORS', label: 'Senior Citizens (60+)' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'phone-book',
    number: 5,
    title: 'Phone Book',
    shortLabel: '5. Phone Book',
    subtitle: 'Master contact directory of voters, influencers, society heads & booth leads.',
    reports: [
      {
        id: 'pb-master-directory',
        auditActionName: 'EXPORT_MASTER_PHONE_BOOK_DIRECTORY',
        title: 'Master Phone Book Directory',
        description: 'All stored voter, influencer, society head & contact numbers with tags',
        formats: ['EXCEL', 'CSV', 'PDF'],
        rowFilters: [
          {
            key: 'tag',
            label: 'Contact Tag',
            options: [
              { value: 'ALL', label: 'All Contacts' },
              { value: 'INFLUENCER', label: 'Influencers Only' },
              { value: 'SOCIETY_HEAD', label: 'Society Heads' },
              { value: 'WORKER', label: 'Booth Workers' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'karyakarta-users',
    number: 6,
    title: 'Karyakarta Users',
    shortLabel: '6. Karyakartas',
    subtitle: 'Cadre directory, booth assignments, activity logs & serial range allocations.',
    reports: [
      {
        id: 'ku-full-directory',
        auditActionName: 'EXPORT_FULL_KARYAKARTA_DIRECTORY_REPORT',
        title: 'Full Karyakarta Directory Report',
        description: 'Complete field worker roster with mobile, designation & verification status',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'role',
            label: 'Cadre Role',
            options: [
              { value: 'ALL', label: 'All Roles' },
              { value: 'BOOTH_PRAMUKH', label: 'Booth Pramukh' },
              { value: 'SHAKTI_KENDRA', label: 'Shakti Kendra Head' },
              { value: 'VOLUNTEER', label: 'Field Volunteer' }
            ]
          }
        ]
      },
      {
        id: 'ku-area-booth-list',
        auditActionName: 'EXPORT_AREA_BOOTH_WISE_KARYAKARTA_LIST',
        title: 'Area / Prabhaag & Booth-wise Karyakarta List',
        description: 'Ward and polling station mapping of active ground workers',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'assignment',
            label: 'Assignment',
            options: [
              { value: 'ALL', label: 'All Workers' },
              { value: 'ASSIGNED', label: 'Booth Assigned' }
            ]
          }
        ]
      },
      {
        id: 'ku-activity-login',
        auditActionName: 'EXPORT_KARYAKARTA_TIMEWISE_ACTIVITY_LOGIN_REPORT',
        title: 'Time-wise Activity & Login Report',
        description: 'Active vs. Inactive status, last active timestamp & mobile sync count',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'status',
            label: 'Login Status',
            options: [
              { value: 'ALL', label: 'All Users' },
              { value: 'ACTIVE', label: 'Active Only' },
              { value: 'INACTIVE', label: 'Inactive Only' }
            ]
          }
        ]
      },
      {
        id: 'ku-serial-allocation',
        auditActionName: 'EXPORT_ASSIGNED_WORK_SERIAL_RANGE_REPORT',
        title: 'Assigned Work & Serial Range Allocation Report',
        description: 'Assigned booths, electoral roll serial ranges & extra permissions granted',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'permissions',
            label: 'Permissions',
            options: [
              { value: 'ALL', label: 'All Allocations' },
              { value: 'EXTRA', label: 'Extra Permissions Granted' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'blo-info',
    number: 7,
    title: 'BLO Information',
    shortLabel: '7. BLO Info',
    subtitle: 'Official Booth Level Officer contact directory and polling station assignments.',
    reports: [
      {
        id: 'blo-full-directory',
        auditActionName: 'EXPORT_FULL_BLO_DIRECTORY_LIST',
        title: 'Full BLO Directory List',
        description: 'All Booth Level Officers with phone numbers, polling stations & ward filters',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'verified',
            label: 'Contact Verification',
            options: [
              { value: 'ALL', label: 'All BLOs' },
              { value: 'VERIFIED', label: 'Verified Phone Only' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'audit-trails',
    number: 8,
    title: 'Audit Trails & Software Activity',
    shortLabel: '8. Audit Trails',
    subtitle: 'Immutable system security logs, edits, and module-level user action records.',
    reports: [
      {
        id: 'at-complete-log',
        auditActionName: 'EXPORT_COMPLETE_SOFTWARE_AUDIT_LOG_REPORT',
        title: 'Complete Software Audit Log Report',
        description: 'Chronological ledger of all logins, edits, exports & permission updates',
        formats: ['EXCEL', 'CSV', 'PDF'],
        rowFilters: [
          {
            key: 'outcome',
            label: 'Outcome',
            options: [
              { value: 'ALL', label: 'All Outcomes' },
              { value: 'SUCCESS', label: 'Success' },
              { value: 'WARNING', label: 'Warning' },
              { value: 'DENIED', label: 'Denied' }
            ]
          }
        ]
      },
      {
        id: 'at-module-activity',
        auditActionName: 'EXPORT_SECTION_MODULE_WISE_ACTIVITY_REPORT',
        title: 'Section / Module-wise Activity Report',
        description: 'Filter audit events by portal module and performing actor',
        formats: ['EXCEL', 'CSV', 'PDF'],
        rowFilters: [
          {
            key: 'module',
            label: 'Portal Module',
            options: [
              { value: 'ALL', label: 'All Modules' },
              { value: 'Total Voters', label: 'Total Voters' },
              { value: 'Office & Issues', label: 'Office & Issues' },
              { value: 'Campaign Control', label: 'Campaign Control' },
              { value: 'Reports & Exports', label: 'Reports & Exports' }
            ]
          },
          {
            key: 'actorRole',
            label: 'Actor Role',
            options: [
              { value: 'ALL', label: 'All Actors' },
              { value: 'CANDIDATE_ADMIN', label: 'Candidate Admin' },
              { value: 'WAR_ROOM_HEAD', label: 'War Room Head' },
              { value: 'PRABHAAG_INCHARGE', label: 'Prabhaag Incharge' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'campaigns-responses',
    number: 9,
    title: 'Multi-Channel Campaigns & Responses',
    shortLabel: '9. Campaigns',
    subtitle: 'WhatsApp, DLT SMS, AI Voice performance logs and interactive voter replies.',
    reports: [
      {
        id: 'mc-all-summary',
        auditActionName: 'EXPORT_ALL_CAMPAIGN_MASTER_SUMMARY_REPORT',
        title: 'All-Campaign Master Summary Report',
        description: 'Combined WhatsApp, SMS & AI Voice performance, reach & credit usage',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'status',
            label: 'Campaign Status',
            options: [
              { value: 'ALL', label: 'All Statuses' },
              { value: 'RUNNING', label: 'Running' },
              { value: 'COMPLETED', label: 'Completed' },
              { value: 'SCHEDULED', label: 'Scheduled' }
            ]
          }
        ]
      },
      {
        id: 'mc-whatsapp',
        auditActionName: 'EXPORT_WHATSAPP_CAMPAIGN_REPORT',
        title: 'WhatsApp Campaign Report',
        description: 'Campaign-level WhatsApp sent, delivered, read receipts & failure metrics',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'delivery',
            label: 'Delivery Filter',
            options: [
              { value: 'ALL', label: 'All WhatsApp Campaigns' },
              { value: 'HIGH_READ', label: 'Read Rate > 70%' }
            ]
          }
        ]
      },
      {
        id: 'mc-sms',
        auditActionName: 'EXPORT_SMS_CAMPAIGN_REPORT',
        title: 'SMS Campaign Report',
        description: 'DLT gateway delivery counts, link clicks & DND bounce metrics',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'dltStatus',
            label: 'DLT Status',
            options: [
              { value: 'ALL', label: 'All SMS Campaigns' },
              { value: 'DELIVERED', label: 'DLT Delivered Only' }
            ]
          }
        ]
      },
      {
        id: 'mc-ai-voice',
        auditActionName: 'EXPORT_AI_VOICE_CALLING_REPORT',
        title: 'AI Voice Calling Report',
        description: 'Outbound AI calls dialed, pickup rate & average listening duration',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'pickup',
            label: 'Call Outcome',
            options: [
              { value: 'ALL', label: 'All Voice Campaigns' },
              { value: 'ANSWERED', label: 'Answered Calls Only' }
            ]
          }
        ]
      },
      {
        id: 'mc-responses',
        auditActionName: 'EXPORT_CAMPAIGN_REPLY_RESPONSE_REPORT',
        title: 'Reply & Response Report',
        description: 'All voter replies, interactive button clicks & DTMF keypad responses',
        formats: ['EXCEL', 'PDF', 'CSV'],
        rowFilters: [
          {
            key: 'respType',
            label: 'Response Type',
            options: [
              { value: 'ALL', label: 'All Responses' },
              { value: 'BUTTONS', label: 'Interactive Buttons' },
              { value: 'DTMF', label: 'DTMF Keypad' },
              { value: 'OPT_OUT', label: 'Opt-Out / STOP' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'voter-slip',
    number: 10,
    title: 'Voter Slip Distribution',
    shortLabel: '10. Voter Slips',
    subtitle: 'Printed vs. WhatsApp-sent slip tracking by booth and karyakarta performance.',
    reports: [
      {
        id: 'vs-status-report',
        auditActionName: 'EXPORT_VOTER_SLIP_DISTRIBUTION_STATUS_REPORT',
        title: 'Voter Slip Distribution Status Report',
        description: 'Printed vs. WhatsApp-sent vs. pending slips across the constituency',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'slipStatus',
            label: 'Slip Status',
            options: [
              { value: 'ALL', label: 'All Statuses' },
              { value: 'DELIVERED', label: 'Delivered' },
              { value: 'PRINTED', label: 'Printed Only' },
              { value: 'PENDING', label: 'Pending Distribution' }
            ]
          }
        ]
      },
      {
        id: 'vs-booth-report',
        auditActionName: 'EXPORT_AREA_BOOTH_WISE_SLIP_DISTRIBUTION_REPORT',
        title: 'Area / Booth-wise Slip Distribution Report',
        description: 'Polling station slip coverage percentage & pending household counts',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'coverage',
            label: 'Coverage Level',
            options: [
              { value: 'ALL', label: 'All Booths' },
              { value: 'BELOW_75', label: 'Below 75% (Priority)' },
              { value: 'ABOVE_75', label: '75%+ Completed' }
            ]
          }
        ]
      },
      {
        id: 'vs-karyakarta-perf',
        auditActionName: 'EXPORT_KARYAKARTA_SLIP_DISTRIBUTION_PERFORMANCE',
        title: 'Karyakarta-wise Slip Distribution Performance Report',
        description: 'Doorstep slip delivery counts and completion rate per assigned worker',
        formats: ['EXCEL', 'PDF', 'DOC'],
        rowFilters: [
          {
            key: 'tier',
            label: 'Performance Tier',
            options: [
              { value: 'ALL', label: 'All Karyakartas' },
              { value: 'TOP', label: 'Top Performers (85%+)' },
              { value: 'FOLLOWUP', label: 'Needs Follow-up (<70%)' }
            ]
          }
        ]
      }
    ]
  }
];

export interface GeneratedReportDataset {
  headers: string[];
  rows: (string | number)[][];
}

// Builds realistic scoped rows using portal mock data + active global & row filters
export function buildReportDataset(
  reportId: string,
  globalFilters: GlobalReportFilters,
  rowFilters: Record<string, string>
): GeneratedReportDataset {
  const boothNumFilter = globalFilters.booth !== 'ALL' ? Number(globalFilters.booth) : null;
  const prabhaagFilter = globalFilters.prabhaag !== 'ALL' ? globalFilters.prabhaag.toLowerCase() : null;

  const filteredBooths = MOCK_BOOTHS.filter((b) => {
    if (boothNumFilter && b.boothNumber !== boothNumFilter) return false;
    if (prabhaagFilter && !b.prabhaag.toLowerCase().includes(prabhaagFilter)) return false;
    return true;
  });

  const filteredVoters = MOCK_VOTERS.filter((v) => {
    if (boothNumFilter && v.boothNumber !== boothNumFilter) return false;
    if (prabhaagFilter && !v.prabhaag.toLowerCase().includes(prabhaagFilter)) return false;
    if (globalFilters.karyakarta !== 'ALL' && v.karyakartaName !== globalFilters.karyakarta) return false;
    return true;
  });

  // 1. War Room Dashboard
  if (reportId === 'wr-exec-summary' || reportId === 'wr-booth-matrix') {
    const gradeFilter = rowFilters.grade || 'ALL';
    const scope = rowFilters.scope || 'FULL';
    const rows = filteredBooths
      .filter((b) => (gradeFilter === 'ALL' ? true : b.grade === gradeFilter))
      .filter((b) => (scope === 'PRIORITY' ? b.isSwing || b.isVulnerable : true))
      .map((b) => [
        `#${b.boothNumber}`,
        b.name,
        b.prabhaag,
        b.totalVoters,
        `Grade ${b.grade}`,
        b.bloName,
        `${b.slipsDeliveredPercent}%`,
        `${b.projectedTurnoutPercent}%`
      ]);
    return {
      headers: ['Booth #', 'Polling Station', 'Prabhaag', 'Total Voters', 'Grade', 'BLO Incharge', 'Slips Delivered', 'Projected Turnout'],
      rows
    };
  }

  // 2. Live Polling
  if (reportId === 'lp-final-tally') {
    const sorted = [...filteredBooths].sort((a, b) => {
      if (rowFilters.sort === 'HIGH_TURNOUT') return b.lastTurnoutPercent - a.lastTurnoutPercent;
      if (rowFilters.sort === 'LOW_TURNOUT') return a.lastTurnoutPercent - b.lastTurnoutPercent;
      return a.boothNumber - b.boothNumber;
    });
    return {
      headers: ['Booth #', 'Polling Station', 'Registered Voters', 'Votes Cast', 'Remaining Voters', 'Final Turnout %'],
      rows: sorted.map((b) => {
        const cast = Math.round((b.totalVoters * b.lastTurnoutPercent) / 100);
        return [`#${b.boothNumber}`, b.name, b.totalVoters, cast, b.totalVoters - cast, `${b.lastTurnoutPercent}%`];
      })
    };
  }

  if (reportId === 'lp-unvoted-supporters') {
    const tier = rowFilters.leaning || 'ALL_SUPPORTERS';
    const list = filteredVoters.filter((v) => {
      if (v.hasVoted) return false;
      if (tier === 'STRONG_SUPPORTER') return v.politicalLeaning === 'STRONG_SUPPORTER';
      return v.politicalLeaning === 'STRONG_SUPPORTER' || v.politicalLeaning === 'LEANING_SUPPORTER';
    });
    return {
      headers: ['EPIC ID', 'Voter Name', 'Mobile', 'Booth #', 'Political Leaning', 'Assigned Karyakarta'],
      rows: list.map((v) => [v.epicNumber, v.fullName, v.mobile, `#${v.boothNumber}`, v.politicalLeaning, v.karyakartaName || 'Unassigned'])
    };
  }

  if (reportId === 'lp-hourly-velocity') {
    const slots = [
      { time: '07:00 AM', pct: '4.6%', votes: 465 },
      { time: '09:00 AM', pct: '12.6%', votes: 1276 },
      { time: '11:00 AM', pct: '23.4%', votes: 2370 },
      { time: '01:00 PM', pct: '34.2%', votes: 3463 },
      { time: '03:00 PM', pct: '44.0%', votes: 4456 },
      { time: '05:00 PM', pct: '53.7%', votes: 5438 },
      { time: '06:00 PM', pct: '57.1%', votes: 5782 }
    ];
    const filtered = slots.filter((s) => {
      if (rowFilters.slot === 'MORNING') return ['07:00 AM', '09:00 AM', '11:00 AM', '01:00 PM'].includes(s.time);
      if (rowFilters.slot === 'AFTERNOON') return ['01:00 PM', '03:00 PM', '05:00 PM', '06:00 PM'].includes(s.time);
      return true;
    });
    return {
      headers: ['Checkpoint Time', 'Constituency', 'Cumulative Votes (Sample 8 Booths)', 'Cumulative Turnout %'],
      rows: filtered.map((s) => [s.time, CURRENT_ELECTION_CONTEXT.constituency, s.votes, s.pct])
    };
  }

  // 3. Office & Issues
  if (reportId === 'oi-grievances-list') {
    const list = MOCK_TICKETS.filter((t) => {
      if (prabhaagFilter && !t.visitorAddress.toLowerCase().includes(prabhaagFilter)) return false;
      if (rowFilters.category && rowFilters.category !== 'ALL' && t.category !== rowFilters.category) return false;
      if (rowFilters.status && rowFilters.status !== 'ALL' && t.status !== rowFilters.status) return false;
      if (rowFilters.priority && rowFilters.priority !== 'ALL' && t.priority !== rowFilters.priority) return false;
      return true;
    });
    return {
      headers: ['Ticket ID', 'Citizen Name', 'Mobile', 'Category', 'Priority', 'Status', 'Address', 'Assigned To'],
      rows: list.map((t) => [t.id, t.visitorName, t.visitorPhone, t.category, t.priority, t.status, t.visitorAddress, t.assignedTo])
    };
  }

  if (reportId === 'oi-visitor-register') {
    return {
      headers: ['Visitor Name', 'Mobile', 'Purpose / Issue', 'Handled By', 'Address', 'Visit Status'],
      rows: MOCK_TICKETS.map((t) => [t.visitorName, t.visitorPhone, t.category, t.assignedTo, t.visitorAddress, t.status === 'RESOLVED' ? 'COMPLETED' : 'FOLLOW-UP'])
    };
  }

  // 4. Total Voters & 5. Phone Book
  if (reportId.startsWith('tv-') || reportId === 'pb-master-directory') {
    const list = filteredVoters.filter((v) => {
      if (reportId === 'tv-phone-available' && !v.mobile) return false;
      if (reportId === 'tv-community-caste' && rowFilters.caste && rowFilters.caste !== 'ALL' && v.caste !== rowFilters.caste) return false;
      if (reportId === 'tv-political-segment') {
        if (rowFilters.segment === 'SUPPORTERS') return v.politicalLeaning.includes('SUPPORTER');
        if (rowFilters.segment === 'NEUTRAL') return v.politicalLeaning === 'NEUTRAL';
        if (rowFilters.segment === 'OPPONENTS') return v.politicalLeaning.includes('OPPOSITION');
        if (rowFilters.segment === 'YOUTH') return v.age <= 25;
        if (rowFilters.segment === 'SENIORS') return v.age >= 60;
      }
      if (reportId === 'pb-master-directory' && rowFilters.tag === 'INFLUENCER') return v.isInfluencer;
      return true;
    });
    return {
      headers: ['EPIC ID', 'Full Name', 'Age / Gender', 'Mobile', 'Booth #', 'Prabhaag', 'Political Leaning', 'Voter Slip'],
      rows: list.map((v) => [
        v.epicNumber,
        v.fullName,
        `${v.age} / ${v.gender}`,
        v.mobile || 'N/A',
        `#${v.boothNumber}`,
        v.prabhaag,
        v.politicalLeaning,
        v.voterSlipStatus
      ])
    };
  }

  // 6. Karyakarta Users
  if (reportId.startsWith('ku-')) {
    const list = MOCK_KARYAKARTAS.filter((k) => {
      if (prabhaagFilter && !k.prabhaag.toLowerCase().includes(prabhaagFilter)) return false;
      if (boothNumFilter && k.assignedBooth !== boothNumFilter) return false;
      if (rowFilters.status === 'ACTIVE' && !k.isOnline) return false;
      if (rowFilters.status === 'INACTIVE' && k.isOnline) return false;
      return true;
    });
    return {
      headers: ['Name', 'Phone', 'Prabhaag', 'Assigned Booth', 'Surveys Completed', 'Slips Delivered', 'Status'],
      rows: list.map((k) => [
        k.name,
        k.phone,
        k.prabhaag,
        `#${k.assignedBooth}`,
        k.surveysCompleted,
        k.voterSlipsDelivered,
        k.isOnline ? 'ONLINE' : 'OFFLINE'
      ])
    };
  }

  // 7. BLO Information
  if (reportId === 'blo-full-directory') {
    const list = MOCK_BLOS.filter((b) => (boothNumFilter ? b.boothNumber === boothNumFilter : true));
    return {
      headers: ['BLO Name', 'Phone Number', 'Assigned Booth #', 'Polling Station', 'Designation'],
      rows: list.map((b) => [b.name, b.phone, `#${b.boothNumber}`, b.pollingStation, b.designation])
    };
  }

  // 8. Audit Trails
  if (reportId.startsWith('at-')) {
    const list = MOCK_AUDIT_LOGS.filter((l) => {
      if (rowFilters.outcome && rowFilters.outcome !== 'ALL' && l.outcome !== rowFilters.outcome) return false;
      if (rowFilters.module && rowFilters.module !== 'ALL' && l.module !== rowFilters.module) return false;
      if (rowFilters.actorRole && rowFilters.actorRole !== 'ALL' && l.role !== rowFilters.actorRole) return false;
      return true;
    });
    return {
      headers: ['Event ID', 'Timestamp', 'Actor', 'Module', 'Action', 'Outcome', 'Details'],
      rows: list.map((l) => [l.id, l.timestamp, l.actor, l.module, l.action, l.outcome, l.details])
    };
  }

  // 9. Multi-Channel Campaigns & Responses
  if (reportId.startsWith('mc-')) {
    const list = MOCK_CAMPAIGNS.filter((c) => {
      if (reportId === 'mc-whatsapp') return c.channel === 'WHATSAPP';
      if (reportId === 'mc-sms') return c.channel === 'SMS';
      if (reportId === 'mc-ai-voice') return c.channel === 'AI_VOICE';
      if (rowFilters.status && rowFilters.status !== 'ALL' && c.status !== rowFilters.status) return false;
      return true;
    });
    return {
      headers: ['Campaign ID', 'Campaign Name', 'Channel', 'Audience', 'Recipients', 'Delivered', 'Read / Answered', 'Status'],
      rows: list.map((c) => [
        c.id,
        c.name,
        c.channel,
        c.targetAudience,
        c.recipientCount,
        c.deliveredCount,
        c.answeredCount || c.readCount,
        c.status
      ])
    };
  }

  // 10. Voter Slip Distribution
  if (reportId.startsWith('vs-')) {
    if (reportId === 'vs-karyakarta-perf') {
      return {
        headers: ['Karyakarta Name', 'Prabhaag', 'Assigned Booth', 'Surveys Completed', 'Slips Delivered', 'Online Status'],
        rows: MOCK_KARYAKARTAS.map((k) => [
          k.name,
          k.prabhaag,
          `#${k.assignedBooth}`,
          k.surveysCompleted,
          k.voterSlipsDelivered,
          k.isOnline ? 'ONLINE' : 'OFFLINE'
        ])
      };
    }
    return {
      headers: ['Booth #', 'Polling Station', 'Prabhaag', 'Total Voters', 'Slips Delivered %', 'BLO Incharge'],
      rows: filteredBooths.map((b) => [`#${b.boothNumber}`, b.name, b.prabhaag, b.totalVoters, `${b.slipsDeliveredPercent}%`, b.bloName])
    };
  }

  // Fallback
  return {
    headers: ['User ID', 'Name', 'Role', 'Status'],
    rows: MOCK_USERS.map((u) => [u.id, u.name, u.role, u.status])
  };
}
