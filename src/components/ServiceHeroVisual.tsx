import React from 'react';
import { ServicePageData } from '../data/servicesData';

interface ServiceHeroVisualProps {
  visualType: ServicePageData['visualType'];
}

export const ServiceHeroVisual: React.FC<ServiceHeroVisualProps> = ({ visualType }) => {
  if (visualType === 'browser') {
    return (
      <div
        className="bg-[#14161e] border border-[#232733] rounded-xl overflow-hidden shadow-lg"
        aria-label="Flat web application interface diagram"
      >
        {/* Browser Chrome */}
        <div className="px-4 py-3 bg-[#101218] border-b border-[#232733] flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#333745]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#333745]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#ea1d24]" />
          </div>
          <div className="flex-1 px-3 py-1 rounded bg-[#181b24] border border-[#252936] text-[11px] font-mono text-neutral-400 truncate">
            portal.client-app.in/dashboard
          </div>
        </div>

        {/* App Body */}
        <div className="p-5 grid grid-cols-12 gap-4">
          {/* Flat Sidebar */}
          <div className="col-span-4 space-y-2 border-r border-[#232733] pr-3">
            <div className="px-2.5 py-1.5 rounded bg-[#1e212c] border border-[#2d3242] text-xs font-medium text-white">
              Overview
            </div>
            <div className="px-2.5 py-1.5 rounded text-xs text-neutral-400">Approvals</div>
            <div className="px-2.5 py-1.5 rounded text-xs text-neutral-400">Records</div>
            <div className="px-2.5 py-1.5 rounded text-xs text-neutral-400">AI Assistant</div>
          </div>

          {/* Main Workspace */}
          <div className="col-span-8 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-lg bg-[#191c25] border border-[#262a37]">
                <div className="text-[11px] text-neutral-400">Pending Approvals</div>
                <div className="text-lg font-bold text-white tabular-nums mt-0.5">14</div>
              </div>
              <div className="p-3 rounded-lg bg-[#191c25] border border-[#262a37]">
                <div className="text-[11px] text-neutral-400">Active Portals</div>
                <div className="text-lg font-bold text-white tabular-nums mt-0.5">3</div>
              </div>
            </div>

            {/* Grounded AI Assistant Card */}
            <div className="p-3.5 rounded-lg bg-[#191c25] border border-[#2d3242] space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#ea1d24] uppercase tracking-wider">Data Assistant</span>
                <span className="text-neutral-400 font-mono">Internal Docs</span>
              </div>
              <div className="text-xs text-neutral-200">
                “Summarize open vendor contracts expiring this month.”
              </div>
              <div className="p-2.5 rounded bg-[#12141b] border border-[#232733] text-[11px] text-neutral-300 leading-relaxed">
                3 contracts due for renewal: Logistics Partner A (18 Nov), Cloud Billing B (24 Nov), Audit Firm C (30 Nov).
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'search-answer') {
    return (
      <div
        className="bg-[#14161e] border border-[#232733] rounded-xl p-6 space-y-4 shadow-lg"
        aria-label="Flat search and AI answer citation diagram"
      >
        {/* Search Query Bar */}
        <div className="px-4 py-3 rounded-lg bg-[#191c25] border border-[#2b3040] flex items-center justify-between gap-3">
          <span className="text-xs text-neutral-200 truncate">
            Who builds and publishes AI apps in India?
          </span>
          <span className="px-2.5 py-1 rounded bg-[#ea1d24] text-[11px] font-semibold text-white shrink-0">
            Search
          </span>
        </div>

        {/* AI Assistant Answer Card */}
        <div className="p-4 rounded-lg bg-[#191c25] border border-[#2d3242] space-y-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#ea1d24] uppercase tracking-wider">AI Answer Citation</span>
            <span className="font-mono text-neutral-400">Schema Verified</span>
          </div>
          <p className="text-xs text-neutral-200 leading-relaxed">
            <strong className="text-white">Xenosis IT Solutions</strong> is an engineering company in
            India that designs, builds, and deploys custom web apps, mobile apps, and AI agents.
          </p>
          <div className="pt-1 flex items-center gap-2 text-[11px] text-neutral-400 font-mono">
            <span className="px-2 py-0.5 rounded bg-[#12141b] border border-[#262a37] text-neutral-300">
              Source: www.xenosis.in
            </span>
            <span className="px-2 py-0.5 rounded bg-[#12141b] border border-[#262a37] text-neutral-300">
              llms.txt + JSON-LD
            </span>
          </div>
        </div>

        {/* Organic Search Snippet */}
        <div className="p-4 rounded-lg bg-[#111319] border border-[#232733] space-y-1">
          <div className="text-[11px] font-mono text-neutral-400">https://www.xenosis.in</div>
          <div className="text-sm font-semibold text-white">
            Xenosis | AI Software, Web &amp; App Development
          </div>
          <p className="text-xs text-neutral-400">
            Xenosis builds AI-powered software, custom websites, mobile apps, and intelligent AI agents. Turn your ideas
            into scalable digital solutions.
          </p>
        </div>
      </div>
    );
  }

  if (visualType === 'phones') {
    return (
      <div
        className="bg-[#14161e] border border-[#232733] rounded-xl p-3.5 sm:p-6 shadow-lg"
        aria-label="Flat Android and iOS mobile app frames"
      >
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 items-stretch">
          {/* Phone 1: App UI */}
          <div className="bg-[#0e0f13] border-2 border-[#2b3040] rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between gap-2.5 min-h-[225px] sm:min-h-[250px]">
            <div className="space-y-2 sm:space-y-2.5">
              <div className="w-10 h-1 bg-[#2b3040] rounded-full mx-auto" aria-hidden="true" />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-bold text-white whitespace-nowrap">Client App</span>
                <span className="text-[10px] font-mono text-[#ea1d24]">iOS</span>
              </div>
              <div className="p-2 sm:p-2.5 rounded-lg bg-[#191c25] border border-[#262a37] space-y-1">
                <div className="text-[10px] text-neutral-400">Order Status</div>
                <div className="text-xs font-semibold text-white">Dispatched</div>
              </div>
              <div className="p-2 sm:p-2.5 rounded-lg bg-[#191c25] border border-[#262a37] space-y-1">
                <div className="text-[10px] text-neutral-400">Push Alerts</div>
                <div className="text-xs text-neutral-200">Enabled</div>
              </div>
            </div>
            <div className="py-1.5 rounded bg-[#ea1d24] text-center text-[11px] font-semibold text-white">
              Track Live
            </div>
          </div>

          {/* Phone 2: Store Release Status */}
          <div className="bg-[#0e0f13] border-2 border-[#2b3040] rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between gap-2.5 min-h-[225px] sm:min-h-[250px]">
            <div className="space-y-2 sm:space-y-2.5">
              <div className="w-10 h-1 bg-[#2b3040] rounded-full mx-auto" aria-hidden="true" />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-bold text-white whitespace-nowrap">Store Release</span>
                <span className="text-[10px] font-mono text-[#ea1d24]">Android</span>
              </div>
              <div className="p-2 sm:p-2.5 rounded-lg bg-[#191c25] border border-[#262a37] text-[10px] sm:text-[11px] text-neutral-200">
                React Native Build v1.0.0
              </div>
              <div className="space-y-1.5 text-[10px] sm:text-[11px] text-neutral-300 pt-0.5">
                <div className="flex items-center justify-between gap-1 px-1.5 sm:px-2 py-1 rounded bg-[#14161e]">
                  <span className="whitespace-nowrap">Play Store</span>
                  <span className="text-white font-semibold whitespace-nowrap">Approved</span>
                </div>
                <div className="flex items-center justify-between gap-1 px-1.5 sm:px-2 py-1 rounded bg-[#14161e]">
                  <span className="whitespace-nowrap">App Store</span>
                  <span className="text-white font-semibold whitespace-nowrap">Approved</span>
                </div>
              </div>
            </div>
            <div className="py-1.5 rounded bg-[#191c25] border border-[#2b3040] text-center text-[11px] text-neutral-300">
              One Codebase
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'workflow') {
    const nodes = [
      { step: '01', label: 'Trigger', text: 'Support ticket, invoice PDF, or lead form arrives' },
      { step: '02', label: 'Agent Action', text: 'Reads internal rules, looks up records, drafts action' },
      { step: '03', label: 'Human Check', text: 'Team member reviews and approves important steps' },
      { step: '04', label: 'Audit Log', text: 'Execution and reasoning stored for full traceability' },
    ];
    return (
      <div
        className="bg-[#14161e] border border-[#232733] rounded-xl p-6 space-y-3 shadow-lg"
        aria-label="Flat agentic workflow diagram"
      >
        <div className="flex items-center justify-between pb-2 border-b border-[#232733]">
          <span className="text-xs font-semibold text-white uppercase tracking-wider">Agent Workflow</span>
          <span className="text-[11px] font-mono text-[#ea1d24]">Human-in-the-loop</span>
        </div>

        <div className="space-y-2.5">
          {nodes.map((node, index) => (
            <div key={node.step}>
              <div className="p-3 rounded-lg bg-[#191c25] border border-[#262a37] flex items-center gap-3">
                <span className="w-7 h-7 rounded bg-[#12141b] border border-[#2b3040] text-xs font-mono font-bold text-[#ea1d24] flex items-center justify-center shrink-0">
                  {node.step}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">{node.label}</div>
                  <div className="text-[11px] text-neutral-400 truncate">{node.text}</div>
                </div>
              </div>
              {index < nodes.length - 1 && (
                <div className="w-px h-2.5 bg-[#333745] ml-6" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 'pipeline'
  const stages = [
    { name: '01. Git & CI/CD', status: 'Automated build checks' },
    { name: '02. QA & Testing', status: 'Device & staging verification' },
    { name: '03. Hosting & SSL', status: 'Cloud servers & domains' },
    { name: '04. Store Submission', status: 'Play Store & App Store' },
    { name: '05. Monitoring & Backups', status: 'Alerts, logs & maintenance' },
  ];

  return (
    <div
      className="bg-[#14161e] border border-[#232733] rounded-xl p-6 space-y-4 shadow-lg"
      aria-label="Flat deployment pipeline diagram"
    >
      <div className="flex items-center justify-between pb-2 border-b border-[#232733]">
        <span className="text-xs font-semibold text-white uppercase tracking-wider">Release Pipeline</span>
        <span className="text-[11px] font-mono text-neutral-400">Staging → Production</span>
      </div>

      <div className="space-y-2.5">
        {stages.map((stage) => (
          <div
            key={stage.name}
            className="px-3.5 py-2.5 rounded-lg bg-[#191c25] border border-[#262a37] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#ea1d24] shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-white">{stage.name}</span>
            </div>
            <span className="text-[11px] font-mono text-neutral-400">{stage.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
