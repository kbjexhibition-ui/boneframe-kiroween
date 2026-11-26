import React, { useEffect, useMemo, useState } from 'react';
import {
  Blocks,
  FileText,
  Play,
  Download,
  Moon,
  Sun,
  Plus,
  X,
  Layers,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
} from 'lucide-react';
import type { DomainPlugin, DomainSampleDoc, PipelineReport } from './types';
import { runBoneFramePipeline } from './engine';

interface WorkspaceShellProps {
  plugins: DomainPlugin[];
}

export function WorkspaceShell({ plugins }: WorkspaceShellProps) {
  const [isDark, setIsDark] = useState<boolean>(true);
  const [activePluginId, setActivePluginId] = useState<string>(plugins[0].id);

  // 플러그인별 문서·멀티탭·리포트 상태 독립 관리
  const [docsByPlugin, setDocsByPlugin] = useState<Record<string, DomainSampleDoc[]>>(() =>
    Object.fromEntries(plugins.map((p) => [p.id, p.samples]))
  );
  const [tabsByPlugin, setTabsByPlugin] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(plugins.map((p) => [p.id, p.samples.map((s) => s.id)]))
  );
  const [activeDocByPlugin, setActiveDocByPlugin] = useState<Record<string, string>>(() =>
    Object.fromEntries(plugins.map((p) => [p.id, p.samples[0].id]))
  );
  const [reportsByKey, setReportsByKey] = useState<Record<string, PipelineReport>>({});

  const plugin = useMemo(
    () => plugins.find((p) => p.id === activePluginId) ?? plugins[0],
    [plugins, activePluginId]
  );

  const docs = docsByPlugin[plugin.id] ?? [];
  const openTabs = tabsByPlugin[plugin.id] ?? [];
  const activeDocId = activeDocByPlugin[plugin.id] ?? docs[0]?.id;
  const activeDoc = docs.find((d) => d.id === activeDocId) ?? docs[0];
  const reportKey = `${plugin.id}::${activeDoc?.id}`;
  const activeReport = reportsByKey[reportKey] ?? null;

  // 초기 진입 및 플러그인 전환 시 첫 번째 문서 자동 분석 실행으로 즉시 결과 표시
  useEffect(() => {
    if (activeDoc && !reportsByKey[reportKey]) {
      const rep = runBoneFramePipeline(plugin, activeDoc.title, activeDoc.content);
      setReportsByKey((prev) => ({ ...prev, [reportKey]: rep }));
    }
  }, [plugin, activeDoc, reportKey, reportsByKey]);

  const handleOpenTab = (docId: string) => {
    setTabsByPlugin((prev) => ({
      ...prev,
      [plugin.id]: prev[plugin.id]?.includes(docId)
        ? prev[plugin.id]
        : [...(prev[plugin.id] ?? []), docId],
    }));
    setActiveDocByPlugin((prev) => ({ ...prev, [plugin.id]: docId }));
  };

  const handleCloseTab = (docId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const cur = tabsByPlugin[plugin.id] ?? [];
    if (cur.length <= 1) return;
    const next = cur.filter((id) => id !== docId);
    setTabsByPlugin((prev) => ({ ...prev, [plugin.id]: next }));
    if (activeDocId === docId) {
      setActiveDocByPlugin((prev) => ({ ...prev, [plugin.id]: next[0] }));
    }
  };

  const handleTidyTabs = () => {
    if (!activeDoc) return;
    setTabsByPlugin((prev) => ({ ...prev, [plugin.id]: [activeDoc.id] }));
  };

  const handleAddDoc = () => {
    const newId = `doc-${Date.now()}`;
    const created: DomainSampleDoc = {
      id: newId,
      title: `New ${plugin.name} Item #${docs.length + 1}`,
      tag: 'Custom',
      content: plugin.samples[0]?.content ?? '',
    };
    setDocsByPlugin((prev) => ({ ...prev, [plugin.id]: [created, ...(prev[plugin.id] ?? [])] }));
    setTabsByPlugin((prev) => ({ ...prev, [plugin.id]: [...(prev[plugin.id] ?? []), newId] }));
    setActiveDocByPlugin((prev) => ({ ...prev, [plugin.id]: newId }));
  };

  const handleEditContent = (val: string) => {
    if (!activeDoc) return;
    setDocsByPlugin((prev) => ({
      ...prev,
      [plugin.id]: (prev[plugin.id] ?? []).map((d) =>
        d.id === activeDoc.id ? { ...d, content: val } : d
      ),
    }));
  };

  const handleRunScan = () => {
    if (!activeDoc) return;
    const rep = runBoneFramePipeline(plugin, activeDoc.title, activeDoc.content);
    setReportsByKey((prev) => ({ ...prev, [reportKey]: rep }));
  };

  const handleExportMarkdown = () => {
    if (!activeReport) return;
    const blob = new Blob([activeReport.markdownExport], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plugin.id}-audit-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC] text-[#0F172A] transition-colors dark:bg-[#0B0F19] dark:text-slate-100">
        {/* LEFT SIDEBAR: Skeleton App Switcher + Multi-Tab Controller */}
        <aside className="flex w-[280px] shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111623]">
          <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: plugin.accentHex }}
              >
                <Blocks className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight">BoneFrame</div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  1 Skeleton → 2 Live Apps
                </div>
              </div>
            </div>
            <button
              onClick={handleAddDoc}
              title="Add new tab"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Skeleton Plugin Switcher (Proves 1 Core -> 2 Distinct Apps) */}
          <div className="border-b border-slate-200 p-3 dark:border-slate-800">
            <div className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Switch Derived App Plugin
            </div>
            <div className="space-y-1.5">
              {plugins.map((p) => {
                const selected = p.id === plugin.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setActivePluginId(p.id)}
                    className={`flex w-full flex-col rounded-xl border p-2.5 text-left transition ${
                      selected
                        ? 'border-indigo-500/60 bg-indigo-50/70 dark:bg-indigo-500/15'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0D111C] dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {p.name}
                      </span>
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-white"
                        style={{ backgroundColor: p.accentHex }}
                      >
                        {p.badgeText}
                      </span>
                    </div>
                    <span className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {p.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Document Tabs Manager */}
          <div className="flex-1 overflow-y-auto p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Layers className="h-3 w-3" />
                Tabs ({openTabs.length}/{docs.length})
              </span>
              <button
                onClick={handleTidyTabs}
                className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-500 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800"
              >
                <Trash2 className="h-2.5 w-2.5" />
                Tidy
              </button>
            </div>
            <div className="space-y-1">
              {docs.map((doc) => {
                const isActive = doc.id === activeDoc?.id;
                const isOpen = openTabs.includes(doc.id);
                return (
                  <div
                    key={doc.id}
                    onClick={() => handleOpenTab(doc.id)}
                    role="button"
                    tabIndex={0}
                    className={`group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs transition ${
                      isActive
                        ? 'bg-slate-100 font-semibold text-slate-900 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-white dark:ring-slate-700'
                        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          isActive ? 'bg-indigo-500' : isOpen ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{doc.title}</span>
                    </div>
                    {isOpen && openTabs.length > 1 && (
                      <button
                        onClick={(e) => handleCloseTab(doc.id, e)}
                        className="rounded p-0.5 opacity-0 hover:bg-slate-200 group-hover:opacity-100 dark:hover:bg-slate-700"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-200 p-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div className="font-mono text-[10px]">.kiro/specs + steering + hooks</div>
            <div className="mt-0.5 text-[10px] text-emerald-600 dark:text-emerald-400">
              Zero core edits between apps
            </div>
          </div>
        </aside>

        {/* CENTER + RIGHT: Multi-Tab Bar & Full-Width Split Pipeline */}
        <main className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 dark:border-slate-800 dark:bg-[#111623]">
            <div className="flex items-center gap-3">
              <span
                className="rounded-md px-2 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: plugin.accentHex }}
              >
                {plugin.name}
              </span>
              <h1 className="truncate text-sm font-semibold">{activeDoc?.title}</h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRunScan}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: plugin.accentHex }}
              >
                <Play className="h-3.5 w-3.5" />
                {plugin.actionButtonLabel}
              </button>
              <button
                onClick={handleExportMarkdown}
                disabled={!activeReport}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-[#161D2E] dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                Export MD
              </button>
              <button
                onClick={() => setIsDark((d) => !d)}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#161D2E] dark:text-slate-200"
              >
                {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
                {isDark ? 'Light' : 'Dark'}
              </button>
            </div>
          </header>

          {/* Tab Strip */}
          <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-100/80 px-4 pt-2 dark:border-slate-800 dark:bg-[#0D111C]">
            {openTabs.map((tid) => {
              const td = docs.find((d) => d.id === tid);
              if (!td) return null;
              const active = tid === activeDoc?.id;
              return (
                <div
                  key={tid}
                  onClick={() => setActiveDocByPlugin((p) => ({ ...p, [plugin.id]: tid }))}
                  className={`flex max-w-[230px] cursor-pointer items-center gap-2 rounded-t-lg border border-b-0 px-3 py-2 text-xs font-medium ${
                    active
                      ? 'border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-[#111623] dark:text-white'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
                  }`}
                >
                  <span className="truncate">{td.title}</span>
                  {openTabs.length > 1 && (
                    <button onClick={(e) => handleCloseTab(tid, e)} className="rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700">
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Full-Width Split Workspace: Input Editor (Left) | Structured Audit Output (Right) */}
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-4 p-4">
            <section className="flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111623]">
              <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>{plugin.inputLabel}</span>
                <span className="font-mono text-[11px] text-slate-400">
                  {activeDoc?.content.split('\n').length ?? 0} lines
                </span>
              </div>
              <textarea
                value={activeDoc?.content ?? ''}
                onChange={(e) => handleEditContent(e.target.value)}
                spellCheck={false}
                className="h-full w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 p-4 font-mono text-[13px] leading-6 text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-200"
              />
            </section>

            <section className="flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111623]">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Sparkles className="h-4 w-4 text-indigo-500" />
                  <span>{plugin.outputLabel}</span>
                </div>
                {activeReport && (
                  <div className="flex items-center gap-2 font-mono text-xs font-bold">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                      Score: {activeReport.score}/100
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-white ${
                        activeReport.grade === 'A'
                          ? 'bg-emerald-600'
                          : activeReport.grade === 'B'
                            ? 'bg-sky-600'
                            : activeReport.grade === 'C'
                              ? 'bg-amber-600'
                              : 'bg-rose-600'
                      }`}
                    >
                      Grade {activeReport.grade}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                {activeReport && (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0D111C]">
                      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Executive Synthesis
                      </div>
                      <ul className="space-y-1 text-xs leading-5 text-slate-700 dark:text-slate-300">
                        {activeReport.summaryBullets.map((b, i) => (
                          <li key={i}>• {b}</li>
                        ))}
                      </ul>
                    </div>

                    {activeReport.findings.length === 0 ? (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-600 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        No risk signals matched under active plugin rules.
                      </div>
                    ) : (
                      activeReport.findings.map((f, idx) => (
                        <div
                          key={`${f.ruleId}-${idx}`}
                          className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#151B2B]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-bold">
                              {f.severity === 'critical' ? (
                                <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
                              ) : f.severity === 'warning' ? (
                                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                              ) : (
                                <Info className="h-3.5 w-3.5 text-sky-500" />
                              )}
                              {f.label}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              Line {f.lineNumber}
                            </span>
                          </div>
                          <div className="mt-1.5 inline-block rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-rose-600 dark:bg-slate-800 dark:text-rose-300">
                            {f.matchedText}
                          </div>
                          <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                            {f.remediation}
                          </p>
                        </div>
                      ))
                    )}
                  </>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
