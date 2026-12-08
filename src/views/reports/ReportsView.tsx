import React, { useState, useMemo } from 'react';
import {
  Download,
  Search,
  Eye,
  FileSpreadsheet,
  FileText,
  RotateCcw,
  CheckCircle2,
  X,
  Filter
} from 'lucide-react';
import { useToast } from '../../components/common/Toast';
import {
  CURRENT_ELECTION_CONTEXT,
  MOCK_BOOTHS,
  MOCK_KARYAKARTAS,
  MOCK_AUDIT_LOGS
} from '../../data/mockData';
import { AuditLog } from '../../types';
import {
  ExportFormat,
  GlobalReportFilters,
  ReportItemDef,
  REPORT_SECTIONS,
  buildReportDataset
} from './reportCatalogData';

export const ReportsView: React.FC = () => {
  const { showToast } = useToast();

  // Instant Report Search & Module Filter Strip
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModuleId, setActiveModuleId] = useState<string>('ALL');

  // Universal Common Filter Bar State
  const [globalFilters, setGlobalFilters] = useState<GlobalReportFilters>({
    prabhaag: 'ALL',
    booth: 'ALL',
    karyakarta: 'ALL',
    dateRange: 'ALL',
    customFrom: '2024-04-01',
    customTo: '2024-04-20',
    defaultFormat: 'EXCEL'
  });

  // Per-Report Row-Specific Filter Overrides: { [reportId]: { [filterKey]: value } }
  const [rowFiltersMap, setRowFiltersMap] = useState<Record<string, Record<string, string>>>({});

  // Optional Preview Modal State
  const [previewState, setPreviewState] = useState<{
    report: ReportItemDef;
    headers: string[];
    rows: (string | number)[][];
    appliedSummary: string;
  } | null>(null);

  const getRowFilterValue = (reportId: string, key: string, defaultVal: string) => {
    return rowFiltersMap[reportId]?.[key] ?? defaultVal;
  };

  const setRowFilterValue = (reportId: string, key: string, value: string) => {
    setRowFiltersMap((prev) => ({
      ...prev,
      [reportId]: {
        ...(prev[reportId] || {}),
        [key]: value
      }
    }));
  };

  const handleResetFilters = () => {
    setGlobalFilters({
      prabhaag: 'ALL',
      booth: 'ALL',
      karyakarta: 'ALL',
      dateRange: 'ALL',
      customFrom: '2024-04-01',
      customTo: '2024-04-20',
      defaultFormat: 'EXCEL'
    });
    setRowFiltersMap({});
    setSearchQuery('');
    setActiveModuleId('ALL');
    showToast('All global and row-specific filters reset.', 'info');
  };

  const getAppliedFiltersSummary = (report: ReportItemDef): string => {
    const parts: string[] = [];
    parts.push(`Prabhaag: ${globalFilters.prabhaag === 'ALL' ? 'All' : globalFilters.prabhaag}`);
    parts.push(`Booth: ${globalFilters.booth === 'ALL' ? 'All' : '#' + globalFilters.booth}`);
    parts.push(`Karyakarta: ${globalFilters.karyakarta === 'ALL' ? 'All' : globalFilters.karyakarta}`);
    parts.push(
      `Date: ${
        globalFilters.dateRange === 'CUSTOM'
          ? `${globalFilters.customFrom} to ${globalFilters.customTo}`
          : globalFilters.dateRange
      }`
    );
    report.rowFilters.forEach((rf) => {
      const val = getRowFilterValue(report.id, rf.key, rf.options[0].value);
      const label = rf.options.find((o) => o.value === val)?.label || val;
      parts.push(`${rf.label}: ${label}`);
    });
    return parts.join(' | ');
  };

  // Trigger real file download + automatically append Audit Trail record
  const handleOneClickDownload = (report: ReportItemDef, format: ExportFormat) => {
    const activeRowFilters: Record<string, string> = {};
    report.rowFilters.forEach((rf) => {
      activeRowFilters[rf.key] = getRowFilterValue(report.id, rf.key, rf.options[0].value);
    });

    const dataset = buildReportDataset(report.id, globalFilters, activeRowFilters);
    const filterSummary = getAppliedFiltersSummary(report);
    const safeFileBase = report.title.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');

    let blob: Blob;
    let ext: string;

    if (format === 'CSV') {
      const csvLines = [
        dataset.headers.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(','),
        ...dataset.rows.map((r) =>
          r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        )
      ];
      blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      ext = 'csv';
    } else if (format === 'EXCEL') {
      const htmlTable = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
          <head><meta charset="UTF-8" /></head>
          <body>
            <h3>${report.title} — ${CURRENT_ELECTION_CONTEXT.constituency}</h3>
            <p>Filters: ${filterSummary}</p>
            <table border="1">
              <thead><tr>${dataset.headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
              <tbody>${dataset.rows
                .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
                .join('')}</tbody>
            </table>
          </body>
        </html>`;
      blob = new Blob([htmlTable], { type: 'application/vnd.ms-excel;charset=utf-8;' });
      ext = 'xls';
    } else if (format === 'DOC') {
      const wordHtml = `
        <html xmlns:w="urn:schemas-microsoft-com:office:word">
          <head><meta charset="UTF-8" /></head>
          <body style="font-family: Arial, sans-serif;">
            <h2>${report.title}</h2>
            <p><strong>Constituency:</strong> ${CURRENT_ELECTION_CONTEXT.constituency}</p>
            <p><strong>Candidate:</strong> ${CURRENT_ELECTION_CONTEXT.candidateName}</p>
            <p><strong>Applied Filters:</strong> ${filterSummary}</p>
            <table border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse; width: 100%;">
              <thead><tr>${dataset.headers
                .map((h) => `<th style="background:#f1f5f9;">${h}</th>`)
                .join('')}</tr></thead>
              <tbody>${dataset.rows
                .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
                .join('')}</tbody>
            </table>
          </body>
        </html>`;
      blob = new Blob([wordHtml], { type: 'application/msword;charset=utf-8;' });
      ext = 'doc';
    } else {
      // PDF format export payload
      const pdfTextSummary = [
        `${report.title}`,
        `Constituency: ${CURRENT_ELECTION_CONTEXT.constituency}`,
        `Applied Filters: ${filterSummary}`,
        `Generated On: ${new Date().toLocaleString('en-IN')}`,
        '----------------------------------------------------------------------',
        dataset.headers.join(' | '),
        '----------------------------------------------------------------------',
        ...dataset.rows.map((r) => r.join(' | '))
      ].join('\n');
      blob = new Blob([pdfTextSummary], { type: 'application/pdf' });
      ext = 'pdf';
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeFileBase}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Automatic Audit Trail Logging (Section 4)
    const now = new Date();
    const timestamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 8)}`;
    const auditEntry: AuditLog = {
      id: `aud-${Date.now().toString().slice(-4)}`,
      timestamp,
      actor: `${CURRENT_ELECTION_CONTEXT.candidateName} (Candidate)`,
      role: 'CANDIDATE_ADMIN',
      module: 'Reports & Exports',
      action: report.auditActionName,
      relatedRecord: `${report.title} (${format})`,
      ipAddress: '192.168.1.105 (Pune)',
      device: 'Web Portal / Desktop',
      outcome: 'SUCCESS',
      details: `Downloaded ${dataset.rows.length} rows in ${format}. Filters: ${filterSummary}`
    };
    MOCK_AUDIT_LOGS.unshift(auditEntry);

    showToast(
      `Downloaded "${report.title}" (${format}) • Logged to Audit Trails (${report.auditActionName}).`,
      'success'
    );
  };

  const handleOpenPreview = (report: ReportItemDef) => {
    const activeRowFilters: Record<string, string> = {};
    report.rowFilters.forEach((rf) => {
      activeRowFilters[rf.key] = getRowFilterValue(report.id, rf.key, rf.options[0].value);
    });
    const dataset = buildReportDataset(report.id, globalFilters, activeRowFilters);
    setPreviewState({
      report,
      headers: dataset.headers,
      rows: dataset.rows,
      appliedSummary: getAppliedFiltersSummary(report)
    });
  };

  // Filtered Sections & Reports by Module Selector + Search Query
  const visibleSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return REPORT_SECTIONS.filter((sec) =>
      activeModuleId === 'ALL' ? true : sec.id === activeModuleId
    )
      .map((sec) => ({
        ...sec,
        reports: sec.reports.filter((rep) => {
          if (!q) return true;
          return (
            rep.title.toLowerCase().includes(q) ||
            rep.description.toLowerCase().includes(q) ||
            sec.title.toLowerCase().includes(q)
          );
        })
      }))
      .filter((sec) => sec.reports.length > 0);
  }, [activeModuleId, searchQuery]);

  const formatButtonLabel = (fmt: ExportFormat) => {
    if (fmt === 'EXCEL') return 'Excel';
    if (fmt === 'PDF') return 'PDF';
    if (fmt === 'DOC') return 'Doc';
    return 'CSV';
  };

  return (
    <div className="space-y-4 pb-16 animate-fade-in text-slate-800 dark:text-slate-100">
      {/* ================================================================= */}
      {/* 1. CLEAN HEADER (No KPI Cards, No Dark Banner, No Sub-Tabs)       */}
      {/* ================================================================= */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Reports &amp; Exports
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Select global filters below and download any portal report in PDF, Excel, or Word (.docx) in one click.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search report name..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* ================================================================= */}
      {/* 2. STICKY UNIVERSAL COMMON FILTER BAR                             */}
      {/* ================================================================= */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          {/* Prabhaag / Ward */}
          <div className="min-w-[160px] flex-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Prabhaag / Ward
            </label>
            <select
              value={globalFilters.prabhaag}
              onChange={(e) => setGlobalFilters({ ...globalFilters, prabhaag: e.target.value })}
              className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Prabhaags</option>
              <option value="Prabhaag 12">Prabhaag 12 - Kothrud West</option>
              <option value="Prabhaag 13">Prabhaag 13 - Erandwane</option>
              <option value="Prabhaag 14">Prabhaag 14 - Shivajinagar</option>
            </select>
          </div>

          {/* Polling Booth */}
          <div className="min-w-[160px] flex-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Polling Booth
            </label>
            <select
              value={globalFilters.booth}
              onChange={(e) => setGlobalFilters({ ...globalFilters, booth: e.target.value })}
              className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Booths (#101–#108)</option>
              {MOCK_BOOTHS.map((b) => (
                <option key={b.boothNumber} value={b.boothNumber.toString()}>
                  Booth #{b.boothNumber} ({b.locality})
                </option>
              ))}
            </select>
          </div>

          {/* Karyakarta / User */}
          <div className="min-w-[160px] flex-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Karyakarta / User
            </label>
            <select
              value={globalFilters.karyakarta}
              onChange={(e) => setGlobalFilters({ ...globalFilters, karyakarta: e.target.value })}
              className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Karyakartas</option>
              {MOCK_KARYAKARTAS.map((k) => (
                <option key={k.id} value={k.name}>
                  {k.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date / Time Range */}
          <div className="min-w-[150px] flex-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Date / Time Range
            </label>
            <select
              value={globalFilters.dateRange}
              onChange={(e) =>
                setGlobalFilters({
                  ...globalFilters,
                  dateRange: e.target.value as GlobalReportFilters['dateRange']
                })
              }
              className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Time</option>
              <option value="TODAY">Today</option>
              <option value="LAST_7_DAYS">Last 7 Days</option>
              <option value="CUSTOM">Custom Date Range</option>
            </select>
          </div>

          {/* Default Export Format Toggle Pills */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Default Export Format
            </label>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
              {(
                [
                  { id: 'EXCEL', label: 'Excel (.xlsx)' },
                  { id: 'PDF', label: 'PDF (.pdf)' },
                  { id: 'DOC', label: 'Word (.docx)' },
                  { id: 'CSV', label: 'CSV' }
                ] as const
              ).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setGlobalFilters({ ...globalFilters, defaultFormat: fmt.id })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] transition whitespace-nowrap ${
                    globalFilters.defaultFormat === fmt.id
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Reset Filters Link */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-3 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>

        {/* Custom Date Range Inputs (only when Custom Date Range selected) */}
        {globalFilters.dateRange === 'CUSTOM' && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs">
            <span className="font-bold text-slate-500">Custom Range:</span>
            <input
              type="date"
              value={globalFilters.customFrom}
              onChange={(e) => setGlobalFilters({ ...globalFilters, customFrom: e.target.value })}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={globalFilters.customTo}
              onChange={(e) => setGlobalFilters({ ...globalFilters, customTo: e.target.value })}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* SINGLE TOP MODULE SELECTOR STRIP                                  */}
      {/* ================================================================= */}
      <div className="bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveModuleId('ALL')}
          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
            activeModuleId === 'ALL'
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          All Modules (10)
        </button>
        {REPORT_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => setActiveModuleId(sec.id)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              activeModuleId === sec.id
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {sec.shortLabel}
          </button>
        ))}
      </div>

      {/* ================================================================= */}
      {/* 3. MODULE-WISE REPORT CATALOG (1-CLICK DOWNLOAD LIST)             */}
      {/* ================================================================= */}
      {visibleSections.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-xs text-slate-400">
          No reports match &ldquo;{searchQuery}&rdquo;. Try clearing search or resetting filters.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleSections.map((section) => (
            <div
              key={section.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden"
            >
              {/* Section Header */}
              <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white">
                    {section.number}. {section.title}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{section.subtitle}</p>
                </div>
                <span className="text-[11px] font-bold text-slate-500 font-mono">
                  {section.reports.length} Report{section.reports.length > 1 ? 's' : ''}
                </span>
              </div>

              {/* Report Rows */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {section.reports.map((report) => (
                  <div
                    key={report.id}
                    className="px-5 py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                  >
                    {/* Left: Report Name & Description */}
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm text-slate-900 dark:text-white">
                        {report.title}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {report.description}
                      </p>
                    </div>

                    {/* Middle: Row-Specific Quick Filters */}
                    <div className="flex flex-wrap items-center gap-2">
                      {report.rowFilters.map((rf) => (
                        <div key={rf.key} className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase text-slate-400">
                            {rf.label}:
                          </span>
                          <select
                            value={getRowFilterValue(report.id, rf.key, rf.options[0].value)}
                            onChange={(e) => setRowFilterValue(report.id, rf.key, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          >
                            {rf.options.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>

                    {/* Right: Preview + 1-Click Direct Download Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(report)}
                        title="Preview Filtered Report"
                        className="p-2 rounded-xl text-slate-500 hover:text-blue-600 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {report.formats.map((fmt) => {
                        const isPreferred = globalFilters.defaultFormat === fmt;
                        return (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => handleOneClickDownload(report, fmt)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition border ${
                              isPreferred
                                ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-2xs'
                                : fmt === 'EXCEL'
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                                : fmt === 'PDF'
                                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100'
                                : fmt === 'DOC'
                                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 hover:bg-blue-100'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {fmt === 'EXCEL' ? (
                              <FileSpreadsheet className="w-3.5 h-3.5" />
                            ) : fmt === 'PDF' || fmt === 'DOC' ? (
                              <FileText className="w-3.5 h-3.5" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                            <span>{formatButtonLabel(fmt)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================================================================= */}
      {/* OPTIONAL LIGHTWEIGHT PREVIEW MODAL                                */}
      {/* ================================================================= */}
      {previewState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {previewState.report.title}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">{previewState.appliedSummary}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewState(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold uppercase text-slate-500">
                    {previewState.headers.map((h) => (
                      <th key={h} className="py-2.5 px-3 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {previewState.rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={previewState.headers.length}
                        className="py-8 text-center text-slate-400"
                      >
                        No records match the currently selected filters.
                      </td>
                    </tr>
                  ) : (
                    previewState.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="py-2 px-3 whitespace-nowrap">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500 font-semibold">
                Showing {previewState.rows.length} matching records
              </span>
              <div className="flex items-center gap-2">
                {previewState.report.formats.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      handleOneClickDownload(previewState.report, fmt);
                      setPreviewState(null);
                    }}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download {formatButtonLabel(fmt)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
